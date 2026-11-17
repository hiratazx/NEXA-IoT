import type { Metadata } from "next";
import Link from "next/link";
import { AdminFlash } from "@/components/admin/admin-flash";
import { DeleteProductDialog } from "@/components/admin/delete-product-dialog";
import { PencilIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { StockLabel } from "@/components/product-card";
import { formatRupiah } from "@/lib/format";
import {
  countProducts,
  listProducts,
  PRODUCT_CATEGORIES,
} from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produk",
};

type SearchParams = Promise<{
  kategori?: string;
  q?: string;
  ok?: string;
  error?: string;
}>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const kategori = params.kategori || "";
  const selected = PRODUCT_CATEGORIES.includes(
    kategori as (typeof PRODUCT_CATEGORIES)[number],
  )
    ? kategori
    : undefined;
  const query = (params.q || "").trim();

  const [products, filteredTotal] = await Promise.all([
    listProducts({ category: selected, query: query || undefined }),
    countProducts({ category: selected, query: query || undefined }),
  ]);

  const tabHref = (category?: string) => {
    const next = new URLSearchParams();
    if (category) next.set("kategori", category);
    if (query) next.set("q", query);
    const suffix = next.toString();
    return suffix ? `/admin/produk?${suffix}` : "/admin/produk";
  };

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-copper">Konten</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Produk</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Kelola katalog yang tampil di situs publik. Perubahan langsung terlihat setelah
            disimpan.
          </p>
        </div>
        <Link href="/admin/produk/baru" className="btn btn-primary btn-sm shrink-0">
          <PlusIcon className="h-4 w-4" />
          Tambah produk
        </Link>
      </div>

      {(params.ok || params.error) && (
        <div className="mt-5">
          <AdminFlash ok={params.ok} error={params.error} entity="produk" />
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-muted">Filter kategori</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              href={tabHref()}
              aria-current={!selected ? "page" : undefined}
              className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium transition-colors ${
                !selected
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-cream hover:border-ink/50"
              }`}
            >
              Semua
            </Link>
            {PRODUCT_CATEGORIES.map((category) => {
              const active = selected === category;
              return (
                <Link
                  key={category}
                  href={tabHref(category)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-cream hover:border-ink/50"
                  }`}
                >
                  {category}
                </Link>
              );
            })}
          </div>
        </div>

        <form action="/admin/produk" method="get" className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          {selected && <input type="hidden" name="kategori" value={selected} />}
          <div>
            <label htmlFor="admin-product-search" className="field-label">
              Cari produk
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="admin-product-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="nama atau deskripsi..."
                className="field-input w-full pl-9 sm:w-64"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-secondary self-end">
            Cari
          </button>
        </form>
      </div>

      <p className="mt-4 text-xs text-muted" aria-live="polite">
        {filteredTotal} produk ditemukan
        {query ? ` untuk "${query}"` : ""}
        {selected ? ` di kategori ${selected}` : ""}.
      </p>

      {products.length === 0 ? (
        <div className="mt-6 border border-line bg-cream p-6">
          <h2 className="text-lg font-semibold">
            {query || selected ? "Tidak ada produk yang cocok." : "Belum ada produk."}
          </h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
            {query || selected
              ? "Ubah kata kunci atau kembali ke semua kategori untuk melihat daftar lengkap."
              : "Tambahkan produk pertama, atau muat data contoh lewat perintah npm run db:seed."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(query || selected) && (
              <Link href="/admin/produk" className="btn btn-secondary btn-sm">
                Reset filter
              </Link>
            )}
            <Link href="/admin/produk/baru" className="btn btn-primary btn-sm">
              Tambah produk
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-5 border-t border-ink/20">
          {products.map((item) => (
            <li key={item.id} className="border-b border-line">
              <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start">
                {item.image ? (
                  <img
                    src={item.image}
                    alt=""
                    width={160}
                    height={120}
                    loading="lazy"
                    className="h-20 w-28 shrink-0 border border-line bg-paper-deep object-contain p-1 sm:h-16 sm:w-24"
                  />
                ) : (
                  <div className="flex h-20 w-28 shrink-0 items-center justify-center border border-line bg-paper-deep px-2 text-center text-[0.65rem] text-muted sm:h-16 sm:w-24">
                    Tanpa gambar
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[0.7rem] text-muted">{item.category}</span>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
                    <StockLabel stock={item.stock} />
                    {item.featured && (
                      <>
                        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
                        <span className="text-[0.7rem] font-semibold text-copper">Unggulan</span>
                      </>
                    )}
                  </div>
                  <Link
                    href={`/admin/produk/${item.id}`}
                    className="mt-1.5 block text-base font-semibold leading-snug tracking-[-0.015em] hover:text-copper"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-muted">
                    {item.summary}
                  </p>
                  <p className="mt-1.5 text-[0.7rem] text-muted">
                    {formatRupiah(item.price)} · Urutan {item.sortOrder} · ID {item.id}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
                  <Link
                    href={`/admin/produk/${item.id}`}
                    className="btn btn-secondary btn-sm min-h-9 px-2.5"
                    aria-label={`Ubah ${item.name}`}
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    Ubah
                  </Link>
                  <DeleteProductDialog id={item.id} name={item.name} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
