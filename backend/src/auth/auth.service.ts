import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import {
  BloodGroup,
  EntityStatus,
  RhFactor,
  Role,
} from "../common/enums/domain.enums";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existing) {
      throw new BadRequestException("Email already registered.");
    }

    const role = dto.role ?? Role.DONOR;
    if (role === Role.ADMIN) {
      throw new BadRequestException("Admin accounts cannot be self-registered.");
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        passwordHash,
        role,
        phone: dto.phone,
      },
    });

    if (role === Role.DONOR) {
      await this.prisma.donor.create({
        data: {
          userId: user.id,
          bloodGroup: BloodGroup.O,
          rhFactor: RhFactor.POSITIVE,
          dateOfBirth: new Date("2000-01-01"),
          gender: "Not set",
          address: "Please update profile address.",
          healthStatus: "Pending health declaration",
        },
      });
    }

    if (role === Role.HOSPITAL) {
      let location = await this.prisma.location.findFirst({
        orderBy: { id: "asc" },
      });

      if (!location) {
        location = await this.prisma.location.create({
          data: {
            name: "Default HemoLink Location",
            address: "Update location details",
            contactInfo: dto.phone ?? null,
            status: EntityStatus.ACTIVE,
          },
        });
      }

      await this.prisma.hospital.create({
        data: {
          userId: user.id,
          name: `${dto.fullName} Facility`,
          email: user.email,
          phone: dto.phone ?? "Not provided",
          address: "Please update hospital address.",
          locationId: location.id,
          status: EntityStatus.ACTIVE,
        },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "REGISTER",
        entityType: "User",
        entityId: user.id,
        description: `New ${role} account registered.`,
      },
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return this.buildAuthResponse(user);
  }

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        donor: true,
        hospital: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("User profile not found.");
    }

    return user;
  }

  private buildAuthResponse(user: {
    id: number;
    fullName: string;
    email: string;
    role: Role;
    phone: string | null;
  }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
    };
  }
}
