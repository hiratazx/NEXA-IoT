import { cpSync, existsSync } from "node:fs";
import path from "node:path";

if (process.env.VERCEL) {
  console.log("Build Vercel: keluaran standalone tidak dipakai.");
  process.exit(0);
}

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.error("Output standalone tidak ditemukan. Jalankan next build terlebih dahulu.");
  process.exit(1);
}

cpSync(path.join(root, "public"), path.join(standalone, "public"), { recursive: true });
cpSync(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"), {
  recursive: true,
});

console.log("Aset public dan .next/static disalin ke .next/standalone.");
