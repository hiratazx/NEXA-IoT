import { db } from "@/lib/db";

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function uniqueNewsSlug(base: string, excludeId?: number) {
  const root = base || "berita";
  let candidate = root;
  let counter = 2;

  while (true) {
    const row = db
      .prepare("SELECT id FROM news WHERE slug = ? AND id != ?")
      .get(candidate, excludeId ?? -1) as { id: number } | undefined;
    if (!row) return candidate;
    candidate = `${root}-${counter}`;
    counter += 1;
  }
}
