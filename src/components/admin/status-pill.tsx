export function StatusPill({ status }: { status: "published" | "draft" }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[0.7rem] font-semibold ${
        published
          ? "border-ink/20 bg-ink/5 text-ink"
          : "border-copper/25 bg-copper/5 text-copper"
      }`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${published ? "bg-ink" : "bg-copper"}`} />
      {published ? "Terbit" : "Draf"}
    </span>
  );
}
