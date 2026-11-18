import { HashScroll } from "@/components/hash-scroll";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HashScroll />
      <a
        href="#konten"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-sm bg-ink px-4 py-2 text-sm font-semibold text-paper transition-transform focus:translate-y-0"
      >
        Lewati ke konten
      </a>
      <SiteHeader />
      <main id="konten">{children}</main>
      <SiteFooter />
    </>
  );
}
