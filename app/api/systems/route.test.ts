import { describe, expect, it } from "vitest";
import { POST } from "./route";

// Calls the route directly: no server and no network needed.
function post(body: string): Promise<Response> {
  return POST(new Request("http://localhost/api/systems", { method: "POST", body }));
}

describe("POST /api/systems: invalid input -> 400", () => {
  it.each([
    { name: "broken JSON", body: "{ not json" },
    { name: "null instead of an object", body: "null" },
    { name: "missing name", body: JSON.stringify({ value: 50 }) },
    { name: "HTML in the name", body: JSON.stringify({ title: "<img src=x>", value: 50 }) },
    { name: "value as text", body: JSON.stringify({ title: "Backup", value: "50" }) },
    { name: "value just above 100", body: JSON.stringify({ title: "Backup", value: 100.1 }) },
  ])("$name", async ({ body }) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: expect.any(String) });
  });
});

describe("POST /api/systems: valid input -> 201", () => {
  it("returns the system with an id and a derived status", async () => {
    const res = await post(JSON.stringify({ title: "Backup", value: 85 }));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({
      id: expect.any(String),
      title: "Backup",
      value: 85,
      unit: "%",
      status: "warn",
    });
  });
});
