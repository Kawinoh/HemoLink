import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { BloodUnitStatus } from "../common/enums/domain.enums";
import { AlertsGateway } from "../sockets/alerts.gateway";
import { AvailabilityQueryDto } from "./dto/availability-query.dto";
import { CreateBloodUnitDto } from "./dto/create-blood-unit.dto";
import { ExpiringQueryDto } from "./dto/expiring-query.dto";
import { ListBloodUnitDto } from "./dto/list-blood-unit.dto";
import { UpdateBloodUnitDto } from "./dto/update-blood-unit.dto";

@Injectable()
export class BloodUnitsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly alertsGateway: AlertsGateway,
  ) {}

  async findAll(query: ListBloodUnitDto) {
    await this.refreshExpiredUnits();

    return this.prisma.bloodUnit.findMany({
      where: {
        bloodGroup: query.bloodGroup,
        rhFactor: query.rhFactor,
        status: query.status,
        locationId: query.locationId,
      },
      include: {
        donor: {
          include: {
            user: {
              select: {
                fullName: true,
                phone: true,
              },
            },
          },
        },
        location: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(dto: CreateBloodUnitDto, actorId: number) {
    if (new Date(dto.expiryDate) <= new Date(dto.collectionDate)) {
      throw new BadRequestException("Expiry date must be after collection date.");
    }

    const donor = await this.prisma.donor.findUnique({
      where: { id: dto.donorId },
    });
    if (!donor) {
      throw new NotFoundException("Donor not found.");
    }

    const unit = await this.prisma.$transaction(async (tx) => {
      const created = await tx.bloodUnit.create({
        data: {
          ...dto,
          collectionDate: new Date(dto.collectionDate),
          expiryDate: new Date(dto.expiryDate),
        },
      });

      await tx.donationRecord.create({
        data: {
          donorId: dto.donorId,
          bloodUnitId: created.id,
          donationDate: new Date(dto.collectionDate),
          remarks: "Donation recorded via stock intake.",
        },
      });

      await tx.donor.update({
        where: { id: dto.donorId },
        data: { lastDonationDate: new Date(dto.collectionDate) },
      });

      return created;
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "BLOOD_UNIT_CREATED",
        entityType: "BloodUnit",
        entityId: unit.id,
        description: "New blood unit added to stock.",
      },
    });

    this.alertsGateway.emitStockUpdated({
      locationId: unit.locationId,
      bloodGroup: unit.bloodGroup,
      rhFactor: unit.rhFactor,
      action: "created",
      bloodUnitId: unit.id,
    });

    return unit;
  }

  async update(id: number, dto: UpdateBloodUnitDto, actorId: number) {
    const existing = await this.prisma.bloodUnit.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Blood unit not found.");
    }

    const unit = await this.prisma.bloodUnit.update({
      where: { id },
      data: {
        ...dto,
        collectionDate: dto.collectionDate ? new Date(dto.collectionDate) : undefined,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "BLOOD_UNIT_UPDATED",
        entityType: "BloodUnit",
        entityId: unit.id,
        description: "Blood unit updated.",
      },
    });

    this.alertsGateway.emitStockUpdated({
      locationId: unit.locationId,
      bloodGroup: unit.bloodGroup,
      rhFactor: unit.rhFactor,
      action: "updated",
      bloodUnitId: unit.id,
      status: unit.status,
    });

    return unit;
  }

  async availability(query: AvailabilityQueryDto) {
    await this.refreshExpiredUnits();

    const where = {
      status: BloodUnitStatus.AVAILABLE,
      expiryDate: { gt: new Date() },
      bloodGroup: query.bloodGroup,
      rhFactor: query.rhFactor,
      locationId: query.locationId,
    };

    const grouped = await this.prisma.bloodUnit.groupBy({
      by: ["bloodGroup", "rhFactor", "locationId"],
      where,
      _sum: {
        quantity: true,
      },
      _count: {
        id: true,
      },
    });

    return grouped;
  }

  async expiringSoon(query: ExpiringQueryDto) {
    const days = query.days ?? 7;
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + days);

    const units = await this.prisma.bloodUnit.findMany({
      where: {
        status: {
          in: [BloodUnitStatus.AVAILABLE, BloodUnitStatus.RESERVED],
        },
        expiryDate: {
          gte: start,
          lte: end,
        },
      },
      include: {
        donor: {
          include: {
            user: {
              select: {
                fullName: true,
              },
            },
          },
        },
        location: true,
      },
      orderBy: { expiryDate: "asc" },
    });

    if (units.length > 0) {
      this.alertsGateway.emitBloodUnitExpiring({
        count: units.length,
        days,
        at: new Date().toISOString(),
      });
    }

    return units;
  }

  async refreshExpiredUnits() {
    const result = await this.prisma.bloodUnit.updateMany({
      where: {
        expiryDate: { lt: new Date() },
        status: {
          in: [BloodUnitStatus.AVAILABLE, BloodUnitStatus.RESERVED],
        },
      },
      data: {
        status: BloodUnitStatus.EXPIRED,
      },
    });

    if (result.count > 0) {
      this.alertsGateway.emitStockUpdated({
        action: "expired-refresh",
        count: result.count,
      });
    }
  }
}
