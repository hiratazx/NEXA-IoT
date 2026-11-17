import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminFlash } from "@/components/admin/admin-flash";
import { DeleteNewsDialog } from "@/components/admin/delete-news-dialog";
import { NewsForm } from "@/components/admin/news-form";
import { StatusPill } from "@/components/admin/status-pill";
import { ArrowRightIcon } from "@/components/icons";
import { formatDate, toDatetimeLocal } from "@/lib/format";
import { getNewsById } from "@/lib/news";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; error?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const news = await getNewsById(Number(id));
  return { title: news ? `Ubah: ${news.title}` : "Berita tidak ditemukan" };
}

export default async function AdminEditNewsPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  const newsId = Number(id);

  if (!Number.isInteger(newsId) || newsId < 1) notFound();
  const news = await getNewsById(newsId);
  if (!news) notFound();

  return (
    <div>
      <div className="border-b border-line pb-6">
        <Link
          href="/admin/berita"
          className="link-underline inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold"
        >
          <ArrowRightIcon className="h-3.5 w-3.5 rotate-180" />
          Kembali ke daftar berita
        </Link>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-copper">Ubah berita</p>
              <StatusPill status={news.status} />
            </div>
            <h1 className="mt-2 max-w-3xl text-2xl font-bold leading-tight tracking-[-0.035em] sm:text-3xl">
              {news.title}
            </h1>
            <p className="mt-2 text-xs text-muted">
              ID {news.id} · Diperbarui {formatDate(news.updatedAt, true)} · {news.views} kali dibaca
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {news.status === "published" && (
              <Link
                href={`/berita/${news.slug}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                Lihat versi publik
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            )}
            <DeleteNewsDialog id={news.id} title={news.title} />
          </div>
        </div>
      </div>

      {(ok || error) && (
        <div className="mt-5">
          <AdminFlash ok={ok} error={error} />
        </div>
      )}

      <div className="mt-6">
        <NewsForm
          mode="update"
          id={news.id}
          publicHref={news.status === "published" ? `/berita/${news.slug}` : null}
          initial={{
            title: news.title,
            slug: news.slug,
            category: news.category,
            excerpt: news.excerpt,
            content: news.content,
            image: news.image,
            author: news.author,
            status: news.status,
            featured: news.featured,
            publishedAt: toDatetimeLocal(news.publishedAt),
          }}
        />
      </div>

      <div className="mt-8 border border-line bg-paper-deep p-4 text-xs leading-relaxed text-muted">
        Menghapus berita juga menghapus catatan ini dari situs publik. Jika hanya ingin
        menyembunyikannya, ubah status menjadi draf lalu simpan.
      </div>
    </div>
  );
}
