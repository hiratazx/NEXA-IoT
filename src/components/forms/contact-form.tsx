"use client";

import { useActionState, useState } from "react";
import { CheckIcon, AlertIcon } from "@/components/icons";
import { sendContactMessage, type ContactState } from "@/app/actions";

const topics = ["Pertanyaan produk", "Bantuan proyek", "Kerja sama", "Lainnya"];

function ContactFormFields({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(
    sendContactMessage,
    null,
  );

  if (state?.success) {
    return (
      <div className="border border-line bg-cream p-6" role="status" aria-live="polite">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper">
          <CheckIcon className="h-5 w-5" />
        </span>
        <h3 className="mt-4 text-lg font-semibold">Pesan masuk ke antrean demo.</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Pesan tersimpan di database dan bisa dilihat di halaman admin. Pada demo ini tidak ada
          email notifikasi yang dikirim.
        </p>
        <button type="button" className="btn btn-secondary mt-5" onClick={onReset}>
          Tulis pesan lain
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && (
        <div
          className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
          role="alert"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Nama
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            className="field-input"
            defaultValue={state?.values?.name}
            aria-invalid={state?.fieldErrors?.name ? true : undefined}
            aria-describedby={state?.fieldErrors?.name ? "contact-name-error" : undefined}
            required
          />
          {state?.fieldErrors?.name && (
            <p id="contact-name-error" className="field-error">
              {state.fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="field-label">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            className="field-input"
            defaultValue={state?.values?.email}
            aria-invalid={state?.fieldErrors?.email ? true : undefined}
            aria-describedby={state?.fieldErrors?.email ? "contact-email-error" : undefined}
            required
          />
          {state?.fieldErrors?.email && (
            <p id="contact-email-error" className="field-error">
              {state.fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-topic" className="field-label">
          Topik
        </label>
        <select
          id="contact-topic"
          name="topic"
          className="field-input"
          defaultValue={state?.values?.topic || ""}
          aria-invalid={state?.fieldErrors?.topic ? true : undefined}
          aria-describedby={state?.fieldErrors?.topic ? "contact-topic-error" : undefined}
          required
        >
          <option value="" disabled>
            Pilih topik
          </option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        {state?.fieldErrors?.topic && (
          <p id="contact-topic-error" className="field-error">
            {state.fieldErrors.topic}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="field-label">
          Pesan
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          className="field-input resize-y"
          defaultValue={state?.values?.message}
          aria-invalid={state?.fieldErrors?.message ? true : undefined}
          aria-describedby={state?.fieldErrors?.message ? "contact-message-error" : "contact-message-hint"}
          required
        />
        {state?.fieldErrors?.message ? (
          <p id="contact-message-error" className="field-error">
            {state.fieldErrors.message}
          </p>
        ) : (
          <p id="contact-message-hint" className="field-hint">
            Sebutkan board, sensor, atau kebutuhan proyek supaya jawabannya lebih tepat.
          </p>
        )}
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim pesan"}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        Pesan masuk ke database demo dan bisa dibaca admin. Jangan kirim data pribadi yang sensitif.
      </p>
    </form>
  );
}

export function ContactForm() {
  const [instance, setInstance] = useState(0);

  return (
    <ContactFormFields
      key={instance}
      onReset={() => setInstance((current) => current + 1)}
    />
  );
}
