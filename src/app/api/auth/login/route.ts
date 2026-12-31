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

  const email = parsed.data.email.toLowerCase();

  if (!isDatabaseConfigured()) {
    const demoEmail = (
      process.env.ADMIN_EMAIL || "ownerdemo11@gmail.com"
    ).toLowerCase();
    const demoPassword = process.env.ADMIN_PASSWORD || "12345678";

    if (email !== demoEmail || parsed.data.password !== demoPassword) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const demoUser = {
      userId: "demo-owner",
      email: demoEmail,
      name: "Pharmacy Owner (Demo Preview)",
      role: "OWNER",
    };

    const token = await signSessionToken(demoUser);
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: demoUser.userId,
        email: demoUser.email,
        name: demoUser.name,
        role: demoUser.role,
      },
      demoPreview: true,
    });
  }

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
