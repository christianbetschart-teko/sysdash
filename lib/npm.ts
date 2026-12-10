import type { Status } from "@/lib/status";

// One day as returned by the npm downloads API.
export type NpmDay = { day: string; downloads: number };

// Parsed, validated result. Only built when at least one valid day exists.
export type NpmDownloads = {
  start?: string; // first day of the period (YYYY-MM-DD)
  end?: string; // last day of the period (YYYY-MM-DD)
  total: number; // sum of the week (main value)
  peak: NpmDay; // strongest day (derived value)
};

// Shape we expect from api.npmjs.org, every field optional: we trust nothing.
type NpmApiResponse = {
  start?: unknown;
  end?: unknown;
  downloads?: unknown;
};

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

// Accept one list entry only if day is text and downloads a real number >= 0.
function toDay(v: unknown): NpmDay | null {
  if (typeof v !== "object" || v === null) return null;
  const d = v as { day?: unknown; downloads?: unknown };
  const day = str(d.day);
  const downloads = d.downloads;
  if (day === undefined) return null;
  if (typeof downloads !== "number" || !Number.isFinite(downloads) || downloads < 0) return null;
  return { day, downloads };
}

// Pure function: unknown JSON in, validated data (or null) out.
export function parseNpmDownloads(json: unknown): NpmDownloads | null {
  if (typeof json !== "object" || json === null) return null;
  const d = json as NpmApiResponse;
  if (!Array.isArray(d.downloads)) return null;

  const days = d.downloads.map(toDay).filter((x): x is NpmDay => x !== null);
  if (days.length === 0) return null; // empty list -> "no data"

  const total = days.reduce((sum, x) => sum + x.downloads, 0);
  const peak = days.reduce((best, x) => (x.downloads > best.downloads ? x : best));

  return { start: str(d.start), end: str(d.end), total, peak };
}

// Thresholds of variant C (weekly sum).
export const NPM_OK_FROM = 50_000_000;
export const NPM_WARN_FROM = 20_000_000;

// Pure function: >= 50 Mio -> ok, 20 to < 50 Mio -> warn, < 20 Mio -> crit.
export function getNpmStatus(total: number): Status {
  if (total >= NPM_OK_FROM) return "ok";
  if (total >= NPM_WARN_FROM) return "warn";
  return "crit";
}
