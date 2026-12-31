import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactInquirySchema } from "@/lib/validations";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds or call the pharmacy directly.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const parsed = contactInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check the form fields." },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database storage is not configured in this demo preview. Please use Call Now or WhatsApp directly.",
      },
      { status: 503 }
    );
  }

  try {
    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || "",
        message: parsed.data.message,
      },
    });

    return NextResponse.json(
      {
        id: inquiry.id,
        message:
          "Your inquiry has been saved for the pharmacy team. For urgent medicine availability confirmation, please call or WhatsApp the store directly.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not save inquiry because the database is currently unreachable. Please call or WhatsApp the pharmacy directly.",
      },
      { status: 503 }
    );
  }
}
