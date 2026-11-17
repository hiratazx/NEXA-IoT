import { cache } from "react";
import { dbAll, dbGet, dbRun } from "@/lib/db";
import {
  isValidEmail,
  normalizeEmail,
  type AdminRole,
} from "@/lib/admin-form";
import { hashPassword, spendVerifyTime, verifyPassword } from "@/lib/password";

export type Admin = {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  createdAt: string;
  lastLoginAt: string | null;
};

type AdminRow = {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  created_at: string;
  last_login_at: string | null;
};

type AdminSecretRow = AdminRow & {
  password_hash: string;
  session_version: number;
};

export type AdminAuthResult =
  | { status: "ok"; admin: Admin; sessionVersion: number }
  | { status: "invalid" };

const DECOY_EMAIL = "superuser@nexa.local";
const BOOTSTRAP_MARKER = "__bootstrap_superuser";
const NOT_MARKER = "email NOT LIKE '\\_\\_%'";

export function bootstrapEmail() {
  return process.env.ADMIN_EMAIL?.trim() || DECOY_EMAIL;
}

// Vercel wajib memakai ADMIN_PASSWORD dari environment, bukan kata sandi demo.
export function bootstrapPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.VERCEL ? "" : "nexa-admin";
}

function mapAdmin(row: AdminRow): Admin {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

export async function getAdminById(id: number): Promise<Admin | null> {
  const row = await dbGet<AdminRow>(
    "SELECT id, email, name, role, created_at, last_login_at FROM admins WHERE id = $1",
    [id],
  );
  return row ? mapAdmin(row) : null;
}

export async function getAdminSessionRecord(id: number) {
  const row = await dbGet<{ session_version: number; role: AdminRole }>(
    "SELECT session_version, role FROM admins WHERE id = $1",
    [id],
  );
  return row ? { sessionVersion: Number(row.session_version), role: row.role } : null;
}

/**
 * Satu kueri untuk sesi + data admin. Dipakai layout dan halaman yang sama,
 * jadi hasilnya di-cache per request agar tidak mengulang round trip.
 */
export const getAdminSessionById = cache(async (id: number) => {
  const row = await dbGet<AdminRow & { session_version: number }>(
    `SELECT id, email, name, role, created_at, last_login_at, session_version
       FROM admins WHERE id = $1`,
    [id],
  );
  return row
    ? { admin: mapAdmin(row), sessionVersion: Number(row.session_version) }
    : null;
});

export async function listAdmins(): Promise<Admin[]> {
  const rows = await dbAll<AdminRow>(
    `SELECT id, email, name, role, created_at, last_login_at FROM admins
      WHERE ${NOT_MARKER}
      ORDER BY created_at ASC, id ASC`,
  );
  return rows.map(mapAdmin);
}

// Penanda bootstrap tidak dihitung sebagai akun admin sungguhan.
export async function countSuperusers(excludeId?: number) {
  const row = await dbGet<{ total: number | string }>(
    `SELECT COUNT(*) AS total FROM admins
      WHERE role = 'superuser' AND id != $1 AND ${NOT_MARKER}`,
    [excludeId ?? -1],
  );
  return Number(row?.total ?? 0);
}

export async function findAdminByEmail(email: string) {
  return dbGet<{ id: number }>(
    "SELECT id FROM admins WHERE lower(email) = lower($1)",
    [normalizeEmail(email)],
  );
}

export async function createAdmin(input: {
  email: string;
  name: string;
  role: AdminRole;
  password: string;
}) {
  const passwordHash = await hashPassword(input.password);
  const row = await dbGet<{ id: number }>(
    `INSERT INTO admins (email, name, role, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [normalizeEmail(input.email), input.name.trim(), input.role, passwordHash],
  );
  return Number(row?.id ?? 0);
}

export async function updateAdmin(
  id: number,
  input: { email: string; name: string; role: AdminRole },
) {
  await dbRun("UPDATE admins SET email = $1, name = $2, role = $3 WHERE id = $4", [
    normalizeEmail(input.email),
    input.name.trim(),
    input.role,
    id,
  ]);
}

export async function setAdminPassword(id: number, password: string) {
  const passwordHash = await hashPassword(password);
  // session_version naik agar sesi lama admin ini langsung gugur.
  await dbRun(
    "UPDATE admins SET password_hash = $1, session_version = session_version + 1 WHERE id = $2",
    [passwordHash, id],
  );
}

export async function deleteAdmin(id: number) {
  const result = await dbRun("DELETE FROM admins WHERE id = $1", [id]);
  return result.changes > 0;
}

export async function bootstrapSuperuser() {
  return bootstrapSuperuserWith(bootstrapEmail(), bootstrapPassword());
}

async function markBootstrapDone() {
  // Penanda ditulis setelah akun dibuat, agar kegagalan di tengah jalan bisa diulang.
  await dbRun(
    `INSERT INTO admins (email, name, role, password_hash)
     VALUES ($1, 'penanda', 'superuser', '!')
     ON CONFLICT DO NOTHING`,
    [BOOTSTRAP_MARKER],
  );
}

/**
 * Membuat superuser pertama dari email + kata sandi saat tabel admins kosong.
 * Penanda ditulis permanen agar superuser yang sudah dihapus tidak dibuat ulang.
 */
export async function bootstrapSuperuserWith(emailRaw: string, password: string) {
  const email = normalizeEmail(emailRaw);
  const existing = await dbGet<{ id: number }>(
    `SELECT id FROM admins WHERE ${NOT_MARKER} LIMIT 1`,
  );

  if (existing) {
    await markBootstrapDone();
    return { created: false, reason: "sudah-ada" as const };
  }

  const marked = await dbGet<{ id: number }>(
    "SELECT id FROM admins WHERE email = $1",
    [BOOTSTRAP_MARKER],
  );
  if (marked) return { created: false, reason: "sudah-pernah" as const };

  if (!email || !isValidEmail(email)) {
    return { created: false, reason: "email-tidak-valid" as const };
  }
  if (password.length < 10) {
    return { created: false, reason: "kata-sandi-pendek" as const };
  }

  await createAdmin({ email, name: "Superuser", role: "superuser", password });
  await markBootstrapDone();
  return { created: true, email };
}

export async function authenticateAdmin(
  emailRaw: string,
  password: string,
): Promise<AdminAuthResult> {
  const email = normalizeEmail(emailRaw);
  const row = await dbGet<AdminSecretRow>(
    `SELECT id, email, name, role, created_at, last_login_at, password_hash, session_version
       FROM admins WHERE lower(email) = lower($1)`,
    [email],
  );

  if (!row) {
    await spendVerifyTime(password);
    return { status: "invalid" };
  }

  if (!(await verifyPassword(password, row.password_hash))) {
    return { status: "invalid" };
  }

  const now = new Date().toISOString();
  await dbRun("UPDATE admins SET last_login_at = $1 WHERE id = $2", [now, row.id]);

  return {
    status: "ok",
    admin: mapAdmin({ ...row, last_login_at: now }),
    sessionVersion: Number(row.session_version),
  };
}

export async function verifyAdminPassword(id: number, password: string) {
  const row = await dbGet<{ password_hash: string }>(
    "SELECT password_hash FROM admins WHERE id = $1",
    [id],
  );
  if (!row) return false;
  return verifyPassword(password, row.password_hash);
}
