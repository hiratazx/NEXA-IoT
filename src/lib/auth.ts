import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Admin } from "@/lib/admins";
import { getAdminById, getAdminSessionRecord } from "@/lib/admins";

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

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

type SessionClaims = {
  adminId: number;
  version: number;
  expiresAt: number;
};

// Payload: <expiresAt>.<adminId>.<sessionVersion>.<nonce>.<signature>
function encodeSession({ adminId, version, expiresAt }: SessionClaims) {
  const payload = `${expiresAt}.${adminId}.${version}.${randomBytes(12).toString("hex")}`;
  return `${payload}.${sign(payload)}`;
}

function decodeSession(token: string): SessionClaims | null {
  const parts = token.split(".");
  if (parts.length !== 5) return null;

  const [expiresAt, adminId, version, nonce, signature] = parts;
  const expected = sign(`${expiresAt}.${adminId}.${version}.${nonce}`);
  if (signature.length !== expected.length) return null;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

  const claims = {
    adminId: Number(adminId),
    version: Number(version),
    expiresAt: Number(expiresAt),
  };

  if (!Number.isInteger(claims.adminId) || !Number.isInteger(claims.version)) return null;
  if (!Number.isFinite(claims.expiresAt) || claims.expiresAt <= Date.now()) return null;
  return claims;
}

export type AdminSession = {
  admin: Admin;
  isSuperuser: boolean;
};

export async function createAdminSession(adminId: number, sessionVersion: number) {
  const expiresAt = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const token = encodeSession({ adminId, version: sessionVersion, expiresAt });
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

/**
 * Membaca sesi aktif. Sesi hanya sah bila adminnya masih ada dan versi sesinya
 * belum berubah, sehingga reset kata sandi dan hapus admin langsung menggugurkan sesi lama.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const claims = decodeSession(token);
  if (!claims) return null;

  const record = await getAdminSessionRecord(claims.adminId);
  if (!record || record.sessionVersion !== claims.version) return null;

  const admin = await getAdminById(claims.adminId);
  if (!admin) return null;

  return { admin, isSuperuser: admin.role === "superuser" };
}

export async function verifyAdminSession() {
  return (await getAdminSession()) !== null;
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/masuk");
  return session;
}

export async function requireSuperuser(): Promise<AdminSession> {
  const session = await requireAdmin();
  if (!session.isSuperuser) redirect("/admin?error=superuser-saja");
  return session;
}
