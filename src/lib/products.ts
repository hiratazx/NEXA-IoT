import { db } from "@/lib/db";

export type Product = {
  id: number;
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  price: number;
  stock: "Tersedia" | "Pre-order" | "Habis";
  image: string;
  specs: Record<string, string>;
  featured: boolean;
  sortOrder: number;
};

type ProductRow = {
  id: number;
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  price: number;
  stock: Product["stock"];
  image: string;
  specs: string;
  featured: number;
  sort_order: number;
};

function mapProduct(row: ProductRow): Product {
  let specs: Record<string, string> = {};
  try {
    specs = JSON.parse(row.specs) as Record<string, string>;
  } catch {
    specs = {};
  }

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category,
    summary: row.summary,
    description: row.description,
    price: row.price,
    stock: row.stock,
    image: row.image,
    specs,
    featured: row.featured === 1,
    sortOrder: row.sort_order,
  };
}

export const PRODUCT_CATEGORIES = [
  "Rumah & Gedung",
  "Pertanian",
  "Industri",
  "Edukasi & Maker",
] as const;

export function listProducts(category?: string): Product[] {
  const rows = category
    ? (db
        .prepare("SELECT * FROM products WHERE category = ? ORDER BY sort_order ASC, name ASC")
        .all(category) as ProductRow[])
    : (db
        .prepare("SELECT * FROM products ORDER BY sort_order ASC, name ASC")
        .all() as ProductRow[]);
  return rows.map(mapProduct);
}

export function featuredProducts(limit = 4): Product[] {
  const rows = db
    .prepare("SELECT * FROM products WHERE featured = 1 ORDER BY sort_order ASC LIMIT ?")
    .all(limit) as ProductRow[];
  return rows.map(mapProduct);
}

export function getProductBySlug(slug: string): Product | null {
  const row = db
    .prepare("SELECT * FROM products WHERE slug = ?")
    .get(slug) as ProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductCategories() {
  return db
    .prepare(
      "SELECT category, COUNT(*) AS total FROM products GROUP BY category ORDER BY category ASC",
    )
    .all() as { category: string; total: number }[];
}

export function getProductCount() {
  const row = db.prepare("SELECT COUNT(*) AS total FROM products").get() as { total: number };
  return row.total;
}
