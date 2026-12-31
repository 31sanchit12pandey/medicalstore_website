import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type { AdminInitialPayload } from "@/components/admin/types";
import { getAdminSession } from "@/lib/auth";
import {
  evaluateComplianceReadiness,
  getStockFreshness,
  parseOpeningHours,
  parseServices,
} from "@/lib/compliance";
import { DEMO_MEDICINES, DEMO_PHARMACY_PROFILE } from "@/lib/demo-data";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import type { PharmacyProfile, Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Owner Dashboard",
  robots: { index: false, follow: false },
};

function buildDemoAdminPayload(
  session: NonNullable<Awaited<ReturnType<typeof getAdminSession>>>
): AdminInitialPayload {
  const demoProfile: PharmacyProfile = {
    ...DEMO_PHARMACY_PROFILE,
    servicesJson:
      DEMO_PHARMACY_PROFILE.servicesJson as unknown as Prisma.JsonValue,
    openingHoursJson:
      DEMO_PHARMACY_PROFILE.openingHoursJson as unknown as Prisma.JsonValue,
    updatedAt: new Date(),
  };

  const stockIso = DEMO_PHARMACY_PROFILE.lastStockPublishedAt.toISOString();
  const medicines = DEMO_MEDICINES.map((m, idx) => ({
    id: `demo-med-${idx + 1}`,
    medicineName: m.medicineName,
    brandName: m.brandName,
    genericName: m.genericName,
    manufacturer: m.manufacturer,
    strength: m.strength,
    dosageForm: m.dosageForm,
    packSize: m.packSize,
    availabilityStatus: m.availabilityStatus,
    ptrPrice: m.ptrPrice,
    ptcPrice: m.ptcPrice,
    isPublic: true,
    isDemoData: true,
    lastStockUpdatedAt: stockIso,
  }));

  const inStockCount = medicines.filter(
    (m) => m.availabilityStatus === "IN_STOCK"
  ).length;
  const limitedCount = medicines.filter(
    (m) => m.availabilityStatus === "LIMITED_AVAILABILITY"
  ).length;
  const unavailableCount = medicines.filter(
    (m) => m.availabilityStatus === "CURRENTLY_UNAVAILABLE"
  ).length;

  return {
    databaseConfigured: false,
    user: session,
    profile: {
      ...demoProfile,
      lastStockPublishedAt: stockIso,
      services: parseServices(demoProfile.servicesJson),
      openingHours: parseOpeningHours(demoProfile.openingHoursJson),
    },
    medicines,
    counts: {
      publicMedicineCount: medicines.length,
      totalMedicineCount: medicines.length,
      unreadInquiriesCount: 0,
    },
    compliance: evaluateComplianceReadiness(demoProfile, medicines.length),
    freshness: getStockFreshness(
      demoProfile.lastStockPublishedAt,
      demoProfile.stockUpdateFrequencyDays
    ),
    cloudinaryConfigured: false,
    stockLogs: [
      {
        id: "demo-stock-log-1",
        publishedAt: stockIso,
        updatedByName: "Pharmacy Owner (Demo)",
        totalMedicines: medicines.length,
        inStockCount,
        limitedCount,
        unavailableCount,
        notes: "Built-in demo stock disclosure preview.",
      },
    ],
    auditLogs: [
      {
        id: "demo-audit-1",
        actorName: "Pharmacy Owner (Demo)",
        action: "DEMO_PREVIEW",
        section: "overview",
        summary: "Viewing read-only Admin Dashboard in Demo Preview mode.",
        createdAt: new Date().toISOString(),
      },
    ],
    inquiries: [],
  };
}

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  if (!isDatabaseConfigured()) {
    return <AdminDashboardClient initial={buildDemoAdminPayload(session)} />;
  }

  let initial: AdminInitialPayload;
  try {
    const profile = await getOrCreatePharmacyProfile();

    const [medicines, stockLogs, auditLogs, inquiries, unreadInquiriesCount] =
      await Promise.all([
        prisma.medicine.findMany({
          where: { isDemoData: profile.isDemoMode },
          orderBy: [{ medicineName: "asc" }],
        }),
        prisma.stockDisclosureLog.findMany({
          where: { isDemoData: profile.isDemoMode },
          orderBy: { publishedAt: "desc" },
          take: 20,
        }),
        prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 40,
        }),
        prisma.contactInquiry.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
        prisma.contactInquiry.count({ where: { isRead: false } }),
      ]);

    const publicMedicineCount = medicines.filter((m) => m.isPublic).length;
    const compliance = evaluateComplianceReadiness(
      profile,
      publicMedicineCount
    );
    const freshness = getStockFreshness(
      profile.lastStockPublishedAt,
      profile.stockUpdateFrequencyDays
    );

    const cloudinaryConfigured = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );

    initial = {
      databaseConfigured: true,
      user: session,
      profile: {
        ...profile,
        lastStockPublishedAt: profile.lastStockPublishedAt
          ? profile.lastStockPublishedAt.toISOString()
          : null,
        services: parseServices(profile.servicesJson),
        openingHours: parseOpeningHours(profile.openingHoursJson),
      },
      medicines: medicines.map((m) => ({
        ...m,
        ptrPrice: m.ptrPrice !== null ? m.ptrPrice.toFixed(2) : null,
        ptcPrice: m.ptcPrice !== null ? m.ptcPrice.toFixed(2) : null,
        lastStockUpdatedAt: m.lastStockUpdatedAt.toISOString(),
      })),
      counts: {
        publicMedicineCount,
        totalMedicineCount: medicines.length,
        unreadInquiriesCount,
      },
      compliance,
      freshness,
      cloudinaryConfigured,
      stockLogs: stockLogs.map((l) => ({
        id: l.id,
        publishedAt: l.publishedAt.toISOString(),
        updatedByName: l.updatedByName,
        totalMedicines: l.totalMedicines,
        inStockCount: l.inStockCount,
        limitedCount: l.limitedCount,
        unavailableCount: l.unavailableCount,
        notes: l.notes,
      })),
      auditLogs: auditLogs.map((a) => ({
        id: a.id,
        actorName: a.actorName,
        action: a.action,
        section: a.section,
        summary: a.summary,
        createdAt: a.createdAt.toISOString(),
      })),
      inquiries: inquiries.map((inq) => ({
        ...inq,
        createdAt: inq.createdAt.toISOString(),
      })),
    };
  } catch {
    initial = buildDemoAdminPayload(session);
  }

  return <AdminDashboardClient initial={initial} />;
}
