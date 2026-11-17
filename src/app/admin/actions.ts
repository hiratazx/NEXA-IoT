"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticateAdmin,
  countSuperusers,
  createAdmin,
  deleteAdmin,
  findAdminByEmail,
  getAdminById,
  getAdminSessionRecord,
  setAdminPassword,
  updateAdmin,
  verifyAdminPassword,
} from "@/lib/admins";
import {
  isAdminRole,
  isValidEmail,
  normalizeEmail,
  passwordProblem,
  type AdminFormState,
  type AdminFormValues,
  type AdminRole,
  type PasswordFormState,
} from "@/lib/admin-form";
import {
  clearAdminSession,
  createAdminSession,
  requireAdmin,
  requireSuperuser,
  verifyAdminSession,
} from "@/lib/auth";
import { createNews, deleteNews, NEWS_CATEGORIES, updateNews } from "@/lib/news";
import type { LoginState, NewsFormState, NewsFormValues } from "@/lib/news-form";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STOCKS,
  type ProductFormState,
  type ProductFormValues,
  type ProductStock,
} from "@/lib/product-form";
import {
  createProduct,
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/products";

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (await verifyAdminSession()) redirect("/admin");

  const email = normalizeEmail(String(formData.get("email") || ""));
  const password = String(formData.get("password") || "");

  const fieldErrors: NonNullable<LoginState>["fieldErrors"] = {};
  if (!email) fieldErrors.email = "Email wajib diisi.";
  else if (!isValidEmail(email)) fieldErrors.email = "Format email belum benar.";
  if (!password) fieldErrors.password = "Kata sandi wajib diisi.";

  if (fieldErrors.email || fieldErrors.password) {
    return { fieldErrors, email };
  }

  const result = await authenticateAdmin(email, password);

  if (result.status !== "ok") {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { error: "Email atau kata sandi tidak cocok.", email };
  }

  await createAdminSession(result.admin.id, result.sessionVersion);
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

function parseProductForm(formData: FormData): {
  input?: {
    name: string;
    slug: string;
    category: string;
    summary: string;
    description: string;
    price: number;
    stock: ProductStock;
    image: string;
    specs: Record<string, string>;
    featured: boolean;
    sortOrder: number;
  };
  values: ProductFormValues;
  fieldErrors: NonNullable<ProductFormState>["fieldErrors"];
} {
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const summary = String(formData.get("summary") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const priceRaw = String(formData.get("price") || "").trim();
  const stockRaw = String(formData.get("stock") || "Tersedia").trim();
  const image = String(formData.get("image") || "").trim();
  const featured = formData.get("featured") === "on";
  const sortOrderRaw = String(formData.get("sortOrder") || "").trim();

  const specKeys = formData.getAll("specKey").map((value) => String(value));
  const specValues = formData.getAll("specValue").map((value) => String(value));
  const specCount = Math.max(specKeys.length, specValues.length);
  const specs = Array.from({ length: specCount }, (_, index) => ({
    key: (specKeys[index] || "").trim(),
    value: (specValues[index] || "").trim(),
  }));

  const stock = PRODUCT_STOCKS.includes(stockRaw as ProductStock)
    ? (stockRaw as ProductStock)
    : "Tersedia";

  const values: ProductFormValues = {
    name,
    slug,
    category,
    summary,
    description,
    price: priceRaw,
    stock,
    image,
    featured,
    sortOrder: sortOrderRaw,
    specs,
  };

  const fieldErrors: NonNullable<ProductFormState>["fieldErrors"] = {};

  if (name.length < 3) fieldErrors.name = "Nama produk minimal 3 karakter.";
  if (name.length > 120) fieldErrors.name = "Nama produk maksimal 120 karakter.";
  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    fieldErrors.slug = "Gunakan huruf kecil, angka, dan tanda hubung saja.";
  }
  if (!PRODUCT_CATEGORIES.includes(category as (typeof PRODUCT_CATEGORIES)[number])) {
    fieldErrors.category = "Pilih kategori yang tersedia.";
  }
  if (summary.length < 20) fieldErrors.summary = "Ringkasan minimal 20 karakter.";
  if (summary.length > 240) fieldErrors.summary = "Ringkasan maksimal 240 karakter.";
  if (description.length < 40) fieldErrors.description = "Deskripsi minimal 40 karakter.";
  if (image && !/^(\/|https:\/\/)/.test(image)) {
    fieldErrors.image = "Gunakan path lokal yang dimulai dengan / atau URL https.";
  }
  if (!PRODUCT_STOCKS.includes(stockRaw as ProductStock)) {
    fieldErrors.stock = "Pilih status stok yang tersedia.";
  }

  const price = Number(priceRaw);
  if (!priceRaw || !Number.isInteger(price) || price < 0) {
    fieldErrors.price = "Harga harus bilangan bulat 0 atau lebih, tanpa titik atau koma.";
  }

  const sortOrder = sortOrderRaw ? Number(sortOrderRaw) : 0;
  if (!Number.isInteger(sortOrder) || sortOrder < 0) {
    fieldErrors.sortOrder = "Urutan harus bilangan bulat 0 atau lebih.";
  }

  const specsObject: Record<string, string> = {};
  for (const spec of specs) {
    if (!spec.key && !spec.value) continue;
    if (!spec.key || !spec.value) {
      fieldErrors.specs = "Setiap baris spesifikasi perlu nama dan nilai.";
      break;
    }
    if (Object.prototype.hasOwnProperty.call(specsObject, spec.key)) {
      fieldErrors.specs = `Nama spesifikasi "${spec.key}" dipakai lebih dari sekali.`;
      break;
    }
    specsObject[spec.key] = spec.value;
  }
  if (!fieldErrors.specs && Object.keys(specsObject).length > 12) {
    fieldErrors.specs = "Maksimal 12 baris spesifikasi.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { values, fieldErrors };
  }

  return {
    values,
    fieldErrors,
    input: {
      name,
      slug,
      category,
      summary,
      description,
      price,
      stock,
      image,
      specs: specsObject,
      featured,
      sortOrder,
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

function revalidateProduct(slug?: string) {
  revalidatePath("/");
  revalidatePath("/produk");
  if (slug) revalidatePath(`/produk/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/produk");
}

export async function createProductAction(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = parseProductForm(formData);

  if (!parsed.input) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  const id = await createProduct(parsed.input);
  revalidateProduct(parsed.input.slug || undefined);
  redirect(`/admin/produk/${id}?ok=dibuat`);
}

export async function updateProductAction(
  id: number,
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = parseProductForm(formData);
  const current = await getProductById(id);

  if (!parsed.input) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  const updated = await updateProduct(id, parsed.input);
  if (!updated) redirect("/admin/produk?error=tidak-ditemukan");

  revalidateProduct(current?.slug);
  if (parsed.input.slug && parsed.input.slug !== current?.slug) {
    revalidatePath(`/produk/${parsed.input.slug}`);
  }
  redirect(`/admin/produk/${id}?ok=diperbarui`);
}

export async function deleteProductAction(id: number) {
  await requireAdmin();
  const current = await getProductById(id);
  const deleted = await deleteProduct(id);
  revalidateProduct(current?.slug);
  redirect(deleted ? "/admin/produk?ok=dihapus" : "/admin/produk?error=tidak-ditemukan");
}

function parseAdminForm(formData: FormData): {
  input?: { email: string; name: string; role: AdminRole };
  password: string;
  fieldErrors: NonNullable<NonNullable<AdminFormState>["fieldErrors"]>;
  values: AdminFormValues;
} {
  const email = normalizeEmail(String(formData.get("email") || ""));
  const name = String(formData.get("name") || "").trim();
  const roleRaw = String(formData.get("role") || "admin");
  const password = String(formData.get("password") || "");
  const role: AdminRole = isAdminRole(roleRaw) ? roleRaw : "admin";

  const fieldErrors: NonNullable<NonNullable<AdminFormState>["fieldErrors"]> = {};
  if (!email) fieldErrors.email = "Email wajib diisi.";
  else if (!isValidEmail(email)) fieldErrors.email = "Format email belum benar.";
  if (name.length > 80) fieldErrors.name = "Nama maksimal 80 karakter.";

  return { password, fieldErrors, values: { email, name, role } };
}

export async function createAdminAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireSuperuser();
  const parsed = parseAdminForm(formData);

  if (!parsed.fieldErrors.email && (await findAdminByEmail(parsed.values.email))) {
    parsed.fieldErrors.email = "Email ini sudah dipakai admin lain.";
  }
  const passwordIssue = passwordProblem(parsed.password);
  if (passwordIssue) parsed.fieldErrors.password = passwordIssue;

  if (Object.keys(parsed.fieldErrors).length > 0) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  await createAdmin({
    email: parsed.values.email,
    name: parsed.values.name,
    role: parsed.values.role,
    password: parsed.password,
  });
  revalidatePath("/admin/kelola-admin");
  redirect("/admin/kelola-admin?ok=dibuat");
}

export async function updateAdminAction(
  id: number,
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const session = await requireSuperuser();
  const current = await getAdminById(id);
  if (!current) redirect("/admin/kelola-admin?error=tidak-ditemukan");

  const parsed = parseAdminForm(formData);
  const duplicate = parsed.values.email ? await findAdminByEmail(parsed.values.email) : undefined;
  if (duplicate && duplicate.id !== id) {
    parsed.fieldErrors.email = "Email ini sudah dipakai admin lain.";
  }
  if (current.id === session.admin.id && parsed.values.role !== current.role) {
    parsed.fieldErrors.role = "Anda tidak bisa mengubah peran akun sendiri.";
  }
  if (current.role === "superuser" && parsed.values.role === "admin") {
    const others = await countSuperusers(id);
    if (others === 0) {
      parsed.fieldErrors.role = "Harus ada minimal satu superuser. Angkat superuser lain dulu.";
    }
  }

  if (Object.keys(parsed.fieldErrors).length > 0) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  await updateAdmin(id, parsed.values);
  revalidatePath("/admin/kelola-admin");
  redirect("/admin/kelola-admin?ok=diperbarui");
}

export async function resetAdminPasswordAction(
  id: number,
  _previous: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  await requireSuperuser();
  const admin = await getAdminById(id);
  if (!admin) redirect("/admin/kelola-admin?error=tidak-ditemukan");

  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  const fieldErrors: NonNullable<PasswordFormState>["fieldErrors"] = {};
  const issue = passwordProblem(password);
  if (issue) fieldErrors.password = issue;
  if (password !== confirmPassword) fieldErrors.confirmPassword = "Ulangan kata sandi belum sama.";

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Periksa kembali isian yang ditandai.", fieldErrors };
  }

  await setAdminPassword(id, password);
  revalidatePath("/admin/kelola-admin");
  redirect("/admin/kelola-admin?ok=kata-sandi");
}

export async function deleteAdminAction(id: number) {
  const session = await requireSuperuser();
  const target = await getAdminById(id);
  if (!target) redirect("/admin/kelola-admin?error=tidak-ditemukan");

  if (target.id === session.admin.id) {
    redirect("/admin/kelola-admin?error=akun-sendiri");
  }
  if (target.role === "superuser" && (await countSuperusers(id)) === 0) {
    redirect("/admin/kelola-admin?error=superuser-terakhir");
  }

  const deleted = await deleteAdmin(id);
  revalidatePath("/admin/kelola-admin");
  redirect(deleted ? "/admin/kelola-admin?ok=dihapus" : "/admin/kelola-admin?error=tidak-ditemukan");
}

export async function changeOwnPasswordAction(
  _previous: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const session = await requireAdmin();
  const currentPassword = String(formData.get("currentPassword") || "");
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  const fieldErrors: NonNullable<PasswordFormState>["fieldErrors"] = {};
  if (!currentPassword) fieldErrors.currentPassword = "Kata sandi lama wajib diisi.";
  const issue = passwordProblem(password);
  if (issue) fieldErrors.password = issue;
  if (password !== confirmPassword) fieldErrors.confirmPassword = "Ulangan kata sandi belum sama.";

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Periksa kembali isian yang ditandai.", fieldErrors };
  }

  if (!(await verifyAdminPassword(session.admin.id, currentPassword))) {
    return {
      error: "Kata sandi lama tidak cocok.",
      fieldErrors: { currentPassword: "Kata sandi lama tidak cocok." },
    };
  }

  await setAdminPassword(session.admin.id, password);
  // Versi sesi naik saat reset, jadi sesi saat ini perlu diperbarui agar tidak ikut keluar.
  const fresh = await getAdminSessionRecord(session.admin.id);
  await createAdminSession(session.admin.id, fresh?.sessionVersion ?? 1);
  redirect("/admin/akun?ok=kata-sandi");
}
