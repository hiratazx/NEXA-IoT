import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { randomBytes, scryptSync } from "node:crypto";
import path from "node:path";

const root = process.cwd();
const dbPath = process.env.DATABASE_PATH || path.join(root, "data", "nexa.db");
mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");
db.exec("PRAGMA busy_timeout = 5000");
db.exec(readFileSync(path.join(root, "db", "schema.sql"), "utf8"));

const seed = JSON.parse(
  readFileSync(path.join(root, "src", "lib", "seed-data.json"), "utf8"),
);

const newsCount = db.prepare("SELECT COUNT(*) AS total FROM news").get().total;
const productCount = db.prepare("SELECT COUNT(*) AS total FROM products").get().total;

if (newsCount === 0) {
  const insert = db.prepare(`
    INSERT INTO news (title, slug, category, excerpt, content, image, author, status, featured, views, created_at, updated_at, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of seed.news) {
    const status = item.status || "published";
    const publishedAt = status === "published" ? item.publishedAt : null;
    const stamp = publishedAt || "2026-11-16T09:00:00.000Z";
    insert.run(
      item.title,
      item.slug,
      item.category,
      item.excerpt,
      item.content,
      item.image,
      "Tim NEXA",
      status,
      item.featured,
      item.views,
      stamp,
      stamp,
      publishedAt,
    );
  }
  console.log(`Seed news: ${seed.news.length} baris`);
}

if (productCount === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, slug, category, summary, description, price, stock, image, specs, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of seed.products) {
    insert.run(
      item.name,
      item.slug,
      item.category,
      item.summary,
      item.description,
      item.price,
      item.stock,
      item.image,
      JSON.stringify(item.specs),
      item.featured,
      item.sort,
    );
  }
  console.log(`Seed products: ${seed.products.length} baris`);
}

console.log(`Database siap di ${dbPath}`);

// Superuser pertama dari environment, hanya bila tabel admins masih kosong.
const adminCount = db.prepare("SELECT COUNT(*) AS total FROM admins").get().total;
const marker = db
  .prepare("SELECT id FROM admins WHERE email = ?")
  .get("__bootstrap_superuser");

if (adminCount === 0 && !marker) {
  const email = (process.env.ADMIN_EMAIL || "superuser@nexa.local").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || (process.env.VERCEL ? "" : "nexa-admin");
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  if (!emailValid) {
    console.log("Superuser tidak dibuat: ADMIN_EMAIL belum diisi dengan benar.");
  } else if (password.length < 10) {
    console.log("Superuser tidak dibuat: ADMIN_PASSWORD minimal 10 karakter.");
  } else {
    const salt = randomBytes(16);
    const derived = scryptSync(password.normalize("NFKC"), salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });
    db.prepare(
      "INSERT INTO admins (email, name, role, password_hash) VALUES (?, ?, 'superuser', '!')",
    ).run("__bootstrap_superuser", "penanda");
    db.prepare(
      "INSERT INTO admins (email, name, role, password_hash) VALUES (?, ?, 'superuser', ?)",
    ).run(
      email,
      "Superuser",
      `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`,
    );
    console.log(`Superuser dibuat: ${email}`);
  }
}

