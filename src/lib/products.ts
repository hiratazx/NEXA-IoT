import { dbAll, dbGet } from "@/lib/db";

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

export async function listProducts(category?: string): Promise<Product[]> {
  const rows = category
    ? await dbAll<ProductRow>(
        "SELECT * FROM products WHERE category = ? ORDER BY sort_order ASC, name ASC",
        [category],
      )
    : await dbAll<ProductRow>(
        "SELECT * FROM products ORDER BY sort_order ASC, name ASC",
      );
  return rows.map(mapProduct);
}

export async function featuredProducts(limit = 4): Promise<Product[]> {
  const rows = await dbAll<ProductRow>(
    "SELECT * FROM products WHERE featured = 1 ORDER BY sort_order ASC LIMIT ?",
    [limit],
  );
  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await dbGet<ProductRow>("SELECT * FROM products WHERE slug = ?", [
    slug,
  ]);
  return row ? mapProduct(row) : null;
}

export async function getProductCategories() {
  return dbAll<{ category: string; total: number }>(
    "SELECT category, COUNT(*) AS total FROM products GROUP BY category ORDER BY category ASC",
  );
}

export async function getProductCount() {
  const row = await dbGet<{ total: number }>("SELECT COUNT(*) AS total FROM products");
  return Number(row?.total ?? 0);
}
