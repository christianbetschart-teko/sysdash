import { Suspense } from "react";
import Link from "next/link";
import LivePanel from "@/components/LivePanel";
import NpmPanel from "@/components/NpmPanel";
import Header from "@/components/Header";
import SystemGrid from "@/components/SystemGrid";
import TransportPanel from "@/components/TransportPanel";
import TransportSkeleton from "@/components/TransportSkeleton";
import AutoRefresh from "@/components/AutoRefresh";
import { systems, type System } from "@/data/systems";
import { getStatus, compareBySeverity, type Status } from "@/lib/status";
import { getTransportStatus } from "@/lib/transport";

// Live dashboard: render on every request, never as a static page at build time.
export const dynamic = "force-dynamic";

type SystemWithStatus = System & { status: Status };

// Live source, fetched on the server. Never throws: errors become "degraded"/"down".
async function Transport() {
  return <TransportPanel result={await getTransportStatus()} />;
}

export default function Home() {
  // Derive status for every system, then sort: critical first.
  const rows: SystemWithStatus[] = systems
    .map((s) => ({ ...s, status: getStatus(s.value, s.limits) }))
    .sort((a, b) => compareBySeverity(a.status, b.status));

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-8">
      {/* Re-fetch server data (departures) every 60 s */}
      <AutoRefresh everyMs={60_000} />

      <nav aria-label="Konto" className="mb-2 flex justify-end">
        <Link
          href="/admin"
          className="rounded-lg px-2 py-1 text-sm text-accent underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Admin-Bereich
        </Link>
      </nav>

      <Header statuses={rows.map((r) => r.status)} />

      <section aria-labelledby="systems-title">
        <h2 id="systems-title" className="mb-4 text-xl font-semibold text-fg">Systeme</h2>
        {/* Only the fields the tiles need are sent to the browser */}
        <SystemGrid
          rows={rows.map(({ id, title, value, unit, status }) => ({ id, title, value, unit, status }))}
        />
      </section>

      {/* The page is sent right away, the departures follow as soon as the source answers */}
      <Suspense fallback={<TransportSkeleton />}>
        <Transport />
      </Suspense>

      {/* OWM updates ~every 10 min, free tier 1000 calls/day */}
      <LivePanel title="Wetter Luzern (OpenWeatherMap)" source="weather" refreshMs={300_000} />
      {/* METAR is published every 30 min */}
      <LivePanel title="Flughafen Zürich (METAR)" source="metar" refreshMs={300_000} />
      {/* Check-in variant C: npm downloads of Next.js via /api/npm */}
      <NpmPanel />
    </main>
  );
}