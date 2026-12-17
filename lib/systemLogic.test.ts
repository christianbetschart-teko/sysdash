import { describe, expect, it } from "vitest";
import type { Status } from "./status";
import { sortSystems, type SystemRow } from "./systemLogic";

// Helper: only the fields that matter for the test, the rest gets a default.
function row(title: string, status: Status, value = 50): SystemRow {
  return { id: title, title, value, unit: "%", status };
}

const titles = (rows: SystemRow[]) => rows.map((r) => r.title);

describe("sortSystems by severity", () => {
  it("puts crit first, then warn, then ok", () => {
    const rows = [row("A", "ok"), row("B", "crit"), row("C", "warn")];
    expect(sortSystems(rows, "severity").map((r) => r.status)).toEqual(["crit", "warn", "ok"]);
  });

  it("sorts by name if the severity is the same", () => {
    const rows = [row("Memory", "ok"), row("CPU", "ok"), row("Disk", "ok")];
    expect(titles(sortSystems(rows, "severity"))).toEqual(["CPU", "Disk", "Memory"]);
  });

  it("does not change the input list", () => {
    const rows = [row("A", "ok"), row("B", "crit"), row("C", "warn")];
    sortSystems(rows, "severity");
    expect(titles(rows)).toEqual(["A", "B", "C"]);
  });

  it("returns an empty list for an empty list", () => {
    expect(sortSystems([], "severity")).toEqual([]);
  });
});
