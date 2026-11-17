import { AdminForm } from "@/components/admin/admin-form";
import { ArrowRightIcon } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminFlash } from "@/components/admin/admin-flash";
import { getAdminById } from "@/lib/admins";
import { requireSuperuser } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; error?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const admin = await getAdminById(Number(id));
  return { title: admin ? `Ubah akun: ${admin.email}` : "Akun tidak ditemukan" };
}

export default async function AdminEditAccountPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const session = await requireSuperuser();
  const { id } = await params;
  const { ok, error } = await searchParams;
  const adminId = Number(id);

  if (!Number.isInteger(adminId) || adminId < 1) notFound();
  const admin = await getAdminById(adminId);
  if (!admin) notFound();

  const isSelf = admin.id === session.admin.id;

  return (
    <div>
      <div className="border-b border-line pb-6">
        <Link
          href="/admin/kelola-admin"
          className="link-underline inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold"
        >
          <ArrowRightIcon className="h-3.5 w-3.5 rotate-180" />
          Kembali ke kelola admin
        </Link>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-copper">Ubah akun admin</p>
            <h1 className="mt-2 max-w-3xl break-all text-2xl font-bold leading-tight tracking-[-0.035em] sm:text-3xl">
              {admin.name || admin.email}
            </h1>
            <p className="mt-2 text-xs text-muted">
              ID {admin.id} · Terakhir masuk{" "}
              {admin.lastLoginAt ? formatDate(admin.lastLoginAt, true) : "belum pernah"}
            </p>
          </div>
        </div>
      </div>

      {(ok || error) && (
        <div className="mt-5">
          <AdminFlash ok={ok} error={error} entity="admin" />
        </div>
      )}

      <div className="mt-6">
        <AdminForm
          mode="update"
          id={admin.id}
          isSelf={isSelf}
          initial={{ email: admin.email, name: admin.name, role: admin.role }}
        />
      </div>

      <div className="mt-8 border border-line bg-paper-deep p-4 text-xs leading-relaxed text-muted">
        Kata sandi tidak tampil di sini. Gunakan tombol <strong>Atur ulang kata sandi</strong> di
        daftar admin untuk menggantinya. Mengubah email tidak memutus sesi yang sedang aktif;
        email baru dipakai pada proses masuk berikutnya.
      </div>
    </div>
  );
}
