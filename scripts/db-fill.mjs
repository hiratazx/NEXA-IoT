// Mengisi data awal ke database Turso yang skemanya sudah ada tapi masih kosong.
// Aman dijalankan berkali-kali: baris yang sudah ada tidak diduplikasi.
import { createClient } from "@libsql/client/web";
import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

function findEnv(name, env = process.env) {
  const direct = env[name]?.trim();
  if (direct) return direct;

  const suffix = `_${name}`;
  const matches = Object.keys(env)
    .filter((key) => key.endsWith(suffix) && env[key]?.trim())
    .sort((a, b) => a.length - b.length);

  return matches.length > 0 ? env[matches[0]].trim() : "";
}

function hostOf(url) {
  return new URL(url.replace(/^libsql:/, "https:")).host;
}

const NOT_MARKER = "email NOT LIKE '\\_\\_%' ESCAPE '\\'";

async function main() {
  const url = findEnv("TURSO_DATABASE_URL");
  const token = findEnv("TURSO_AUTH_TOKEN");

  if (!url || !token) {
    console.error(
      "TURSO_DATABASE_URL / TURSO_AUTH_TOKEN tidak ditemukan.\n" +
        "Jalankan dengan: node --env-file=.env.local scripts/db-fill.mjs",
    );
    return 1;
  }

  const root = process.cwd();
  const seed = JSON.parse(readFileSync(path.join(root, "src", "lib", "seed-data.json"), "utf8"));
  const client = createClient({ url, authToken: token, intMode: "number" });

  console.log(`Database tujuan: ${hostOf(url)}`);

  await client.executeMultiple(readFileSync(path.join(root, "db", "schema.sql"), "utf8"));

  const counts = await client.execute(
    `SELECT (SELECT COUNT(*) FROM news) AS news_count, (SELECT COUNT(*) FROM products) AS product_count`,
  );
  const newsCount = Number(counts.rows[0]?.news_count ?? 0);
  const productCount = Number(counts.rows[0]?.product_count ?? 0);

  const statements = [];

  if (newsCount === 0) {
    for (const item of seed.news) {
      const status = item.status || "published";
      const publishedAt = status === "published" ? item.publishedAt : null;
      const stamp = publishedAt || "2026-11-16T09:00:00.000Z";
      statements.push({
        sql: `INSERT INTO news
          (title, slug, category, excerpt, content, image, author, status, featured, views, created_at, updated_at, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(slug) DO NOTHING`,
        args: [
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
        ],
      });
    }
  }

  if (productCount === 0) {
    for (const item of seed.products) {
      statements.push({
        sql: `INSERT INTO products
          (name, slug, category, summary, description, price, stock, image, specs, featured, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(slug) DO NOTHING`,
        args: [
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
        ],
      });
    }
  }

  if (statements.length === 0) {
    console.log(`Tidak ada yang diisi ulang. Berita: ${newsCount}, produk: ${productCount}.`);
  } else {
    await client.batch(statements, "write");
    console.log(
      `Selesai. Berita ditambahkan: ${newsCount === 0 ? seed.news.length : 0}, ` +
        `produk ditambahkan: ${productCount === 0 ? seed.products.length : 0}.`,
    );
  }

  // Superuser pertama dari env, hanya bila tabel admins masih kosong.
  const admins = await client.execute(`SELECT COUNT(*) AS total FROM admins WHERE ${NOT_MARKER}`);
  if (Number(admins.rows[0]?.total ?? 0) === 0) {
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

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
      await client.batch(
        [
          {
            sql: `INSERT INTO admins (email, name, role, password_hash)
                  VALUES ('__bootstrap_superuser', 'penanda', 'superuser', '!')
                  ON CONFLICT(email) DO NOTHING`,
            args: [],
          },
          {
            sql: `INSERT INTO admins (email, name, role, password_hash)
                  VALUES (?, 'Superuser', 'superuser', ?)
                  ON CONFLICT(email) DO NOTHING`,
            args: [email, hash],
          },
        ],
        "write",
      );
      console.log(`Superuser dibuat: ${email}`);
    }
  }

  const final = await client.execute(
    `SELECT (SELECT COUNT(*) FROM news) AS n, (SELECT COUNT(*) FROM products) AS p,
            (SELECT COUNT(*) FROM admins WHERE ${NOT_MARKER}) AS a`,
  );
  console.log(
    `Isi akhir: berita ${final.rows[0].n}, produk ${final.rows[0].p}, admin ${final.rows[0].a}.`,
  );
  return 0;
}

try {
  process.exit(await main());
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("\nGAGAL:", message);
  if (/401|403|UNAUTHORIZED|FORBIDDEN/i.test(message)) {
    console.error(
      "Token ditolak. Salin ulang TURSO_AUTH_TOKEN dari database yang sama, atau buat token baru di dashboard Turso.",
    );
  } else if (/404|not found|DNS|ENOTFOUND/i.test(message)) {
    console.error("Host tidak ditemukan. Periksa URL database; mungkin database sudah dihapus.");
  } else if (/502|503|ECONN|fetch failed/i.test(message)) {
    console.error("Server Turso tidak menjawab. Coba lagi, atau periksa region database.");
  }
  process.exit(1);
}
