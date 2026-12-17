import { describe, expect, it } from "vitest";
import { countByStatus, getStatus, worstStatus, type Limits, type Status } from "./status";

// One row of a test table: input value and the status we expect.
type Case = { value: number; expected: Status };

// Limits from the course material (Tag 3).
const cpu: Limits = { warnHigh: 75, critHigh: 90 };
const uptime: Limits = { critLow: 99.0, warnLow: 99.5 };
const temperature: Limits = { critLow: 5, warnLow: 10, warnHigh: 65, critHigh: 80 };

describe("getStatus with upper limits (CPU: warn 75, crit 90)", () => {
  it.each<Case>([
    { value: 42, expected: "ok" },
    { value: 74.9, expected: "ok" }, // just below warn
    { value: 75, expected: "warn" }, // exactly on warn
    { value: 89.9, expected: "warn" }, // just below crit
    { value: 90, expected: "crit" }, // exactly on crit
  ])("$value % -> $expected", ({ value, expected }) => {
    expect(getStatus(value, cpu)).toBe(expected);
  });
});

describe("getStatus with lower limits (Uptime: warn 99.5, crit 99.0)", () => {
  it.each<Case>([
    { value: 99.9, expected: "ok" },
    { value: 99.51, expected: "ok" }, // just above warn
    { value: 99.5, expected: "warn" }, // exactly on warn
    { value: 99.01, expected: "warn" }, // just above crit
    { value: 99.0, expected: "crit" }, // exactly on crit
  ])("$value % -> $expected", ({ value, expected }) => {
    expect(getStatus(value, uptime)).toBe(expected);
  });
});

describe("getStatus with limits on both sides (Temperature)", () => {
  it.each<Case>([
    { value: 5, expected: "crit" }, // too cold
    { value: 10, expected: "warn" },
    { value: 40, expected: "ok" },
    { value: 65, expected: "warn" },
    { value: 80, expected: "crit" }, // too hot
  ])("$value °C -> $expected", ({ value, expected }) => {
    expect(getStatus(value, temperature)).toBe(expected);
  });
});

describe("getStatus without limits", () => {
  it("is ok if no limits are given", () => {
    expect(getStatus(1000)).toBe("ok");
  });

  it("is ok if the limits are empty", () => {
    expect(getStatus(1000, {})).toBe("ok");
  });
});

describe("summary: countByStatus and worstStatus", () => {
  it("counts every status", () => {
    expect(countByStatus(["ok", "crit", "ok", "warn", "ok"])).toEqual({ ok: 3, warn: 1, crit: 1 });
  });

  it("returns 0 for every status if the list is empty", () => {
    expect(countByStatus([])).toEqual({ ok: 0, warn: 0, crit: 0 });
  });

  it.each<{ list: Status[]; expected: Status }>([
    { list: [], expected: "ok" },
    { list: ["ok", "ok"], expected: "ok" },
    { list: ["ok", "warn", "ok"], expected: "warn" },
    { list: ["warn", "crit", "ok"], expected: "crit" },
  ])("worst of $list is $expected", ({ list, expected }) => {
    expect(worstStatus(list)).toBe(expected);
  });
});
