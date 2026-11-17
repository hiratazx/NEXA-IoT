import type { Metadata } from "next";
import Link from "next/link";
import { NewsForm } from "@/components/admin/news-form";
import { ArrowRightIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tulis berita",
};

export default function AdminNewNewsPage() {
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
        <p className="mt-4 text-xs font-semibold text-copper">Konten baru</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Tulis berita.</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Simpan sebagai draf untuk meninjau nanti, atau terbitkan langsung agar muncul di halaman
          berita publik.
        </p>
      </div>

      <div className="mt-6">
        <NewsForm
          mode="create"
          initial={{
            title: "",
            slug: "",
            category: "Panduan",
            excerpt: "",
            content: "",
            image: "",
            author: "Tim NEXA",
            status: "draft",
            featured: false,
            publishedAt: "",
          }}
        />
      </div>
    </div>
  );
}
