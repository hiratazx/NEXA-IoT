"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { deleteAdminAction } from "@/app/admin/actions";
import { TrashIcon } from "@/components/icons";

function DeleteSubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending || disabled}>
      {pending ? "Menghapus..." : "Hapus akun"}
    </button>
  );
}

export function DeleteAdminDialog({
  id,
  email,
  disabled,
  disabledReason,
}: {
  id: number;
  email: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = `hapus-admin-${id}`;
  const descriptionId = `hapus-admin-desc-${id}`;

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        disabled={disabled}
        title={disabled ? disabledReason : undefined}
      >
        <TrashIcon className="h-4 w-4" />
        Hapus
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        aria-describedby={descriptionId}
        className="w-full border border-line bg-cream p-0 text-ink"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="p-5 sm:p-6">
          <p className="kicker">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-copper" />
            Hapus akun admin
          </p>
          <h2 id={headingId} className="mt-2 text-xl font-semibold tracking-[-0.02em]">
            Hapus akun ini?
          </h2>
          <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-muted">
            Akun <strong className="text-ink">{email}</strong> akan dihapus dan tidak bisa masuk
            lagi. Sesi aktifnya langsung berakhir. Berita dan produk yang pernah dibuat tetap ada.
          </p>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-line bg-paper/60 p-4 sm:flex-row sm:justify-end">
          <form method="dialog">
            <button type="submit" className="btn btn-secondary w-full sm:w-auto">
              Batal
            </button>
          </form>
          <form action={deleteAdminAction.bind(null, id)}>
            <DeleteSubmitButton disabled={Boolean(disabled)} />
          </form>
        </div>
      </dialog>
    </>
  );
}
