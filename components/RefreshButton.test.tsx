// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RefreshButton from "./RefreshButton";

afterEach(cleanup);

describe("RefreshButton", () => {
  it("names the source and calls onClick", () => {
    const onClick = vi.fn();
    render(<RefreshButton source="Wetter" loading={false} onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Aktualisieren: Wetter" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("ignores clicks while loading", () => {
    const onClick = vi.fn();
    render(<RefreshButton source="Wetter" loading={true} onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Lädt…: Wetter" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
