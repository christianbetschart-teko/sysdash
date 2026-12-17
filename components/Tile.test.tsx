// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Status } from "@/lib/status";
import Tile from "./Tile";

afterEach(cleanup); // remove the rendered component after every test

describe("Tile", () => {
  it("shows title, value and unit", () => {
    render(<Tile title="CPU Load" value={42} unit="%" status="ok" />);
    expect(screen.getByRole("heading", { name: "CPU Load" })).toBeDefined();
    expect(screen.getByText(/42/).textContent).toBe("42 %");
  });

  // The status must be readable without seeing the color.
  it.each<{ status: Status; word: string }>([
    { status: "ok", word: "OK" },
    { status: "warn", word: "Warnung" },
    { status: "crit", word: "Kritisch" },
  ])("shows status $status as the word $word", ({ status, word }) => {
    render(<Tile title="CPU Load" value={42} unit="%" status={status} />);
    expect(screen.getByText(new RegExp(word))).toBeDefined();
  });
});
