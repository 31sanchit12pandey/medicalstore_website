import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const hasAuthSecret = Boolean(
    process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16
  );

  if (!hasDatabaseUrl) {
    return NextResponse.json(
      {
        status: "error",
        database: "unconfigured",
        message: "DATABASE_URL environment variable is not set.",
      },
      { status: 500 }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    const profileCount = await prisma.pharmacyProfile.count();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      tablesReady: true,
      profileInitialized: profileCount > 0,
      authSecretConfigured: hasAuthSecret,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      {
        status: "error",
        database: "error",
        authSecretConfigured: hasAuthSecret,
        message:
          "Database unreachable or schema not pushed yet (run npx prisma db push && npm run db:seed).",
      },
      { status: 500 }
    );
  }
}
