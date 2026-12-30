import { AvailabilityStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { getPublicMedicines } from "@/lib/pharmacy-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const statusParam = searchParams.get("status") ?? "ALL";
  const limitParam = Number(searchParams.get("limit") ?? "100");
  const offsetParam = Number(searchParams.get("offset") ?? "0");

  const validStatuses: Array<AvailabilityStatus | "ALL"> = [
    "ALL",
    "IN_STOCK",
    "LIMITED_AVAILABILITY",
    "CURRENTLY_UNAVAILABLE",
  ];
  const status = validStatuses.includes(
    statusParam as AvailabilityStatus | "ALL"
  )
    ? (statusParam as AvailabilityStatus | "ALL")
    : "ALL";

  const result = await getPublicMedicines({
    query,
    status,
    limit: Number.isFinite(limitParam) ? limitParam : 100,
    offset: Number.isFinite(offsetParam) ? offsetParam : 0,
  });

  return NextResponse.json(result);
}
