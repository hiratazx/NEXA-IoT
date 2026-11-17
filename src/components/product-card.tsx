import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/products";

export function StockLabel({ stock }: { stock: Product["stock"] }) {
  const tone =
    stock === "Tersedia"
      ? "text-ink"
      : stock === "Pre-order"
        ? "text-copper"
        : "text-[#8c2410]";

  return (
    <span className={`inline-flex items-center gap-1.5 text-[0.72rem] font-semibold ${tone}`}>
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          stock === "Tersedia" ? "bg-ink/60" : stock === "Pre-order" ? "bg-copper" : "bg-[#8c2410]"
        }`}
      />
      {stock}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex h-full flex-col border border-line bg-cream transition-colors hover:border-ink/45"
    >
      <div className="aspect-[4/3] overflow-hidden bg-paper-deep">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            width={800}
            height={600}
            loading="lazy"
            className="h-full w-full object-contain p-5 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted">
            Foto produk belum tersedia
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.72rem] font-medium text-muted">{product.category}</span>
          <StockLabel stock={product.stock} />
        </div>
        <h3 className="mt-2 text-[1.02rem] font-semibold leading-snug tracking-[-0.015em] group-hover:underline group-hover:decoration-copper group-hover:decoration-1 group-hover:underline-offset-4">
          {product.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{product.summary}</p>
        <p className="mt-auto pt-4 text-sm font-bold tracking-[-0.01em]">
          {formatRupiah(product.price)}
        </p>
      </div>
    </Link>
  );
}
