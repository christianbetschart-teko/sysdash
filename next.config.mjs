/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy: the browser only runs/loads what is listed here.
// - script-src: Next.js needs inline scripts for hydration ('unsafe-inline');
//   the dev server additionally needs 'unsafe-eval' (hot reload).
//   Stricter would be nonces, which needs a proxy/middleware (not needed for this project).
// - connect-src 'self': the browser only calls our own /api routes.
//   External APIs are fetched on the server, so they need no entry here.
// - frame-ancestors 'none': nobody may embed SysDash in an iframe (clickjacking).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" }, // no MIME sniffing
  { key: "X-Frame-Options", value: "DENY" }, // clickjacking, for older browsers
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // HSTS: browsers only accept it over HTTPS, so it matters once deployed (Tag 7).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig = {
  // Docker: build a minimal server (.next/standalone/server.js) with only the
  // node_modules files that are really needed -> small image, no "npm install" at runtime.
  output: "standalone",
  // Commit hash of the build, passed in as build argument (docker build --build-arg GIT_SHA=...).
  // Inlined at build time, so /api/health shows which version is running.
  env: {
    GIT_SHA: process.env.GIT_SHA ?? "dev",
  },
  poweredByHeader: false, // do not reveal "X-Powered-By: Next.js"
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
