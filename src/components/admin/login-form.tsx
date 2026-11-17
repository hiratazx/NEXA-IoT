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
        <label htmlFor="admin-password" className="field-label">
          Kata sandi admin
        </label>
        <div className="flex">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="field-input rounded-r-none"
            aria-describedby="admin-password-hint"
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
        <p id="admin-password-hint" className="field-hint">
          Sesi disimpan di cookie httpOnly dan berakhir setelah 8 jam.
        </p>
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Memeriksa..." : "Masuk ke admin"}
      </button>
    </form>
  );
}
