import { AvailabilityStatus, PharmacyProfile, Prisma } from "@prisma/client";
import {
  getStockFreshness,
  normalizeSiteUrl,
  parseOpeningHours,
  parseServices,
} from "./compliance";
import { DEMO_MEDICINES, DEMO_PHARMACY_PROFILE } from "./demo-data";
import { isDatabaseConfigured, prisma } from "./prisma";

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

function getDemoProfileFallback(): PharmacyProfile {
  return {
    ...DEMO_PHARMACY_PROFILE,
    servicesJson:
      DEMO_PHARMACY_PROFILE.servicesJson as unknown as Prisma.JsonValue,
    openingHoursJson:
      DEMO_PHARMACY_PROFILE.openingHoursJson as unknown as Prisma.JsonValue,
    updatedAt: new Date(),
  };
}

function getDemoMedicinesFallback(options?: {
  query?: string;
  status?: AvailabilityStatus | "ALL";
  limit?: number;
  offset?: number;
}) {
  const q = options?.query?.trim().toLowerCase() ?? "";
  const status = options?.status;
  const limit = Math.min(Math.max(options?.limit ?? 100, 1), 500);
  const offset = Math.max(options?.offset ?? 0, 0);
  const stockIso = DEMO_PHARMACY_PROFILE.lastStockPublishedAt.toISOString();

  const statusCounts = {
    totalPublic: DEMO_MEDICINES.length,
    inStock: DEMO_MEDICINES.filter((m) => m.availabilityStatus === "IN_STOCK")
      .length,
    limited: DEMO_MEDICINES.filter(
      (m) => m.availabilityStatus === "LIMITED_AVAILABILITY"
    ).length,
    unavailable: DEMO_MEDICINES.filter(
      (m) => m.availabilityStatus === "CURRENTLY_UNAVAILABLE"
    ).length,
  };

  const filtered = DEMO_MEDICINES.filter((m) => {
    if (status && status !== "ALL" && m.availabilityStatus !== status) {
      return false;
    }
    if (!q) return true;
    return (
      m.medicineName.toLowerCase().includes(q) ||
      m.brandName.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.manufacturer.toLowerCase().includes(q)
    );
  });

  const sliced: SerializedMedicine[] = filtered
    .slice(offset, offset + limit)
    .map((m, idx) => ({
      id: `demo-med-${idx + 1}`,
      medicineName: m.medicineName,
      brandName: m.brandName,
      genericName: m.genericName,
      manufacturer: m.manufacturer,
      strength: m.strength,
      dosageForm: m.dosageForm,
      packSize: m.packSize,
      availabilityStatus: m.availabilityStatus,
      ptrPrice: null,
      ptcPrice: null,
      isPublic: true,
      lastStockUpdatedAt: stockIso,
    }));

  return {
    medicines: sliced,
    total: filtered.length,
    statusCounts,
    hospitalPricingEnabled: false,
    freshness: getStockFreshness(
      DEMO_PHARMACY_PROFILE.lastStockPublishedAt,
      DEMO_PHARMACY_PROFILE.stockUpdateFrequencyDays
    ),
  };
}

export async function getOrCreatePharmacyProfile(): Promise<PharmacyProfile> {
  if (!isDatabaseConfigured()) {
    return getDemoProfileFallback();
  }

  try {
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
          openingHoursJson:
            parseOpeningHours([]) as unknown as Prisma.InputJsonValue,
          servicesJson: [],
        },
      });
    }

    return profile;
  } catch (error) {
    console.warn(
      "Database unavailable; serving Demo Mode fallback profile.",
      error
    );
    return getDemoProfileFallback();
  }
}

export async function getSafeLayoutProfile() {
  if (!isDatabaseConfigured()) {
    return getDemoProfileFallback();
  }

  try {
    return await getOrCreatePharmacyProfile();
  } catch {
    return getDemoProfileFallback();
  }
}

export async function getPublicMedicines(options?: {
  query?: string;
  status?: AvailabilityStatus | "ALL";
  limit?: number;
  offset?: number;
}) {
  if (!isDatabaseConfigured()) {
    return getDemoMedicinesFallback(options);
  }

  try {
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
      ptrPrice:
        showPrices && m.ptrPrice !== null ? m.ptrPrice.toFixed(2) : null,
      ptcPrice:
        showPrices && m.ptcPrice !== null ? m.ptcPrice.toFixed(2) : null,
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
  } catch (error) {
    console.warn(
      "Database query failed; serving Demo Mode fallback medicines.",
      error
    );
    return getDemoMedicinesFallback(options);
  }
}

export async function getPublicSiteData() {
  if (!isDatabaseConfigured()) {
    const profile = getDemoProfileFallback();
    const medResult = getDemoMedicinesFallback({ limit: 100 });
    return {
      profile: {
        ...profile,
        services: parseServices(profile.servicesJson),
        openingHours: parseOpeningHours(profile.openingHoursJson),
        resolvedSiteUrl: normalizeSiteUrl(
          profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
        ),
      },
      ...medResult,
      disclosures: [
        {
          id: "demo-log-1",
          publishedAt: DEMO_PHARMACY_PROFILE.lastStockPublishedAt.toISOString(),
          updatedByName: "Pharmacy Owner (Demo)",
          totalMedicines: medResult.statusCounts.totalPublic,
          inStockCount: medResult.statusCounts.inStock,
          limitedCount: medResult.statusCounts.limited,
          unavailableCount: medResult.statusCounts.unavailable,
          notes: "Built-in Demo Preview stock disclosure.",
        },
      ],
    };
  }

  try {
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
  } catch (error) {
    console.warn(
      "Database unavailable; serving full Demo Mode fallback site data.",
      error
    );
    const profile = getDemoProfileFallback();
    const medResult = getDemoMedicinesFallback({ limit: 100 });
    return {
      profile: {
        ...profile,
        services: parseServices(profile.servicesJson),
        openingHours: parseOpeningHours(profile.openingHoursJson),
        resolvedSiteUrl: normalizeSiteUrl(
          profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
        ),
      },
      ...medResult,
      disclosures: [
        {
          id: "demo-log-1",
          publishedAt: DEMO_PHARMACY_PROFILE.lastStockPublishedAt.toISOString(),
          updatedByName: "Pharmacy Owner (Demo)",
          totalMedicines: medResult.statusCounts.totalPublic,
          inStockCount: medResult.statusCounts.inStock,
          limitedCount: medResult.statusCounts.limited,
          unavailableCount: medResult.statusCounts.unavailable,
          notes: "Built-in Demo Preview stock disclosure.",
        },
      ],
    };
  }
}
