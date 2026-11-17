import { cache } from "react";
import { dbAll, dbGet, dbRun, type DbParam } from "@/lib/db";
import { NEWS_CATEGORIES } from "@/lib/news-form";
import { slugify, uniqueNewsSlug } from "@/lib/slug";

export { NEWS_CATEGORIES };

export type NewsStatus = "published" | "draft";

export type News = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  status: NewsStatus;
  featured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type NewsInput = {
  title: string;
  slug?: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  status: NewsStatus;
  featured: boolean;
  publishedAt?: string | null;
};

type NewsRow = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  status: NewsStatus;
  featured: boolean;
  views: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

function mapNews(row: NewsRow): News {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    excerpt: row.excerpt,
    content: row.content,
    image: row.image,
    author: row.author,
    status: row.status,
    featured: row.featured,
    views: row.views,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

type ListOptions = {
  status?: NewsStatus | "all";
  category?: string;
  query?: string;
  limit?: number;
  offset?: number;
  order?: "newest" | "featured";
};

function whereClause({ status = "published", category, query }: ListOptions) {
  const clauses: string[] = [];
  const params: DbParam[] = [];
  const param = (value: DbParam) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (status !== "all") {
    clauses.push(`status = ${param(status)}`);
  }
  if (category) {
    clauses.push(`category = ${param(category)}`);
  }
  if (query) {
    const needle = `%${query}%`;
    clauses.push(
      `(title ILIKE ${param(needle)} OR excerpt ILIKE ${param(needle)} OR content ILIKE ${param(needle)})`,
    );
  }

  return {
    sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function listNews(options: ListOptions = {}): Promise<News[]> {
  const where = whereClause(options);
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;
  const order =
    options.order === "featured"
      ? "featured DESC, COALESCE(published_at, created_at) DESC"
      : "COALESCE(published_at, created_at) DESC";

  const rows = await dbAll<NewsRow>(
    `SELECT * FROM news ${where.sql} ORDER BY ${order} LIMIT $${where.params.length + 1} OFFSET $${where.params.length + 2}`,
    [...where.params, limit, offset],
  );

  return rows.map(mapNews);
}

/**
 * Daftar berita, total hasil filter, dan kategori dalam satu round trip.
 * Halaman indeks publik memakai ini agar tidak menunggu tiga kueri berurutan.
 */
export async function getNewsCatalog(options: ListOptions = {}) {
  const where = whereClause(options);
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;
  const order =
    options.order === "featured"
      ? "featured DESC, COALESCE(published_at, created_at) DESC"
      : "COALESCE(published_at, created_at) DESC";
  const aggregateOrder =
    options.order === "featured"
      ? "f.featured DESC, COALESCE(f.published_at, f.created_at) DESC"
      : "COALESCE(f.published_at, f.created_at) DESC";

  const row = await dbGet<{
    news: NewsRow[] | null;
    categories: { category: string; total: number | string }[] | null;
    total: number | string;
  }>(
    `WITH matched AS (
       SELECT * FROM news ${where.sql}
     ),
     filtered AS (
       SELECT * FROM matched
        ORDER BY ${order}
        LIMIT $${where.params.length + 1} OFFSET $${where.params.length + 2}
     )
     SELECT
       COALESCE(
         (SELECT json_agg(f ORDER BY ${aggregateOrder}) FROM filtered f),
         '[]'::json
       ) AS news,
       (SELECT COUNT(*) FROM matched) AS total,
       COALESCE(
         (SELECT json_agg(c ORDER BY c.total DESC, c.category ASC)
          FROM (
            SELECT category, COUNT(*) AS total
              FROM news
             WHERE status = 'published'
             GROUP BY category
          ) c),
         '[]'::json
       ) AS categories`,
    [...where.params, limit, offset],
  );

  return {
    news: (row?.news ?? []).map(mapNews),
    categories: (row?.categories ?? []).map((item) => ({
      category: item.category,
      total: Number(item.total),
    })),
    total: Number(row?.total ?? 0),
  };
}

export async function countNews(options: ListOptions = {}) {
  const { sql, params } = whereClause(options);
  const row = await dbGet<{ total: number | string }>(
    `SELECT COUNT(*) AS total FROM news ${sql}`,
    params,
  );
  return Number(row?.total ?? 0);
}

export const getNewsBySlug = cache(async (slug: string): Promise<News | null> => {
  const row = await dbGet<NewsRow>(
    "SELECT * FROM news WHERE slug = $1 AND status = 'published'",
    [slug],
  );
  return row ? mapNews(row) : null;
});

export async function getNewsById(id: number): Promise<News | null> {
  const row = await dbGet<NewsRow>("SELECT * FROM news WHERE id = $1", [id]);
  return row ? mapNews(row) : null;
}

export async function getRelatedNews(
  category: string,
  excludeId: number,
  limit = 2,
): Promise<News[]> {
  const rows = await dbAll<NewsRow>(
    `SELECT * FROM news
     WHERE status = 'published' AND category = $1 AND id != $2
     ORDER BY COALESCE(published_at, created_at) DESC
     LIMIT $3`,
    [category, excludeId, limit],
  );
  return rows.map(mapNews);
}

export async function getNewsCategories() {
  const rows = await dbAll<{ category: string; total: number | string }>(
    `SELECT category, COUNT(*) AS total FROM news
     WHERE status = 'published' GROUP BY category ORDER BY total DESC, category ASC`,
  );
  return rows.map((row) => ({ category: row.category, total: Number(row.total) }));
}

export async function incrementNewsViews(id: number) {
  await dbRun("UPDATE news SET views = views + 1 WHERE id = $1", [id]);
}

export async function getNewsStats() {
  const row = await dbGet<{
    total: number | string;
    published: number | string;
    draft: number | string;
    views: number | string;
  }>(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
       SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft,
       COALESCE(SUM(views), 0) AS views
     FROM news`,
  );
  return {
    total: Number(row?.total ?? 0),
    published: Number(row?.published ?? 0),
    draft: Number(row?.draft ?? 0),
    views: Number(row?.views ?? 0),
  };
}

export async function createNews(input: NewsInput) {
  const slug = await uniqueNewsSlug(input.slug?.trim() || slugify(input.title));
  const stamp = new Date().toISOString();
  const publishedAt =
    input.status === "published" ? input.publishedAt || stamp : null;

  const row = await dbGet<{ id: number }>(
    `INSERT INTO news
      (title, slug, category, excerpt, content, image, author, status, featured, published_at, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id`,
    [
      input.title,
      slug,
      input.category,
      input.excerpt,
      input.content,
      input.image,
      input.author,
      input.status,
      input.featured,
      publishedAt,
      stamp,
      stamp,
    ],
  );

  return Number(row?.id ?? 0);
}

export async function updateNews(id: number, input: NewsInput) {
  const current = await getNewsById(id);
  if (!current) return false;

  const slug = await uniqueNewsSlug(input.slug?.trim() || slugify(input.title), id);
  const now = new Date().toISOString();
  const publishedAt =
    input.status === "published"
      ? input.publishedAt || current.publishedAt || now
      : null;

  await dbRun(
    `UPDATE news SET
      title = $1, slug = $2, category = $3, excerpt = $4, content = $5, image = $6,
      author = $7, status = $8, featured = $9, published_at = $10, updated_at = $11
     WHERE id = $12`,
    [
      input.title,
      slug,
      input.category,
      input.excerpt,
      input.content,
      input.image,
      input.author,
      input.status,
      input.featured,
      publishedAt,
      now,
      id,
    ],
  );

  return true;
}

export async function deleteNews(id: number) {
  const result = await dbRun("DELETE FROM news WHERE id = $1", [id]);
  return result.changes > 0;
}
