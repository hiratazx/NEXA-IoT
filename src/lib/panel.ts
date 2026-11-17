import { dbGet } from "@/lib/db";

export async function getPanelCounts() {
  const row = await dbGet<{
    news: number | string;
    products: number | string;
    messages: number | string;
  }>(
    `SELECT
       (SELECT COUNT(*) FROM news) AS news,
       (SELECT COUNT(*) FROM products) AS products,
       (SELECT COUNT(*) FROM messages) AS messages`,
  );

  return {
    news: Number(row?.news ?? 0),
    products: Number(row?.products ?? 0),
    messages: Number(row?.messages ?? 0),
  };
}
