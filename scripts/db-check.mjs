// Diagnosa database: Turso bila kredensial tersedia, jika tidak file SQLite lokal.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { existsSync } from "node:fs";
import { envSource, findEnv, hostOf, loadEnv } from "./env.mjs";

const TABLES = ["news", "products", "messages", "subscribers", "admins"];

const env = loadEnv();
const url = findEnv(env, "TURSO_DATABASE_URL");
const token = findEnv(env, "TURSO_AUTH_TOKEN");
const localPath = env.DATABASE_PATH || path.join(process.cwd(), "data", "nexa.db");

function mask(value) {
  if (!value) return "(kosong)";
  if (value.length <= 12) return `${value.slice(0, 3)}…`;
  return `${value.slice(0, 10)}…${value.slice(-4)} (${value.length} karakter)`;
}

function envFileHint() {
  return existsSync(path.join(process.cwd(), ".env.local"))
    ? "NEXA_TURSO_DATABASE_URL / NEXA_TURSO_AUTH_TOKEN tidak ada di .env.local."
    : "Buat .env.local berisi NEXA_TURSO_DATABASE_URL dan NEXA_TURSO_AUTH_TOKEN dari Vercel.";
}

async function checkRemote() {
  const { createClient } = await import("@libsql/client/web");
  console.log("Mode        : Turso (remote)");
  console.log(`Host        : ${hostOf(url)}`);
  console.log(`URL dari    : ${envSource(env, "TURSO_DATABASE_URL")}`);
  console.log(`Token       : ${mask(token)} (dari ${envSource(env, "TURSO_AUTH_TOKEN")})`);

  const client = createClient({ url, authToken: token, intMode: "number" });

  const tables = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  );
  const names = tables.rows.map((row) => String(row.name));
  console.log(`\nTabel di database ini (${names.length}): ${names.join(", ") || "(tidak ada)"}`);

  const missing = TABLES.filter((name) => !names.includes(name));
  if (missing.length > 0) {
    console.log(`Tabel aplikasi yang belum ada: ${missing.join(", ")}`);
    console.log(
      "\nKESIMPULAN: database ini belum punya skema aplikasi.\n" +
        "Jalankan: npm run db:fill",
    );
    return 1;
  }

  console.log("\nJumlah baris:");
  let total = 0;
  for (const name of TABLES) {
    const result = await client.execute(`SELECT COUNT(*) AS total FROM ${name}`);
    const count = Number(result.rows[0]?.total ?? 0);
    total += count;
    console.log(`  ${name.padEnd(12)} ${count}`);
  }

  if (total === 0) {
    console.log("\nKESIMPULAN: skema ada tapi data kosong. Jalankan: npm run db:fill");
    return 1;
  }

  console.log(`\nKESIMPULAN: database Turso terisi (${total} baris).`);
  return 0;
}

async function checkLocal() {
  const { DatabaseSync } = await import("node:sqlite");

  console.log("Mode        : SQLite lokal (TURSO_* tidak ditemukan)");
  console.log(`File        : ${localPath}`);
  console.log(`Peringatan  : ${envFileHint()}`);
  console.log("              Angka di bawah TIDAK mencerminkan isi Turso.");

  mkdirSync(path.dirname(localPath), { recursive: true });
  const db = new DatabaseSync(localPath);
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map((row) => String(row.name));
  console.log(`\nTabel (${tables.length}): ${tables.join(", ") || "(tidak ada)"}`);

  let total = 0;
  if (tables.length > 0) {
    console.log("\nJumlah baris:");
    for (const name of TABLES) {
      if (!tables.includes(name)) continue;
      const count = Number(db.prepare(`SELECT COUNT(*) AS total FROM ${name}`).get().total);
      total += count;
      console.log(`  ${name.padEnd(12)} ${count}`);
    }
  }

  const missingLocal = TABLES.filter((name) => !tables.includes(name));
  if (missingLocal.length > 0) {
    console.log(`\nTabel yang belum ada di file lokal: ${missingLocal.join(", ")}`);
    console.log("Jalankan: npm run db:seed");
  }

  if (total === 0) {
    console.log("\nKESIMPULAN: database lokal masih kosong. Jalankan: npm run db:seed");
    return 1;
  }
  console.log(`\nKESIMPULAN: database lokal terisi (${total} baris).`);
  return 0;
}

console.log("Diagnosa database NEXA\n");
try {
  const code = url && token ? await checkRemote() : await checkLocal();
  process.exit(code);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("\nGAGAL:", message);
  if (/401|403|UNAUTHORIZED|FORBIDDEN/i.test(message)) {
    console.error("Token ditolak. Salin ulang dari database yang sama, atau buat token baru di Turso.");
  } else if (/404|DNS|ENOTFOUND/i.test(message)) {
    console.error("Host tidak ditemukan. Periksa URL; mungkin database sudah dihapus.");
  }
  process.exit(1);
}
