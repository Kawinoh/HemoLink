import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Role } from "../common/enums/domain.enums";
import { CreateHospitalDto } from "./dto/create-hospital.dto";
import { SearchHospitalDto } from "./dto/search-hospital.dto";
import { UpdateHospitalDto } from "./dto/update-hospital.dto";

@Injectable()
export class HospitalsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(filters: SearchHospitalDto) {
    return this.prisma.hospital.findMany({
      where: {
        locationId: filters.locationId,
        status: filters.status,
        name: filters.name
          ? {
              contains: filters.name,
            }
          : undefined,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        location: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: number) {
    const hospital = await this.prisma.hospital.findUnique({
      where: { id },
      include: {
        location: true,
        requests: {
          orderBy: { requestDate: "desc" },
          take: 10,
        },
      },
    });

    if (!hospital) {
      throw new NotFoundException("Hospital not found.");
    }

    return hospital;
  }

  async findByUserId(userId: number) {
    const hospital = await this.prisma.hospital.findUnique({
      where: { userId },
      include: {
        location: true,
      },
    });

    if (!hospital) {
      throw new NotFoundException("Hospital profile not found.");
    }

    return hospital;
  }

  async create(dto: CreateHospitalDto, actorId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) {
      throw new NotFoundException("User not found.");
    }

    const existing = await this.prisma.hospital.findUnique({
      where: { userId: dto.userId },
    });

    if (existing) {
      throw new BadRequestException("Hospital profile already exists for this user.");
    }

    const hospital = await this.prisma.hospital.create({
      data: {
        ...dto,
        email: dto.email.toLowerCase(),
      },
      include: {
        location: true,
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
    });

    if (user.role !== Role.HOSPITAL) {
      await this.prisma.user.update({
        where: { id: dto.userId },
        data: { role: Role.HOSPITAL },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "HOSPITAL_CREATED",
        entityType: "Hospital",
        entityId: hospital.id,
        description: `Hospital profile ${hospital.name} created.`,
      },
    });

    return hospital;
  }

  async update(id: number, dto: UpdateHospitalDto, actorId: number) {
    const existing = await this.prisma.hospital.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Hospital not found.");
    }

    const hospital = await this.prisma.hospital.update({
      where: { id },
      data: {
        ...dto,
        email: dto.email?.toLowerCase(),
      },
      include: { location: true },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "HOSPITAL_UPDATED",
        entityType: "Hospital",
        entityId: hospital.id,
        description: `Hospital ${hospital.name} updated.`,
      },
    });

    return hospital;
  }

  async updateByUserId(userId: number, dto: UpdateHospitalDto, actorId: number) {
    const hospital = await this.findByUserId(userId);
    return this.update(hospital.id, dto, actorId);
  }

  async requestHistory(userId: number) {
    const hospital = await this.findByUserId(userId);

    return this.prisma.bloodRequest.findMany({
      where: { hospitalId: hospital.id },
      include: {
        allocations: {
          include: {
            bloodUnit: true,
          },
        },
      },
      orderBy: { requestDate: "desc" },
    });
  }
}
