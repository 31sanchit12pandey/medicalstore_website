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
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Owner Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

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
  const compliance = evaluateComplianceReadiness(profile, publicMedicineCount);
  const freshness = getStockFreshness(
    profile.lastStockPublishedAt,
    profile.stockUpdateFrequencyDays
  );

  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

  const initial: AdminInitialPayload = {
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

  return <AdminDashboardClient initial={initial} />;
}
