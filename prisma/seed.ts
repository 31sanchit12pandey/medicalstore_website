import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEMO_MEDICINES,
  DEMO_PHARMACY_PROFILE,
} from "../src/lib/demo-data";

if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // .env may not exist when environment variables are injected directly
  }
}

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (
    process.env.ADMIN_EMAIL || "owner@example-pharmacy.in"
  ).toLowerCase();
  const adminName = process.env.ADMIN_NAME || "Pharmacy Owner";
  const adminPassword =
    process.env.ADMIN_PASSWORD || "ChangeMeStrongPassword123!";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  let adminUser = existingAdmin;
  if (!adminUser) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    adminUser = await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: "OWNER",
      },
    });
    console.log(`Created initial admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  const existingProfile = await prisma.pharmacyProfile.findUnique({
    where: { id: "default" },
  });

  if (!existingProfile) {
    await prisma.pharmacyProfile.create({
      data: {
        ...DEMO_PHARMACY_PROFILE,
        servicesJson:
          DEMO_PHARMACY_PROFILE.servicesJson as unknown as Prisma.InputJsonValue,
        openingHoursJson:
          DEMO_PHARMACY_PROFILE.openingHoursJson as unknown as Prisma.InputJsonValue,
      },
    });
    console.log("Created default demo pharmacy profile.");
  } else {
    console.log("Pharmacy profile already exists; skipping profile overwrite.");
  }

  const existingDemoCount = await prisma.medicine.count({
    where: { isDemoData: true },
  });

  if (existingDemoCount === 0) {
    const stockDate =
      existingProfile?.lastStockPublishedAt ??
      DEMO_PHARMACY_PROFILE.lastStockPublishedAt;

    await prisma.medicine.createMany({
      data: DEMO_MEDICINES.map((med) => ({
        medicineName: med.medicineName,
        brandName: med.brandName,
        genericName: med.genericName,
        manufacturer: med.manufacturer,
        strength: med.strength,
        dosageForm: med.dosageForm,
        packSize: med.packSize,
        availabilityStatus: med.availabilityStatus,
        ptrPrice: med.ptrPrice,
        ptcPrice: med.ptcPrice,
        isPublic: true,
        isDemoData: true,
        lastStockUpdatedAt: stockDate,
      })),
    });

    const inStockCount = DEMO_MEDICINES.filter(
      (m) => m.availabilityStatus === "IN_STOCK"
    ).length;
    const limitedCount = DEMO_MEDICINES.filter(
      (m) => m.availabilityStatus === "LIMITED_AVAILABILITY"
    ).length;
    const unavailableCount = DEMO_MEDICINES.filter(
      (m) => m.availabilityStatus === "CURRENTLY_UNAVAILABLE"
    ).length;

    await prisma.stockDisclosureLog.create({
      data: {
        publishedAt: stockDate,
        updatedByUserId: adminUser.id,
        updatedByName: `${adminUser.name} (Demo Seed)`,
        totalMedicines: DEMO_MEDICINES.length,
        inStockCount,
        limitedCount,
        unavailableCount,
        notes: "Initial synthetic demo stock disclosure for preview.",
        isDemoData: true,
      },
    });

    console.log(`Seeded ${DEMO_MEDICINES.length} clearly labelled demo medicines.`);
  }
}

main()
  .catch((err) => {
    console.error("Database seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
