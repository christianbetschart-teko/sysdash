// SysDash security self-audit (Tag 6, Hands-on 3: Ethical Hacking).
//
// Checks the OWN app running locally, from the attacker's point of view.
// ONLY run it against your own local app. Scanning other systems is illegal
// (Art. 143bis StGB).
//
// Usage:
//   npm run build && npm run start      (or: npm run dev)
//   node scripts/security-audit.mjs [baseUrl]   default: http://localhost:3000
//
// No dependencies: uses only fetch from Node 18+.
// Exit code 1 if at least one check fails, so it can later run in a CI pipeline.

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const XSS = "<img src=x onerror=alert(1)>";

const results = []; // { group, name, ok, detail }

function report(group, name, ok, detail = "") {
  results.push({ group, name, ok, detail });
}

// POST JSON (or a raw string) and return status + body text.
async function post(path, body) {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
    redirect: "manual",
  });
  return { status: res.status, text: await res.text() };
}

// 1) Server trust: invalid input must be rejected with 400 (never 2xx).
async function checkInputValidation() {
  const cases = [
    ["empty title, value is a string", { title: "", value: "x" }],
    ["value missing", { title: "Backup" }],
    ["value out of range", { title: "Backup", value: 9999 }],
    ["title too long (300 chars)", { title: "a".repeat(300), value: 5 }],
    ["wrong types (array, object)", { title: ["x"], value: {} }],
    ["no JSON at all", "this is not json"],
  ];
  for (const [label, body] of cases) {
    const { status } = await post("/api/systems", body);
    report("Eingabe (/api/systems)", label, status === 400, `HTTP ${status}, erwartet 400`);
  }

  const login = [
    ["login: empty body", {}],
    ["login: wrong types", { user: 1, pass: true }],
    ["login: wrong password", { user: "admin", pass: "definitely-wrong" }],
  ];
  for (const [label, body] of login) {
    const { status } = await post("/api/login", body);
    // 400 = invalid input, 401 = wrong credentials, 500 = login not configured.
    // Only a 2xx would be a real problem.
    report("Eingabe (/api/login)", label, status >= 400 && status !== 404, `HTTP ${status}, erwartet 400/401`);
  }
}

// 2) XSS: payload must never come back as live HTML.
async function checkXss() {
  // a) Stored path: the form POST. Server should refuse markup (400).
  const { status, text } = await post("/api/systems", { title: XSS, value: 5 });
  report("XSS", "Payload als Systemname", status === 400 && !text.includes(XSS),
    status === 400 ? "vom Server abgelehnt (400)" : `HTTP ${status}, Payload angenommen`);

  // b) Reflected path: the search term lives in the URL (?q=...).
  const res = await fetch(`${BASE}/?q=${encodeURIComponent(XSS)}`);
  const html = await res.text();
  report("XSS", "Payload in ?q= wird nicht als HTML gerendert", !html.includes(XSS),
    html.includes(XSS) ? "ungeescaped im HTML gefunden" : "nicht als HTML vorhanden");
}

// 3) Secrets: nothing secret may be inside the JavaScript sent to the browser.
async function checkBundle() {
  const html = await (await fetch(BASE + "/")).text();
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  const patterns = [/NEXT_PUBLIC_[A-Z0-9_]+/, /appid=[a-z0-9]{8,}/i, /OWM_API_KEY|JWT_SECRET|APP_PASSWORD/];

  const hits = [];
  for (const src of scripts) {
    const js = await (await fetch(new URL(src, BASE))).text();
    for (const p of patterns) {
      const m = js.match(p);
      if (m) hits.push(`${src}: ${m[0]}`);
    }
  }
  report("Secrets", `${scripts.length} JS-Dateien ohne Keys/NEXT_PUBLIC`, hits.length === 0,
    hits.length ? hits.join(", ") : "nichts gefunden");
}

// 4) Access control: protected routes without / with a forged token.
async function checkAccessControl() {
  const me = await fetch(BASE + "/api/me");
  report("Zugriff (A01)", "/api/me ohne Token", me.status === 401, `HTTP ${me.status}, erwartet 401`);

  const admin = await fetch(BASE + "/admin", { redirect: "manual" });
  const location = admin.headers.get("location") ?? "";
  report("Zugriff (A01)", "/admin ohne Token leitet auf /login", admin.status >= 300 && admin.status < 400 && location.includes("/login"),
    `HTTP ${admin.status} ${location}`);

  // Forged JWT: alg "none", role admin, no signature. Must be rejected.
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const forged = `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: "admin", role: "admin", exp: 4102444800 })}.`;
  const fake = await fetch(BASE + "/api/me", { headers: { Cookie: `sysdash_token=${forged}` } });
  report("Zugriff (A01)", "gefälschtes JWT (alg none)", fake.status === 401, `HTTP ${fake.status}, erwartet 401`);
}

// 5) Security headers (A05 Security Misconfiguration).
async function checkHeaders() {
  const res = await fetch(BASE + "/");
  const h = res.headers;
  const isHttps = BASE.startsWith("https://");

  report("Header (A05)", "Content-Security-Policy gesetzt", h.has("content-security-policy"), h.get("content-security-policy") ?? "fehlt");
  report("Header (A05)", "X-Content-Type-Options: nosniff", h.get("x-content-type-options") === "nosniff", h.get("x-content-type-options") ?? "fehlt");
  report("Header (A05)", "Clickjacking-Schutz (X-Frame-Options oder frame-ancestors)",
    h.has("x-frame-options") || (h.get("content-security-policy") ?? "").includes("frame-ancestors"), h.get("x-frame-options") ?? "fehlt");
  report("Header (A05)", "Referrer-Policy gesetzt", h.has("referrer-policy"), h.get("referrer-policy") ?? "fehlt");
  report("Header (A05)", "X-Powered-By verrät kein Framework", !h.has("x-powered-by"), h.get("x-powered-by") ?? "nicht vorhanden");
  // HSTS only makes sense over HTTPS. On http://localhost the browser ignores it.
  if (isHttps) {
    report("Header (A05)", "Strict-Transport-Security (HSTS)", h.has("strict-transport-security"), h.get("strict-transport-security") ?? "fehlt");
  } else {
    report("Header (A05)", "HSTS (nur unter HTTPS prüfbar)", true, "übersprungen, Ziel ist http://");
  }
}

function printReport() {
  console.log(`\nSysDash Security-Audit gegen ${BASE}\n`);
  let group = "";
  for (const r of results) {
    if (r.group !== group) {
      group = r.group;
      console.log(`\n${group}`);
    }
    console.log(`  ${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? `  (${r.detail})` : ""}`);
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nErgebnis: ${results.length - failed} von ${results.length} Checks bestanden, ${failed} Befund(e).\n`);
  return failed;
}

try {
  await fetch(BASE + "/");
} catch {
  console.error(`App unter ${BASE} nicht erreichbar. Zuerst "npm run dev" oder "npm run start" ausführen.`);
  process.exit(2);
}

await checkInputValidation();
await checkXss();
await checkBundle();
await checkAccessControl();
await checkHeaders();
process.exit(printReport() > 0 ? 1 : 0);
