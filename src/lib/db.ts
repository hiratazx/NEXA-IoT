import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const globalForDb = globalThis as unknown as { nexaDb?: DatabaseSync };

function createDb() {
  const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "nexa.db");
  mkdirSync(path.dirname(dbPath), { recursive: true });

  const database = new DatabaseSync(dbPath);
  database.exec("PRAGMA journal_mode = WAL");
  database.exec("PRAGMA foreign_keys = ON");
  database.exec("PRAGMA busy_timeout = 5000");
  database.exec(readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8"));
  return database;
}

export const db = globalForDb.nexaDb ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.nexaDb = db;
}
