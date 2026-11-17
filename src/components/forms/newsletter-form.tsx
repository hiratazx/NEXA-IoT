"use client";

import { useActionState } from "react";
import { subscribeEmail, type SubscribeState } from "@/app/actions";

export function NewsletterForm({ light = false }: { light?: boolean }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribeEmail, null);

  return (
    <div>
      <form action={action} className="flex flex-col gap-2 sm:flex-row" noValidate>
        <label htmlFor="newsletter-email" className="sr-only">
          Alamat email untuk daftar catatan
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className="field-input sm:flex-1"
          required
        />
        <button type="submit" className={`btn ${light ? "btn-light" : "btn-primary"} shrink-0`} disabled={pending}>
          {pending ? "Menyimpan..." : "Daftar catatan"}
        </button>
      </form>
      <div aria-live="polite">
        {state?.error && <p className="field-error">{state.error}</p>}
        {state?.message && (
          <p className={`mt-3 text-sm ${light ? "text-paper/80" : "text-ink"}`}>{state.message}</p>
        )}
      </div>
      <p className={`mt-3 text-xs leading-relaxed ${light ? "text-paper/55" : "text-muted"}`}>
        Hanya alamat email yang disimpan. Tidak ada email otomatis pada versi demo.
      </p>
    </div>
  );
}
