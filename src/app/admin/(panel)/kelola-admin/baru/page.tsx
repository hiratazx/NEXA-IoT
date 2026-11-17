import type { Metadata } from "next";
import Link from "next/link";
import { AdminForm } from "@/components/admin/admin-form";
import { ArrowRightIcon } from "@/components/icons";
import { requireSuperuser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tambah admin",
};

export default async function AdminNewAccountPage() {
  await requireSuperuser();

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
        <p className="mt-4 text-xs font-semibold text-copper">Akses</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Tambah admin.</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Akun baru bisa langsung masuk lewat /admin/masuk. Hanya akun superuser yang bisa membuka
          halaman ini.
        </p>
      </div>

      <div className="mt-6">
        <AdminForm
          mode="create"
          initial={{ email: "", name: "", role: "admin" }}
        />
      </div>
    </div>
  );
}
