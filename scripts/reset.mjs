// Menghapus seluruh tabel aplikasi di database pada DATABASE_URL.
// Destruktif: butuh argumen --ya agar tidak terpicu tanpa sengaja.
import { databaseSource, databaseUrl, hostOf, loadEnv } from "./env.mjs";
import { connect } from "./pg.mjs";

const TABLES = ["news", "products", "messages", "subscribers", "admins"];

if (!process.argv.includes("--ya")) {
  console.error("Perintah ini menghapus seluruh tabel aplikasi di database tujuan.");
  console.error("Jalankan ulang dengan: npm run db:reset -- --ya");
  process.exit(1);
}

const env = loadEnv();
const url = databaseUrl(env);

if (!url) {
  console.error("DATABASE_URL tidak ditemukan. Isi .env.local lebih dahulu.");
  process.exit(1);
}

let client;
let exitCode = 0;

try {
  client = await connect(url);
  console.log(`Database tujuan: ${hostOf(url)} (${databaseSource(env)})`);

  for (const table of TABLES) {
    await client.query(`DROP TABLE IF EXISTS ${table} CASCADE`);
    console.log(`Dihapus: ${table}`);
  }
  console.log("\nDatabase direset. Jalankan npm run db:seed untuk membuat data awal.");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("\nGAGAL:", message);
  exitCode = 1;
} finally {
  if (client) await client.end().catch(() => {});
}

process.exit(exitCode);
