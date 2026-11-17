import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "nexa_admin";
const SESSION_HOURS = 8;

function sessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    (process.env.ADMIN_PASSWORD
      ? `${process.env.ADMIN_PASSWORD}:nexa-session`
      : "nexa-local-dev-secret-change-me")
  );
}

function adminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  // Vercel wajib memakai ADMIN_PASSWORD dari environment, bukan kata sandi demo.
  return process.env.VERCEL ? "" : "nexa-admin";
}

function safeEqual(left: string, right: string) {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

export function checkPassword(candidate: string) {
  const expected = adminPassword();
  return expected.length > 0 && safeEqual(candidate, expected);
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export async function createAdminSession() {
  const expiresAt = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = `${expiresAt}.${randomBytes(12).toString("hex")}`;
  const token = `${payload}.${sign(payload)}`;
  const store = await cookies();

  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true" || Boolean(process.env.VERCEL),
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function verifyAdminSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expiresAt, nonce, signature] = parts;
  const payload = `${expiresAt}.${nonce}`;
  const expected = sign(payload);

  if (signature.length !== expected.length) return false;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;

  const expiry = Number(expiresAt);
  return Number.isFinite(expiry) && expiry > Date.now();
}

export async function requireAdmin() {
  const authenticated = await verifyAdminSession();
  if (!authenticated) redirect("/admin/masuk");
}
