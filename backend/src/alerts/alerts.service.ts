import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AlertsGateway } from "../sockets/alerts.gateway";
import { AlertStatus } from "../common/enums/domain.enums";
import { CreateAlertDto } from "./dto/create-alert.dto";
import { ListAlertDto } from "./dto/list-alert.dto";
import { UpdateAlertDto } from "./dto/update-alert.dto";

@Injectable()
export class AlertsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly alertsGateway: AlertsGateway,
  ) {}

  findAll(filters: ListAlertDto) {
    return this.prisma.alert.findMany({
      where: {
        status: filters.status,
        priority: filters.priority,
        bloodGroup: filters.bloodGroup,
        locationId: filters.locationId,
      },
      include: {
        location: true,
        creator: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  active() {
    return this.prisma.alert.findMany({
      where: { status: AlertStatus.ACTIVE },
      include: {
        location: true,
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });
  }

  async create(dto: CreateAlertDto, actorId: number) {
    const alert = await this.prisma.alert.create({
      data: {
        ...dto,
        createdBy: actorId,
      },
      include: {
        location: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "ALERT_CREATED",
        entityType: "Alert",
        entityId: alert.id,
        description: `Alert ${alert.id} created.`,
      },
    });

    this.alertsGateway.emitAlertCreated(alert);

    return alert;
  }

  async update(id: number, dto: UpdateAlertDto, actorId: number) {
    const existing = await this.prisma.alert.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Alert not found.");
    }

    const alert = await this.prisma.alert.update({
      where: { id },
      data: dto,
      include: {
        location: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "ALERT_UPDATED",
        entityType: "Alert",
        entityId: alert.id,
        description: `Alert ${alert.id} updated.`,
      },
    });

    this.alertsGateway.emitRequestStatusChanged({
      entity: "alert",
      alertId: alert.id,
      status: alert.status,
    });

    return alert;
  }
}
