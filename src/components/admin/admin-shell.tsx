"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/admin/actions";
import { BrandMark } from "@/components/brand";
import { CloseIcon, MenuIcon } from "@/components/icons";

type Counts = { news: number; products: number; inbox: number };

type NavItem = { href: string; label: string; count: keyof Counts | null };

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Konten",
    items: [
      { href: "/admin", label: "Ringkasan", count: null },
      { href: "/admin/berita", label: "Berita", count: "news" },
      { href: "/admin/berita/baru", label: "Tulis berita", count: null },
      { href: "/admin/produk", label: "Produk", count: "products" },
      { href: "/admin/produk/baru", label: "Tambah produk", count: null },
    ],
  },
  {
    label: "Interaksi",
    items: [
      { href: "/admin/pesan", label: "Pesan", count: "inbox" },
      { href: "/admin/langganan", label: "Langganan", count: null },
    ],
  },
];

const superuserGroup: { label: string; items: NavItem[] } = {
  label: "Akses",
  items: [
    { href: "/admin/kelola-admin", label: "Kelola admin", count: null },
    { href: "/admin/akun", label: "Akun saya", count: null },
  ],
};

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/berita") {
    return pathname === "/admin/berita" || (pathname.startsWith("/admin/berita/") && pathname !== "/admin/berita/baru");
  }
  if (href === "/admin/produk") {
    return pathname === "/admin/produk" || (pathname.startsWith("/admin/produk/") && pathname !== "/admin/produk/baru");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type Viewer = { name: string; email: string; role: string };

function AdminNav({
  counts,
  viewer,
  onNavigate,
}: {
  counts: Counts;
  viewer: Viewer;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const visibleGroups =
    viewer.role === "superuser" ? [...groups, superuserGroup] : groups;

  return (
    <nav aria-label="Navigasi admin" className="flex flex-col gap-6">
      {visibleGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[0.68rem] font-medium text-paper/45">{group.label}</p>
          <ul className="mt-2 space-y-1">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              const count = item.count ? counts[item.count] : null;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                    className={`flex min-h-11 items-center justify-between gap-3 rounded-[0.2rem] px-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-copper text-white"
                        : "text-paper/75 hover:bg-paper/8 hover:text-paper"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white" : "bg-paper/30"}`}
                      />
                      {item.label}
                    </span>
                    {count !== null && (
                      <span
                        className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[0.65rem] ${
                          active ? "bg-white/20 text-white" : "bg-paper/10 text-paper/60"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({
  counts,
  viewer,
  children,
}: {
  counts: Counts;
  viewer: Viewer;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const openMenu = () => {
    dialogRef.current?.showModal();
    setMobileOpen(true);
  };

  const closeMenu = () => {
    dialogRef.current?.close();
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f1ece0] lg:grid lg:grid-cols-[16rem_1fr]">
      <a
        href="#admin-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-sm bg-paper px-4 py-2 text-sm font-semibold text-ink transition-transform focus:translate-y-0"
      >
        Lewati ke konten admin
      </a>

      <aside className="hidden border-r border-paper/10 bg-ink text-paper lg:flex lg:h-screen lg:flex-col lg:sticky lg:top-0">
        <div className="border-b border-paper/10 px-5 py-5">
          <Link href="/admin" className="flex min-h-11 items-center gap-2.5" aria-label="NEXA Admin, ringkasan">
            <BrandMark className="h-7 w-7" />
            <span className="leading-none">
              <span className="block text-lg font-bold tracking-[-0.04em]">NEXA</span>
              <span className="mt-1 block text-[0.62rem] font-medium tracking-[0.08em] text-paper/50">
                ADMIN
              </span>
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <AdminNav counts={counts} viewer={viewer} />
        </div>

        <div className="border-t border-paper/10 p-3">
          <div className="mb-2 px-3 py-2">
            <p className="truncate text-sm font-semibold">{viewer.name || viewer.email}</p>
            <p className="mt-0.5 truncate text-[0.7rem] text-paper/50">{viewer.email}</p>
            <p className="mt-1 text-[0.62rem] font-medium tracking-[0.08em] text-paper/40">
              {viewer.role === "superuser" ? "SUPERUSER" : "ADMIN"}
            </p>
          </div>
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center px-3 text-sm text-paper/70 hover:text-paper"
          >
            Lihat situs
            <span className="ml-2 text-[0.65rem] text-paper/40">tab baru</span>
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="flex min-h-11 w-full items-center px-3 text-left text-sm text-paper/70 hover:text-paper">
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-line bg-paper px-5 lg:hidden">
          <Link href="/admin" className="flex min-h-11 items-center gap-2" aria-label="NEXA Admin, ringkasan">
            <BrandMark className="h-6 w-6" />
            <span className="text-lg font-bold tracking-[-0.04em]">NEXA</span>
            <span className="text-[0.62rem] font-medium tracking-[0.08em] text-muted">ADMIN</span>
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-expanded={mobileOpen}
            aria-controls="menu-admin"
            onClick={openMenu}
          >
            <MenuIcon className="h-4 w-4" />
            Menu
          </button>
        </header>

        <dialog
          ref={dialogRef}
          id="menu-admin"
          aria-label="Menu admin"
          className="fixed left-0 top-0 m-0 h-[100dvh] max-h-none w-[min(19rem,calc(100vw-2rem))] max-w-none border-0 bg-ink p-0 text-paper"
          onClose={() => setMobileOpen(false)}
        >
          <div className="flex min-h-16 items-center justify-between border-b border-paper/10 px-4">
            <span className="flex items-center gap-2 text-lg font-bold tracking-[-0.04em]">
              <BrandMark className="h-6 w-6" />
              NEXA ADMIN
            </span>
            <button
              type="button"
              className="flex min-h-11 min-w-11 items-center justify-center text-paper/70 hover:text-paper"
              onClick={closeMenu}
              aria-label="Tutup menu admin"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="overflow-y-auto p-3">
            <AdminNav counts={counts} viewer={viewer} onNavigate={closeMenu} />
          </div>
          <div className="absolute inset-x-0 bottom-0 border-t border-paper/10 p-3">
            <div className="mb-2 px-3 py-2">
              <p className="truncate text-sm font-semibold">{viewer.name || viewer.email}</p>
              <p className="mt-0.5 truncate text-[0.7rem] text-paper/50">{viewer.email}</p>
              <p className="mt-1 text-[0.62rem] font-medium tracking-[0.08em] text-paper/40">
                {viewer.role === "superuser" ? "SUPERUSER" : "ADMIN"}
              </p>
            </div>
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center px-3 text-sm text-paper/70 hover:text-paper"
            >
              Lihat situs
              <span className="ml-2 text-[0.65rem] text-paper/40">tab baru</span>
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="flex min-h-11 w-full items-center px-3 text-left text-sm text-paper/70 hover:text-paper">
                Keluar
              </button>
            </form>
          </div>
        </dialog>

        <main id="admin-content" className="min-w-0 p-5 md:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-[70rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
