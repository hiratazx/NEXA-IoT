"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { createNewsAction, updateNewsAction } from "@/app/admin/actions";
import { AlertIcon, ArrowRightIcon } from "@/components/icons";
import { NEWS_CATEGORIES, type NewsFormState, type NewsFormValues } from "@/lib/news-form";

type Props = {
  mode: "create" | "update";
  id?: number;
  initial: NewsFormValues;
  publicHref?: string | null;
};

const statusOptions = [
  { value: "published", label: "Terbit", hint: "Tampil di halaman berita publik." },
  { value: "draft", label: "Draf", hint: "Disimpan, belum tampil di situs." },
] as const;

function toSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function NewsForm({ mode, id, initial, publicHref }: Props) {
  const boundAction =
    mode === "update" && typeof id === "number"
      ? updateNewsAction.bind(null, id)
      : createNewsAction;
  const [state, action, pending] = useActionState<NewsFormState, FormData>(boundAction, null);
  const [values, setValues] = useState<NewsFormValues>(initial);
  const [slugLocked, setSlugLocked] = useState(Boolean(initial.slug));

  useEffect(() => {
    if (state?.values) {
      setValues(state.values);
      setSlugLocked(Boolean(state.values.slug));
    }
  }, [state]);

  const update = <Key extends keyof NewsFormValues>(key: Key, value: NewsFormValues[Key]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const onTitleChange = (title: string) => {
    setValues((current) => ({
      ...current,
      title,
      slug: slugLocked ? current.slug : toSlug(title),
    }));
  };

  const previewImage = values.image.trim();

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
            <h2 className="text-sm font-semibold">Teks berita</h2>
            <p className="mt-0.5 text-xs text-muted">
              Judul, ringkasan, dan isi yang akan dibaca pengunjung.
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="news-title" className="field-label">
                  Judul
                </label>
                <span className="text-[0.7rem] tabular-nums text-muted">{values.title.length}/140</span>
              </div>
              <input
                id="news-title"
                name="title"
                type="text"
                className="field-input"
                value={values.title}
                onChange={(event) => onTitleChange(event.target.value)}
                maxLength={140}
                aria-invalid={state?.fieldErrors?.title ? true : undefined}
                aria-describedby={state?.fieldErrors?.title ? "news-title-error" : undefined}
                required
              />
              {state?.fieldErrors?.title && (
                <p id="news-title-error" className="field-error">
                  {state.fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="news-slug" className="field-label">
                  Slug URL
                </label>
                <button
                  type="button"
                  className="text-[0.7rem] font-semibold text-copper underline underline-offset-2"
                  onClick={() => {
                    update("slug", toSlug(values.title));
                    setSlugLocked(true);
                  }}
                >
                  Buat dari judul
                </button>
              </div>
              <div className="flex items-stretch">
                <span className="flex items-center border border-r-0 border-line bg-paper-deep px-2.5 text-xs text-muted">
                  /berita/
                </span>
                <input
                  id="news-slug"
                  name="slug"
                  type="text"
                  className="field-input rounded-l-none"
                  value={values.slug}
                  onChange={(event) => {
                    update("slug", event.target.value);
                    setSlugLocked(true);
                  }}
                  placeholder="otomatis-dari-judul"
                  aria-invalid={state?.fieldErrors?.slug ? true : undefined}
                  aria-describedby={state?.fieldErrors?.slug ? "news-slug-error" : "news-slug-hint"}
                />
              </div>
              {state?.fieldErrors?.slug ? (
                <p id="news-slug-error" className="field-error">
                  {state.fieldErrors.slug}
                </p>
              ) : (
                <p id="news-slug-hint" className="field-hint">
                  Biarkan kosong untuk dibuat otomatis. Huruf kecil, angka, dan tanda hubung.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="news-category" className="field-label">
                Kategori
              </label>
              <select
                id="news-category"
                name="category"
                className="field-input"
                value={values.category}
                onChange={(event) => update("category", event.target.value)}
                aria-invalid={state?.fieldErrors?.category ? true : undefined}
                aria-describedby={state?.fieldErrors?.category ? "news-category-error" : undefined}
                required
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {NEWS_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {state?.fieldErrors?.category && (
                <p id="news-category-error" className="field-error">
                  {state.fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="news-excerpt" className="field-label">
                  Ringkasan
                </label>
                <span className="text-[0.7rem] tabular-nums text-muted">
                  {values.excerpt.length}/320
                </span>
              </div>
              <textarea
                id="news-excerpt"
                name="excerpt"
                rows={3}
                className="field-input resize-y"
                value={values.excerpt}
                onChange={(event) => update("excerpt", event.target.value)}
                maxLength={320}
                aria-invalid={state?.fieldErrors?.excerpt ? true : undefined}
                aria-describedby={state?.fieldErrors?.excerpt ? "news-excerpt-error" : "news-excerpt-hint"}
                required
              />
              {state?.fieldErrors?.excerpt ? (
                <p id="news-excerpt-error" className="field-error">
                  {state.fieldErrors.excerpt}
                </p>
              ) : (
                <p id="news-excerpt-hint" className="field-hint">
                  Tampil di kartu berita dan deskripsi mesin pencari.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="news-content" className="field-label">
                Isi berita
              </label>
              <textarea
                id="news-content"
                name="content"
                rows={16}
                className="field-input resize-y font-serif text-[1rem] leading-relaxed"
                value={values.content}
                onChange={(event) => update("content", event.target.value)}
                aria-invalid={state?.fieldErrors?.content ? true : undefined}
                aria-describedby={state?.fieldErrors?.content ? "news-content-error" : "news-content-hint"}
                required
              />
              {state?.fieldErrors?.content ? (
                <p id="news-content-error" className="field-error">
                  {state.fieldErrors.content}
                </p>
              ) : (
                <p id="news-content-hint" className="field-hint">
                  Pisahkan paragraf dengan baris kosong. Awali baris dengan ## untuk subjudul, dan
                  - untuk daftar.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Gambar sampul</h2>
            <p className="mt-0.5 text-xs text-muted">
              Opsional. Gunakan path di folder public atau URL https.
            </p>
          </div>
          <div className="p-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
              <div>
                <label htmlFor="news-image" className="field-label">
                  Path atau URL gambar
                </label>
                <input
                  id="news-image"
                  name="image"
                  type="text"
                  className="field-input"
                  value={values.image}
                  onChange={(event) => update("image", event.target.value)}
                  placeholder="/img/artikel-circuit.jpg"
                  aria-invalid={state?.fieldErrors?.image ? true : undefined}
                  aria-describedby={state?.fieldErrors?.image ? "news-image-error" : "news-image-hint"}
                />
                {state?.fieldErrors?.image ? (
                  <p id="news-image-error" className="field-error">
                    {state.fieldErrors.image}
                  </p>
                ) : (
                  <p id="news-image-hint" className="field-hint">
                    Contoh yang tersedia: /img/artikel-circuit.jpg, /img/artikel-cpu.jpg, atau
                    /img/hero-bengkel.jpg.
                  </p>
                )}
              </div>

              <div className="border border-line bg-paper-deep">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Pratinjau gambar sampul"
                    width={400}
                    height={300}
                    className="aspect-[4/3] w-full object-cover"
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
            <h2 className="text-sm font-semibold">Publikasi</h2>
          </div>
          <div className="space-y-4 p-4">
            <div>
              <span className="field-label">Status</span>
              <div className="space-y-2">
                {statusOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-2.5 border p-2.5 text-sm ${
                      values.status === option.value
                        ? "border-ink bg-paper-deep"
                        : "border-line bg-paper/40 hover:border-ink/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={option.value}
                      checked={values.status === option.value}
                      onChange={() => update("status", option.value)}
                      className="mt-1 accent-[#b8431f]"
                    />
                    <span>
                      <span className="block font-semibold">{option.label}</span>
                      <span className="mt-0.5 block text-[0.72rem] leading-snug text-muted">
                        {option.hint}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {state?.fieldErrors?.status && (
                <p className="field-error">{state.fieldErrors.status}</p>
              )}
            </div>

            <div>
              <label htmlFor="news-published" className="field-label">
                Tanggal terbit
              </label>
              <input
                id="news-published"
                name="publishedAt"
                type="datetime-local"
                className="field-input"
                value={values.publishedAt}
                onChange={(event) => update("publishedAt", event.target.value)}
                aria-invalid={state?.fieldErrors?.publishedAt ? true : undefined}
                aria-describedby={state?.fieldErrors?.publishedAt ? "news-published-error" : "news-published-hint"}
              />
              {state?.fieldErrors?.publishedAt ? (
                <p id="news-published-error" className="field-error">
                  {state.fieldErrors.publishedAt}
                </p>
              ) : (
                <p id="news-published-hint" className="field-hint">
                  Kosongkan untuk memakai waktu sekarang saat diterbitkan.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="news-author" className="field-label">
                Penulis
              </label>
              <input
                id="news-author"
                name="author"
                type="text"
                className="field-input"
                value={values.author}
                onChange={(event) => update("author", event.target.value)}
                aria-invalid={state?.fieldErrors?.author ? true : undefined}
                aria-describedby={state?.fieldErrors?.author ? "news-author-error" : undefined}
                required
              />
              {state?.fieldErrors?.author && (
                <p id="news-author-error" className="field-error">
                  {state.fieldErrors.author}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2.5 border border-line bg-paper/40 p-2.5 text-sm">
              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={(event) => update("featured", event.target.checked)}
                className="mt-1 accent-[#b8431f]"
              />
              <span>
                <span className="block font-semibold">Pilih sebagai unggulan</span>
                <span className="mt-0.5 block text-[0.72rem] leading-snug text-muted">
                  Dipakai lebih dulu saat daftar berita diurutkan.
                </span>
              </span>
            </label>
          </div>
        </section>

        <div className="border border-line bg-cream p-4">
          <button type="submit" className="btn btn-primary w-full" disabled={pending}>
            {pending ? "Menyimpan..." : mode === "create" ? "Simpan berita" : "Simpan perubahan"}
          </button>
          <Link href="/admin/berita" className="btn btn-secondary mt-2 w-full">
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
            Perubahan langsung masuk ke database SQLite setelah disimpan.
          </p>
        </div>
      </aside>
    </form>
  );
}
