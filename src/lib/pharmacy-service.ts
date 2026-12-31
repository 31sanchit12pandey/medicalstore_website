import { AvailabilityStatus, Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import {
  getStockFreshness,
  normalizeSiteUrl,
  parseOpeningHours,
  parseServices,
} from "./compliance";

export async function getOrCreatePharmacyProfile() {
  let profile = await prisma.pharmacyProfile.findUnique({
    where: { id: "default" },
  });

  if (!profile) {
    profile = await prisma.pharmacyProfile.create({
      data: {
        id: "default",
        isDemoMode: false,
        pharmacyName: "Pharmacy Profile Not Configured",
        state: "Uttar Pradesh",
        openingHoursJson: parseOpeningHours([]) as unknown as Prisma.InputJsonValue,
        servicesJson: [],
      },
    });
  }

  return profile;
}

export async function getSafeLayoutProfile() {
  try {
    return await getOrCreatePharmacyProfile();
  } catch {
    return {
      pharmacyName: "Registered Medical Store",
      tagline: "",
      city: "",
      locality: "",
      state: "Uttar Pradesh",
      publicSiteUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
      googleSiteVerification: "",
      googleAnalyticsId: "",
      updatedAt: new Date(),
    };
  }
}

export interface SerializedMedicine {
  id: string;
  medicineName: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  availabilityStatus: AvailabilityStatus;
  ptrPrice: string | null;
  ptcPrice: string | null;
  isPublic: boolean;
  lastStockUpdatedAt: string;
}

export async function getPublicMedicines(options?: {
  query?: string;
  status?: AvailabilityStatus | "ALL";
  limit?: number;
  offset?: number;
}) {
  const profile = await getOrCreatePharmacyProfile();
  const showPrices =
    profile.isHospitalPharmacy && profile.enableHospitalPriceDisclosure;

  const q = options?.query?.trim() ?? "";
  const status = options?.status;
  const limit = Math.min(Math.max(options?.limit ?? 100, 1), 500);
  const offset = Math.max(options?.offset ?? 0, 0);

  const where: Prisma.MedicineWhereInput = {
    isPublic: true,
    isDemoData: profile.isDemoMode,
    ...(status && status !== "ALL" ? { availabilityStatus: status } : {}),
    ...(q
      ? {
          OR: [
            { medicineName: { contains: q, mode: "insensitive" } },
            { brandName: { contains: q, mode: "insensitive" } },
            { genericName: { contains: q, mode: "insensitive" } },
            { manufacturer: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total, counts] = await Promise.all([
    prisma.medicine.findMany({
      where,
      orderBy: [{ availabilityStatus: "asc" }, { medicineName: "asc" }],
      take: limit,
      skip: offset,
    }),
    prisma.medicine.count({ where }),
    prisma.medicine.groupBy({
      by: ["availabilityStatus"],
      where: {
        isPublic: true,
        isDemoData: profile.isDemoMode,
      },
      _count: { _all: true },
    }),
  ]);

  const statusCounts = {
    totalPublic: 0,
    inStock: 0,
    limited: 0,
    unavailable: 0,
  };

  for (const row of counts) {
    statusCounts.totalPublic += row._count._all;
    if (row.availabilityStatus === "IN_STOCK") {
      statusCounts.inStock = row._count._all;
    } else if (row.availabilityStatus === "LIMITED_AVAILABILITY") {
      statusCounts.limited = row._count._all;
    } else if (row.availabilityStatus === "CURRENTLY_UNAVAILABLE") {
      statusCounts.unavailable = row._count._all;
    }
  }

  const serialized: SerializedMedicine[] = items.map((m) => ({
    id: m.id,
    medicineName: m.medicineName,
    brandName: m.brandName,
    genericName: m.genericName,
    manufacturer: m.manufacturer,
    strength: m.strength,
    dosageForm: m.dosageForm,
    packSize: m.packSize,
    availabilityStatus: m.availabilityStatus,
    ptrPrice: showPrices && m.ptrPrice !== null ? m.ptrPrice.toFixed(2) : null,
    ptcPrice: showPrices && m.ptcPrice !== null ? m.ptcPrice.toFixed(2) : null,
    isPublic: m.isPublic,
    lastStockUpdatedAt: m.lastStockUpdatedAt.toISOString(),
  }));

  return {
    medicines: serialized,
    total,
    statusCounts,
    hospitalPricingEnabled: showPrices,
    freshness: getStockFreshness(
      profile.lastStockPublishedAt,
      profile.stockUpdateFrequencyDays
    ),
  };
}

export async function getPublicSiteData() {
  const profile = await getOrCreatePharmacyProfile();
  const [medicineResult, disclosures] = await Promise.all([
    getPublicMedicines({ limit: 100 }),
    prisma.stockDisclosureLog.findMany({
      where: { isDemoData: profile.isDemoMode },
      orderBy: { publishedAt: "desc" },
      take: 8,
      select: {
        id: true,
        publishedAt: true,
        updatedByName: true,
        totalMedicines: true,
        inStockCount: true,
        limitedCount: true,
        unavailableCount: true,
        notes: true,
      },
    }),
  ]);

  return {
    profile: {
      ...profile,
      services: parseServices(profile.servicesJson),
      openingHours: parseOpeningHours(profile.openingHoursJson),
      resolvedSiteUrl: normalizeSiteUrl(
        profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
      ),
    },
    ...medicineResult,
    disclosures: disclosures.map((d) => ({
      ...d,
      publishedAt: d.publishedAt.toISOString(),
    })),
  };
}
