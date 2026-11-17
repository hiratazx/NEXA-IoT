import Link from "next/link";
import { BrandMark } from "@/components/brand";

const nav = [
  { href: "/produk", label: "Katalog produk" },
  { href: "/berita", label: "Catatan bengkel" },
  { href: "/#solusi", label: "Solusi" },
  { href: "/#tentang", label: "Tentang NEXA" },
  { href: "/#kontak", label: "Kontak" },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_0.8fr_1fr] md:gap-14">
        <div>
          <div className="flex items-center gap-2.5 text-paper">
            <BrandMark className="h-8 w-8" />
            <span className="text-2xl font-bold tracking-[-0.04em]">NEXA</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/70">
            Toko komponen IoT untuk proyek yang ingin selesai. Board, sensor, gateway, dan kit
            dengan catatan pemasangan yang bisa dibaca ulang.
          </p>
          <p className="mt-6 max-w-sm border-t border-paper/15 pt-4 text-xs leading-relaxed text-paper/55">
            Situs demo untuk tugas kuliah. Nama, harga, produk, dan artikel adalah data contoh.
          </p>
        </div>

        <nav aria-label="Navigasi footer">
          <h2 className="text-xs font-semibold text-paper/55">Jelajahi</h2>
          <ul className="mt-4 space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-10 items-center text-sm text-paper/80 hover:text-paper"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold text-paper/55">Hubungi</h2>
          <ul className="mt-4 space-y-3 text-sm text-paper/80">
            <li>
              <a className="link-underline" href="mailto:halo@nexa-iot.example">
                halo@nexa-iot.example
              </a>
            </li>
            <li>Bandung, Jawa Barat</li>
            <li>Senin sampai Sabtu, 09.00 sampai 17.00 WIB</li>
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-paper/55">
            Alamat email dan jam layanan di atas adalah placeholder demo.
          </p>
        </div>
      </div>

      <div className="border-t border-paper/15">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-paper/55 sm:flex-row sm:items-center sm:justify-between">
          <p>2026 NEXA IoT. Dibuat untuk tugas kuliah.</p>
          <p>Next.js, SQLite, dan Docker.</p>
        </div>
      </div>
    </footer>
  );
}
