import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center">
      <div className="container-page">
        <p className="kicker">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-copper" />
          Halaman tidak ditemukan
        </p>
        <h1 className="display mt-4 max-w-2xl">Alamat ini tidak tersambung ke halaman mana pun.</h1>
        <p className="lead mt-5 max-w-xl">
          Mungkin tautannya berubah, atau alamatnya salah ketik. Kembali ke beranda untuk melihat
          katalog dan catatan bengkel.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="btn btn-primary" href="/">
            Kembali ke beranda
          </Link>
          <Link className="btn btn-secondary" href="/produk">
            Buka katalog
          </Link>
        </div>
      </div>
    </main>
  );
}
