import { AlertIcon, CheckIcon } from "@/components/icons";

type Entity = "berita" | "produk" | "admin";

const messages: Record<Entity, Record<string, string>> = {
  berita: {
    dibuat: "Berita baru berhasil disimpan.",
    diperbarui: "Perubahan berita berhasil disimpan.",
    dihapus: "Berita berhasil dihapus.",
  },
  produk: {
    dibuat: "Produk baru berhasil disimpan.",
    diperbarui: "Perubahan produk berhasil disimpan.",
    dihapus: "Produk berhasil dihapus.",
  },
  admin: {
    dibuat: "Akun admin baru berhasil dibuat.",
    diperbarui: "Perubahan akun admin berhasil disimpan.",
    dihapus: "Akun admin berhasil dihapus.",
    "kata-sandi": "Kata sandi akun berhasil diatur ulang.",
  },
};

const errors: Record<Entity, Record<string, string>> = {
  berita: {
    "tidak-ditemukan": "Berita yang diminta tidak ditemukan. Mungkin sudah dihapus.",
  },
  produk: {
    "tidak-ditemukan": "Produk yang diminta tidak ditemukan. Mungkin sudah dihapus.",
  },
  admin: {
    "tidak-ditemukan": "Akun yang diminta tidak ditemukan. Mungkin sudah dihapus.",
    "akun-sendiri": "Anda tidak bisa menghapus akun yang sedang dipakai.",
    "superuser-terakhir":
      "Superuser terakhir tidak bisa dihapus. Angkat superuser lain terlebih dahulu.",
  },
};

export function AdminFlash({
  ok,
  error,
  entity = "berita",
}: {
  ok?: string;
  error?: string;
  entity?: Entity;
}) {
  if (ok && messages[entity][ok]) {
    return (
      <div className="flex items-start gap-2 border border-ink/15 bg-ink/5 p-3 text-sm" role="status">
        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
        <span>{messages[entity][ok]}</span>
      </div>
    );
  }

  if (error && errors[entity][error]) {
    return (
      <div
        className="flex items-start gap-2 border border-[#8c2410]/30 bg-[#8c2410]/5 p-3 text-sm text-[#8c2410]"
        role="alert"
      >
        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{errors[entity][error]}</span>
      </div>
    );
  }

  return null;
}
