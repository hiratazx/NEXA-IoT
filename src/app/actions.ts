"use server";

import { revalidatePath } from "next/cache";
import { createMessage, subscribe } from "@/lib/messages";

const CONTACT_TOPICS = [
  "Pertanyaan produk",
  "Bantuan proyek",
  "Kerja sama",
  "Lainnya",
];

export type ContactState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "topic" | "message", string>>;
  values?: { name: string; email: string; topic: string; message: string };
} | null;

export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const topic = String(formData.get("topic") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const values = { name, email, topic, message };

  const fieldErrors: NonNullable<ContactState>["fieldErrors"] = {};

  if (name.length < 2) fieldErrors.name = "Tulis nama setidaknya 2 karakter.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Tulis alamat email yang valid.";
  }
  if (!CONTACT_TOPICS.includes(topic)) fieldErrors.topic = "Pilih topik pesan.";
  if (message.length < 10) fieldErrors.message = "Tulis pesan setidaknya 10 karakter.";
  if (message.length > 2000) fieldErrors.message = "Pesan maksimal 2.000 karakter.";

  if (Object.keys(fieldErrors).length > 0) {
    return {
      error: "Periksa kembali isian yang ditandai.",
      fieldErrors,
      values,
    };
  }

  await createMessage({ name, email, topic, message });
  revalidatePath("/admin/pesan");
  revalidatePath("/admin");

  return { success: true };
}

export type SubscribeState = {
  success?: boolean;
  error?: string;
  message?: string;
} | null;

export async function subscribeEmail(
  _previous: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Tulis alamat email yang valid." };
  }

  const result = await subscribe(email);
  revalidatePath("/admin/langganan");
  revalidatePath("/admin");

  return {
    success: true,
    message: result.created
      ? "Email tercatat. Untuk demo ini, daftar hanya tersimpan di database."
      : "Email ini sudah ada di daftar.",
  };
}
