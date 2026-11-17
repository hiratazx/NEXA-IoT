export default function AdminPanelLoading() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat panel</span>
      <div
        aria-hidden="true"
        className="h-3 w-32 bg-line motion-safe:animate-pulse"
      />
      <div
        aria-hidden="true"
        className="mt-4 h-9 w-72 max-w-full bg-line/80 motion-safe:animate-pulse"
      />
      <div
        aria-hidden="true"
        className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-32 border border-line bg-cream" />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="mt-6 h-72 border border-line bg-cream"
      />
    </div>
  );
}
