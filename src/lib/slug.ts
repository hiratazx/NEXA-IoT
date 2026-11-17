import { dbGet } from "@/lib/db";

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export async function uniqueNewsSlug(base: string, excludeId?: number) {
  const root = base || "berita";
  let candidate = root;
  let counter = 2;

  while (true) {
    const row = await dbGet<{ id: number }>(
      "SELECT id FROM news WHERE slug = $1 AND id != $2",
      [candidate, excludeId ?? -1],
    );
    if (!row) return candidate;
    candidate = `${root}-${counter}`;
    counter += 1;
  }
}

export async function uniqueProductSlug(base: string, excludeId?: number) {
  const root = base || "produk";
  let candidate = root;
  let counter = 2;

  while (true) {
    const row = await dbGet<{ id: number }>(
      "SELECT id FROM products WHERE slug = $1 AND id != $2",
      [candidate, excludeId ?? -1],
    );
    if (!row) return candidate;
    candidate = `${root}-${counter}`;
    counter += 1;
  }
}
