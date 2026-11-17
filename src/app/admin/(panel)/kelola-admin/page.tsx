import type { Metadata } from "next";
import Link from "next/link";
import { AdminFlash } from "@/components/admin/admin-flash";
import { DeleteAdminDialog } from "@/components/admin/delete-admin-dialog";
import { ResetPasswordForm } from "@/components/admin/password-forms";
import { ArrowRightIcon, PencilIcon, PlusIcon } from "@/components/icons";
import { roleLabel } from "@/lib/admin-form";
import { listAdmins } from "@/lib/admins";
import { requireSuperuser } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola admin",
};

type SearchParams = Promise<{ ok?: string; error?: string }>;

export default async function AdminAccountsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireSuperuser();
  const { ok, error } = await searchParams;
  const admins = await listAdmins();
  const adminCount = admins.length;
  const superuserCount = admins.filter((admin) => admin.role === "superuser").length;

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-copper">Akses</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Kelola admin</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Tambah akun admin, atur peran, dan atur ulang kata sandi. Halaman ini hanya terbuka
            untuk akun superuser.
          </p>
        </div>
        <Link href="/admin/kelola-admin/baru" className="btn btn-primary btn-sm shrink-0">
          <PlusIcon className="h-4 w-4" />
          Tambah admin
        </Link>
      </div>

      <div className="mt-5">
        <AdminFlash ok={ok} error={error} entity="admin" />
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="border border-line bg-cream p-4">
          <dt className="text-[0.7rem] font-semibold text-muted">Total akun</dt>
          <dd className="mt-1 font-serif text-3xl leading-none">{adminCount}</dd>
        </div>
        <div className="border border-line bg-cream p-4">
          <dt className="text-[0.7rem] font-semibold text-muted">Superuser</dt>
          <dd className="mt-1 font-serif text-3xl leading-none">{superuserCount}</dd>
        </div>
        <div className="border border-line bg-cream p-4">
          <dt className="text-[0.7rem] font-semibold text-muted">Admin biasa</dt>
          <dd className="mt-1 font-serif text-3xl leading-none">{adminCount - superuserCount}</dd>
        </div>
      </dl>

      <ul className="mt-6 border-t border-ink/20">
        {admins.map((admin) => {
          const isSelf = admin.id === session.admin.id;
          const isLastSuperuser = admin.role === "superuser" && superuserCount <= 1;
          const deleteBlocked = isSelf || isLastSuperuser;

          return (
            <li key={admin.id} className="border-b border-line">
              <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`border px-2 py-0.5 text-[0.68rem] font-semibold ${
                        admin.role === "superuser"
                          ? "border-copper/30 bg-copper/5 text-copper"
                          : "border-line bg-paper-deep text-muted"
                      }`}
                    >
                      {roleLabel(admin.role)}
                    </span>
                    {isSelf && (
                      <span className="text-[0.68rem] font-semibold text-ink">
                        Akun Anda
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.015em]">
                    {admin.name || admin.email}
                  </p>
                  <p className="mt-0.5 break-all text-sm text-muted">{admin.email}</p>
                  <p className="mt-1.5 text-[0.7rem] text-muted">
                    Dibuat {formatDate(admin.createdAt)} · Terakhir masuk{" "}
                    {admin.lastLoginAt ? formatDate(admin.lastLoginAt, true) : "belum pernah"}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
                  <Link
                    href={`/admin/kelola-admin/${admin.id}`}
                    className="btn btn-secondary btn-sm min-h-9 px-2.5"
                    aria-label={`Ubah akun ${admin.email}`}
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    Ubah
                  </Link>
                  <DeleteAdminDialog
                    id={admin.id}
                    email={admin.email}
                    disabled={deleteBlocked}
                    disabledReason={
                      isSelf
                        ? "Tidak bisa menghapus akun sendiri."
                        : "Superuser terakhir tidak bisa dihapus."
                    }
                  />
                </div>
              </div>

              <details className="group pb-4">
                <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs font-semibold text-copper">
                  Atur ulang kata sandi
                </summary>
                <ResetPasswordForm adminId={admin.id} />
              </details>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 border border-line bg-paper-deep p-4 text-xs leading-relaxed text-muted">
        Minimal satu akun superuser harus selalu ada. Superuser tidak bisa menghapus atau menurunkan
        peran akunnya sendiri, dan superuser terakhir tidak bisa dihapus.
        <Link
          href="/admin/akun"
          className="link-underline ml-1 inline-flex min-h-8 items-center gap-1 font-semibold"
        >
          Ganti kata sandi Anda sendiri
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
