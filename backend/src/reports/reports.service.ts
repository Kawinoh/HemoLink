import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { BloodUnitStatus } from "../common/enums/domain.enums";

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async stockSummary() {
    const grouped = await this.prisma.bloodUnit.groupBy({
      by: ["bloodGroup", "rhFactor", "locationId", "status"],
      _sum: { quantity: true },
      _count: { id: true },
    });

    return grouped;
  }

  async donationSummary(days = 90) {
    const start = new Date();
    start.setDate(start.getDate() - days);

    const records = await this.prisma.donationRecord.findMany({
      where: {
        donationDate: {
          gte: start,
        },
      },
      include: {
        donor: {
          include: {
            location: true,
            user: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: { donationDate: "desc" },
    });

    return {
      days,
      totalDonations: records.length,
      records,
    };
  }

  async requestSummary() {
    const byStatus = await this.prisma.bloodRequest.groupBy({
      by: ["status"],
      _count: { id: true },
    });

    const byPriority = await this.prisma.bloodRequest.groupBy({
      by: ["priority"],
      _count: { id: true },
    });

    return {
      byStatus,
      byPriority,
    };
  }

  async expirySummary(days = 14) {
    const now = new Date();
    const upcoming = new Date();
    upcoming.setDate(upcoming.getDate() + days);

    const expiringSoon = await this.prisma.bloodUnit.findMany({
      where: {
        status: {
          in: [BloodUnitStatus.AVAILABLE, BloodUnitStatus.RESERVED],
        },
        expiryDate: {
          gte: now,
          lte: upcoming,
        },
      },
      include: {
        location: true,
      },
      orderBy: { expiryDate: "asc" },
    });

    const expired = await this.prisma.bloodUnit.findMany({
      where: {
        status: BloodUnitStatus.EXPIRED,
      },
      include: {
        location: true,
      },
      orderBy: { expiryDate: "desc" },
    });

    return {
      windowDays: days,
      expiringSoonCount: expiringSoon.length,
      expiredCount: expired.length,
      expiringSoon,
      expired,
    };
  }
}
