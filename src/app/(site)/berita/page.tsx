import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard } from "@/components/news-card";
import { NodeTrace, SearchIcon } from "@/components/icons";
import { countNews, getNewsCategories, listNews } from "@/lib/news";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catatan bengkel",
  description:
    "Panduan dan catatan proyek IoT tentang sensor, wiring, jaringan, dan perangkat lapangan.",
};

type SearchParams = Promise<{ q?: string; kategori?: string }>;

export default async function NewsIndexPage({ searchParams }: { searchParams: SearchParams }) {
  const { q, kategori } = await searchParams;
  const query = (q || "").trim();
  const categories = await getNewsCategories();
  const selected = kategori && categories.some((item) => item.category === kategori)
    ? kategori
    : undefined;
  const invalidCategory = Boolean(kategori && !selected);

  const [news, total] = await Promise.all([
    selected || query
      ? listNews({ query: query || undefined, category: selected, limit: 60 })
      : listNews({ limit: 60 }),
    countNews({ category: selected, query: query || undefined }),
  ]);

  const filterHref = (category?: string) => {
    const params = new URLSearchParams();
    if (category) params.set("kategori", category);
    if (query) params.set("q", query);
    const suffix = params.toString();
    return suffix ? `/berita?${suffix}` : "/berita";
  };

  const [lead, ...rest] = news;

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page py-10 md:py-14">
          <p className="kicker">
            <NodeTrace />
            Catatan bengkel
          </p>
          <h1 className="display mt-4 max-w-3xl">Hal kecil yang menentukan hasil rakitan.</h1>
          <p className="lead mt-5 max-w-2xl">
            Catatan tentang sensor, kabel, jaringan, dan keputusan yang sering terlewat. Ditulis
            dari pertanyaan yang muncul saat merakit dan menguji perangkat.
          </p>
        </div>
      </section>

      <section className="section pt-8 md:pt-10">
        <div className="container-page">
          <div className="grid gap-6 border-b border-line pb-7 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs font-semibold text-muted">Filter catatan</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={filterHref()}
                  aria-current={!selected ? "page" : undefined}
                  className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium ${
                    !selected ? "border-ink bg-ink text-paper" : "border-line bg-cream hover:border-ink/50"
                  }`}
                >
                  Semua
                </Link>
                {categories.map((category) => {
                  const active = selected === category.category;
                  return (
                    <Link
                      key={category.category}
                      href={filterHref(category.category)}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium ${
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

            <form action="/berita" method="get" className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
              {selected && <input type="hidden" name="kategori" value={selected} />}
              <div>
                <label htmlFor="news-search" className="field-label">
                  Cari catatan
                </label>
                <div className="relative">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="news-search"
                    name="q"
                    type="search"
                    defaultValue={query}
                    placeholder="sensor, MQTT, kabel..."
                    className="field-input w-full pl-9 sm:w-64"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-secondary self-end">
                Cari
              </button>
            </form>
          </div>

          <p className="mt-5 text-sm text-muted">
            {invalidCategory
              ? "Kategori tidak ditemukan."
              : `${total} catatan ditemukan${query ? ` untuk "${query}"` : ""}${
                  selected ? ` di ${selected}` : ""
                }.`}
          </p>

          {invalidCategory ? (
            <div className="mt-7 border border-line bg-cream p-6">
              <h2 className="text-lg font-semibold">Kategori itu tidak ada.</h2>
              <p className="mt-1 text-sm text-muted">
                Kembali ke daftar lengkap atau pilih kategori dari tombol di atas.
              </p>
              <Link href="/berita" className="btn btn-primary mt-4">
                Lihat semua catatan
              </Link>
            </div>
          ) : news.length === 0 ? (
            <div className="mt-7 border border-line bg-cream p-6">
              <h2 className="text-lg font-semibold">Tidak ada catatan yang cocok.</h2>
              <p className="mt-1 text-sm text-muted">
                Coba kata kunci yang lebih pendek, atau hapus filter kategori.
              </p>
              <Link href="/berita" className="btn btn-primary mt-4">
                Reset pencarian
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-8">
                <NewsCard news={lead} variant="lead" />
              </div>
              {rest.length > 0 && (
                <div className="mt-10 grid gap-x-6 gap-y-9 border-t border-ink/20 pt-9 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((item) => (
                    <NewsCard key={item.id} news={item} variant="grid" />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
