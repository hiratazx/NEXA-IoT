// Diagnosa database: memakai resolver env Turso yang sama dengan src/lib/db.ts.
import { createClient } from "@libsql/client/web";
import { mkdirSync } from "node:fs";
import path from "node:path";

const TABLES = ["news", "products", "messages", "subscribers", "admins"];

// Nama tanpa prefix diutamakan, lalu variabel berakhiran _<name> (prefix terpendek dulu).
function findEnv(name, env = process.env) {
  const direct = env[name]?.trim();
  if (direct) return direct;

  const suffix = `_${name}`;
  const matches = Object.keys(env)
    .filter((key) => key.endsWith(suffix) && env[key]?.trim())
    .sort((a, b) => a.length - b.length);

  return matches.length > 0 ? env[matches[0]].trim() : "";
}

function envSource(name) {
  if (process.env[name]?.trim()) return name;
  const suffix = `_${name}`;
  return (
    Object.keys(process.env)
      .filter((key) => key.endsWith(suffix) && process.env[key]?.trim())
      .sort((a, b) => a.length - b.length)[0] ?? "(tidak ada)"
  );
}

function mask(value) {
  if (!value) return "(kosong)";
  if (value.length <= 12) return `${value.slice(0, 3)}…`;
  return `${value.slice(0, 10)}…${value.slice(-4)} (${value.length} karakter)`;
}

const url = findEnv("TURSO_DATABASE_URL");
const token = findEnv("TURSO_AUTH_TOKEN");
const localPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "nexa.db");

async function checkRemote() {
  console.log("Mode        : Turso (remote)");
  console.log(`URL         : ${url} (dari ${envSource("TURSO_DATABASE_URL")})`);
  console.log(`Token       : ${mask(token)} (dari ${envSource("TURSO_AUTH_TOKEN")})`);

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
      "\nKESIMPULAN: database ini belum pernah dipakai aplikasi, atau ini database lain.\n" +
        "Buka situs Vercel sekali agar skema dibuat, lalu jalankan ulang perintah ini.",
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
    console.log(
      "\nKESIMPULAN: skema sudah dibuat tapi data belum masuk.\n" +
        "Ini terjadi bila menyiapkan database sebelum menambah data awal. Jalankan:\n" +
        "  node --env-file=.env.local scripts/db-fill.mjs",
    );
    return 1;
  }

  console.log(
    `\nKESIMPULAN: database terisi (${total} baris).\n` +
      "Bila klien SQL masih kosong, muat ulang koneksinya; kalau tetap kosong, klien itu menunjuk database lain.",
  );
  return 0;
}

async function checkLocal() {
  console.log("Mode        : SQLite lokal");
  console.log(`File        : ${localPath}`);
  if (!process.env.DATABASE_PATH) console.log("(DATABASE_PATH tidak diatur, memakai default)");
  mkdirSync(path.dirname(localPath), { recursive: true });

  const { DatabaseSync } = await import("node:sqlite");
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

  if (total === 0) {
    console.log("\nKESIMPULAN: database lokal masih kosong. Jalankan: npm run db:seed");
    return 1;
  }
  console.log(`\nKESIMPULAN: database lokal terisi (${total} baris).`);
  return 0;
}

console.log("Diagnosa database NEXA\n");
try {
  const code = url ? await checkRemote() : await checkLocal();
  process.exit(code);
} catch (error) {
  console.error("\nGAGAL terhubung:", error instanceof Error ? error.message : error);
  console.error(
    "\nPeriksa: URL berawalan libsql://, token milik database yang sama, dan database belum dihapus di dashboard Turso.",
  );
  process.exit(1);
}
