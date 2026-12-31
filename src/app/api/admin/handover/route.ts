import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { DEMO_MEDICINES, DEMO_PHARMACY_PROFILE } from "@/lib/demo-data";
import {
  isDatabaseConfigured,
  prisma,
  READ_ONLY_DEMO_MESSAGE,
} from "@/lib/prisma";
import { revalidatePublicSite } from "@/lib/revalidate-site";

const handoverSchema = z.object({
  action: z.enum([
    "switch_to_live_blank",
    "switch_to_live_keep_template",
    "clear_demo_data",
    "enable_demo_mode",
  ]),
});

export async function POST(request: Request) {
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
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = handoverSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid handover action." }, { status: 400 });
  }

  const { action } = parsed.data;

  if (action === "switch_to_live_blank") {
    await prisma.$transaction(async (tx) => {
      await tx.pharmacyProfile.update({
        where: { id: "default" },
        data: {
          isDemoMode: false,
          pharmacyName: "",
          tagline: "",
          logoUrl: "",
          storePhotoUrl: "",
          addressLine1: "",
          addressLine2: "",
          locality: "",
          city: "",
          district: "",
          state: "Uttar Pradesh",
          pincode: "",
          phone: "",
          whatsappNumber: "",
          email: "",
          googleMapsUrl: "",
          googleMapsEmbedUrl: "",
          contactVerified: false,
          drugLicenceNumber: "",
          licenceHolderName: "",
          licensedPremisesAddress: "",
          licenceCategory: "",
          licenceValidFrom: "",
          licenceValidUntil: "",
          licenceVerified: false,
          licenceValidityVerified: false,
          pharmacistName: "",
          pharmacistRegistrationNo: "",
          pharmacistQualification: "",
          pharmacistQualificationVerified: false,
          pharmacistDesignation: "Registered Pharmacist",
          pharmacistPhotoUrl: "",
          pharmacistVerified: false,
          aboutSummary: "",
          establishedYear: null,
          establishedYearVerified: false,
          lastStockPublishedAt: null,
          lastStockUpdatedByName: "",
          contentApprovedForLaunch: false,
        },
      });
      await tx.medicine.deleteMany({ where: { isDemoData: true } });
      await tx.stockDisclosureLog.deleteMany({ where: { isDemoData: true } });
      await tx.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.name,
          action: "HANDOVER_LIVE_BLANK",
          section: "handover",
          summary:
            "Switched to Live Mode and cleared all synthetic demo data for verified client onboarding.",
        },
      });
    });
  } else if (action === "switch_to_live_keep_template") {
    await prisma.$transaction(async (tx) => {
      await tx.pharmacyProfile.update({
        where: { id: "default" },
        data: {
          isDemoMode: false,
          licenceVerified: false,
          licenceValidityVerified: false,
          pharmacistVerified: false,
          pharmacistQualificationVerified: false,
          establishedYearVerified: false,
          contactVerified: false,
          contentApprovedForLaunch: false,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.name,
          action: "HANDOVER_LIVE_MODE",
          section: "handover",
          summary:
            "Switched to Live Mode with verification flags reset so all details must be verified.",
        },
      });
    });
  } else if (action === "clear_demo_data") {
    await prisma.$transaction(async (tx) => {
      await tx.medicine.deleteMany({ where: { isDemoData: true } });
      await tx.stockDisclosureLog.deleteMany({ where: { isDemoData: true } });
      await tx.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.name,
          action: "DEMO_DATA_CLEARED",
          section: "handover",
          summary: "Deleted all synthetic demo medicines and demo stock logs.",
        },
      });
    });
  } else if (action === "enable_demo_mode") {
    const existingDemoCount = await prisma.medicine.count({
      where: { isDemoData: true },
    });
    await prisma.$transaction(async (tx) => {
      await tx.pharmacyProfile.update({
        where: { id: "default" },
        data: {
          ...DEMO_PHARMACY_PROFILE,
          servicesJson:
            DEMO_PHARMACY_PROFILE.servicesJson as unknown as Prisma.InputJsonValue,
          openingHoursJson:
            DEMO_PHARMACY_PROFILE.openingHoursJson as unknown as Prisma.InputJsonValue,
        },
      });
      if (existingDemoCount === 0) {
        await tx.medicine.createMany({
          data: DEMO_MEDICINES.map((m) => ({
            ...m,
            isPublic: true,
            isDemoData: true,
            lastStockUpdatedAt: DEMO_PHARMACY_PROFILE.lastStockPublishedAt,
          })),
        });
      }
      await tx.auditLog.create({
        data: {
          actorId: session.userId,
          actorName: session.name,
          action: "DEMO_MODE_ENABLED",
          section: "handover",
          summary: "Switched website back to clearly labelled Demo Mode.",
        },
      });
    });
  }

  revalidatePublicSite();
  return NextResponse.json({ ok: true });
}
