import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "portfolio_admin_session";

function getSecret() {
  return process.env.ADMIN_SESSION_SECRET || "dev-fallback-secret-change-me";
}

function signToken(payload: string) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

export function verifyPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createAdminSession() {
  const issuedAt = Date.now().toString();
  const sig = signToken(issuedAt);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, `${issuedAt}.${sig}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return false;

  const [issuedAt, sig] = raw.split(".");
  if (!issuedAt || !sig) return false;

  const expectedSig = signToken(issuedAt);
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function requireAdmin() {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    throw new Error("Unauthorized: Admin session required.");
  }
}