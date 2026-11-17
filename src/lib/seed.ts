import type { Client, InStatement } from "@libsql/client/web";
import seedJson from "@/lib/seed-data.json";

type SeedNews = {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  featured: number;
  views: number;
  publishedAt: string | null;
  status?: "published" | "draft";
};

type SeedProduct = {
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  price: number;
  stock: string;
  image: string;
  featured: number;
  sort: number;
  specs: Record<string, string>;
};

const seed = seedJson as unknown as { news: SeedNews[]; products: SeedProduct[] };

export async function seedIfEmpty(client: Client) {
  const result = await client.execute(
    `SELECT
       (SELECT COUNT(*) FROM news) AS news_count,
       (SELECT COUNT(*) FROM products) AS product_count`,
  );
  const row = result.rows[0] as unknown as
    | { news_count: number; product_count: number }
    | undefined;
  const newsCount = Number(row?.news_count ?? 0);
  const productCount = Number(row?.product_count ?? 0);

  if (newsCount > 0 && productCount > 0) return;

  const statements: InStatement[] = [];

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

  if (statements.length === 0) return;
  await client.batch(statements, "write");
  console.info(
    `[nexa] Seed Turso: ${newsCount === 0 ? seed.news.length : 0} berita, ${
      productCount === 0 ? seed.products.length : 0
    } produk.`,
  );
}
