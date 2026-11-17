export default function SiteLoading() {
  return (
    <div className="container-page py-10 md:py-14" role="status" aria-live="polite">
      <span className="sr-only">Memuat halaman</span>
      <div
        aria-hidden="true"
        className="h-3 w-24 bg-line motion-safe:animate-pulse"
      />
      <div
        aria-hidden="true"
        className="mt-5 h-9 w-full max-w-2xl bg-line/80 motion-safe:animate-pulse"
      />
      <div
        aria-hidden="true"
        className="mt-3 h-9 w-3/4 max-w-xl bg-line/80 motion-safe:animate-pulse"
      />
      <div aria-hidden="true" className="mt-6 max-w-lg space-y-2">
        <div className="h-3 w-full bg-line/60" />
        <div className="h-3 w-5/6 bg-line/60" />
      </div>
      <div
        aria-hidden="true"
        className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-64 border border-line bg-cream/60" />
        ))}
      </div>
    </div>
  );
}
