import { NextResponse } from "next/server";
import {
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds before trying again.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials format." },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database (DATABASE_URL) is not configured yet on this deployment. Add PostgreSQL credentials to enable Owner Dashboard sign-in.",
      },
      { status: 503 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  let user;
  try {
    user = await prisma.adminUser.findUnique({
      where: { email },
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Database is unreachable or schema has not been pushed yet. Check DATABASE_URL and run prisma db push + db:seed.",
      },
      { status: 503 }
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const passwordValid = await verifyPassword(
    parsed.data.password,
    user.passwordHash
  );
  if (!passwordValid) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const token = await signSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  await setSessionCookie(token);

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      actorName: user.name,
      action: "ADMIN_LOGIN",
      section: "auth",
      summary: `Owner signed in (${user.email}).`,
    },
  });

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
}
