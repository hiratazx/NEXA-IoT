import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { NodeTrace } from "@/components/icons";
import {
  PRODUCT_CATEGORIES,
  getProductCategories,
  getProductCount,
  listProducts,
} from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog produk",
  description:
    "Board, sensor, gateway, dan kit IoT untuk rumah, pertanian, industri, dan edukasi. Lihat spesifikasi dan isi paket sebelum membeli.",
};

type SearchParams = Promise<{ kategori?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { kategori } = await searchParams;
  const selected = kategori && PRODUCT_CATEGORIES.includes(kategori as (typeof PRODUCT_CATEGORIES)[number])
    ? kategori
    : undefined;
  const invalidCategory = Boolean(kategori && !selected);
  const [products, categories, total] = await Promise.all([
    selected ? listProducts(selected) : listProducts(),
    getProductCategories(),
    getProductCount(),
  ]);

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page py-10 md:py-14">
          <p className="kicker">
            <NodeTrace />
            Katalog
          </p>
          <h1 className="display mt-4 max-w-3xl">Komponen untuk proyek yang ingin selesai.</h1>
          <p className="lead mt-5 max-w-2xl">
            Pilih berdasarkan tempat proyek dipasang. Setiap produk memuat ringkasan, isi paket,
            dan parameter yang perlu dicek sebelum membeli.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div className="flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold text-muted">Filter kategori</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href="/produk"
                  aria-current={!selected ? "page" : undefined}
                  className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium transition-colors ${
                    !selected
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-cream hover:border-ink/50"
                  }`}
                >
                  Semua
                  <span className={`ml-2 text-xs ${!selected ? "text-paper/60" : "text-muted"}`}>
                    {total}
                  </span>
                </Link>
                {categories.map((category) => {
                  const active = selected === category.category;
                  return (
                    <Link
                      key={category.category}
                      href={`/produk?kategori=${encodeURIComponent(category.category)}`}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium transition-colors ${
                        active
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-cream hover:border-ink/50"
                      }`}
                    >
                      {category.category}
                      <span className={`ml-2 text-xs ${active ? "text-paper/60" : "text-muted"}`}>
                        {category.total}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
            <p className="text-sm text-muted">
              {invalidCategory
                ? "Kategori tidak ditemukan."
                : `${products.length} produk ditampilkan${selected ? ` untuk ${selected}` : ""}.`}
            </p>
          </div>

          {invalidCategory ? (
            <div className="mt-8 border border-line bg-cream p-6">
              <h2 className="text-lg font-semibold">Kategori itu tidak ada di katalog.</h2>
              <p className="mt-1 text-sm text-muted">
                Mungkin tautannya sudah berubah. Kembali ke daftar lengkap untuk melihat semua
                produk.
              </p>
              <Link href="/produk" className="btn btn-primary mt-4">
                Lihat semua produk
              </Link>
            </div>
          ) : products.length === 0 ? (
            <div className="mt-8 border border-line bg-cream p-6">
              <h2 className="text-lg font-semibold">Belum ada produk di kategori ini.</h2>
              <p className="mt-1 text-sm text-muted">
                Data produk belum dimasukkan. Coba kategori lain atau buka seluruh katalog.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <p className="mt-8 text-xs leading-relaxed text-muted">
            Harga, stok, dan ketersediaan di halaman ini adalah data contoh untuk demo tugas kuliah.
          </p>
        </div>
      </section>
    </>
  );
}
