// Server-side route: the browser only calls /api/npm, never the npm API directly.
// Fixed target URL (no URL from the client -> no SSRF).
const NPM_URL = "https://api.npmjs.org/downloads/range/last-week/next";

export async function GET() {
  try {
    const res = await fetch(NPM_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const status = res.status === 429 ? 429 : 502;
      return Response.json({ error: `Upstream error ${res.status}` }, { status });
    }

    const data: unknown = await res.json();
    return Response.json(data);
  } catch (e) {
    // Timeout, DNS or invalid JSON: clean error instead of a crash.
    console.error("[api/npm] upstream unreachable:", e instanceof Error ? `${e.name}: ${e.message}` : e);
    return Response.json({ error: "Upstream unreachable" }, { status: 504 });
  }
}
