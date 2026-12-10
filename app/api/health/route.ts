// GET /api/health: liveness check for Docker, the pipeline and later the hosting.
// Answers without calling any external API, so it stays fast and only says
// "the server process is running" (not "OpenWeatherMap is reachable").
export const dynamic = "force-dynamic";

type Health = {
  status: "ok";
  version: string; // git commit of the build (GIT_SHA from next.config.mjs)
  uptimeSeconds: number;
  timestamp: string;
};

export function GET() {
  const body: Health = {
    status: "ok",
    version: process.env.GIT_SHA ?? "dev",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  };
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
const x: number = "x";
