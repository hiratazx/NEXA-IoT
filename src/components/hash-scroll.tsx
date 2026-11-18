"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const MAX_WAIT_MS = 8_000;

/**
 * Navigasi antar halaman memakai loading boundary, jadi elemen tujuan hash
 * belum tentu ada saat Next selesai berpindah rute. Tunggu elemennya muncul,
 * lalu gulir sekali. Tanpa ini hash di URL tertinggal tanpa scroll.
 */
export function HashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    let observer: MutationObserver | null = null;
    let timeout = 0;
    let stopped = false;

    const clear = () => {
      observer?.disconnect();
      observer = null;
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };

    const stop = () => {
      stopped = true;
      clear();
    };

    const scrollToTarget = () => {
      if (stopped) return false;

      const hash = window.location.hash;
      if (!hash) {
        stop();
        return false;
      }

      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Biarkan id apa adanya kalau escape sequence tidak valid.
      }

      const target = id ? document.getElementById(id) : null;
      if (!target) return false;

      target.scrollIntoView({ block: "start" });
      stop();
      return true;
    };

    const start = () => {
      stopped = false;
      clear();
      if (!window.location.hash) {
        stop();
        return;
      }
      if (scrollToTarget()) return;

      observer = new MutationObserver(scrollToTarget);
      observer.observe(document.body, { childList: true, subtree: true });

      const tick = () => {
        if (stopped) return;
        if (scrollToTarget()) return;
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      timeout = window.setTimeout(stop, MAX_WAIT_MS);
    };

    start();
    window.addEventListener("hashchange", start);

    return () => {
      window.removeEventListener("hashchange", start);
      stop();
    };
  }, [pathname]);

  return null;
}
