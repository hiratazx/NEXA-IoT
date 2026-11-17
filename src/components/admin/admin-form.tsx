"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createAdminAction, updateAdminAction } from "@/app/admin/actions";
import { AlertIcon, ArrowRightIcon } from "@/components/icons";
import { PasswordField } from "@/components/admin/password-field";
import {
  ADMIN_ROLES,
  PASSWORD_MIN_LENGTH,
  roleLabel,
  type AdminFormState,
  type AdminFormValues,
} from "@/lib/admin-form";

type Props = {
  mode: "create" | "update";
  id?: number;
  initial: AdminFormValues;
  isSelf?: boolean;
};

export function AdminForm({ mode, id, initial, isSelf = false }: Props) {
  const boundAction =
    mode === "update" && typeof id === "number"
      ? updateAdminAction.bind(null, id)
      : createAdminAction;
  const [state, action, pending] = useActionState<AdminFormState, FormData>(boundAction, null);
  const [values, setValues] = useState<AdminFormValues>(initial);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const update = <Key extends keyof AdminFormValues>(
    key: Key,
    value: AdminFormValues[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const submits = (event: React.FormEvent<HTMLFormElement>) => {
    if (mode === "create" && password !== confirmPassword) {
      event.preventDefault();
      setLocalError("Ulangan kata sandi belum sama.");
      return;
    }
    setLocalError(null);
  };

  return (
    <form
      action={action}
      className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start"
      noValidate
      onSubmit={submits}
    >
      <div className="space-y-6">
        {(state?.error || localError) && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{localError ?? state?.error}</span>
          </div>
        )}

        <section className="border border-line bg-cream">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Identitas admin</h2>
            <p className="mt-0.5 text-xs text-muted">
              Email dipakai untuk masuk. Nama hanya tampil di panel admin.
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <label htmlFor="admin-form-email" className="field-label">
                Email
              </label>
              <input
                id="admin-form-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="off"
                className="field-input"
                value={values.email}
                onChange={(event) => update("email", event.target.value)}
                aria-invalid={state?.fieldErrors?.email ? true : undefined}
                aria-describedby={state?.fieldErrors?.email ? "admin-form-email-error" : undefined}
                required
              />
              {state?.fieldErrors?.email && (
                <p id="admin-form-email-error" className="field-error">
                  {state.fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="admin-form-name" className="field-label">
                Nama tampilan
              </label>
              <input
                id="admin-form-name"
                name="name"
                type="text"
                className="field-input"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                maxLength={80}
                aria-invalid={state?.fieldErrors?.name ? true : undefined}
                aria-describedby={state?.fieldErrors?.name ? "admin-form-name-error" : "admin-form-name-hint"}
              />
              {state?.fieldErrors?.name ? (
                <p id="admin-form-name-error" className="field-error">
                  {state.fieldErrors.name}
                </p>
              ) : (
                <p id="admin-form-name-hint" className="field-hint">
                  Opsional. Bila kosong, panel memakai alamat email.
                </p>
              )}
            </div>

            <fieldset>
              <legend className="field-label">Peran</legend>
              <div className="space-y-2">
                {ADMIN_ROLES.map((role) => (
                  <label
                    key={role}
                    className={`flex items-start gap-3 border p-3 text-sm ${
                      values.role === role ? "border-ink bg-paper-deep" : "border-line bg-cream"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role}
                      checked={values.role === role}
                      onChange={() => update("role", role)}
                      className="mt-1"
                      disabled={isSelf}
                    />
                    <span>
                      <span className="block font-semibold">{roleLabel(role)}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                        {role === "superuser"
                          ? "Mengelola berita, produk, dan seluruh akun admin."
                          : "Mengelola berita, produk, pesan, dan langganan."}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {isSelf && (
                <p className="field-hint">Peran akun sendiri tidak bisa diubah dari halaman ini.</p>
              )}
              {state?.fieldErrors?.role && <p className="field-error">{state.fieldErrors.role}</p>}
            </fieldset>
          </div>
        </section>

        {mode === "create" && (
          <section className="border border-line bg-cream">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold">Kata sandi awal</h2>
              <p className="mt-0.5 text-xs text-muted">
                Sampaikan kata sandi ini ke pemilik akun. Mereka bisa menggantinya sendiri lewat
                menu Akun saya setelah masuk.
              </p>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <PasswordField
                id="admin-form-password"
                name="password"
                label="Kata sandi"
                autoComplete="new-password"
                value={password}
                onChange={setPassword}
                error={state?.fieldErrors?.password}
                hint={`Minimal ${PASSWORD_MIN_LENGTH} karakter.`}
              />
              <PasswordField
                id="admin-form-confirm"
                name="confirmPassword"
                label="Ulangi kata sandi"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-4 border border-line bg-cream p-5 lg:sticky lg:top-6">
        <h2 className="text-sm font-semibold">Simpan akun</h2>
        <p className="text-xs leading-relaxed text-muted">
          {mode === "create"
            ? "Akun baru bisa langsung masuk setelah disimpan. Peran superuser hanya bisa dibuat oleh superuser."
            : "Perubahan email berlaku pada proses masuk berikutnya. Sesi yang sedang aktif tidak terputus."}
        </p>
        <button type="submit" className="btn btn-primary w-full" disabled={pending}>
          {pending
            ? "Menyimpan..."
            : mode === "create"
              ? "Buat akun admin"
              : "Simpan perubahan"}
        </button>
        <Link href="/admin/kelola-admin" className="btn btn-secondary w-full">
          <ArrowRightIcon className="h-4 w-4 rotate-180" />
          Kembali ke daftar
        </Link>
      </aside>
    </form>
  );
}
