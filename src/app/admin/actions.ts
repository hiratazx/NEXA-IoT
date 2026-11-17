"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, clearAdminSession, createAdminSession, requireAdmin, verifyAdminSession } from "@/lib/auth";
import { createNews, deleteNews, NEWS_CATEGORIES, updateNews } from "@/lib/news";
import type { LoginState, NewsFormState, NewsFormValues } from "@/lib/news-form";

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (await verifyAdminSession()) redirect("/admin");

  const password = String(formData.get("password") || "");
  if (!password) return { error: "Kata sandi wajib diisi." };

  if (!checkPassword(password)) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { error: "Kata sandi tidak cocok." };
  }

  await createAdminSession();
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/masuk");
}

// Input datetime-local tidak membawa zona waktu; admin mengisinya dalam WITA.
function parseWitaDateTime(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return new Date(value);
  const seconds = match[3] ? `:${match[3]}` : "";
  return new Date(`${match[1]}T${match[2]}${seconds}+08:00`);
}

function parseNewsForm(formData: FormData): {
  input?: {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    image: string;
    author: string;
    status: "published" | "draft";
    featured: boolean;
    publishedAt: string | null;
  };
  values: NewsFormValues;
  fieldErrors: NonNullable<NewsFormState>["fieldErrors"];
} {
  const title = String(formData.get("title") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const image = String(formData.get("image") || "").trim();
  const author = String(formData.get("author") || "").trim();
  const status = String(formData.get("status") || "published") as "published" | "draft";
  const featured = formData.get("featured") === "on";
  const publishedAtRaw = String(formData.get("publishedAt") || "").trim();

  const values: NewsFormValues = {
    title,
    slug,
    category,
    excerpt,
    content,
    image,
    author,
    status: status === "draft" ? "draft" : "published",
    featured,
    publishedAt: publishedAtRaw,
  };

  const fieldErrors: NonNullable<NewsFormState>["fieldErrors"] = {};

  if (title.length < 6) fieldErrors.title = "Judul minimal 6 karakter.";
  if (title.length > 140) fieldErrors.title = "Judul maksimal 140 karakter.";
  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    fieldErrors.slug = "Gunakan huruf kecil, angka, dan tanda hubung saja.";
  }
  if (!NEWS_CATEGORIES.includes(category as (typeof NEWS_CATEGORIES)[number])) {
    fieldErrors.category = "Pilih kategori yang tersedia.";
  }
  if (excerpt.length < 20) fieldErrors.excerpt = "Ringkasan minimal 20 karakter.";
  if (excerpt.length > 320) fieldErrors.excerpt = "Ringkasan maksimal 320 karakter.";
  if (content.length < 40) fieldErrors.content = "Isi berita minimal 40 karakter.";
  if (author.length < 2) fieldErrors.author = "Tulis nama penulis setidaknya 2 karakter.";
  if (image && !/^(\/|https:\/\/)/.test(image)) {
    fieldErrors.image = "Gunakan path lokal yang dimulai dengan / atau URL https.";
  }
  if (status !== "published" && status !== "draft") {
    fieldErrors.status = "Pilih status yang tersedia.";
  }

  let publishedAt: string | null = null;
  if (publishedAtRaw) {
    const parsed = parseWitaDateTime(publishedAtRaw);
    if (Number.isNaN(parsed.getTime())) {
      fieldErrors.publishedAt = "Tanggal terbit tidak valid.";
    } else {
      publishedAt = parsed.toISOString();
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { values, fieldErrors };
  }

  return {
    values,
    fieldErrors,
    input: {
      title,
      slug,
      category,
      excerpt,
      content,
      image,
      author,
      status,
      featured,
      publishedAt,
    },
  };
}

function revalidateNews(slug?: string) {
  revalidatePath("/");
  revalidatePath("/berita");
  if (slug) revalidatePath(`/berita/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/berita");
}

export async function createNewsAction(
  _previous: NewsFormState,
  formData: FormData,
): Promise<NewsFormState> {
  await requireAdmin();
  const parsed = parseNewsForm(formData);

  if (!parsed.input) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  const id = await createNews(parsed.input);
  revalidateNews(parsed.input.slug || undefined);
  redirect(`/admin/berita/${id}?ok=dibuat`);
}

export async function updateNewsAction(
  id: number,
  _previous: NewsFormState,
  formData: FormData,
): Promise<NewsFormState> {
  await requireAdmin();
  const parsed = parseNewsForm(formData);

  if (!parsed.input) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  const updated = await updateNews(id, parsed.input);
  if (!updated) redirect("/admin/berita?error=tidak-ditemukan");

  revalidateNews(parsed.input.slug);
  redirect(`/admin/berita/${id}?ok=diperbarui`);
}

export async function deleteNewsAction(id: number) {
  await requireAdmin();
  const deleted = await deleteNews(id);
  revalidateNews();
  redirect(deleted ? "/admin/berita?ok=dihapus" : "/admin/berita?error=tidak-ditemukan");
}
