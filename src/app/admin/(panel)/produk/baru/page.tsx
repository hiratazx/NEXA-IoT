import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { ArrowRightIcon } from "@/components/icons";
import { PRODUCT_CATEGORIES } from "@/lib/product-form";
import { getNextProductSortOrder } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tambah produk",
};

export default async function AdminNewProductPage() {
  const nextSortOrder = await getNextProductSortOrder();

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
        <p className="mt-4 text-xs font-semibold text-copper">Konten baru</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Tambah produk.</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Produk yang disimpan langsung tampil di katalog publik. Isi harga, stok, dan
          spesifikasi sesuai barang yang tersedia.
        </p>
      </div>

      <div className="mt-6">
        <ProductForm
          mode="create"
          initial={{
            name: "",
            slug: "",
            category: PRODUCT_CATEGORIES[0],
            summary: "",
            description: "",
            price: "",
            stock: "Tersedia",
            image: "",
            featured: false,
            sortOrder: String(nextSortOrder),
            specs: [{ key: "", value: "" }],
          }}
        />
      </div>
    </div>
  );
}
