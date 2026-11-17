import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { BrandMark } from "@/components/brand";
import { verifyAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLoginPage() {
  if (await verifyAdminSession()) redirect("/admin");

  return (
    <main className="min-h-screen bg-paper">
      <div className="grid min-h-screen lg:grid-cols-[1.02fr_0.98fr]">
        <section className="relative hidden overflow-hidden bg-ink text-paper lg:block">
          <img
            src="/img/artikel-circuit.jpg"
            alt=""
            width={1200}
            height={800}
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="relative flex h-full flex-col justify-between p-10">
            <Link href="/" className="flex min-h-11 w-fit items-center gap-2.5" aria-label="NEXA IoT, buka situs">
              <BrandMark className="h-8 w-8" />
              <span className="text-xl font-bold tracking-[-0.04em]">NEXA</span>
            </Link>
            <div className="max-w-md">
              <p className="kicker text-[#e88563]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#e88563]" />
                Ruang kerja admin
              </p>
              <h1 className="mt-4 text-[clamp(2.4rem,4vw,3.8rem)] font-bold leading-[0.98] tracking-[-0.05em]">
                Kelola catatan yang tampil di situs.
              </h1>
              <p className="mt-5 text-sm leading-relaxed text-paper/65">
                Halaman ini hanya dibuka lewat URL. Tidak ada tombol menuju admin di situs publik.
                Setiap admin memakai email dan kata sandinya sendiri; sesi berakhir otomatis
                setelah 8 jam.
              </p>
            </div>
            <p className="text-xs text-paper/40">NEXA IoT, demo tugas kuliah.</p>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-md">
            <div className="flex items-center gap-2.5 lg:hidden">
              <BrandMark className="h-7 w-7" />
              <span className="text-xl font-bold tracking-[-0.04em]">NEXA</span>
              <span className="text-[0.65rem] font-medium tracking-[0.08em] text-muted">ADMIN</span>
            </div>
            <p className="mt-8 text-xs font-semibold text-copper lg:mt-0">Masuk admin</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em]">Akun admin diperlukan.</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Masuk dengan email dan kata sandi akun admin. Akun baru hanya bisa dibuat oleh
              superuser lewat panel admin.
            </p>

            <div className="mt-7">
              <LoginForm />
            </div>

            <p className="mt-6 text-xs leading-relaxed text-muted">
              Akun superuser pertama dibuat dari variabel ADMIN_EMAIL dan ADMIN_PASSWORD saat
              database masih kosong. Ganti kata sandinya lewat menu Akun setelah masuk.
            </p>
            <Link href="/" className="link-underline mt-4 inline-flex min-h-11 items-center text-sm font-semibold">
              Kembali ke situs
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
