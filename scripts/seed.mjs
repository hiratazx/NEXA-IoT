import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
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
