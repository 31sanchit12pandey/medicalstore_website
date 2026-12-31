import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  evaluateComplianceReadiness,
  getStockFreshness,
  parseOpeningHours,
  parseServices,
} from "@/lib/compliance";
import { DEMO_MEDICINES, DEMO_PHARMACY_PROFILE } from "@/lib/demo-data";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";
import {
  isDatabaseConfigured,
  prisma,
  READ_ONLY_DEMO_MESSAGE,
} from "@/lib/prisma";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { profileUpdateSchema } from "@/lib/validations";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    const demoProfile = {
      ...DEMO_PHARMACY_PROFILE,
      services: DEMO_PHARMACY_PROFILE.servicesJson,
      openingHours: DEMO_PHARMACY_PROFILE.openingHoursJson,
    };
    return NextResponse.json({
      profile: demoProfile,
      counts: {
        publicMedicineCount: DEMO_MEDICINES.length,
        totalMedicineCount: DEMO_MEDICINES.length,
        unreadInquiriesCount: 0,
      },
      compliance: evaluateComplianceReadiness(
        demoProfile as unknown as Parameters<typeof evaluateComplianceReadiness>[0],
        DEMO_MEDICINES.length
      ),
      freshness: getStockFreshness(
        demoProfile.lastStockPublishedAt,
        demoProfile.stockUpdateFrequencyDays
      ),
      cloudinaryConfigured: false,
      stockLogs: [],
      auditLogs: [],
    });
  }

  const profile = await getOrCreatePharmacyProfile();
  const [
    publicMedicineCount,
    totalMedicineCount,
    stockLogs,
    auditLogs,
    unreadInquiriesCount,
  ] = await Promise.all([
    prisma.medicine.count({
      where: { isPublic: true, isDemoData: profile.isDemoMode },
    }),
    prisma.medicine.count({
      where: { isDemoData: profile.isDemoMode },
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
    prisma.contactInquiry.count({ where: { isRead: false } }),
  ]);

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

  return NextResponse.json({
    profile: {
      ...profile,
      services: parseServices(profile.servicesJson),
      openingHours: parseOpeningHours(profile.openingHoursJson),
    },
    counts: {
      publicMedicineCount,
      totalMedicineCount,
      unreadInquiriesCount,
    },
    compliance,
    freshness,
    cloudinaryConfigured,
    stockLogs,
    auditLogs,
  });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: READ_ONLY_DEMO_MESSAGE },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed." },
      { status: 400 }
    );
  }

  const { section, ...fields } = parsed.data;
  await getOrCreatePharmacyProfile();

  const updated = await prisma.pharmacyProfile.update({
    where: { id: "default" },
    data: {
      ...(fields.isDemoMode !== undefined ? { isDemoMode: fields.isDemoMode } : {}),
      ...(fields.pharmacyName !== undefined
        ? { pharmacyName: fields.pharmacyName }
        : {}),
      ...(fields.tagline !== undefined ? { tagline: fields.tagline } : {}),
      ...(fields.heroHeadline !== undefined
        ? { heroHeadline: fields.heroHeadline }
        : {}),
      ...(fields.heroSubheadline !== undefined
        ? { heroSubheadline: fields.heroSubheadline }
        : {}),
      ...(fields.logoUrl !== undefined ? { logoUrl: fields.logoUrl } : {}),
      ...(fields.storePhotoUrl !== undefined
        ? { storePhotoUrl: fields.storePhotoUrl }
        : {}),

      ...(fields.addressLine1 !== undefined
        ? { addressLine1: fields.addressLine1 }
        : {}),
      ...(fields.addressLine2 !== undefined
        ? { addressLine2: fields.addressLine2 }
        : {}),
      ...(fields.locality !== undefined ? { locality: fields.locality } : {}),
      ...(fields.city !== undefined ? { city: fields.city } : {}),
      ...(fields.district !== undefined ? { district: fields.district } : {}),
      ...(fields.state !== undefined ? { state: fields.state } : {}),
      ...(fields.pincode !== undefined ? { pincode: fields.pincode } : {}),
      ...(fields.phone !== undefined ? { phone: fields.phone } : {}),
      ...(fields.whatsappNumber !== undefined
        ? { whatsappNumber: fields.whatsappNumber }
        : {}),
      ...(fields.email !== undefined ? { email: fields.email } : {}),
      ...(fields.googleMapsUrl !== undefined
        ? { googleMapsUrl: fields.googleMapsUrl }
        : {}),
      ...(fields.googleMapsEmbedUrl !== undefined
        ? { googleMapsEmbedUrl: fields.googleMapsEmbedUrl }
        : {}),
      ...(fields.contactVerified !== undefined
        ? { contactVerified: fields.contactVerified }
        : {}),

      ...(fields.drugLicenceNumber !== undefined
        ? { drugLicenceNumber: fields.drugLicenceNumber }
        : {}),
      ...(fields.licenceHolderName !== undefined
        ? { licenceHolderName: fields.licenceHolderName }
        : {}),
      ...(fields.licensedPremisesAddress !== undefined
        ? { licensedPremisesAddress: fields.licensedPremisesAddress }
        : {}),
      ...(fields.licenceCategory !== undefined
        ? { licenceCategory: fields.licenceCategory }
        : {}),
      ...(fields.licenceValidFrom !== undefined
        ? { licenceValidFrom: fields.licenceValidFrom }
        : {}),
      ...(fields.licenceValidUntil !== undefined
        ? { licenceValidUntil: fields.licenceValidUntil }
        : {}),
      ...(fields.licenceVerified !== undefined
        ? { licenceVerified: fields.licenceVerified }
        : {}),
      ...(fields.licenceValidityVerified !== undefined
        ? { licenceValidityVerified: fields.licenceValidityVerified }
        : {}),

      ...(fields.pharmacistName !== undefined
        ? { pharmacistName: fields.pharmacistName }
        : {}),
      ...(fields.pharmacistRegistrationNo !== undefined
        ? { pharmacistRegistrationNo: fields.pharmacistRegistrationNo }
        : {}),
      ...(fields.pharmacistQualification !== undefined
        ? { pharmacistQualification: fields.pharmacistQualification }
        : {}),
      ...(fields.pharmacistQualificationVerified !== undefined
        ? {
            pharmacistQualificationVerified:
              fields.pharmacistQualificationVerified,
          }
        : {}),
      ...(fields.pharmacistDesignation !== undefined
        ? { pharmacistDesignation: fields.pharmacistDesignation }
        : {}),
      ...(fields.pharmacistPhotoUrl !== undefined
        ? { pharmacistPhotoUrl: fields.pharmacistPhotoUrl }
        : {}),
      ...(fields.pharmacistVerified !== undefined
        ? { pharmacistVerified: fields.pharmacistVerified }
        : {}),

      ...(fields.aboutSummary !== undefined
        ? { aboutSummary: fields.aboutSummary }
        : {}),
      ...(fields.establishedYear !== undefined
        ? { establishedYear: fields.establishedYear }
        : {}),
      ...(fields.establishedYearVerified !== undefined
        ? { establishedYearVerified: fields.establishedYearVerified }
        : {}),
      ...(fields.servicesJson !== undefined
        ? { servicesJson: fields.servicesJson }
        : {}),
      ...(fields.openingHoursJson !== undefined
        ? { openingHoursJson: fields.openingHoursJson }
        : {}),
      ...(fields.hoursNote !== undefined ? { hoursNote: fields.hoursNote } : {}),

      ...(fields.stockUpdateFrequencyDays !== undefined
        ? { stockUpdateFrequencyDays: fields.stockUpdateFrequencyDays }
        : {}),
      ...(fields.isHospitalPharmacy !== undefined
        ? { isHospitalPharmacy: fields.isHospitalPharmacy }
        : {}),
      ...(fields.enableHospitalPriceDisclosure !== undefined
        ? {
            enableHospitalPriceDisclosure:
              fields.enableHospitalPriceDisclosure,
          }
        : {}),
      ...(fields.regulatoryNoticeText !== undefined
        ? { regulatoryNoticeText: fields.regulatoryNoticeText }
        : {}),
      ...(fields.complianceDisclaimerText !== undefined
        ? { complianceDisclaimerText: fields.complianceDisclaimerText }
        : {}),

      ...(fields.publicSiteUrl !== undefined
        ? { publicSiteUrl: fields.publicSiteUrl }
        : {}),
      ...(fields.googleSiteVerification !== undefined
        ? { googleSiteVerification: fields.googleSiteVerification }
        : {}),
      ...(fields.googleAnalyticsId !== undefined
        ? { googleAnalyticsId: fields.googleAnalyticsId }
        : {}),
      ...(fields.analyticsPrivacyNotice !== undefined
        ? { analyticsPrivacyNotice: fields.analyticsPrivacyNotice }
        : {}),
      ...(fields.contentApprovedForLaunch !== undefined
        ? { contentApprovedForLaunch: fields.contentApprovedForLaunch }
        : {}),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.userId,
      actorName: session.name,
      action: "PROFILE_UPDATED",
      section: section || "profile",
      summary: `Updated ${section || "pharmacy"} settings.`,
    },
  });

  revalidatePublicSite();

  return NextResponse.json({
    profile: {
      ...updated,
      services: parseServices(updated.servicesJson),
      openingHours: parseOpeningHours(updated.openingHoursJson),
    },
  });
}
