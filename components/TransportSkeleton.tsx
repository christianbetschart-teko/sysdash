// Shown while the departures are loading. The minimum heights match the finished panel,
// so the content below does not jump when the data arrives (CLS).
export default function TransportSkeleton() {
  return (
    <section aria-labelledby="transport-loading-title" className="mt-10 min-h-[960px] md:min-h-[650px] xl:min-h-[525px]">
      <h2 id="transport-loading-title" className="mb-4 text-xl font-semibold text-fg">Abfahrten Luzern</h2>
      <p role="status" className="text-muted">Abfahrten werden geladen…</p>
    </section>
  );
}
