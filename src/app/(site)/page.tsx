import Link from "next/link";
import { ContactForm } from "@/components/forms/contact-form";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { ArrowRightIcon, CheckIcon, ChevronRightIcon, NodeTrace } from "@/components/icons";
import { NewsCard } from "@/components/news-card";
import { ProductCard, StockLabel } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { formatRupiah } from "@/lib/format";
import { listNews } from "@/lib/news";
import {
  featuredProducts,
  getProductCategories,
  getProductCount,
} from "@/lib/products";

export const dynamic = "force-dynamic";

const useCases = [
  {
    title: "Kebun yang perlu dipantau dari jauh.",
    description:
      "Sensor tanah, node hemat daya, dan gateway untuk area yang tidak terjangkau Wi-Fi rumah.",
    href: "/produk?kategori=Pertanian",
    label: "Lihat perangkat pertanian",
  },
  {
    title: "Panel produksi yang datanya harus rapi.",
    description:
      "Komputer papan tunggal dan gateway lokal untuk mencatat suhu, getaran, atau status mesin.",
    href: "/produk?kategori=Industri",
    label: "Lihat perangkat industri",
  },
  {
    title: "Kelas dan lab yang butuh alat uji cepat.",
    description:
      "Board, sensor, dan modul RFID yang mudah dipasang ulang untuk praktikum dan tugas akhir.",
    href: "/produk?kategori=Edukasi%20%26%20Maker",
    label: "Lihat perangkat edukasi",
  },
];

