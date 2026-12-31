import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "pharmacy_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface AdminSessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    const hasDatabase = Boolean(process.env.DATABASE_URL?.trim());
    if (process.env.NODE_ENV === "production" && hasDatabase) {
      throw new Error(
        "AUTH_SECRET environment variable must be set and at least 16 characters long in production."
      );
    }
    return new TextEncoder().encode(
      "demo-preview-only-secret-set-AUTH_SECRET-for-production"
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    return {
      userId: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Pharmacy Owner",
      role: typeof payload.role === "string" ? payload.role : "OWNER",
    };
  } catch {
    return null;
  }
}
