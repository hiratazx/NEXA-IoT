import { AlertIcon, CheckIcon } from "@/components/icons";

const messages: Record<string, string> = {
  dibuat: "Berita baru berhasil disimpan.",
  diperbarui: "Perubahan berita berhasil disimpan.",
  dihapus: "Berita berhasil dihapus.",
};

const errors: Record<string, string> = {
  "tidak-ditemukan": "Berita yang diminta tidak ditemukan. Mungkin sudah dihapus.",
};

export function AdminFlash({ ok, error }: { ok?: string; error?: string }) {
  if (ok && messages[ok]) {
    return (
      <div className="flex items-start gap-2 border border-ink/15 bg-ink/5 p-3 text-sm" role="status">
        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
        <span>{messages[ok]}</span>
      </div>
    );
  }

  if (error && errors[error]) {
    return (
      <div
        className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
        role="alert"
      >
        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{errors[error]}</span>
      </div>
    );
  }

  return null;
}
