import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminFlash } from "@/components/admin/admin-flash";
import { DeleteProductDialog } from "@/components/admin/delete-product-dialog";
import { ProductForm } from "@/components/admin/product-form";
import { StockLabel } from "@/components/product-card";
import { ArrowRightIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";
import { getProductById } from "@/lib/products";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; error?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(Number(id));
  return { title: product ? `Ubah: ${product.name}` : "Produk tidak ditemukan" };
}

export default async function AdminEditProductPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId < 1) notFound();
  const product = await getProductById(productId);
  if (!product) notFound();

  const specs = Object.entries(product.specs).map(([key, value]) => ({ key, value }));

  return (
    <div>
      <div className="border-b border-line pb-6">
        <Link
          href="/admin/produk"
          className="link-underline inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold"
        >
          <ArrowRightIcon className="h-3.5 w-3.5 rotate-180" />
          Kembali ke daftar produk
        </Link>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-copper">Ubah produk</p>
              <StockLabel stock={product.stock} />
            </div>
            <h1 className="mt-2 max-w-3xl text-2xl font-bold leading-tight tracking-[-0.035em] sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-2 text-xs text-muted">
              ID {product.id} · {product.category} · {formatRupiah(product.price)} · Urutan{" "}
              {product.sortOrder}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href={`/produk/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Lihat versi publik
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <DeleteProductDialog id={product.id} name={product.name} />
          </div>
        </div>
      </div>

      {(ok || error) && (
        <div className="mt-5">
          <AdminFlash ok={ok} error={error} entity="produk" />
        </div>
      )}

      <div className="mt-6">
        <ProductForm
          mode="update"
          id={product.id}
          publicHref={`/produk/${product.slug}`}
          initial={{
            name: product.name,
            slug: product.slug,
            category: product.category,
            summary: product.summary,
            description: product.description,
            price: String(product.price),
            stock: product.stock,
            image: product.image,
            featured: product.featured,
            sortOrder: String(product.sortOrder),
            specs: specs.length > 0 ? specs : [{ key: "", value: "" }],
          }}
        />
      </div>

      <div className="mt-8 border border-line bg-paper-deep p-4 text-xs leading-relaxed text-muted">
        Menghapus produk juga menghapusnya dari katalog publik dan bagian produk unggulan.
        Tindakan ini tidak bisa dibatalkan.
      </div>
    </div>
  );
}
