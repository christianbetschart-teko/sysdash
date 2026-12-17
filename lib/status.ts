// Status of a single metric. Derived from value + limits, never stored.
export type Status = "ok" | "warn" | "crit";

// Optional thresholds. An undefined side is ignored.
export type Limits = {
  critLow?: number;
  warnLow?: number;
  warnHigh?: number;
  critHigh?: number;
};

// Pure function: same input -> same output, no side effects.
export function getStatus(value: number, l: Limits = {}): Status {
  if (l.critLow !== undefined && value <= l.critLow) return "crit";
  if (l.critHigh !== undefined && value >= l.critHigh) return "crit";
  if (l.warnLow !== undefined && value <= l.warnLow) return "warn";
  if (l.warnHigh !== undefined && value >= l.warnHigh) return "warn";
  return "ok";
}

// Severity as a number. Record<Status, ...> forces every status to be listed.
export const severity: Record<Status, number> = {
  ok: 0,
  warn: 1,
  crit: 2,
};

// Comparator for sort(): most severe first.
export function compareBySeverity(a: Status, b: Status): number {
  return severity[b] - severity[a];
}

// How many times each status occurs. An empty list gives 0 for every status.
export function countByStatus(statuses: readonly Status[]): Record<Status, number> {
  return statuses.reduce<Record<Status, number>>(
    (acc, s) => ({ ...acc, [s]: acc[s] + 1 }), // new object each step, no mutation
    { ok: 0, warn: 0, crit: 0 },
  );
}

// The most severe status of the list. An empty list is "ok".
export function worstStatus(statuses: readonly Status[]): Status {
  return statuses.reduce<Status>((worst, s) => (severity[s] > severity[worst] ? s : worst), "ok");
}
