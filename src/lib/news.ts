import { db } from "@/lib/db";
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

export function listNews(options: ListOptions = {}): News[] {
  const { sql, params } = whereClause(options);
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;
  const order =
    options.order === "featured"
      ? "featured DESC, COALESCE(published_at, created_at) DESC"
      : "COALESCE(published_at, created_at) DESC";

  const rows = db
    .prepare(
      `SELECT * FROM news ${sql} ORDER BY ${order} LIMIT ? OFFSET ?`,
    )
    .all(...params, limit, offset) as NewsRow[];

  return rows.map(mapNews);
}

export function countNews(options: ListOptions = {}) {
  const { sql, params } = whereClause(options);
  const row = db
    .prepare(`SELECT COUNT(*) AS total FROM news ${sql}`)
    .get(...params) as { total: number };
  return row.total;
}

export function getNewsBySlug(slug: string): News | null {
  const row = db
    .prepare("SELECT * FROM news WHERE slug = ? AND status = 'published'")
    .get(slug) as NewsRow | undefined;
  return row ? mapNews(row) : null;
}

export function getNewsById(id: number): News | null {
  const row = db.prepare("SELECT * FROM news WHERE id = ?").get(id) as NewsRow | undefined;
  return row ? mapNews(row) : null;
}

export function getRelatedNews(category: string, excludeId: number, limit = 2): News[] {
  const rows = db
    .prepare(
      `SELECT * FROM news
       WHERE status = 'published' AND category = ? AND id != ?
       ORDER BY COALESCE(published_at, created_at) DESC
       LIMIT ?`,
    )
    .all(category, excludeId, limit) as NewsRow[];
  return rows.map(mapNews);
}

export function getNewsCategories() {
  return db
    .prepare(
      `SELECT category, COUNT(*) AS total FROM news
       WHERE status = 'published' GROUP BY category ORDER BY total DESC, category ASC`,
    )
    .all() as { category: string; total: number }[];
}

export function incrementNewsViews(id: number) {
  db.prepare("UPDATE news SET views = views + 1 WHERE id = ?").run(id);
}

export function getNewsStats() {
  const row = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
         SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft,
         COALESCE(SUM(views), 0) AS views
       FROM news`,
    )
    .get() as { total: number; published: number; draft: number; views: number };
  return {
    total: row.total,
    published: row.published ?? 0,
    draft: row.draft ?? 0,
    views: row.views ?? 0,
  };
}

export function createNews(input: NewsInput) {
  const slug = uniqueNewsSlug(input.slug?.trim() || slugify(input.title));
  const stamp = new Date().toISOString();
  const publishedAt =
    input.status === "published" ? input.publishedAt || stamp : null;

  const result = db
    .prepare(
      `INSERT INTO news
        (title, slug, category, excerpt, content, image, author, status, featured, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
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
    );

  return Number(result.lastInsertRowid);
}

export function updateNews(id: number, input: NewsInput) {
  const current = getNewsById(id);
  if (!current) return false;

  const slug = uniqueNewsSlug(input.slug?.trim() || slugify(input.title), id);
  const now = new Date().toISOString();
  const publishedAt =
    input.status === "published"
      ? input.publishedAt || current.publishedAt || now
      : null;

  db.prepare(
    `UPDATE news SET
      title = ?, slug = ?, category = ?, excerpt = ?, content = ?, image = ?,
      author = ?, status = ?, featured = ?, published_at = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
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
  );

  return true;
}

export function deleteNews(id: number) {
  const result = db.prepare("DELETE FROM news WHERE id = ?").run(id);
  return result.changes > 0;
}
