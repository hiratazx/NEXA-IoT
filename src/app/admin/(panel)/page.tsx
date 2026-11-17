import type { Metadata } from "next";
import Link from "next/link";
import { StatusPill } from "@/components/admin/status-pill";
import { ArrowRightIcon, AlertIcon, MailIcon, PencilIcon, PlusIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getInboxStats, listMessages } from "@/lib/messages";
import { getNewsStats, listNews } from "@/lib/news";
import { getProductCount } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ringkasan",
};

type SearchParams = Promise<{ error?: string }>;

export default async function AdminDashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const { error } = await searchParams;
  const [stats, inbox, productCount, recentNews, recentMessages] = await Promise.all([
    getNewsStats(),
    getInboxStats(),
    getProductCount(),
    listNews({ status: "all", limit: 5 }),
    listMessages(4),
  ]);

  const cards = [
    {
      label: "Berita terbit",
      value: stats.published,
      note: "Tampil di situs publik",
      href: "/admin/berita?status=published",
    },
    {
      label: "Draf",
      value: stats.draft,
      note: "Belum terlihat pengunjung",
      href: "/admin/berita?status=draft",
    },
    {
      label: "Total dibaca",
      value: stats.views,
      note: "Penghitung kunjungan artikel",
      href: "/admin/berita",
    },
    {
      label: "Produk",
      value: productCount,
      note: "Tampil di katalog publik",
      href: "/admin/produk",
    },
    {
      label: "Pesan masuk",
      value: inbox.messages,
      note: `${inbox.subscribers} alamat di daftar catatan`,
      href: "/admin/pesan",
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-copper">Ringkasan</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Ruang kerja NEXA.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Kelola berita dan produk yang tampil di situs, periksa pesan, dan lihat isi daftar
            catatan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/berita/baru" className="btn btn-primary btn-sm">
            <PlusIcon className="h-4 w-4" />
            Tulis berita
          </Link>
          <Link href="/" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            Buka situs
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {error === "superuser-saja" && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Halaman kelola admin hanya bisa dibuka oleh akun superuser.</span>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group border border-line bg-cream p-5 transition-colors hover:border-ink/40"
          >
            <p className="text-xs font-semibold text-muted">{card.label}</p>
            <p className="mt-2 font-serif text-4xl leading-none tracking-[-0.03em] text-ink">
              {card.value.toLocaleString("id-ID")}
            </p>
            <p className="mt-2 text-[0.72rem] leading-snug text-muted">{card.note}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-copper opacity-0 transition-opacity group-hover:opacity-100">
              Buka
              <ArrowRightIcon className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="border border-line bg-cream">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Berita terbaru</h2>
              <p className="mt-0.5 text-xs text-muted">Lima catatan yang terakhir diubah.</p>
            </div>
            <Link
              href="/admin/berita"
              className="link-underline inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold"
            >
              Semua berita
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentNews.length === 0 ? (
            <div className="p-5">
              <p className="text-sm font-semibold">Belum ada berita.</p>
              <p className="mt-1 text-xs text-muted">
                Mulai dengan menulis satu catatan. Data awal bisa dimuat lewat npm run db:seed.
              </p>
              <Link href="/admin/berita/baru" className="btn btn-primary btn-sm mt-4">
                Tulis berita pertama
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recentNews.map((item) => (
                <li key={item.id}>
                  <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill status={item.status} />
                        <span className="text-[0.7rem] text-muted">{item.category}</span>
                      </div>
                      <Link
                        href={`/admin/berita/${item.id}`}
                        className="mt-1.5 block text-sm font-semibold leading-snug hover:text-copper"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 text-[0.72rem] text-muted">
                        Diperbarui {formatDate(item.updatedAt)} · {item.views} kali dibaca
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/admin/berita/${item.id}`}
                        className="btn btn-secondary btn-sm min-h-9 px-2.5"
                        aria-label={`Ubah ${item.title}`}
                      >
                        <PencilIcon className="h-3.5 w-3.5" />
                        Ubah
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="border border-line bg-cream">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4">
              <div>
                <h2 className="text-sm font-semibold">Pesan terbaru</h2>
                <p className="mt-0.5 text-xs text-muted">{inbox.messages} pesan tersimpan.</p>
              </div>
              <MailIcon className="h-5 w-5 text-muted" />
            </div>

            {recentMessages.length === 0 ? (
              <div className="p-4">
                <p className="text-sm font-semibold">Belum ada pesan.</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Formulir kontak di beranda akan mengisi daftar ini.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {recentMessages.map((message) => (
                  <li key={message.id} className="px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{message.name}</p>
                      <time
                        dateTime={message.created_at}
                        className="shrink-0 text-[0.68rem] text-muted"
                      >
                        {formatDate(message.created_at)}
                      </time>
                    </div>
                    <p className="mt-0.5 text-[0.72rem] font-medium text-copper">{message.topic}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {message.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-line px-4 py-3">
              <Link
                href="/admin/pesan"
                className="link-underline inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold"
              >
                Lihat semua pesan
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          {stats.draft > 0 && (
            <div className="border border-copper/30 bg-copper/5 p-4">
              <p className="text-xs font-semibold text-copper">Perlu ditinjau</p>
              <p className="mt-1.5 text-sm font-semibold">
                {stats.draft} draf belum diterbitkan.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Draf tidak tampil di situs. Periksa isinya, lalu ubah statusnya menjadi terbit.
              </p>
              <Link href="/admin/berita?status=draft" className="btn btn-secondary btn-sm mt-3">
                Lihat draf
              </Link>
            </div>
          )}

          <section className="border border-line bg-cream p-4">
            <p className="text-xs font-semibold text-copper">Akun</p>
            <p className="mt-1.5 break-all text-sm font-semibold">{session.admin.email}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {session.isSuperuser
                ? "Anda masuk sebagai superuser dan bisa mengelola akun admin lain."
                : "Anda masuk sebagai admin. Akun baru hanya bisa dibuat superuser."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/admin/akun" className="btn btn-secondary btn-sm">
                Akun saya
              </Link>
              {session.isSuperuser && (
                <Link href="/admin/kelola-admin" className="btn btn-secondary btn-sm">
                  Kelola admin
                </Link>
              )}
            </div>
          </section>
        </div>
      </div>

      <div className="mt-8 border border-line bg-paper-deep p-4 text-xs leading-relaxed text-muted">
        Halaman admin ini tidak ditautkan dari situs publik. Aksesnya hanya lewat URL langsung dan
        sesi yang sudah masuk. Data contoh berasal dari seed database.
      </div>
    </div>
  );
}
