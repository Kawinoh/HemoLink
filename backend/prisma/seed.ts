import * as bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import {
  AlertPriority,
  AlertStatus,
  BloodGroup,
  BloodUnitStatus,
  EntityStatus,
  RequestPriority,
  RequestStatus,
  RhFactor,
  Role,
} from "../src/common/enums/domain.enums";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const [nairobi, mombasa] = await Promise.all([
    prisma.location.upsert({
      where: { name: "Nairobi Central Blood Bank" },
      update: {},
      create: {
        name: "Nairobi Central Blood Bank",
        address: "Kenyatta Avenue, Nairobi",
        contactInfo: "+254700000001",
        status: EntityStatus.ACTIVE,
      },
    }),
    prisma.location.upsert({
      where: { name: "Mombasa Regional Blood Bank" },
      update: {},
      create: {
        name: "Mombasa Regional Blood Bank",
        address: "Moi Avenue, Mombasa",
        contactInfo: "+254700000002",
        status: EntityStatus.ACTIVE,
      },
    }),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@hemolink.org" },
    update: {},
    create: {
      fullName: "System Administrator",
      email: "admin@hemolink.org",
      phone: "+254700000100",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const donorUser = await prisma.user.upsert({
    where: { email: "donor@hemolink.org" },
    update: {},
    create: {
      fullName: "Jane Donor",
      email: "donor@hemolink.org",
      phone: "+254700000101",
      passwordHash,
      role: Role.DONOR,
    },
  });

  const donor = await prisma.donor.upsert({
    where: { userId: donorUser.id },
    update: {},
    create: {
      userId: donorUser.id,
      bloodGroup: BloodGroup.O,
      rhFactor: RhFactor.POSITIVE,
      dateOfBirth: new Date("1996-05-02"),
      gender: "Female",
      address: "Westlands, Nairobi",
      healthStatus: "Healthy",
      locationId: nairobi.id,
    },
  });

  const hospitalUser = await prisma.user.upsert({
    where: { email: "hospital@hemolink.org" },
    update: {},
    create: {
      fullName: "Nairobi Hospital Desk",
      email: "hospital@hemolink.org",
      phone: "+254700000102",
      passwordHash,
      role: Role.HOSPITAL,
    },
  });

  const hospital = await prisma.hospital.upsert({
    where: { userId: hospitalUser.id },
    update: {},
    create: {
      userId: hospitalUser.id,
      name: "Nairobi County Referral Hospital",
      email: "hospital@hemolink.org",
      phone: "+254700000102",
      address: "Upper Hill, Nairobi",
      locationId: nairobi.id,
      status: EntityStatus.ACTIVE,
    },
  });

  const bloodUnit = await prisma.bloodUnit.create({
    data: {
      donorId: donor.id,
      bloodGroup: BloodGroup.O,
      rhFactor: RhFactor.POSITIVE,
      quantity: 1,
      collectionDate: new Date(),
      expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 35),
      status: BloodUnitStatus.AVAILABLE,
      locationId: nairobi.id,
    },
  });

  await prisma.donationRecord.create({
    data: {
      donorId: donor.id,
      bloodUnitId: bloodUnit.id,
      donationDate: new Date(),
      remarks: "Routine donation",
    },
  });

  await prisma.bloodRequest.create({
    data: {
      hospitalId: hospital.id,
      requestedBy: hospitalUser.id,
      bloodGroup: BloodGroup.O,
      rhFactor: RhFactor.POSITIVE,
      quantity: 1,
      priority: RequestPriority.HIGH,
      status: RequestStatus.PENDING,
      locationId: nairobi.id,
      notes: "Emergency trauma case",
    },
  });

  await prisma.alert.create({
    data: {
      title: "Urgent O+ Requirement",
      message: "Critical O+ blood shortage at Nairobi branch.",
      bloodGroup: BloodGroup.O,
      priority: AlertPriority.CRITICAL,
      status: AlertStatus.ACTIVE,
      locationId: nairobi.id,
      createdBy: admin.id,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "SEED",
        entityType: "SYSTEM",
        description: "Initial seed data created.",
      },
      {
        userId: hospitalUser.id,
        action: "REQUEST_CREATED",
        entityType: "BloodRequest",
        description: "Hospital created initial blood request.",
      },
    ],
  });

  await prisma.location.update({
    where: { name: mombasa.name },
    data: { status: EntityStatus.ACTIVE },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
