import { existsSync, rmSync } from "node:fs";
import path from "node:path";

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "nexa.db");

for (const file of [dbPath, `${dbPath}-wal`, `${dbPath}-shm`]) {
  if (existsSync(file)) {
    rmSync(file, { force: true });
    console.log(`Dihapus: ${file}`);
  }
}

console.log("Database direset. Jalankan npm run db:seed untuk membuat data awal.");
