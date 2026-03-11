import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateLocationDto } from "./dto/create-location.dto";
import { UpdateLocationDto } from "./dto/update-location.dto";

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.location.findMany({
      orderBy: { name: "asc" },
    });
  }

  findOne(id: number) {
    return this.prisma.location.findUnique({ where: { id } });
  }

  async create(dto: CreateLocationDto, actorId: number) {
    const location = await this.prisma.location.create({
      data: dto,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "LOCATION_CREATED",
        entityType: "Location",
        entityId: location.id,
        description: `Location ${location.name} created.`,
      },
    });

    return location;
  }

  async update(id: number, dto: UpdateLocationDto, actorId: number) {
    const existing = await this.prisma.location.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Location not found.");
    }

    const location = await this.prisma.location.update({
      where: { id },
      data: dto,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "LOCATION_UPDATED",
        entityType: "Location",
        entityId: location.id,
        description: `Location ${location.name} updated.`,
      },
    });

    return location;
  }
}
