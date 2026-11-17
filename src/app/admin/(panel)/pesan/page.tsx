import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import { getInboxStats, listMessages } from "@/lib/messages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesan",
};

export default async function AdminMessagesPage() {
  const [messages, stats] = await Promise.all([listMessages(100), getInboxStats()]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-copper">Interaksi</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Pesan masuk</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Pesan dari formulir kontak di beranda. Tersimpan di database, tanpa notifikasi email.
          </p>
        </div>
        <div className="shrink-0 border border-line bg-cream px-4 py-3">
          <p className="text-[0.68rem] font-semibold text-muted">Total pesan</p>
          <p className="mt-0.5 font-serif text-2xl leading-none">{stats.messages}</p>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="mt-6 border border-line bg-cream p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper">
            <MailIcon className="h-5 w-5 text-muted" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Kotak pesan masih kosong.</h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
            Kirim satu pesan lewat formulir kontak di beranda untuk menguji alurnya. Pesan akan
            muncul di halaman ini setelah formulir dikirim.
          </p>
          <Link href="/#kontak" target="_blank" rel="noreferrer" className="btn btn-secondary mt-4">
            Buka formulir kontak
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {messages.map((message) => (
            <li key={message.id} className="border border-line bg-cream">
              <div className="flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-base font-semibold tracking-[-0.015em]">{message.name}</h2>
                    <span className="border border-copper/25 bg-copper/5 px-2 py-0.5 text-[0.68rem] font-semibold text-copper">
                      {message.topic}
                    </span>
                  </div>
                  <a
                    href={`mailto:${message.email}`}
                    className="link-underline mt-1 inline-flex min-h-8 items-center text-xs text-muted hover:text-ink"
                  >
                    {message.email}
                  </a>
                </div>
                <time
                  dateTime={message.created_at}
                  className="shrink-0 text-[0.7rem] text-muted"
                >
                  {formatDate(message.created_at, true)}
                </time>
              </div>
              <div className="px-5 py-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink/85">
                  {message.message}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 text-xs leading-relaxed text-muted">
        Data pesan adalah data pengunjung demo. Jangan mengirim atau menyimpan data pribadi yang
        sensitif lewat formulir.
      </p>
    </div>
  );
}
