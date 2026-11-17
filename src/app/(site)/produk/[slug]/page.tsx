import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, ChevronRightIcon, NodeTrace } from "@/components/icons";
import { ProductCard, StockLabel } from "@/components/product-card";
import { formatRupiah } from "@/lib/format";
import { getProductBySlug, listProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return {
    title: product.name,
    description: product.summary,
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await listProducts(product.category))
    .filter((item) => item.id !== product.id)
    .slice(0, 3);

  return (
    <>
      <div className="border-b border-line">
        <div className="container-page py-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <li>
                <Link href="/" className="link-underline hover:text-ink">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRightIcon className="h-3 w-3" />
              </li>
              <li>
                <Link href="/produk" className="link-underline hover:text-ink">
                  Katalog
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRightIcon className="h-3 w-3" />
              </li>
              <li aria-current="page" className="text-ink">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <section className="section pt-8 md:pt-10">
        <div className="container-page grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div>
            <div className="overflow-hidden border border-line bg-paper-deep">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  width={900}
                  height={700}
                  fetchPriority="high"
                  className="aspect-[4/3] w-full object-contain p-8"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center text-sm text-muted">
                  Foto produk belum tersedia
                </div>
              )}
            </div>
            <p className="mt-3 text-xs text-muted">
              Foto produk adalah gambar contoh. Warna dan revisi board dapat berbeda.
            </p>
          </div>

          <div>
            <p className="kicker">
              <NodeTrace />
              {product.category}
            </p>
            <h1 className="display-sm mt-3">{product.name}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted">{product.summary}</p>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-y border-line py-5">
              <div>
                <p className="text-xs font-semibold text-muted">Harga demo</p>
                <p className="mt-1 text-2xl font-bold tracking-[-0.02em]">
                  {formatRupiah(product.price)}
                </p>
              </div>
              <StockLabel stock={product.stock} />
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted">{product.description}</p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Link href="/#kontak" className="btn btn-primary">
                Tanya stok lewat formulir
              </Link>
              <Link href="/produk" className="btn btn-secondary">
                Kembali ke katalog
              </Link>
            </div>

            <div className="mt-7 border border-line bg-cream p-4">
              <h2 className="text-sm font-semibold">Cara membaca halaman ini</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Spesifikasi di bawah diambil dari catatan katalog demo. Konfirmasi revisi board,
                kelengkapan paket, dan stok melalui formulir sebelum memesan.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep">
        <div className="container-page section grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="kicker">
              <NodeTrace />
              Spesifikasi
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">Yang perlu dicek.</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Angka pada tabel adalah parameter utama. Baca juga catatan pemasangan pada panduan
              yang disertakan.
            </p>
          </div>
          <dl className="border-t border-ink/20">
            {Object.entries(product.specs).map(([key, value]) => (
              <div
                key={key}
                className="grid gap-1 border-b border-line py-3 text-sm sm:grid-cols-[12rem_1fr] sm:gap-4"
              >
                <dt className="font-semibold text-ink">{key}</dt>
                <dd className="text-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container-page">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="kicker">
                  <NodeTrace />
                  Kategori yang sama
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  Perangkat lain untuk {product.category.toLowerCase()}.
                </h2>
              </div>
              <Link
                href={`/produk?kategori=${encodeURIComponent(product.category)}`}
                className="link-underline inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
              >
                Lihat kategori
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
