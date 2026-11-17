// Diagnosa database Postgres: daftar tabel, jumlah baris, dan petunjuk bila belum siap.
import path from "node:path";
import { existsSync } from "node:fs";
import { databaseSource, databaseUrl, hostOf, loadEnv } from "./env.mjs";
import { connect } from "./pg.mjs";

const TABLES = ["news", "products", "messages", "subscribers", "admins"];
const NOT_MARKER = "email NOT LIKE '\\_\\_%'";

const env = loadEnv();
const url = databaseUrl(env);

function envFileHint() {
  return existsSync(path.join(process.cwd(), ".env.local"))
    ? "DATABASE_URL tidak ada di .env.local."
    : "Buat .env.local berisi DATABASE_URL dari dashboard Postgres (Aiven → Overview → Quick connect).";
}

if (!url) {
  console.error("Diagnosa database NEXA\n");
  console.error("DATABASE_URL tidak ditemukan.");
  console.error(envFileHint());
  process.exit(1);
}

let client;
let exitCode = 0;

console.log("Diagnosa database NEXA\n");
console.log("Mode        : Postgres (TCP)");
console.log(`Host        : ${hostOf(url)}`);
console.log(`URL dari    : ${databaseSource(env)}`);

try {
  client = await connect(url);

  const tables = await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
  );
  const names = tables.rows.map((row) => String(row.table_name));
  console.log(`\nTabel di database ini (${names.length}): ${names.join(", ") || "(tidak ada)"}`);

  const missing = TABLES.filter((name) => !names.includes(name));
  if (missing.length > 0) {
    console.log(`Tabel aplikasi yang belum ada: ${missing.join(", ")}`);
    console.log("\nKESIMPULAN: database ini belum punya skema aplikasi.");
    console.log("Jalankan: npm run db:seed");
    exitCode = 1;
  } else {
    console.log("\nJumlah baris:");
    let total = 0;
    for (const name of TABLES) {
      const countSql =
        name === "admins"
          ? `SELECT COUNT(*) AS total FROM admins WHERE ${NOT_MARKER}`
          : `SELECT COUNT(*) AS total FROM ${name}`;
      const result = await client.query(countSql);
      const count = Number(result.rows[0]?.total ?? 0);
      total += count;
      console.log(`  ${name.padEnd(12)} ${count}`);
    }

    if (total === 0) {
      console.log("\nKESIMPULAN: skema ada tapi data kosong. Jalankan: npm run db:seed");
      exitCode = 1;
    } else {
      console.log(`\nKESIMPULAN: database terisi (${total} baris, penanda bootstrap tidak dihitung).`);
    }
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  const code = error && typeof error === "object" && "code" in error ? error.code : "";
  console.error("\nGAGAL:", message);
  if (code === "28P01" || /password|authentication/i.test(message)) {
    console.error("Kata sandi ditolak. Salin ulang connection string dari dashboard Aiven.");
  } else if (code === "3D000" || /database .* does not exist/i.test(message)) {
    console.error("Database tidak ditemukan. Periksa nama database di akhir connection string.");
  } else if (/ENOTFOUND|getaddrinfo/i.test(message)) {
    console.error("Host tidak ditemukan. Periksa connection string; service mungkin dihapus.");
  } else if (/self.signed|certificate|SSL/i.test(message)) {
    console.error("TLS gagal. Pastikan connection string memakai sslmode=require.");
  } else if (/ETIMEDOUT|ECONN|timeout/i.test(message)) {
    console.error("Server tidak menjawab. Periksa port dan status service di dashboard Aiven.");
  }
  exitCode = 1;
} finally {
  if (client) await client.end().catch(() => {});
}

process.exit(exitCode);
