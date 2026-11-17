import Link from "next/link";

export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M6 25V13l10-6 10 6v12" />
      <path d="M11 25v-7h10v7" />
      <circle cx="16" cy="10" r="2.2" fill="currentColor" stroke="none" />
      <path d="M16 12.2V18" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark />
      <span className="leading-none">
        <span className="block text-[1.35rem] font-bold tracking-[-0.04em]">NEXA</span>
        {!compact && (
          <span className="mt-0.5 block text-[0.65rem] font-medium tracking-[0.08em] text-muted">
            IOT STORE
          </span>
        )}
      </span>
    </span>
  );
}

export function BrandLink({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 items-center focus-visible:outline-copper ${light ? "text-paper" : "text-ink"}`}
      aria-label="NEXA IoT, kembali ke beranda"
    >
      <Wordmark />
    </Link>
  );
}
