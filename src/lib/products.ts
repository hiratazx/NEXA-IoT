import { cache } from "react";
import { dbAll, dbGet, dbRun, type DbParam } from "@/lib/db";
import { PRODUCT_CATEGORIES, type ProductStock } from "@/lib/product-form";
import { slugify, uniqueProductSlug } from "@/lib/slug";

export { PRODUCT_CATEGORIES };
export type { ProductStock };

export type Product = {
  id: number;
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  price: number;
  stock: ProductStock;
  image: string;
  specs: Record<string, string>;
  featured: boolean;
  sortOrder: number;
};

export type ProductInput = {
  name: string;
  slug?: string;
  category: string;
  summary: string;
  description: string;
  price: number;
  stock: ProductStock;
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
  stock: ProductStock;
  image: string;
  specs: string;
  featured: boolean;
  sort_order: number;
};

export type ProductFilters = {
  category?: string;
  query?: string;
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
    featured: row.featured,
    sortOrder: row.sort_order,
  };
}

function productWhere({ category, query }: ProductFilters) {
  const clauses: string[] = [];
  const params: DbParam[] = [];
  const param = (value: DbParam) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (category) {
    clauses.push(`category = ${param(category)}`);
  }
  if (query) {
    const needle = `%${query}%`;
    clauses.push(
      `(name ILIKE ${param(needle)} OR summary ILIKE ${param(needle)} OR description ILIKE ${param(needle)})`,
    );
  }

  return {
    sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function listProducts(
  options: string | ProductFilters = {},
): Promise<Product[]> {
  const filters = typeof options === "string" ? { category: options } : options;
  const { sql, params } = productWhere(filters);
  const rows = await dbAll<ProductRow>(
    `SELECT * FROM products ${sql} ORDER BY sort_order ASC, name ASC`,
    params,
  );
  return rows.map(mapProduct);
}

/**
 * Satu round trip untuk daftar produk, kategori, dan total katalog.
 * Pool Aiven dibatasi kecil, jadi kueri halaman publik digabung.
 */
export async function getProductCatalog(
  options: ProductFilters & { featuredOnly?: boolean; limit?: number } = {},
) {
  const clauses: string[] = [];
  const params: DbParam[] = [];
  const param = (value: DbParam) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (options.category) clauses.push(`category = ${param(options.category)}`);
  if (options.query) {
    const needle = `%${options.query}%`;
    clauses.push(
      `(name ILIKE ${param(needle)} OR summary ILIKE ${param(needle)} OR description ILIKE ${param(needle)})`,
    );
  }
  if (options.featuredOnly) clauses.push("featured = TRUE");

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const limit = options.limit ? `LIMIT ${param(options.limit)}` : "";

  const row = await dbGet<{
    products: ProductRow[] | null;
    categories: { category: string; total: number | string }[] | null;
    total: number | string;
  }>(
    `WITH filtered AS (
       SELECT * FROM products
       ${where}
       ORDER BY sort_order ASC, name ASC
       ${limit}
     )
     SELECT
       COALESCE(
         (SELECT json_agg(f ORDER BY f.sort_order ASC, f.name ASC) FROM filtered f),
         '[]'::json
       ) AS products,
       (SELECT COUNT(*) FROM products) AS total,
       COALESCE(
         (SELECT json_agg(c ORDER BY c.category ASC)
          FROM (
            SELECT category, COUNT(*) AS total
              FROM products
             GROUP BY category
          ) c),
         '[]'::json
       ) AS categories`,
    params,
  );

  return {
    products: (row?.products ?? []).map(mapProduct),
    categories: (row?.categories ?? []).map((item) => ({
      category: item.category,
      total: Number(item.total),
    })),
    total: Number(row?.total ?? 0),
  };
}

export async function countProducts(filters: ProductFilters = {}) {
  const { sql, params } = productWhere(filters);
  const row = await dbGet<{ total: number | string }>(
    `SELECT COUNT(*) AS total FROM products ${sql}`,
    params,
  );
  return Number(row?.total ?? 0);
}

export async function featuredProducts(limit = 4): Promise<Product[]> {
  const rows = await dbAll<ProductRow>(
    "SELECT * FROM products WHERE featured = TRUE ORDER BY sort_order ASC LIMIT $1",
    [limit],
  );
  return rows.map(mapProduct);
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const row = await dbGet<ProductRow>("SELECT * FROM products WHERE slug = $1", [
    slug,
  ]);
  return row ? mapProduct(row) : null;
});

export async function getProductById(id: number): Promise<Product | null> {
  const row = await dbGet<ProductRow>("SELECT * FROM products WHERE id = $1", [id]);
  return row ? mapProduct(row) : null;
}

export async function getProductCategories() {
  const rows = await dbAll<{ category: string; total: number | string }>(
    "SELECT category, COUNT(*) AS total FROM products GROUP BY category ORDER BY category ASC",
  );
  return rows.map((row) => ({ category: row.category, total: Number(row.total) }));
}

export async function getProductCount() {
  const row = await dbGet<{ total: number | string }>(
    "SELECT COUNT(*) AS total FROM products",
  );
  return Number(row?.total ?? 0);
}

export async function getNextProductSortOrder() {
  const row = await dbGet<{ next: number | string }>(
    "SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM products",
  );
  return Number(row?.next ?? 1);
}

export async function createProduct(input: ProductInput) {
  const slug = await uniqueProductSlug(input.slug?.trim() || slugify(input.name));

  const row = await dbGet<{ id: number }>(
    `INSERT INTO products
      (name, slug, category, summary, description, price, stock, image, specs, featured, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id`,
    [
      input.name,
      slug,
      input.category,
      input.summary,
      input.description,
      input.price,
      input.stock,
      input.image,
      JSON.stringify(input.specs),
      input.featured,
      input.sortOrder,
    ],
  );

  return Number(row?.id ?? 0);
}

export async function updateProduct(id: number, input: ProductInput) {
  const current = await getProductById(id);
  if (!current) return false;

  const slug = await uniqueProductSlug(input.slug?.trim() || slugify(input.name), id);

  await dbRun(
    `UPDATE products SET
      name = $1, slug = $2, category = $3, summary = $4, description = $5,
      price = $6, stock = $7, image = $8, specs = $9, featured = $10, sort_order = $11
     WHERE id = $12`,
    [
      input.name,
      slug,
      input.category,
      input.summary,
      input.description,
      input.price,
      input.stock,
      input.image,
      JSON.stringify(input.specs),
      input.featured,
      input.sortOrder,
      id,
    ],
  );

  return true;
}

export async function deleteProduct(id: number) {
  const result = await dbRun("DELETE FROM products WHERE id = $1", [id]);
  return result.changes > 0;
}
