"use client";

import { useCallback, useEffect, useState } from "react";
import Tile from "@/components/Tile";
import { getNpmStatus, parseNpmDownloads, type NpmDownloads } from "@/lib/npm";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "empty" }
  | { kind: "success"; data: NpmDownloads };

// "2026-12-09" -> "09.12.2026"; unknown format is shown as is.
function formatDay(day: string): string {
  const [y, m, d] = day.split("-");
  return y && m && d ? `${d}.${m}.${y}` : day;
}

const toMio = (n: number) => Math.round(n / 100_000) / 10; // 93213378 -> 93.2

// Fetches the npm data and returns the next state (no React inside).
async function fetchNpmState(): Promise<State> {
  try {
    const res = await fetch("/api/npm", { cache: "no-store" });
    if (!res.ok) {
      throw new Error(
        res.status === 429 ? "Zu viele Anfragen, bitte später erneut versuchen." : `Serverfehler (${res.status})`,
      );
    }
    const data = parseNpmDownloads(await res.json());
    return data ? { kind: "success", data } : { kind: "empty" };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unbekannter Fehler";
    console.error("[NpmPanel]", message);
    return { kind: "error", message };
  }
}

export default function NpmPanel() {
  const [state, setState] = useState<State>({ kind: "loading" });

  // Sets the result once the request is done (async callback, not inside the effect body).
  const load = useCallback(() => fetchNpmState().then(setState), []);

  const refresh = () => {
    setState({ kind: "loading" }); // button click: show "Lädt…" right away
    load();
  };

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section aria-labelledby="npm-title" className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="npm-title" className="text-xl font-semibold text-fg">npm-Downloads Next.js</h2>
        <button
          type="button"
          onClick={refresh}
          disabled={state.kind === "loading"}
          className="rounded-lg bg-raised px-4 py-2 text-sm font-medium text-fg hover:bg-raised-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
        >
          {state.kind === "loading" ? "Lädt…" : "Aktualisieren"}
        </button>
      </div>

      <div aria-live="polite">
        {state.kind === "loading" && <p className="text-muted">Daten werden geladen…</p>}

        {state.kind === "error" && (
          <p role="alert" className="rounded-xl bg-crit-soft px-4 py-3 text-crit">
            Daten konnten nicht geladen werden: {state.message}
          </p>
        )}

        {state.kind === "empty" && <p className="text-muted">Keine Download-Daten verfügbar.</p>}

        {state.kind === "success" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Tile
              title="Downloads letzte Woche"
              value={toMio(state.data.total)}
              unit="Mio."
              status={getNpmStatus(state.data.total)}
            >
              <p>
                Zeitraum: {state.data.start ? formatDay(state.data.start) : "?"} bis{" "}
                {state.data.end ? formatDay(state.data.end) : "?"}
              </p>
              <p>
                Stärkster Tag: {formatDay(state.data.peak.day)} mit{" "}
                {state.data.peak.downloads.toLocaleString("de-CH")} Downloads
              </p>
            </Tile>
          </div>
        )}
      </div>
    </section>
  );
}
