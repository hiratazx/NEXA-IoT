import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { bootstrapSuperuser } from "@/lib/admins";
import { seedIfEmpty } from "@/lib/seed";

export type DbParam = string | number | null | bigint | Uint8Array;

type RunResult = {
  changes: number;
  lastInsertRowid: number;
};

interface Driver {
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

function schemaSql() {
  return readFileSync(path.join(projectRoot(), "db", "schema.sql"), "utf8");
}

async function createLocalDriver(): Promise<Driver> {
  const { DatabaseSync } = await import("node:sqlite");
  const dbPath =
    process.env.DATABASE_PATH || path.join(projectRoot(), "data", "nexa.db");
  mkdirSync(path.dirname(dbPath), { recursive: true });

  const database = new DatabaseSync(dbPath);
  database.exec("PRAGMA journal_mode = WAL");
  database.exec("PRAGMA foreign_keys = ON");
  database.exec("PRAGMA busy_timeout = 5000");
  database.exec(schemaSql());

  const localDriver: Driver = {
    async all<T>(sql: string, params: DbParam[] = []) {
      return database.prepare(sql).all(...params) as T[];
    },
    async get<T>(sql: string, params: DbParam[] = []) {
      return database.prepare(sql).get(...params) as T | undefined;
    },
    async run(sql: string, params: DbParam[] = []) {
      const result = database.prepare(sql).run(...params);
      return {
        changes: Number(result.changes),
        lastInsertRowid: Number(result.lastInsertRowid),
      };
    },
  };

  await ensureFirstSuperuser(localDriver);
  return localDriver;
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
 * Integrasi Turso di Vercel bisa menyisipkan prefix pada nama env, misalnya
 * NEXA_TURSO_DATABASE_URL. Nama tanpa prefix tetap diutamakan, lalu dicari
 * variabel lain yang berakhiran sama (VARIAN_PREFIX_TERPANJANG dulu).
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

function tursoDatabaseUrl() {
  return findEnv("TURSO_DATABASE_URL");
}

async function createRemoteDriver(): Promise<Driver> {
  const url = tursoDatabaseUrl();
  const authToken = findEnv("TURSO_AUTH_TOKEN");

  if (!url) {
    throw new Error(
      "TURSO_DATABASE_URL tidak diatur. Hubungkan database Turso lewat Vercel Marketplace.",
    );
  }
  if (!authToken) {
    throw new Error("TURSO_AUTH_TOKEN wajib diisi saat memakai database Turso.");
  }

  const { createClient } = await import("@libsql/client/web");
  const client = createClient({ url, authToken, intMode: "number" });

  await client.executeMultiple(schemaSql());
  await seedIfEmpty(client);

  const remoteDriver: Driver = {
    async all<T>(sql: string, params: DbParam[] = []) {
      const result = await client.execute({ sql, args: params });
      return result.rows as unknown as T[];
    },
    async get<T>(sql: string, params: DbParam[] = []) {
      const result = await client.execute({ sql, args: params });
      return result.rows[0] as unknown as T | undefined;
    },
    async run(sql: string, params: DbParam[] = []) {
      const result = await client.execute({ sql, args: params });
      return {
        changes: result.rowsAffected,
        lastInsertRowid: Number(result.lastInsertRowid ?? 0),
      };
    },
  };

  await ensureFirstSuperuser(remoteDriver);
  return remoteDriver;
}

function createDriver() {
  if (tursoDatabaseUrl()) return createRemoteDriver();
  if (process.env.VERCEL) {
    throw new Error(
      "TURSO_DATABASE_URL tidak tersedia. Hubungkan database Turso lewat Vercel Marketplace.",
    );
  }
  return createLocalDriver();
}

async function getDriver() {
  if (globalForDb.bootstrapDriver) return globalForDb.bootstrapDriver;
  if (!globalForDb.nexaDb) {
    globalForDb.nexaDb = createDriver().catch((error: unknown) => {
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
