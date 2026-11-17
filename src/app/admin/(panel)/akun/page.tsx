import type { Metadata } from "next";
import Link from "next/link";
import { ChangeOwnPasswordForm, PasswordSavedNote } from "@/components/admin/password-forms";
import { ArrowRightIcon } from "@/components/icons";
import { roleLabel } from "@/lib/admin-form";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Akun saya",
};

type SearchParams = Promise<{ ok?: string }>;

export default async function AdminAccountPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const { ok } = await searchParams;
  const { admin, isSuperuser } = session;

  return (
    <div>
      <div className="border-b border-line pb-6">
        <p className="text-xs font-semibold text-copper">Akun</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Akun saya</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Identitas dan kata sandi yang dipakai untuk masuk ke panel admin.
        </p>
      </div>

      {ok === "kata-sandi" && (
        <div className="mt-5">
          <PasswordSavedNote message="Kata sandi berhasil diganti. Sesi di perangkat lain sudah berakhir." />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Ganti kata sandi</h2>
            <p className="mt-0.5 text-xs text-muted">
              Masukkan kata sandi lama untuk memastikan hanya Anda yang mengubahnya.
            </p>
          </div>
          <div className="p-5">
            <ChangeOwnPasswordForm />
          </div>
        </section>

        <aside className="space-y-4">
          <div className="border border-line bg-cream p-5">
            <p className="text-[0.68rem] font-semibold text-muted">Masuk sebagai</p>
            <p className="mt-1 text-base font-semibold">{admin.name || admin.email}</p>
            <p className="mt-0.5 break-all text-sm text-muted">{admin.email}</p>
            <p className="mt-3 inline-flex border border-copper/30 bg-copper/5 px-2 py-0.5 text-[0.68rem] font-semibold text-copper">
              {roleLabel(admin.role)}
            </p>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-muted">
              Akun dibuat {formatDate(admin.createdAt)}.
            </p>
          </div>

          {isSuperuser ? (
            <Link href="/admin/kelola-admin" className="btn btn-secondary w-full">
              Kelola akun admin lain
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          ) : (
            <p className="border border-line bg-paper-deep p-4 text-xs leading-relaxed text-muted">
              Lupa kata sandi atau perlu akun baru? Hubungi superuser yang mengelola panel ini.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
