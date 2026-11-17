import Link from "next/link";
import { formatDate, readingTime } from "@/lib/format";
import type { News } from "@/lib/news";

type Variant = "lead" | "compact" | "grid";

function Cover({ news, className }: { news: News; className: string }) {
  if (!news.image) {
    return (
      <div
        className={`flex items-end bg-paper-deep p-5 ${className}`}
        aria-hidden="true"
      >
        <span className="font-serif text-2xl italic text-ink/55">{news.category}</span>
      </div>
    );
  }

  return (
    <img
      src={news.image}
      alt=""
      width={1200}
      height={800}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  );
}

export function NewsCard({ news, variant = "grid" }: { news: News; variant?: Variant }) {
  const meta = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.72rem] text-muted">
      <span className="font-semibold text-copper">{news.category}</span>
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
      <time dateTime={news.publishedAt || news.createdAt}>
        {formatDate(news.publishedAt || news.createdAt)}
      </time>
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
      <span>{readingTime(news.content)} menit baca</span>
    </div>
  );

  if (variant === "lead") {
    return (
      <Link href={`/berita/${news.slug}`} className="group block">
        <div className="overflow-hidden bg-paper-deep">
          <Cover news={news} className="aspect-[16/9] w-full transition-transform duration-300 group-hover:scale-[1.02]" />
        </div>
        <div className="mt-4">{meta}</div>
        <h3 className="mt-2 max-w-2xl font-serif text-[clamp(1.65rem,3vw,2.35rem)] leading-tight tracking-[-0.02em] group-hover:underline group-hover:decoration-copper group-hover:decoration-1 group-hover:underline-offset-4">
          {news.title}
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{news.excerpt}</p>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={`/berita/${news.slug}`} className="group grid grid-cols-[7rem_1fr] gap-4 py-4 sm:grid-cols-[9rem_1fr]">
        <div className="overflow-hidden bg-paper-deep">
          <Cover news={news} className="aspect-[4/3] h-full w-full transition-transform duration-300 group-hover:scale-[1.03]" />
        </div>
        <div className="min-w-0">
          {meta}
          <h3 className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.01em] group-hover:underline group-hover:decoration-copper group-hover:decoration-1 group-hover:underline-offset-4">
            {news.title}
          </h3>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/berita/${news.slug}`} className="group block h-full">
      <div className="overflow-hidden bg-paper-deep">
        <Cover news={news} className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.02]" />
      </div>
      <div className="mt-3">{meta}</div>
      <h3 className="mt-2 text-[1.05rem] font-semibold leading-snug tracking-[-0.015em] group-hover:underline group-hover:decoration-copper group-hover:decoration-1 group-hover:underline-offset-4">
        {news.title}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{news.excerpt}</p>
    </Link>
  );
}
