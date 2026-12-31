import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  isDatabaseConfigured,
  prisma,
  READ_ONLY_DEMO_MESSAGE,
} from "@/lib/prisma";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { medicineInputSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const existing = await prisma.medicine.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Medicine not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = medicineInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid medicine update." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const updated = await prisma.medicine.update({
    where: { id },
    data: {
      ...(data.medicineName !== undefined
        ? { medicineName: data.medicineName }
        : {}),
      ...(data.brandName !== undefined ? { brandName: data.brandName } : {}),
      ...(data.genericName !== undefined
        ? { genericName: data.genericName }
        : {}),
      ...(data.manufacturer !== undefined
        ? { manufacturer: data.manufacturer }
        : {}),
      ...(data.strength !== undefined ? { strength: data.strength } : {}),
      ...(data.dosageForm !== undefined ? { dosageForm: data.dosageForm } : {}),
      ...(data.packSize !== undefined ? { packSize: data.packSize } : {}),
      ...(data.availabilityStatus !== undefined
        ? { availabilityStatus: data.availabilityStatus }
        : {}),
      ...(data.ptrPrice !== undefined ? { ptrPrice: data.ptrPrice } : {}),
      ...(data.ptcPrice !== undefined ? { ptcPrice: data.ptcPrice } : {}),
      ...(data.isPublic !== undefined ? { isPublic: data.isPublic } : {}),
      lastStockUpdatedAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.userId,
      actorName: session.name,
      action: "MEDICINE_UPDATED",
      section: "catalogue",
      summary: `Updated "${updated.medicineName}" (${updated.availabilityStatus}, public: ${updated.isPublic}).`,
    },
  });

  revalidatePublicSite();

  return NextResponse.json({
    medicine: {
      ...updated,
      ptrPrice: updated.ptrPrice !== null ? updated.ptrPrice.toFixed(2) : null,
      ptcPrice: updated.ptcPrice !== null ? updated.ptcPrice.toFixed(2) : null,
      lastStockUpdatedAt: updated.lastStockUpdatedAt.toISOString(),
    },
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const existing = await prisma.medicine.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Medicine not found." }, { status: 404 });
  }

  await prisma.medicine.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      actorId: session.userId,
      actorName: session.name,
      action: "MEDICINE_DELETED",
      section: "catalogue",
      summary: `Removed discontinued/public listing "${existing.medicineName}".`,
    },
  });

  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}
