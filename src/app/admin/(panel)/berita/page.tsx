import type { Metadata } from "next";
import Link from "next/link";
import { AdminFlash } from "@/components/admin/admin-flash";
import { DeleteNewsDialog } from "@/components/admin/delete-news-dialog";
import { StatusPill } from "@/components/admin/status-pill";
import { PencilIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import { countNews, getNewsStats, listNews, type NewsStatus } from "@/lib/news";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita",
};

type SearchParams = Promise<{
  status?: string;
  q?: string;
  ok?: string;
  error?: string;
}>;

type StatusFilter = NewsStatus | "all";

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "published", label: "Terbit" },
  { value: "draft", label: "Draf" },
];

export default async function AdminNewsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const status: StatusFilter =
    params.status === "published" || params.status === "draft" ? params.status : "all";
  const query = (params.q || "").trim();
  const [news, filteredTotal, stats] = await Promise.all([
    listNews({ status, query: query || undefined, limit: 100 }),
    countNews({ status, query: query || undefined }),
    getNewsStats(),
  ]);

  const tabHref = (value: StatusFilter) => {
    const next = new URLSearchParams();
    if (value !== "all") next.set("status", value);
    if (query) next.set("q", query);
    const suffix = next.toString();
    return suffix ? `/admin/berita?${suffix}` : "/admin/berita";
  };

  const counts: Record<StatusFilter, number> = {
    all: stats.total,
    published: stats.published,
    draft: stats.draft,
  };

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-copper">Konten</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Berita</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Daftar seluruh catatan. Yang berstatus terbit langsung muncul di halaman berita publik.
          </p>
        </div>
        <Link href="/admin/berita/baru" className="btn btn-primary btn-sm shrink-0">
          <PlusIcon className="h-4 w-4" />
          Tulis berita
        </Link>
      </div>

      {(params.ok || params.error) && (
        <div className="mt-5">
          <AdminFlash ok={params.ok} error={params.error} />
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-muted">Filter status</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {statusTabs.map((tab) => {
              const active = status === tab.value;
              return (
                <Link
                  key={tab.value}
                  href={tabHref(tab.value)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-10 items-center border px-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-cream hover:border-ink/50"
                  }`}
                >
                  {tab.label}
                  <span className={`ml-2 text-xs ${active ? "text-paper/60" : "text-muted"}`}>
                    {counts[tab.value]}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <form action="/admin/berita" method="get" className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <div>
            <label htmlFor="admin-news-search" className="field-label">
              Cari berita
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="admin-news-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="judul atau isi..."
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
        {filteredTotal} berita ditemukan
        {query ? ` untuk "${query}"` : ""}
        {status !== "all" ? ` dengan status ${status === "published" ? "terbit" : "draf"}` : ""}.
      </p>

      {news.length === 0 ? (
        <div className="mt-6 border border-line bg-cream p-6">
          <h2 className="text-lg font-semibold">
            {query || status !== "all" ? "Tidak ada berita yang cocok." : "Belum ada berita."}
          </h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
            {query || status !== "all"
              ? "Ubah kata kunci atau kembali ke semua status untuk melihat daftar lengkap."
              : "Tulis berita pertama, atau muat data contoh lewat perintah npm run db:seed."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(query || status !== "all") && (
              <Link href="/admin/berita" className="btn btn-secondary btn-sm">
                Reset filter
              </Link>
            )}
            <Link href="/admin/berita/baru" className="btn btn-primary btn-sm">
              Tulis berita
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-5 border-t border-ink/20">
          {news.map((item) => (
            <li key={item.id} className="border-b border-line">
              <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start">
                {item.image ? (
                  <img
                    src={item.image}
                    alt=""
                    width={160}
                    height={120}
                    loading="lazy"
                    className="h-20 w-28 shrink-0 border border-line object-cover sm:h-16 sm:w-24"
                  />
                ) : (
                  <div className="flex h-20 w-28 shrink-0 items-center justify-center border border-line bg-paper-deep px-2 text-center text-[0.65rem] text-muted sm:h-16 sm:w-24">
                    Tanpa gambar
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={item.status} />
                    <span className="text-[0.7rem] text-muted">{item.category}</span>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
                    <span className="text-[0.7rem] text-muted">
                      {formatDate(item.publishedAt || item.updatedAt)}
                    </span>
                  </div>
                  <Link
                    href={`/admin/berita/${item.id}`}
                    className="mt-1.5 block text-base font-semibold leading-snug tracking-[-0.015em] hover:text-copper"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-muted">
                    {item.excerpt}
                  </p>
                  <p className="mt-1.5 text-[0.7rem] text-muted">
                    {item.views} kali dibaca · Diperbarui {formatDate(item.updatedAt)}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
                  <Link
                    href={`/admin/berita/${item.id}`}
                    className="btn btn-secondary btn-sm min-h-9 px-2.5"
                    aria-label={`Ubah ${item.title}`}
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    Ubah
                  </Link>
                  <DeleteNewsDialog id={item.id} title={item.title} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
