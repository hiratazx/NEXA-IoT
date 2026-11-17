// Membuat skema, mengisi data contoh, dan membuat superuser pertama di Postgres.
// Aman dijalankan berulang: tabel memakai IF NOT EXISTS dan insert memakai ON CONFLICT.
import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { databaseSource, databaseUrl, hostOf, loadEnv } from "./env.mjs";
import { connect } from "./pg.mjs";

const NOT_MARKER = "email NOT LIKE '\\_\\_%'";

const env = loadEnv();
const url = databaseUrl(env);

if (!url) {
  console.error("DATABASE_URL tidak ditemukan.");
  console.error(
    "Buat .env.local berisi connection string Postgres (Aiven → Overview → Quick connect), lalu ulangi.",
  );
  process.exit(1);
}

const root = process.cwd();
const seed = JSON.parse(
  readFileSync(path.join(root, "src", "lib", "seed-data.json"), "utf8"),
);

function schemaStatements() {
  return readFileSync(path.join(root, "db", "schema.sql"), "utf8")
    .split(/\r?\n/)
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

let client;
let exitCode = 0;

try {
  client = await connect(url);
  console.log(`Database tujuan: ${hostOf(url)} (${databaseSource(env)})`);

  for (const statement of schemaStatements()) {
    await client.query(statement);
  }

  const counts = await client.query(
    `SELECT (SELECT COUNT(*) FROM news) AS news_count,
            (SELECT COUNT(*) FROM products) AS product_count`,
  );
  const newsCount = Number(counts.rows[0]?.news_count ?? 0);
  const productCount = Number(counts.rows[0]?.product_count ?? 0);

  let newsAdded = 0;
  let productsAdded = 0;

  if (newsCount === 0) {
    for (const item of seed.news) {
      const status = item.status || "published";
      const publishedAt = status === "published" ? item.publishedAt : null;
      const stamp = publishedAt || "2026-11-16T09:00:00.000Z";
      const result = await client.query(
        `INSERT INTO news
          (title, slug, category, excerpt, content, image, author, status, featured, views, created_at, updated_at, published_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (slug) DO NOTHING`,
        [
          item.title,
          item.slug,
          item.category,
          item.excerpt,
          item.content,
          item.image,
          "Tim NEXA",
          status,
          item.featured === 1,
          item.views,
          stamp,
          stamp,
          publishedAt,
        ],
      );
      newsAdded += result.rowCount ?? 0;
    }
  }

  if (productCount === 0) {
    for (const item of seed.products) {
      const result = await client.query(
        `INSERT INTO products
          (name, slug, category, summary, description, price, stock, image, specs, featured, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (slug) DO NOTHING`,
        [
          item.name,
          item.slug,
          item.category,
          item.summary,
          item.description,
          item.price,
          item.stock,
          item.image,
          JSON.stringify(item.specs),
          item.featured === 1,
          item.sort,
        ],
      );
      productsAdded += result.rowCount ?? 0;
    }
  }

  console.log(`Berita ditambahkan: ${newsAdded}, produk ditambahkan: ${productsAdded}.`);

  const admins = await client.query(
    `SELECT COUNT(*) AS total FROM admins WHERE ${NOT_MARKER}`,
  );
  if (Number(admins.rows[0]?.total ?? 0) === 0) {
    const email = (env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = env.ADMIN_PASSWORD || "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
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
      const hash = `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;
      await client.query(
        `INSERT INTO admins (email, name, role, password_hash)
         VALUES ($1, 'Superuser', 'superuser', $2)
         ON CONFLICT DO NOTHING`,
        [email, hash],
      );
      await client.query(
        `INSERT INTO admins (email, name, role, password_hash)
         VALUES ('__bootstrap_superuser', 'penanda', 'superuser', '!')
         ON CONFLICT DO NOTHING`,
      );
      console.log(`Superuser dibuat: ${email}`);
    }
  }

  const final = await client.query(
    `SELECT (SELECT COUNT(*) FROM news) AS n,
            (SELECT COUNT(*) FROM products) AS p,
            (SELECT COUNT(*) FROM admins WHERE ${NOT_MARKER}) AS a`,
  );
  console.log(
    `Isi akhir: berita ${final.rows[0].n}, produk ${final.rows[0].p}, admin ${final.rows[0].a}.`,
  );
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  const code = error && typeof error === "object" && "code" in error ? error.code : "";
  console.error("\nGAGAL:", message);
  if (code === "28P01" || /password|authentication/i.test(message)) {
    console.error("Kata sandi ditolak. Salin ulang connection string dari dashboard Aiven.");
  } else if (code === "3D000" || /database .* does not exist/i.test(message)) {
    console.error("Database tidak ditemukan. Periksa nama database di connection string.");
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
