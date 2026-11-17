import type { Metadata } from "next";
import { Archivo, Newsreader } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: "NEXA IoT, komponen dan kit untuk proyek yang benar-benar jalan",
    template: "%s | NEXA IoT",
  },
  description:
    "Toko komponen IoT: board, sensor, gateway, dan kit dengan catatan wiring serta panduan singkat untuk proyek rumah, kebun, industri, dan kampus.",
  openGraph: {
    title: "NEXA IoT",
    description:
      "Board, sensor, gateway, dan kit untuk proyek IoT. Spesifikasi jelas, panduan wiring disertakan.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${archivo.variable} ${newsreader.variable}`}>
      <body>{children}</body>
    </html>
  );
}
