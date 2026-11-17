"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLink } from "@/components/brand";
import { CloseIcon, MenuIcon } from "@/components/icons";

const links = [
  { href: "/produk", label: "Produk" },
  { href: "/#solusi", label: "Solusi" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/berita", label: "Berita" },
  { href: "/#kontak", label: "Kontak" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <header className="border-b border-line bg-paper">
      <div className="border-b border-line/80 bg-ink text-paper">
        <div className="container-page flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-[0.72rem]">
          <p>Kirim dari Bandung, Senin sampai Sabtu.</p>
          <a className="link-underline hidden sm:inline" href="mailto:halo@nexa-iot.example">
            halo@nexa-iot.example
          </a>
        </div>
      </div>

      <div className="container-page flex min-h-[4.6rem] items-center justify-between gap-6">
        <BrandLink />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="link-underline min-h-11 text-[0.88rem] font-medium text-ink/85 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/#kontak" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Konsultasi proyek
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="btn btn-secondary btn-sm lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            {open ? "Tutup" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <div id="menu-mobile" className="border-t border-line bg-paper lg:hidden">
          <nav aria-label="Navigasi seluler" className="container-page py-4">
            <ul className="divide-y divide-line/80">
              {links.map((link, index) => (
                <li key={link.href}>
                  <Link
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={link.href}
                    className="flex min-h-12 items-center justify-between py-2 text-base font-medium"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-copper" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/#kontak"
              className="btn btn-primary mt-4 w-full"
              onClick={() => setOpen(false)}
            >
              Konsultasi proyek
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
