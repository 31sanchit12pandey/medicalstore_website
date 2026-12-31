import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { DEMO_MEDICINES, DEMO_PHARMACY_PROFILE } from "@/lib/demo-data";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";
import {
  isDatabaseConfigured,
  prisma,
  READ_ONLY_DEMO_MESSAGE,
} from "@/lib/prisma";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { medicineInputSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    const iso = DEMO_PHARMACY_PROFILE.lastStockPublishedAt.toISOString();
    return NextResponse.json({
      isDemoMode: true,
      medicines: DEMO_MEDICINES.map((m, idx) => ({
        id: `demo-med-${idx + 1}`,
        ...m,
        isPublic: true,
        isDemoData: true,
        lastStockUpdatedAt: iso,
        createdAt: iso,
        updatedAt: iso,
      })),
    });
  }

  const profile = await getOrCreatePharmacyProfile();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const medicines = await prisma.medicine.findMany({
    where: {
      isDemoData: profile.isDemoMode,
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
    },
    orderBy: [{ medicineName: "asc" }],
  });

  return NextResponse.json({
    isDemoMode: profile.isDemoMode,
    medicines: medicines.map((m) => ({
      ...m,
      ptrPrice: m.ptrPrice !== null ? m.ptrPrice.toFixed(2) : null,
      ptcPrice: m.ptcPrice !== null ? m.ptcPrice.toFixed(2) : null,
      lastStockUpdatedAt: m.lastStockUpdatedAt.toISOString(),
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    })),
  });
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

  const parsed = medicineInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid medicine details." },
      { status: 400 }
    );
  }

  const profile = await getOrCreatePharmacyProfile();
  const data = parsed.data;

  const created = await prisma.medicine.create({
    data: {
      medicineName: data.medicineName,
      brandName: data.brandName,
      genericName: data.genericName,
      manufacturer: data.manufacturer,
      strength: data.strength,
      dosageForm: data.dosageForm,
      packSize: data.packSize,
      availabilityStatus: data.availabilityStatus,
      ptrPrice: data.ptrPrice,
      ptcPrice: data.ptcPrice,
      isPublic: data.isPublic,
      isDemoData: profile.isDemoMode,
      lastStockUpdatedAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.userId,
      actorName: session.name,
      action: "MEDICINE_CREATED",
      section: "catalogue",
      summary: `Added medicine "${created.medicineName}" (${created.availabilityStatus}).`,
    },
  });

  revalidatePublicSite();

  return NextResponse.json(
    {
      medicine: {
        ...created,
        ptrPrice: created.ptrPrice !== null ? created.ptrPrice.toFixed(2) : null,
        ptcPrice: created.ptcPrice !== null ? created.ptcPrice.toFixed(2) : null,
        lastStockUpdatedAt: created.lastStockUpdatedAt.toISOString(),
      },
    },
    { status: 201 }
  );
}
