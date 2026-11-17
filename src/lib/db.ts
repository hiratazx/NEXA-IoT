import { readFileSync } from "node:fs";
import path from "node:path";
import { bootstrapSuperuser } from "@/lib/admins";
import { seedIfEmpty } from "@/lib/seed";

export type DbParam = string | number | boolean | null;

export type RunResult = {
  changes: number;
};

export interface Driver {
  all<T>(sql: string, params?: DbParam[]): Promise<T[]>;
  get<T>(sql: string, params?: DbParam[]): Promise<T | undefined>;
  run(sql: string, params?: DbParam[]): Promise<RunResult>;
}

const globalForDb = globalThis as unknown as {
  nexaDb?: Promise<Driver>;
  // Driver sementara yang dipakai saat bootstrap superuser sebelum cache utama siap.
  bootstrapDriver?: Driver;
};

function projectRoot() {
  const cwd = process.cwd();
  const isStandalone =
    path.basename(cwd) === "standalone" && path.basename(path.dirname(cwd)) === ".next";
  return isStandalone ? path.resolve(cwd, "..", "..") : cwd;
}

function schemaStatements() {
  return readFileSync(path.join(projectRoot(), "db", "schema.sql"), "utf8")
    .split(/\r?\n/)
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

/**
 * Nama env standar diutamakan. Integrasi database di Vercel bisa menambahkan
 * prefix, misalnya NEXA_DATABASE_URL, jadi nama berakhiran sama ikut dicari
 * (prefix terpendek dulu). POSTGRES_URL dipakai sebagai cadangan.
 */
function findEnv(name: string) {
  const direct = process.env[name]?.trim();
  if (direct) return direct;

  const suffix = `_${name}`;
  const matches = Object.keys(process.env)
    .filter((key) => key.endsWith(suffix) && process.env[key]?.trim())
    .sort((a, b) => a.length - b.length);

  return matches.length > 0 ? process.env[matches[0]]!.trim() : "";
}

export function databaseUrl() {
  return findEnv("DATABASE_URL") || findEnv("POSTGRES_URL");
}

// Driver pg mengembalikan timestamptz sebagai Date. Aplikasi memakai string ISO,
// jadi nilainya disamakan di satu tempat agar pemetaan di tiap modul tetap sederhana.
function normalizeRow<T>(row: Record<string, unknown>): T {
  for (const key of Object.keys(row)) {
    const value = row[key];
    if (value instanceof Date) {
      row[key] = value.toISOString();
    } else if (typeof value === "bigint") {
      row[key] = Number(value);
    }
  }
  return row as T;
}

async function ensureFirstSuperuser(driver: Driver) {
  const previous = globalForDb.bootstrapDriver;
  globalForDb.bootstrapDriver = driver;
  try {
    await bootstrapSuperuser();
  } catch (error) {
    console.warn("[nexa] Superuser pertama tidak dibuat:", error);
  } finally {
    globalForDb.bootstrapDriver = previous;
  }
}

/**
 * Samakan perilaku sslmode dengan libpq/Aiven. Tanpa ini pg 8 memakai verifikasi
 * ketat untuk sslmode=require, yang gagal pada sertifikat Aiven tanpa CA.
 * Host lokal tidak dipaksa memakai TLS.
 */
function postgresUrl(raw: string) {
  try {
    const parsed = new URL(raw);
    const local = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    if (local && !parsed.searchParams.has("sslmode")) return raw;

    if (!parsed.searchParams.has("sslmode")) {
      parsed.searchParams.set("sslmode", "require");
    }
    parsed.searchParams.set("uselibpqcompat", "true");
    return parsed.toString();
  } catch {
    return raw;
  }
}

/**
 * Aiven free hanya memberi 20 koneksi dan tanpa PgBouncer. Vercel bisa membuat
 * banyak instance fungsi, jadi satu koneksi per instance adalah batas aman.
 * Naikkan lewat PG_POOL_MAX hanya setelah memakai connection pool Aiven.
 */
function poolMax() {
  const parsed = Number(process.env.PG_POOL_MAX);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(Math.floor(parsed), 5);
}

async function createPostgresDriver(): Promise<Driver> {
  const url = databaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL tidak diatur. Salin connection string Postgres ke .env.local, " +
        "atau hubungkan database lewat Vercel Marketplace.",
    );
  }

  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString: postgresUrl(url),
    application_name: "nexa-iot",
    max: poolMax(),
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
  });
  pool.on("error", (error: Error) => {
    console.error("[nexa] Koneksi Postgres bermasalah:", error.message);
  });

  const driver: Driver = {
    async all<T>(statement: string, params: DbParam[] = []) {
      const result = await pool.query(statement, params);
      return result.rows.map((row) => normalizeRow<T>(row));
    },
    async get<T>(statement: string, params: DbParam[] = []) {
      const result = await pool.query(statement, params);
      const row = result.rows[0];
      return row ? normalizeRow<T>(row) : undefined;
    },
    async run(statement: string, params: DbParam[] = []) {
      const result = await pool.query(statement, params);
      return { changes: Number(result.rowCount ?? 0) };
    },
  };

  for (const statement of schemaStatements()) {
    await driver.run(statement);
  }
  await seedIfEmpty(driver);
  await ensureFirstSuperuser(driver);

  return driver;
}

async function getDriver() {
  if (globalForDb.bootstrapDriver) return globalForDb.bootstrapDriver;
  if (!globalForDb.nexaDb) {
    globalForDb.nexaDb = createPostgresDriver().catch((error: unknown) => {
      globalForDb.nexaDb = undefined;
      throw error;
    });
  }
  return globalForDb.nexaDb;
}

export async function dbAll<T>(sql: string, params: DbParam[] = []) {
  return (await getDriver()).all<T>(sql, params);
}

export async function dbGet<T>(sql: string, params: DbParam[] = []) {
  return (await getDriver()).get<T>(sql, params);
}

export async function dbRun(sql: string, params: DbParam[] = []) {
  return (await getDriver()).run(sql, params);
}
