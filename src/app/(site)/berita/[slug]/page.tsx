import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleContent } from "@/components/article-content";
import { ArrowRightIcon, ChevronRightIcon, NodeTrace } from "@/components/icons";
import { NewsCard } from "@/components/news-card";
import { formatDate, readingTime } from "@/lib/format";
import { getNewsBySlug, getRelatedNews, incrementNewsViews } from "@/lib/news";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNewsBySlug(slug);
  if (!news) return { title: "Catatan tidak ditemukan" };
  return {
    title: news.title,
    description: news.excerpt,
    openGraph: {
      title: news.title,
      description: news.excerpt,
      type: "article",
      publishedTime: news.publishedAt || undefined,
      images: news.image ? [news.image] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const news = await getNewsBySlug(slug);
  if (!news) notFound();

  await incrementNewsViews(news.id);
  const related = await getRelatedNews(news.category, news.id, 2);
  const published = news.publishedAt || news.createdAt;

  return (
    <>
      <div className="border-b border-line">
        <div className="container-page py-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <li>
                <Link href="/" className="link-underline hover:text-ink">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRightIcon className="h-3 w-3" />
              </li>
              <li>
                <Link href="/berita" className="link-underline hover:text-ink">
                  Catatan
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRightIcon className="h-3 w-3" />
              </li>
              <li aria-current="page" className="line-clamp-1 text-ink">
                {news.title}
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <article>
        <header className="border-b border-line">
          <div className="container-page py-10 md:py-14">
            <p className="kicker">
              <NodeTrace />
              {news.category}
            </p>
            <h1 className="mt-4 max-w-4xl font-serif text-[clamp(2.15rem,5vw,4.1rem)] leading-[1.02] tracking-[-0.03em]">
              {news.title}
            </h1>
            <p className="mt-5 max-w-3xl font-serif text-[1.12rem] leading-relaxed text-muted">
              {news.excerpt}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              <span className="font-semibold text-ink">{news.author}</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
              <time dateTime={published}>{formatDate(published)}</time>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
              <span>{readingTime(news.content)} menit baca</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
              <span>{news.views + 1} kali dibaca</span>
            </div>
          </div>
        </header>

        {news.image && (
          <div className="container-page pt-8 md:pt-10">
            <figure>
              <img
                src={news.image}
                alt={`Ilustrasi untuk artikel ${news.title}`}
                width={1200}
                height={800}
                fetchPriority="high"
                className="aspect-[16/9] w-full border border-line object-cover"
              />
              <figcaption className="mt-2 text-xs text-muted">
                Foto ilustrasi. Bukan dokumentasi alat yang dibahas.
              </figcaption>
            </figure>
          </div>
        )}

        <div className="container-page py-10 md:py-12">
          <ArticleContent content={news.content} />

          <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/berita" className="link-underline inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
              Kembali ke semua catatan
            </Link>
            <Link href="/produk" className="btn btn-secondary">
              Lihat komponen di katalog
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-line bg-paper-deep">
          <div className="container-page section">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="kicker">
                  <NodeTrace />
                  Catatan terkait
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  Masih tentang {news.category.toLowerCase()}.
                </h2>
              </div>
              <Link
                href="/berita"
                className="link-underline inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
              >
                Semua catatan
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              {related.map((item) => (
                <NewsCard key={item.id} news={item} variant="grid" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
