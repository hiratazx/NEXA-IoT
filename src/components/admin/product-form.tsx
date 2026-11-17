"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createProductAction, updateProductAction } from "@/app/admin/actions";
import { AlertIcon, ArrowRightIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STOCKS,
  type ProductFormState,
  type ProductFormValues,
} from "@/lib/product-form";

type Props = {
  mode: "create" | "update";
  id?: number;
  initial: ProductFormValues;
  publicHref?: string | null;
};

function toSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function ProductForm({ mode, id, initial, publicHref }: Props) {
  const boundAction =
    mode === "update" && typeof id === "number"
      ? updateProductAction.bind(null, id)
      : createProductAction;
  const [state, action, pending] = useActionState<ProductFormState, FormData>(boundAction, null);
  const [values, setValues] = useState<ProductFormValues>(initial);
  const [slugLocked, setSlugLocked] = useState(Boolean(initial.slug));

  const update = <Key extends keyof ProductFormValues>(
    key: Key,
    value: ProductFormValues[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const onNameChange = (name: string) => {
    setValues((current) => ({
      ...current,
      name,
      slug: slugLocked ? current.slug : toSlug(name),
    }));
  };

  const updateSpec = (index: number, key: "key" | "value", value: string) => {
    setValues((current) => ({
      ...current,
      specs: current.specs.map((spec, specIndex) =>
        specIndex === index ? { ...spec, [key]: value } : spec,
      ),
    }));
  };

  const addSpec = () => {
    setValues((current) => ({
      ...current,
      specs: [...current.specs, { key: "", value: "" }],
    }));
  };

  const removeSpec = (index: number) => {
    setValues((current) => ({
      ...current,
      specs: current.specs.filter((_, specIndex) => specIndex !== index),
    }));
  };

  const previewImage = values.image.trim();
  const priceValue = Number(values.price);
  const pricePreview =
    values.price && Number.isInteger(priceValue) && priceValue >= 0
      ? formatRupiah(priceValue)
      : null;

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start" noValidate>
      <div className="space-y-6">
        {state?.error && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Informasi produk</h2>
            <p className="mt-0.5 text-xs text-muted">
              Nama, ringkasan, dan deskripsi yang tampil di katalog publik.
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="product-name" className="field-label">
                  Nama produk
                </label>
                <span className="text-[0.7rem] tabular-nums text-muted">
                  {values.name.length}/120
                </span>
              </div>
              <input
                id="product-name"
                name="name"
                type="text"
                className="field-input"
                value={values.name}
                onChange={(event) => onNameChange(event.target.value)}
                maxLength={120}
                aria-invalid={state?.fieldErrors?.name ? true : undefined}
                aria-describedby={state?.fieldErrors?.name ? "product-name-error" : undefined}
                required
              />
              {state?.fieldErrors?.name && (
                <p id="product-name-error" className="field-error">
                  {state.fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="product-slug" className="field-label">
                  Slug URL
                </label>
                <button
                  type="button"
                  className="text-[0.7rem] font-semibold text-copper underline underline-offset-2"
                  onClick={() => {
                    update("slug", toSlug(values.name));
                    setSlugLocked(true);
                  }}
                >
                  Buat dari nama
                </button>
              </div>
              <div className="flex items-stretch">
                <span className="flex items-center border border-r-0 border-line bg-paper-deep px-2.5 text-xs text-muted">
                  /produk/
                </span>
                <input
                  id="product-slug"
                  name="slug"
                  type="text"
                  className="field-input rounded-l-none"
                  value={values.slug}
                  onChange={(event) => {
                    update("slug", event.target.value);
                    setSlugLocked(true);
                  }}
                  placeholder="otomatis-dari-nama"
                  aria-invalid={state?.fieldErrors?.slug ? true : undefined}
                  aria-describedby={state?.fieldErrors?.slug ? "product-slug-error" : "product-slug-hint"}
                />
              </div>
              {state?.fieldErrors?.slug ? (
                <p id="product-slug-error" className="field-error">
                  {state.fieldErrors.slug}
                </p>
              ) : (
                <p id="product-slug-hint" className="field-hint">
                  Biarkan kosong untuk dibuat otomatis. Huruf kecil, angka, dan tanda hubung.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-category" className="field-label">
                Kategori
              </label>
              <select
                id="product-category"
                name="category"
                className="field-input"
                value={values.category}
                onChange={(event) => update("category", event.target.value)}
                aria-invalid={state?.fieldErrors?.category ? true : undefined}
                aria-describedby={state?.fieldErrors?.category ? "product-category-error" : undefined}
                required
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {state?.fieldErrors?.category && (
                <p id="product-category-error" className="field-error">
                  {state.fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="product-summary" className="field-label">
                  Ringkasan
                </label>
                <span className="text-[0.7rem] tabular-nums text-muted">
                  {values.summary.length}/240
                </span>
              </div>
              <textarea
                id="product-summary"
                name="summary"
                rows={3}
                className="field-input resize-y"
                value={values.summary}
                onChange={(event) => update("summary", event.target.value)}
                maxLength={240}
                aria-invalid={state?.fieldErrors?.summary ? true : undefined}
                aria-describedby={state?.fieldErrors?.summary ? "product-summary-error" : "product-summary-hint"}
                required
              />
              {state?.fieldErrors?.summary ? (
                <p id="product-summary-error" className="field-error">
                  {state.fieldErrors.summary}
                </p>
              ) : (
                <p id="product-summary-hint" className="field-hint">
                  Tampil di kartu katalog dan ringkasan halaman detail.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-description" className="field-label">
                Deskripsi
              </label>
              <textarea
                id="product-description"
                name="description"
                rows={8}
                className="field-input resize-y"
                value={values.description}
                onChange={(event) => update("description", event.target.value)}
                aria-invalid={state?.fieldErrors?.description ? true : undefined}
                aria-describedby={state?.fieldErrors?.description ? "product-description-error" : undefined}
                required
              />
              {state?.fieldErrors?.description && (
                <p id="product-description-error" className="field-error">
                  {state.fieldErrors.description}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Harga dan stok</h2>
            <p className="mt-0.5 text-xs text-muted">
              Angka harga dalam rupiah, tanpa titik atau koma.
            </p>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <div>
              <label htmlFor="product-price" className="field-label">
                Harga
              </label>
              <input
                id="product-price"
                name="price"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                className="field-input"
                value={values.price}
                onChange={(event) => update("price", event.target.value)}
                aria-invalid={state?.fieldErrors?.price ? true : undefined}
                aria-describedby={state?.fieldErrors?.price ? "product-price-error" : "product-price-hint"}
                required
              />
              {state?.fieldErrors?.price ? (
                <p id="product-price-error" className="field-error">
                  {state.fieldErrors.price}
                </p>
              ) : (
                <p id="product-price-hint" className="field-hint">
                  {pricePreview ? `Tampil sebagai ${pricePreview}.` : "Contoh: 385000."}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-stock" className="field-label">
                Status stok
              </label>
              <select
                id="product-stock"
                name="stock"
                className="field-input"
                value={values.stock}
                onChange={(event) => update("stock", event.target.value as ProductFormValues["stock"])}
                aria-invalid={state?.fieldErrors?.stock ? true : undefined}
                aria-describedby={state?.fieldErrors?.stock ? "product-stock-error" : undefined}
                required
              >
                {PRODUCT_STOCKS.map((stock) => (
                  <option key={stock} value={stock}>
                    {stock}
                  </option>
                ))}
              </select>
              {state?.fieldErrors?.stock && (
                <p id="product-stock-error" className="field-error">
                  {state.fieldErrors.stock}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Spesifikasi</h2>
            <p className="mt-0.5 text-xs text-muted">
              Opsional. Setiap baris menjadi satu pasangan nama dan nilai di halaman produk.
            </p>
          </div>

          <div className="space-y-3 p-5">
            {values.specs.length === 0 && (
              <p className="text-sm text-muted">Belum ada spesifikasi.</p>
            )}
            {values.specs.map((spec, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                <div>
                  <label htmlFor={`spec-key-${index}`} className="sr-only">
                    Nama spesifikasi {index + 1}
                  </label>
                  <input
                    id={`spec-key-${index}`}
                    name="specKey"
                    type="text"
                    className="field-input"
                    value={spec.key}
                    onChange={(event) => updateSpec(index, "key", event.target.value)}
                    placeholder="Frekuensi"
                  />
                </div>
                <div>
                  <label htmlFor={`spec-value-${index}`} className="sr-only">
                    Nilai spesifikasi {index + 1}
                  </label>
                  <input
                    id={`spec-value-${index}`}
                    name="specValue"
                    type="text"
                    className="field-input"
                    value={spec.value}
                    onChange={(event) => updateSpec(index, "value", event.target.value)}
                    placeholder="2,4 GHz"
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-secondary min-h-[2.9rem] px-3"
                  onClick={() => removeSpec(index)}
                  aria-label={`Hapus spesifikasi ${index + 1}`}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addSpec}
                disabled={values.specs.length >= 12}
              >
                <PlusIcon className="h-4 w-4" />
                Tambah spesifikasi
              </button>
              <span className="text-[0.72rem] text-muted">{values.specs.length}/12 baris</span>
            </div>

            {state?.fieldErrors?.specs && (
              <p className="field-error">{state.fieldErrors.specs}</p>
            )}
          </div>
        </section>

        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Foto produk</h2>
            <p className="mt-0.5 text-xs text-muted">
              Opsional. Gunakan path di folder public atau URL https.
            </p>
          </div>
          <div className="p-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
              <div>
                <label htmlFor="product-image" className="field-label">
                  Path atau URL gambar
                </label>
                <input
                  id="product-image"
                  name="image"
                  type="text"
                  className="field-input"
                  value={values.image}
                  onChange={(event) => update("image", event.target.value)}
                  placeholder="/img/produk/starter-esp32.jpg"
                  aria-invalid={state?.fieldErrors?.image ? true : undefined}
                  aria-describedby={state?.fieldErrors?.image ? "product-image-error" : "product-image-hint"}
                />
                {state?.fieldErrors?.image ? (
                  <p id="product-image-error" className="field-error">
                    {state.fieldErrors.image}
                  </p>
                ) : (
                  <p id="product-image-hint" className="field-hint">
                    Contoh: /img/produk/starter-esp32.jpg atau /img/produk/lora-gateway.jpg.
                  </p>
                )}
              </div>

              <div className="border border-line bg-paper-deep">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Pratinjau foto produk"
                    width={400}
                    height={300}
                    className="aspect-[4/3] w-full object-contain p-3"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center p-3 text-center text-xs text-muted">
                    Belum ada gambar
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-6">
        <section className="border border-line bg-cream">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">Tampilan katalog</h2>
          </div>
          <div className="space-y-4 p-4">
            <label className="flex items-start gap-2.5 border border-line bg-paper/40 p-2.5 text-sm">
              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={(event) => update("featured", event.target.checked)}
                className="mt-1 accent-[#b8431f]"
              />
              <span>
                <span className="block font-semibold">Produk unggulan</span>
                <span className="mt-0.5 block text-[0.72rem] leading-snug text-muted">
                  Ikut dipilih untuk bagian produk unggulan di beranda.
                </span>
              </span>
            </label>

            <div>
              <label htmlFor="product-sort" className="field-label">
                Urutan tampil
              </label>
              <input
                id="product-sort"
                name="sortOrder"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                className="field-input"
                value={values.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
                aria-invalid={state?.fieldErrors?.sortOrder ? true : undefined}
                aria-describedby={state?.fieldErrors?.sortOrder ? "product-sort-error" : "product-sort-hint"}
                required
              />
              {state?.fieldErrors?.sortOrder ? (
                <p id="product-sort-error" className="field-error">
                  {state.fieldErrors.sortOrder}
                </p>
              ) : (
                <p id="product-sort-hint" className="field-hint">
                  Angka kecil tampil lebih dulu.
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="border border-line bg-cream p-4">
          <button type="submit" className="btn btn-primary w-full" disabled={pending}>
            {pending ? "Menyimpan..." : mode === "create" ? "Simpan produk" : "Simpan perubahan"}
          </button>
          <Link href="/admin/produk" className="btn btn-secondary mt-2 w-full">
            Batal
          </Link>
          {publicHref && (
            <Link
              href={publicHref}
              target="_blank"
              rel="noreferrer"
              className="link-underline mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold"
            >
              Lihat versi publik
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          )}
          <p className="mt-3 text-[0.72rem] leading-relaxed text-muted">
            Perubahan langsung masuk ke database setelah disimpan.
          </p>
        </div>
      </aside>
    </form>
  );
}