export default async function HomePage() {
  const [products, latest, categories, totalProducts] = await Promise.all([
    featuredProducts(4),
    listNews({ limit: 3 }),
    getProductCategories(),
    getProductCount(),
  ]);
  const heroProduct = products[0];

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page grid gap-10 py-10 md:py-14 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:py-16">
          <div>
            <p className="kicker">
              <NodeTrace />
              Toko komponen IoT
            </p>
            <h1 className="display mt-4 max-w-[13ch]">
              Dari sensor ke dashboard, <span className="text-copper">tanpa salah beli.</span>
            </h1>
            <p className="lead mt-6 max-w-xl">
              NEXA menjual board, sensor, gateway, dan kit yang sudah dicocokkan. Setiap produk
              mencantumkan isi paket, tegangan kerja, dan catatan pemasangan yang bisa dibaca
              sebelum barang datang.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/produk" className="btn btn-primary">
                Buka katalog
              </Link>
              <Link
                href="/berita/apa-itu-mqtt-dan-kapan-sebaiknya-dipakai"
                className="btn btn-secondary"
              >
                Baca panduan MQTT
              </Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted">
              <CheckIcon className="h-4 w-4 text-copper" />
              Panduan wiring disertakan untuk kit rakitan NEXA.
            </p>
          </div>

          <div className="relative pb-2 md:pb-8">
            <div className="overflow-hidden border border-ink/20 bg-paper-deep">
              <img
                src="/img/hero-bengkel.jpg"
                alt="Tangan menyolder komponen pada papan sirkuit di meja kerja"
                width={1200}
                height={1500}
                fetchPriority="high"
                className="aspect-[4/5] w-full object-cover md:aspect-[5/6]"
              />
            </div>

            {heroProduct && (
              <Link
                href={`/produk/${heroProduct.slug}`}
                className="group mt-4 block border border-line bg-cream p-4 md:absolute md:-bottom-2 md:left-5 md:mt-0 md:max-w-[19rem]"
              >
                <p className="text-[0.7rem] font-semibold text-copper">Pilihan untuk proyek pertama</p>
                <p className="mt-1 text-sm font-semibold leading-snug group-hover:underline group-hover:decoration-copper group-hover:underline-offset-4">
                  {heroProduct.name}
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-bold">{formatRupiah(heroProduct.price)}</span>
                  <StockLabel stock={heroProduct.stock} />
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-12" aria-labelledby="kategori-heading">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="kicker">
                <NodeTrace />
                Kategori
              </p>
              <h2 id="kategori-heading" className="mt-2 max-w-xl text-2xl font-semibold tracking-[-0.03em]">
                Mulai dari tempat proyekmu dipasang.
              </h2>
            </div>
            <p className="text-sm text-muted">{totalProducts} produk di katalog</p>
          </div>

          <div className="mt-6 grid border-t border-ink/20 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.category}
                href={`/produk?kategori=${encodeURIComponent(category.category)}`}
                className="group flex min-h-[5.5rem] flex-col justify-between gap-4 border-b border-line px-0 py-5 sm:px-5 sm:first:pl-0 sm:border-r last:border-r-0 lg:py-6"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="text-base font-semibold tracking-[-0.02em] group-hover:text-copper">
                    {category.category}
                  </span>
                  <ChevronRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-copper" />
                </span>
                <span className="text-xs text-muted">{category.total} produk</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="solusi" className="section bg-ink text-paper">
        <div className="container-page grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <div>
            <p className="kicker text-[#e88563]">
              <NodeTrace />
              Solusi
            </p>
            <h2 className="display-sm mt-3 max-w-lg">Pilih jalur yang paling dekat dengan proyekmu.</h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/70">
              Tidak semua proyek butuh gateway. Tidak semua sensor cocok di luar ruang. Mulai dari
              kondisi tempat alat dipasang, lalu pilih komponen yang sesuai.
            </p>
            <Link href="/produk" className="btn btn-light mt-7">
              Lihat semua komponen
            </Link>
          </div>

          <div>
            {useCases.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group grid gap-3 border-t border-paper/20 py-6 last:border-b sm:grid-cols-[1fr_auto] sm:gap-6"
              >
                <div>
                  <h3 className="text-xl font-semibold tracking-[-0.025em] group-hover:text-[#e88563]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/65">
                    {item.description}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-paper/50">{item.label}</p>
                </div>
                <ArrowRightIcon className="mt-1 hidden h-5 w-5 text-paper/45 transition-transform group-hover:translate-x-1 group-hover:text-[#e88563] sm:block" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading
            kicker="Katalog pilihan"
            title="Pilihan untuk proyek pertama."
            intro="Empat perangkat yang paling sering dicari untuk mulai merakit. Semua halaman produk memuat isi paket dan parameter utama."
            action={
              <Link href="/produk" className="btn btn-secondary">
                Lihat seluruh katalog
              </Link>
            }
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {products.length === 0 && (
            <p className="mt-8 border border-line bg-cream p-6 text-sm text-muted">
              Katalog sedang kosong. Data produk belum dimasukkan ke database.
            </p>
          )}
        </div>
      </section>

      <section id="tentang" className="border-y border-line bg-paper-deep">
        <div className="container-page section grid gap-9 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14">
          <div className="overflow-hidden border border-ink/15">
            <img
              src="/img/tentang-breadboard.jpg"
              alt="Rangkaian sensor dan kabel jumper di atas breadboard"
              width={1200}
              height={800}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className="kicker">
              <NodeTrace />
              Tentang NEXA
            </p>
            <h2 className="display-sm mt-3 max-w-lg">Barang yang jelas, catatan yang lengkap.</h2>
            <p className="lead mt-5 max-w-xl">
              Toko ini dibuat untuk orang yang sudah pernah mendapat barang salah: sensor 5 V untuk
              board 3.3 V, modul tanpa pinout, atau kit yang tidak menyertakan contoh kode.
            </p>
            <ul className="mt-7 space-y-4">
              {[
                "Halaman produk mencantumkan isi paket dan parameter yang perlu dicek.",
                "Kit rakitan NEXA disertai catatan wiring dan urutan uji dasar.",
                "Pertanyaan sebelum beli bisa dikirim lewat formulir kontak.",
              ].map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink/20 bg-cream">
                    <CheckIcon className="h-3.5 w-3.5 text-copper" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/berita/membaca-datasheet-sensor-tanpa-bingung"
              className="link-underline mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
            >
              Cara membaca datasheet sensor
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading
            kicker="Catatan bengkel"
            title="Hal yang kami pelajari saat merakit."
            intro="Panduan singkat tentang sensor, kabel, jaringan, dan keputusan kecil yang sering terlewat."
            action={
              <Link href="/berita" className="btn btn-secondary">
                Semua catatan
              </Link>
            }
          />

          {latest.length > 0 ? (
            <div className="mt-9 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
              <NewsCard news={latest[0]} variant="lead" />
              <div className="border-t border-ink/20">
                {latest.slice(1).map((news) => (
                  <NewsCard key={news.id} news={news} variant="compact" />
                ))}
                <Link
                  href="/berita"
                  className="link-underline inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold"
                >
                  Baca semua catatan
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 border border-line bg-cream p-6">
              <h3 className="text-base font-semibold">Belum ada catatan yang diterbitkan.</h3>
              <p className="mt-1 text-sm text-muted">
                Admin belum menulis berita. Katalog produk tetap bisa dibuka.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="surat" className="border-y border-line bg-paper-deep">
        <div className="container-page grid gap-7 py-12 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-12">
          <div>
            <p className="kicker">
              <NodeTrace />
              Surat bengkel
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
              Catatan baru, langsung ke inbox.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Sesekali kami mengirim catatan tentang sensor, wiring, dan kesalahan yang baru kami
              temui di bengkel.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>

      <section id="kontak" className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <div>
            <p className="kicker">
              <NodeTrace />
              Kontak
            </p>
            <h2 className="display-sm mt-3 max-w-lg">Ceritakan proyek yang sedang kamu rakit.</h2>
            <p className="lead mt-5 max-w-md">
              Sebutkan board, sensor, dan kondisi tempat alat akan dipasang. Kami akan bantu
              memeriksa apakah komponennya cocok.
            </p>

            <dl className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
              <div>
                <dt className="text-xs font-semibold text-muted">Email</dt>
                <dd className="mt-1">
                  <a className="link-underline" href="mailto:nexa@hiratazx.dev">
                    nexa@hiratazx.dev
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">Lokasi</dt>
                <dd className="mt-1">Denpasar, Bali</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">Jam layanan</dt>
                <dd className="mt-1">Senin sampai Sabtu, 09.00 sampai 17.00 WITA</dd>
              </div>
            </dl>
            <p className="mt-5 max-w-sm text-xs leading-relaxed text-muted">
              Kontak dan lokasi adalah placeholder demo. Pesan dari formulir masuk ke database dan
              bisa dilihat oleh admin.
            </p>
          </div>

          <div className="border border-line bg-cream p-5 sm:p-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
