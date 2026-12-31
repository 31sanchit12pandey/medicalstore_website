import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export const READ_ONLY_DEMO_MESSAGE =
  "Read-only Demo Preview: Connect PostgreSQL (DATABASE_URL) in environment variables to save changes permanently.";

function createPrismaClient(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL?.trim() ||
    "postgresql://postgres:postgres@127.0.0.1:5432/postgres";
  const isLocalPglite =
    Boolean(connectionString.includes("connection_limit=1")) ||
    Boolean(connectionString.includes("127.0.0.1:5432"));

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
      max: isLocalPglite ? 1 : 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 4_000,
    });

  globalForPrisma.pgPool = pool;

  const adapter = new PrismaPg(pool);
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();
globalForPrisma.prisma = prisma;
