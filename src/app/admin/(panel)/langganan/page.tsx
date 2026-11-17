import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import { getInboxStats, listSubscribers } from "@/lib/messages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Langganan",
};

export default async function AdminSubscribersPage() {
  const [subscribers, stats] = await Promise.all([
    listSubscribers(200),
    getInboxStats(),
  ]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-copper">Interaksi</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Daftar langganan</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Alamat email yang didaftarkan lewat kotak &ldquo;Surat bengkel&rdquo; di beranda. Versi
            demo tidak mengirim email otomatis.
          </p>
        </div>
        <div className="shrink-0 border border-line bg-cream px-4 py-3">
          <p className="text-[0.68rem] font-semibold text-muted">Total alamat</p>
          <p className="mt-0.5 font-serif text-2xl leading-none">{stats.subscribers}</p>
        </div>
      </div>

      {subscribers.length === 0 ? (
        <div className="mt-6 border border-line bg-cream p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper">
            <MailIcon className="h-5 w-5 text-muted" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Belum ada alamat terdaftar.</h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
            Formulir langganan ada di bagian Surat bengkel pada beranda. Satu alamat hanya disimpan
            sekali.
          </p>
          <Link href="/#surat" target="_blank" rel="noreferrer" className="btn btn-secondary mt-4">
            Buka formulir langganan
          </Link>
        </div>
      ) : (
        <div className="mt-6 border border-line bg-cream">
          <div className="hidden grid-cols-[3rem_1fr_12rem] gap-4 border-b border-line bg-paper-deep px-5 py-3 text-[0.68rem] font-semibold text-muted sm:grid">
            <span>No.</span>
            <span>Email</span>
            <span>Terdaftar</span>
          </div>
          <ol className="divide-y divide-line">
            {subscribers.map((subscriber, index) => (
              <li
                key={subscriber.id}
                className="grid gap-1 px-5 py-3.5 sm:grid-cols-[3rem_1fr_12rem] sm:items-center sm:gap-4"
              >
                <span className="text-[0.7rem] tabular-nums text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <a
                  href={`mailto:${subscriber.email}`}
                  className="link-underline w-fit break-all text-sm font-medium hover:text-copper"
                >
                  {subscriber.email}
                </a>
                <time
                  dateTime={subscriber.created_at}
                  className="text-[0.7rem] text-muted"
                >
                  {formatDate(subscriber.created_at, true)}
                </time>
              </li>
            ))}
          </ol>
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-muted">
        Hanya alamat email yang disimpan. Tidak ada proses verifikasi atau pengiriman surat pada
        versi demo ini.
      </p>
    </div>
  );
}
