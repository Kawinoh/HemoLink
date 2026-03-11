import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Role } from "../common/enums/domain.enums";
import { CreateDonorDto } from "./dto/create-donor.dto";
import { SearchDonorDto } from "./dto/search-donor.dto";
import { UpdateDonorDto } from "./dto/update-donor.dto";

@Injectable()
export class DonorsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(filters: SearchDonorDto) {
    return this.prisma.donor.findMany({
      where: {
        bloodGroup: filters.bloodGroup,
        rhFactor: filters.rhFactor,
        eligibilityStatus: filters.eligibilityStatus,
        locationId: filters.locationId,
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

  async findById(id: number) {
    const donor = await this.prisma.donor.findUnique({
      where: { id },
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
    });

    if (!donor) {
      throw new NotFoundException("Donor not found.");
    }

    return donor;
  }

  async findByUserId(userId: number) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            status: true,
          },
        },
        location: true,
      },
    });

    if (!donor) {
      throw new NotFoundException("Donor profile not found.");
    }

    const intervalDays = Number(process.env.DONATION_INTERVAL_DAYS ?? 90);
    const eligibility = this.computeEligibility(donor.lastDonationDate, intervalDays);

    return {
      ...donor,
      computedEligibility: eligibility,
      donationIntervalDays: intervalDays,
    };
  }

  async create(dto: CreateDonorDto, actorId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) {
      throw new NotFoundException("User not found.");
    }

    const existing = await this.prisma.donor.findUnique({
      where: { userId: dto.userId },
    });
    if (existing) {
      throw new BadRequestException("Donor profile already exists for this user.");
    }

    const donor = await this.prisma.donor.create({
      data: {
        ...dto,
        dateOfBirth: new Date(dto.dateOfBirth),
        lastDonationDate: dto.lastDonationDate ? new Date(dto.lastDonationDate) : null,
      },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
    });

    if (user.role !== Role.DONOR) {
      await this.prisma.user.update({
        where: { id: dto.userId },
        data: { role: Role.DONOR },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "DONOR_CREATED",
        entityType: "Donor",
        entityId: donor.id,
        description: `Donor profile created for user ${dto.userId}.`,
      },
    });

    return donor;
  }

  async update(id: number, dto: UpdateDonorDto, actorId: number) {
    await this.ensureDonorExists(id);

    const donor = await this.prisma.donor.update({
      where: { id },
      data: {
        ...dto,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        lastDonationDate: dto.lastDonationDate
          ? new Date(dto.lastDonationDate)
          : undefined,
      },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true, role: true },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: "DONOR_UPDATED",
        entityType: "Donor",
        entityId: donor.id,
        description: "Donor profile updated.",
      },
    });

    return donor;
  }

  async updateSelf(userId: number, dto: UpdateDonorDto, actorId: number) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      select: { id: true, userId: true },
    });

    if (!donor) {
      throw new NotFoundException("Donor profile not found.");
    }

    if (userId !== actorId) {
      throw new ForbiddenException("You can only update your own donor profile.");
    }

    return this.update(donor.id, dto, actorId);
  }

  async history(donorId: number) {
    await this.ensureDonorExists(donorId);

    return this.prisma.donationRecord.findMany({
      where: { donorId },
      include: {
        bloodUnit: true,
      },
      orderBy: { donationDate: "desc" },
    });
  }

  private async ensureDonorExists(id: number) {
    const exists = await this.prisma.donor.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException("Donor not found.");
    }
  }

  private computeEligibility(lastDonationDate: Date | null, intervalDays: number) {
    if (!lastDonationDate) {
      return {
        status: "ELIGIBLE",
        nextEligibleDate: null,
      };
    }

    const nextEligibleDate = new Date(lastDonationDate);
    nextEligibleDate.setDate(nextEligibleDate.getDate() + intervalDays);
    const isEligible = nextEligibleDate <= new Date();

    return {
      status: isEligible ? "ELIGIBLE" : "TEMPORARILY_INELIGIBLE",
      nextEligibleDate,
    };
  }
}
