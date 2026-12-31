import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";
import {
  isDatabaseConfigured,
  prisma,
  READ_ONLY_DEMO_MESSAGE,
} from "@/lib/prisma";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { stockPublishSchema } from "@/lib/validations";

function toOptionalDecimal(val: unknown): number | null | undefined {
  if (val === undefined) return undefined;
  if (val === null || val === "") return null;
  const num = typeof val === "string" ? Number(val) : Number(val);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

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
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = stockPublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid stock update data." },
      { status: 400 }
    );
  }

  const profile = await getOrCreatePharmacyProfile();
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    for (const item of parsed.data.updates) {
      const ptr = toOptionalDecimal(item.ptrPrice);
      const ptc = toOptionalDecimal(item.ptcPrice);

      await tx.medicine.updateMany({
        where: { id: item.id, isDemoData: profile.isDemoMode },
        data: {
          availabilityStatus: item.availabilityStatus,
          ...(item.isPublic !== undefined ? { isPublic: item.isPublic } : {}),
          ...(ptr !== undefined ? { ptrPrice: ptr } : {}),
          ...(ptc !== undefined ? { ptcPrice: ptc } : {}),
          lastStockUpdatedAt: now,
        },
      });
    }

    // Also stamp all public medicines in current mode as verified at publish time
    await tx.medicine.updateMany({
      where: { isPublic: true, isDemoData: profile.isDemoMode },
      data: { lastStockUpdatedAt: now },
    });

    const publicMeds = await tx.medicine.findMany({
      where: { isPublic: true, isDemoData: profile.isDemoMode },
      select: { availabilityStatus: true },
    });

    const totalMedicines = publicMeds.length;
    const inStockCount = publicMeds.filter(
      (m) => m.availabilityStatus === "IN_STOCK"
    ).length;
    const limitedCount = publicMeds.filter(
      (m) => m.availabilityStatus === "LIMITED_AVAILABILITY"
    ).length;
    const unavailableCount = publicMeds.filter(
      (m) => m.availabilityStatus === "CURRENTLY_UNAVAILABLE"
    ).length;

    await tx.pharmacyProfile.update({
      where: { id: "default" },
      data: {
        lastStockPublishedAt: now,
        lastStockUpdatedByName: session.name,
      },
    });

    const log = await tx.stockDisclosureLog.create({
      data: {
        publishedAt: now,
        updatedByUserId: session.userId,
        updatedByName: session.name,
        totalMedicines,
        inStockCount,
        limitedCount,
        unavailableCount,
        notes: parsed.data.notes || "Published weekly stock availability update.",
        isDemoData: profile.isDemoMode,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.name,
        action: "STOCK_PUBLISHED",
        section: "stock",
        summary: `Published stock disclosure (${totalMedicines} public listings: ${inStockCount} in stock, ${limitedCount} limited, ${unavailableCount} unavailable).`,
      },
    });

    return log;
  });

  revalidatePublicSite();

  return NextResponse.json({
    ok: true,
    disclosure: {
      ...result,
      publishedAt: result.publishedAt.toISOString(),
    },
  });
}
