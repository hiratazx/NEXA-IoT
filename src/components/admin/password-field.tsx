"use client";

import { useState } from "react";

type Props = {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
};

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  onChange,
  error,
  hint,
  required = true,
}: Props) {
  const [show, setShow] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="flex">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          className="field-input rounded-r-none"
          {...(value === undefined
            ? {}
            : { value, onChange: (event) => onChange?.(event.target.value) })}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          required={required}
        />
        <button
          type="button"
          className="min-h-11 shrink-0 border border-l-0 border-line bg-paper-deep px-3 text-xs font-semibold hover:bg-line/50"
          onClick={() => setShow((current) => !current)}
          aria-pressed={show}
          aria-controls={id}
        >
          {show ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
