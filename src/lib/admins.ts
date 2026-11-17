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
    "SELECT id, email, name, role, created_at, last_login_at FROM admins WHERE id = ?",
    [id],
  );
  return row ? mapAdmin(row) : null;
}

export async function getAdminSessionRecord(id: number) {
  const row = await dbGet<{ session_version: number; role: AdminRole }>(
    "SELECT session_version, role FROM admins WHERE id = ?",
    [id],
  );
  return row ? { sessionVersion: Number(row.session_version), role: row.role } : null;
}

export async function listAdmins(): Promise<Admin[]> {
  const rows = await dbAll<AdminRow>(
    `SELECT id, email, name, role, created_at, last_login_at FROM admins
      WHERE email NOT LIKE '\\_\\_%' ESCAPE '\\'
      ORDER BY created_at ASC, id ASC`,
  );
  return rows.map(mapAdmin);
}

// Penanda bootstrap tidak dihitung sebagai akun admin sungguhan.
export async function countSuperusers(excludeId?: number) {
  const row = await dbGet<{ total: number }>(
    `SELECT COUNT(*) AS total FROM admins
      WHERE role = 'superuser' AND id != ? AND email NOT LIKE '\\_\\_%' ESCAPE '\\'`,
    [excludeId ?? -1],
  );
  return Number(row?.total ?? 0);
}

export async function findAdminByEmail(email: string) {
  return dbGet<{ id: number }>("SELECT id FROM admins WHERE email = ?", [normalizeEmail(email)]);
}

export async function createAdmin(input: {
  email: string;
  name: string;
  role: AdminRole;
  password: string;
}) {
  const passwordHash = await hashPassword(input.password);
  const result = await dbRun(
    "INSERT INTO admins (email, name, role, password_hash) VALUES (?, ?, ?, ?)",
    [normalizeEmail(input.email), input.name.trim(), input.role, passwordHash],
  );
  return Number(result.lastInsertRowid);
}

export async function updateAdmin(
  id: number,
  input: { email: string; name: string; role: AdminRole },
) {
  await dbRun("UPDATE admins SET email = ?, name = ?, role = ? WHERE id = ?", [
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
    "UPDATE admins SET password_hash = ?, session_version = session_version + 1 WHERE id = ?",
    [passwordHash, id],
  );
}

export async function deleteAdmin(id: number) {
  const result = await dbRun("DELETE FROM admins WHERE id = ?", [id]);
  return result.changes > 0;
}

export async function bootstrapSuperuser() {
  return bootstrapSuperuserWith(bootstrapEmail(), bootstrapPassword());
}

/**
 * Membuat superuser pertama dari email + kata sandi saat tabel admins kosong.
 * Penanda ditulis permanen agar superuser yang sudah dihapus tidak dibuat ulang.
 */
export async function bootstrapSuperuserWith(emailRaw: string, password: string) {
  const email = normalizeEmail(emailRaw);
  const existing = await dbGet<{ id: number }>("SELECT id FROM admins LIMIT 1");
  if (existing) return { created: false, reason: "sudah-ada" as const };

  const marked = await dbGet<{ id: number }>(
    "SELECT id FROM admins WHERE email = ? COLLATE NOCASE",
    [BOOTSTRAP_MARKER],
  );
  if (marked) return { created: false, reason: "sudah-pernah" as const };

  if (!email || !isValidEmail(email)) {
    return { created: false, reason: "email-tidak-valid" as const };
  }
  if (password.length < 10) {
    return { created: false, reason: "kata-sandi-pendek" as const };
  }

  // Penanda memakai email tanpa "@" agar tidak bisa dipakai login atau lolos validasi.
  await dbRun("INSERT INTO admins (email, name, role, password_hash) VALUES (?, ?, 'superuser', '!')", [
    BOOTSTRAP_MARKER,
    "penanda",
  ]);
  await createAdmin({ email, name: "Superuser", role: "superuser", password });
  return { created: true, email };
}

export async function authenticateAdmin(
  emailRaw: string,
  password: string,
): Promise<AdminAuthResult> {
  const email = normalizeEmail(emailRaw);
  const row = await dbGet<AdminSecretRow>(
    `SELECT id, email, name, role, created_at, last_login_at, password_hash, session_version
       FROM admins WHERE email = ? COLLATE NOCASE`,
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
  await dbRun("UPDATE admins SET last_login_at = ? WHERE id = ?", [now, row.id]);

  return {
    status: "ok",
    admin: mapAdmin({ ...row, last_login_at: now }),
    sessionVersion: Number(row.session_version),
  };
}

export async function verifyAdminPassword(id: number, password: string) {
  const row = await dbGet<{ password_hash: string }>(
    "SELECT password_hash FROM admins WHERE id = ?",
    [id],
  );
  if (!row) return false;
  return verifyPassword(password, row.password_hash);
}

