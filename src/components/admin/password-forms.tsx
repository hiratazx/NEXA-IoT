"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { changeOwnPasswordAction, resetAdminPasswordAction } from "@/app/admin/actions";
import { useActionState } from "react";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { PasswordField } from "@/components/admin/password-field";
import { PASSWORD_MIN_LENGTH, type PasswordFormState } from "@/lib/admin-form";

function SubmitButton({ idle, busy }: { idle: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? busy : idle}
    </button>
  );
}

export function ChangeOwnPasswordForm() {
  const [state, action] = useActionState<PasswordFormState, FormData>(
    changeOwnPasswordAction,
    null,
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  return (
    <form
      action={action}
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        if (password !== confirmPassword) {
          event.preventDefault();
          setLocalError("Ulangan kata sandi baru belum sama.");
          return;
        }
        setLocalError(null);
      }}
    >
      {(state?.error || localError) && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{localError ?? state?.error}</span>
        </div>
      )}

      <PasswordField
        id="akun-password-lama"
        name="currentPassword"
        label="Kata sandi lama"
        autoComplete="current-password"
        error={state?.fieldErrors?.currentPassword}
      />
      <PasswordField
        id="akun-password-baru"
        name="password"
        label="Kata sandi baru"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        error={state?.fieldErrors?.password}
        hint={`Minimal ${PASSWORD_MIN_LENGTH} karakter.`}
      />
      <PasswordField
        id="akun-password-ulang"
        name="confirmPassword"
        label="Ulangi kata sandi baru"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        error={state?.fieldErrors?.confirmPassword}
      />

      <p className="text-xs leading-relaxed text-muted">
        Setelah disimpan, sesi di perangkat lain yang memakai akun ini ikut berakhir.
      </p>

      <SubmitButton idle="Simpan kata sandi" busy="Menyimpan..." />
    </form>
  );
}

export function ResetPasswordForm({ adminId }: { adminId: number }) {
  const [state, action] = useActionState<PasswordFormState, FormData>(
    resetAdminPasswordAction.bind(null, adminId),
    null,
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  return (
    <form
      action={action}
      className="mt-4 space-y-4 border-t border-line pt-4"
      noValidate
      onSubmit={(event) => {
        if (password !== confirmPassword) {
          event.preventDefault();
          setLocalError("Ulangan kata sandi baru belum sama.");
          return;
        }
        setLocalError(null);
      }}
    >
      {(state?.error || localError) && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{localError ?? state?.error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField
          id={`reset-password-${adminId}`}
          name="password"
          label="Kata sandi baru"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={state?.fieldErrors?.password}
          hint={`Minimal ${PASSWORD_MIN_LENGTH} karakter.`}
        />
        <PasswordField
          id={`reset-confirm-${adminId}`}
          name="confirmPassword"
          label="Ulangi kata sandi"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={state?.fieldErrors?.confirmPassword}
        />
      </div>

      <p className="text-xs leading-relaxed text-muted">
        Menyimpan kata sandi baru langsung mengakhiri sesi akun ini di semua perangkat.
      </p>

      <SubmitButton idle="Atur ulang kata sandi" busy="Menyimpan..." />
    </form>
  );
}

export function PasswordSavedNote({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 border border-ink/15 bg-ink/5 p-3 text-sm" role="status">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
      <span>{message}</span>
    </div>
  );
}
