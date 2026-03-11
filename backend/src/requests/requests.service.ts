import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AlertsGateway } from "../sockets/alerts.gateway";
import {
  BloodUnitStatus,
  RequestPriority,
  RequestStatus,
  Role,
} from "../common/enums/domain.enums";
import { CreateRequestDto } from "./dto/create-request.dto";
import { ListRequestDto } from "./dto/list-request.dto";
import { RejectRequestDto } from "./dto/reject-request.dto";

interface Actor {
  sub: number;
  role: Role;
}

@Injectable()
export class RequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly alertsGateway: AlertsGateway,
  ) {}

  async list(actor: Actor, filters: ListRequestDto) {
    const where = {
      status: filters.status,
      priority: filters.priority,
      locationId: filters.locationId,
      hospitalId: filters.hospitalId,
    };

    if (actor.role === Role.HOSPITAL) {
      const hospital = await this.findHospitalByUserId(actor.sub);
      return this.prisma.bloodRequest.findMany({
        where: { ...where, hospitalId: hospital.id },
        include: {
          hospital: true,
          location: true,
          allocations: { include: { bloodUnit: true } },
        },
        orderBy: { requestDate: "desc" },
      });
    }

    return this.prisma.bloodRequest.findMany({
      where,
      include: {
        hospital: true,
        location: true,
        requester: {
          select: { id: true, fullName: true, email: true, role: true },
        },
        allocations: { include: { bloodUnit: true } },
      },
      orderBy: { requestDate: "desc" },
    });
  }

  async create(dto: CreateRequestDto, actor: Actor) {
    let hospitalId = dto.hospitalId;
    if (actor.role === Role.HOSPITAL) {
      const hospital = await this.findHospitalByUserId(actor.sub);
      hospitalId = hospital.id;
    }

    if (!hospitalId) {
      throw new BadRequestException("hospitalId is required for admin-created requests.");
    }

    const priority = dto.emergency
      ? RequestPriority.EMERGENCY
      : (dto.priority ?? RequestPriority.NORMAL);

    const request = await this.prisma.bloodRequest.create({
      data: {
        hospitalId,
        requestedBy: actor.sub,
        bloodGroup: dto.bloodGroup,
        rhFactor: dto.rhFactor,
        quantity: dto.quantity,
        priority,
        locationId: dto.locationId,
        notes: dto.notes,
      },
      include: {
        hospital: true,
        location: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actor.sub,
        action: "REQUEST_CREATED",
        entityType: "BloodRequest",
        entityId: request.id,
        description: `Blood request ${request.id} created.`,
      },
    });

    this.alertsGateway.emitRequestStatusChanged({
      requestId: request.id,
      status: request.status,
      priority: request.priority,
      locationId: request.locationId,
    });

    if (priority === RequestPriority.EMERGENCY) {
      this.alertsGateway.emitAlertCreated({
        title: "Emergency blood request",
        message: `Request #${request.id} marked as emergency.`,
        bloodGroup: request.bloodGroup,
        locationId: request.locationId,
      });
    }

    return request;
  }

  async approve(requestId: number, actor: Actor) {
    await this.ensureAdmin(actor);
    const request = await this.findRequest(requestId);

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestException("Only pending requests can be approved.");
    }

    const updated = await this.prisma.bloodRequest.update({
      where: { id: requestId },
      data: { status: RequestStatus.APPROVED },
      include: { hospital: true },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actor.sub,
        action: "REQUEST_APPROVED",
        entityType: "BloodRequest",
        entityId: requestId,
        description: `Blood request ${requestId} approved.`,
      },
    });

    this.alertsGateway.emitRequestStatusChanged({
      requestId: updated.id,
      status: updated.status,
      hospitalId: updated.hospitalId,
    });

    return updated;
  }

  async reject(requestId: number, dto: RejectRequestDto, actor: Actor) {
    await this.ensureAdmin(actor);
    const request = await this.findRequest(requestId);

    if (request.status === RequestStatus.FULFILLED) {
      throw new BadRequestException("Fulfilled requests cannot be rejected.");
    }

    const updated = await this.prisma.bloodRequest.update({
      where: { id: requestId },
      data: {
        status: RequestStatus.REJECTED,
        notes: dto.reason
          ? `${request.notes ?? ""}\nRejection reason: ${dto.reason}`.trim()
          : request.notes,
      },
      include: { hospital: true },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actor.sub,
        action: "REQUEST_REJECTED",
        entityType: "BloodRequest",
        entityId: requestId,
        description: `Blood request ${requestId} rejected.`,
      },
    });

    this.alertsGateway.emitRequestStatusChanged({
      requestId: updated.id,
      status: updated.status,
      hospitalId: updated.hospitalId,
    });

    return updated;
  }

  async fulfill(requestId: number, actor: Actor) {
    await this.ensureAdmin(actor);
    await this.refreshExpiredUnits();

    const request = await this.findRequest(requestId);
    if (
      request.status !== RequestStatus.APPROVED &&
      request.status !== RequestStatus.PENDING
    ) {
      throw new BadRequestException(
        "Only pending or approved requests can be fulfilled.",
      );
    }

    const availableUnits = await this.prisma.bloodUnit.findMany({
      where: {
        bloodGroup: request.bloodGroup,
        rhFactor: request.rhFactor,
        locationId: request.locationId,
        status: BloodUnitStatus.AVAILABLE,
        expiryDate: { gt: new Date() },
      },
      orderBy: [{ expiryDate: "asc" }, { collectionDate: "asc" }],
      take: request.quantity,
    });

    if (availableUnits.length < request.quantity) {
      throw new BadRequestException(
        "Not enough available blood units to fulfill this request.",
      );
    }

    const updatedRequest = await this.prisma.$transaction(async (tx: any) => {
      await tx.bloodUnit.updateMany({
        where: { id: { in: availableUnits.map((unit: any) => unit.id) } },
        data: { status: BloodUnitStatus.ISSUED },
      });

      await tx.requestBloodUnit.createMany({
        data: availableUnits.map((unit: any) => ({
          requestId: request.id,
          bloodUnitId: unit.id,
        })),
      });

      return tx.bloodRequest.update({
        where: { id: request.id },
        data: {
          status: RequestStatus.FULFILLED,
          fulfilledDate: new Date(),
        },
        include: {
          hospital: true,
          allocations: { include: { bloodUnit: true } },
        },
      });
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actor.sub,
        action: "REQUEST_FULFILLED",
        entityType: "BloodRequest",
        entityId: requestId,
        description: `Blood request ${requestId} fulfilled with ${availableUnits.length} units.`,
      },
    });

    this.alertsGateway.emitRequestStatusChanged({
      requestId: updatedRequest.id,
      status: updatedRequest.status,
      hospitalId: updatedRequest.hospitalId,
    });

    this.alertsGateway.emitStockUpdated({
      action: "request-fulfilled",
      requestId: updatedRequest.id,
      locationId: updatedRequest.locationId,
      unitsIssued: availableUnits.length,
      bloodGroup: updatedRequest.bloodGroup,
      rhFactor: updatedRequest.rhFactor,
    });

    return updatedRequest;
  }

  private async findHospitalByUserId(userId: number) {
    const hospital = await this.prisma.hospital.findUnique({ where: { userId } });
    if (!hospital) {
      throw new NotFoundException("Hospital profile not found for this user.");
    }
    return hospital;
  }

  private async findRequest(requestId: number) {
    const request = await this.prisma.bloodRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException("Blood request not found.");
    }

    return request;
  }

  private async ensureAdmin(actor: Actor) {
    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException("Only admins can perform this action.");
    }
  }

  private async refreshExpiredUnits() {
    await this.prisma.bloodUnit.updateMany({
      where: {
        status: {
          in: [BloodUnitStatus.AVAILABLE, BloodUnitStatus.RESERVED],
        },
        expiryDate: { lt: new Date() },
      },
      data: { status: BloodUnitStatus.EXPIRED },
    });
  }
}
