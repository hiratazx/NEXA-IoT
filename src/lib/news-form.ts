export const NEWS_CATEGORIES = [
  "Panduan",
  "Proyek",
  "Sensor",
  "Jaringan",
  "Catatan Bengkel",
] as const;

export type NewsFormValues = {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  status: "published" | "draft";
  featured: boolean;
  publishedAt: string;
};

export type NewsFormField = keyof NewsFormValues;

export type NewsFormState = {
  error?: string;
  fieldErrors?: Partial<Record<NewsFormField, string>>;
  values?: NewsFormValues;
} | null;

export type LoginState = {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "password", string>>;
  email?: string;
} | null;
