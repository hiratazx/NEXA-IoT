"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/app/admin/actions";
import { AlertIcon } from "@/components/icons";
import type { LoginState } from "@/lib/news-form";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <div
          className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
          role="alert"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label htmlFor="admin-email" className="field-label">
          Email admin
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          defaultValue={state?.email ?? ""}
          className="field-input"
          aria-invalid={state?.fieldErrors?.email ? true : undefined}
          aria-describedby={state?.fieldErrors?.email ? "admin-email-error" : undefined}
          required
        />
        {state?.fieldErrors?.email && (
          <p id="admin-email-error" className="field-error">
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="admin-password" className="field-label">
          Kata sandi
        </label>
        <div className="flex">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="field-input rounded-r-none"
            aria-invalid={state?.fieldErrors?.password ? true : undefined}
            aria-describedby={
              state?.fieldErrors?.password ? "admin-password-error" : "admin-password-hint"
            }
            required
          />
          <button
            type="button"
            className="min-h-11 shrink-0 border border-l-0 border-line bg-paper-deep px-3 text-xs font-semibold hover:bg-line/50"
            onClick={() => setShowPassword((value) => !value)}
            aria-pressed={showPassword}
          >
            {showPassword ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>
        {state?.fieldErrors?.password ? (
          <p id="admin-password-error" className="field-error">
            {state.fieldErrors.password}
          </p>
        ) : (
          <p id="admin-password-hint" className="field-hint">
            Sesi disimpan di cookie httpOnly dan berakhir setelah 8 jam.
          </p>
        )}
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Memeriksa..." : "Masuk ke admin"}
      </button>
    </form>
  );
}
