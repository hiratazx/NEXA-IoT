import { dbAll, dbGet, dbRun } from "@/lib/db";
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
  featured: number;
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
    featured: row.featured === 1,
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
  const params: (string | number)[] = [];

  if (status !== "all") {
    clauses.push("status = ?");
    params.push(status);
  }
  if (category) {
    clauses.push("category = ?");
    params.push(category);
  }
  if (query) {
    clauses.push("(title LIKE ? OR excerpt LIKE ? OR content LIKE ?)");
    const needle = `%${query}%`;
    params.push(needle, needle, needle);
  }

  return {
    sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function listNews(options: ListOptions = {}): Promise<News[]> {
  const { sql, params } = whereClause(options);
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;
  const order =
    options.order === "featured"
      ? "featured DESC, COALESCE(published_at, created_at) DESC"
      : "COALESCE(published_at, created_at) DESC";

  const rows = await dbAll<NewsRow>(
    `SELECT * FROM news ${sql} ORDER BY ${order} LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return rows.map(mapNews);
}

export async function countNews(options: ListOptions = {}) {
  const { sql, params } = whereClause(options);
  const row = await dbGet<{ total: number }>(
    `SELECT COUNT(*) AS total FROM news ${sql}`,
    params,
  );
  return Number(row?.total ?? 0);
}

export async function getNewsBySlug(slug: string): Promise<News | null> {
  const row = await dbGet<NewsRow>(
    "SELECT * FROM news WHERE slug = ? AND status = 'published'",
    [slug],
  );
  return row ? mapNews(row) : null;
}

export async function getNewsById(id: number): Promise<News | null> {
  const row = await dbGet<NewsRow>("SELECT * FROM news WHERE id = ?", [id]);
  return row ? mapNews(row) : null;
}

export async function getRelatedNews(
  category: string,
  excludeId: number,
  limit = 2,
): Promise<News[]> {
  const rows = await dbAll<NewsRow>(
    `SELECT * FROM news
     WHERE status = 'published' AND category = ? AND id != ?
     ORDER BY COALESCE(published_at, created_at) DESC
     LIMIT ?`,
    [category, excludeId, limit],
  );
  return rows.map(mapNews);
}

export async function getNewsCategories() {
  return dbAll<{ category: string; total: number }>(
    `SELECT category, COUNT(*) AS total FROM news
     WHERE status = 'published' GROUP BY category ORDER BY total DESC, category ASC`,
  );
}

export async function incrementNewsViews(id: number) {
  await dbRun("UPDATE news SET views = views + 1 WHERE id = ?", [id]);
}

export async function getNewsStats() {
  const row = await dbGet<{
    total: number;
    published: number;
    draft: number;
    views: number;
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

  const result = await dbRun(
    `INSERT INTO news
      (title, slug, category, excerpt, content, image, author, status, featured, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.title,
      slug,
      input.category,
      input.excerpt,
      input.content,
      input.image,
      input.author,
      input.status,
      input.featured ? 1 : 0,
      publishedAt,
      stamp,
      stamp,
    ],
  );

  return Number(result.lastInsertRowid);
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
      title = ?, slug = ?, category = ?, excerpt = ?, content = ?, image = ?,
      author = ?, status = ?, featured = ?, published_at = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.title,
      slug,
      input.category,
      input.excerpt,
      input.content,
      input.image,
      input.author,
      input.status,
      input.featured ? 1 : 0,
      publishedAt,
      now,
      id,
    ],
  );

  return true;
}

export async function deleteNews(id: number) {
  const result = await dbRun("DELETE FROM news WHERE id = ?", [id]);
  return result.changes > 0;
}
