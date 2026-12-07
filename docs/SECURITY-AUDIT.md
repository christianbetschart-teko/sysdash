# Security-Selbstaudit (Tag 6)

Prüfung der eigenen App nach der Anleitung aus Tag 6 (Hands-on 1 bis 4). Vorgehen pro Punkt: testen, Ergebnis notieren, bei einer Lücke fixen, nachprüfen.

Stand: 07.12.2026

## Übersicht

| Hands-on | Thema | Ergebnis |
|---|---|---|
| 1 | XSS am OWASP Juice Shop | Reflexion siehe unten |
| 2 | Selbstaudit, 6 Punkte | 5 Punkte ohne Befund, 1 Befund (`npm audit`) behoben |
| 3 | Audit-Skript (Ethical Hacking) | `scripts/security-audit.mjs`, 5 Befunde (Security-Header) behoben |
| 4 | JWT-Login | umgesetzt am 03.12.2026, siehe TECHNIK.md Abschnitt 7.1 |

## Hands-on 1: XSS am OWASP Juice Shop

Lokal gestartet mit `docker run -d -p 3000:3000 bkimminich/juice-shop`, Payload ins Suchfeld: ``<iframe src="javascript:alert(`xss`)">``.

**Warum lief der Payload?** Die Suchseite des Juice Shop schreibt den Suchbegriff als HTML ins DOM (Angular `bypassSecurityTrustHtml`, wirkt wie `innerHTML`). Der Browser liest die Eingabe darum nicht als Text, sondern baut daraus ein echtes `<iframe>`-Element, und dessen `javascript:`-URL wird ausgeführt. Die Eingabe wird zu Code. Das ist DOM-basiertes XSS: Der Payload geht nie über den Server, er steckt nur in der URL (`#/search?q=...`).

**Wie hätte React es verhindert?** Mit Output-Encoding. In SysDash wird der Suchbegriff als `{query}` gerendert (z. B. `components/SystemGrid.tsx`, Meldung «Kein System passt zu ...»). React wandelt dabei `<` in `&lt;` um, der Browser zeigt den Payload als sichtbaren Text an und erzeugt kein Element. Das Audit-Skript prüft genau das mit `/?q=<img src=x onerror=alert(1)>`. Eine Lücke entstünde nur über die Notausgänge `dangerouslySetInnerHTML`, `.innerHTML` oder ein `href` mit `javascript:`; keiner davon kommt in SysDash vor.

## Hands-on 2: Selbstaudit

| # | Punkt | Geprüft mit | Ergebnis |
|---|---|---|---|
| 1 | Secrets im Browser | DevTools Network und Sources («search all files» nach `appid`, `NEXT_PUBLIC`, Teilen des Keys); Audit-Skript durchsucht alle ausgelieferten JS-Dateien | Kein Befund. Der Browser ruft nur `/api/weather` auf, der Key wird in `app/api/weather/route.ts` aus `process.env.OWM_API_KEY` gelesen (ohne `NEXT_PUBLIC_`). |
| 2 | XSS (Ausgabe) | `<img src=x onerror=alert(1)>` in Suchfeld, Formular «System hinzufügen» und Login-Felder; Code-Suche nach `dangerouslySetInnerHTML` und `innerHTML` | Kein Befund. Kein Alert, die Suche zeigt den Payload als Text. Die Code-Suche findet nichts. Zusätzlich lehnt `/api/systems` Namen mit `<`, `>` und Anführungszeichen ab (400). Neu als zweite Schicht: CSP-Header (siehe Hands-on 3). |
| 3 | Server-Vertrauen | `fetch("/api/systems", { method: "POST", body: JSON.stringify({ title: "", value: "x" }) })` in der Konsole, dazu weitere Fälle im Skript | Kein Befund. Leerer Name, falsche Typen, Wert ausserhalb 0 bis 100, 300 Zeichen und kaputtes JSON geben alle **400**. `/api/login` antwortet mit 400 (ungültig) bzw. 401 (falsch). |
| 4 | Proxy / SSRF | Alle Routen in `app/api/` durchgesehen | Kein Befund. `weather`, `metar` und die ÖV-Abfrage (`lib/transport.ts`) holen nur fest eingetragene URLs. Keine Route nimmt eine URL vom Client an. |
| 5 | localStorage | DevTools Application, Local Storage | Kein Befund. Dort liegen nur die letzten Wetter- und METAR-Werte (Fallback «veraltet»). Das Login-Token liegt im httpOnly-Cookie `sysdash_token`, `document.cookie` zeigt es nicht. |
| 6 | Repo und Abhängigkeiten | `git log -p \| grep -iE "appid=\|NEXT_PUBLIC\|[0-9a-f]{32}"`, `git ls-files \| grep -E "node_modules/\|\.env($\|\.local)"`, `npm audit` | History und Repo ohne Befund. `npm audit` meldete **1 Lücke (low)** in `minimatch` (über `eslint-config-next`). **Fix:** `npm audit fix`, `minimatch` 11.0.9 auf 11.0.10. Nachher: `found 0 vulnerabilities`. |

## Hands-on 3: Audit-Skript (Ethical Hacking)

Das Skript `scripts/security-audit.mjs` wurde mit KI erstellt und Zeile für Zeile nachvollzogen. Es läuft **nur gegen die eigene, lokale App**. Es braucht keine zusätzlichen Pakete, nur `fetch` aus Node.

```bash
npm run build && npm run start         # zweites Terminal:
npm run audit:security                 # oder: node scripts/security-audit.mjs http://localhost:3000
```

| Check | Was er testet | Warum (OWASP) |
|---|---|---|
| Eingabe | Postet leere, falsch typisierte, zu lange Werte und kaputtes JSON an `/api/systems` und `/api/login`. Erwartet 400 bzw. 401, nie 2xx. | A03 Injection, «never trust the client» |
| XSS | Schickt `<img src=x onerror=alert(1)>` als Systemnamen (gespeicherter Weg) und als `?q=` (gespiegelter Weg) und prüft, ob er ungeescaped im HTML auftaucht. | A03 Injection (XSS) |
| Secrets | Liest alle `<script src>` der Startseite und sucht darin `NEXT_PUBLIC_`, `appid=` und Namen von Server-Variablen. | A05 Misconfiguration, A02 |
| Zugriff | `/api/me` und `/admin` ohne Token, dazu ein gefälschtes JWT mit `alg: none` und `role: admin`. Erwartet 401 bzw. Weiterleitung. | A01 Broken Access Control, A07 |
| Header | CSP, `X-Content-Type-Options`, Clickjacking-Schutz, `Referrer-Policy`, kein `X-Powered-By`. HSTS nur bei HTTPS. | A05 Security Misconfiguration |

Exit-Code 1 bei einem Befund: So kann das Skript später (Tag 7) als Stufe in einer CI-Pipeline laufen.

### Vorher (Stand vor dem Fix)

```text

Eingabe (/api/systems)
  PASS  empty title, value is a string  (HTTP 400, erwartet 400)
  PASS  value missing  (HTTP 400, erwartet 400)
  PASS  value out of range  (HTTP 400, erwartet 400)
  PASS  title too long (300 chars)  (HTTP 400, erwartet 400)
  PASS  wrong types (array, object)  (HTTP 400, erwartet 400)
  PASS  no JSON at all  (HTTP 400, erwartet 400)

Eingabe (/api/login)
  PASS  login: empty body  (HTTP 400, erwartet 400/401)
  PASS  login: wrong types  (HTTP 400, erwartet 400/401)
  PASS  login: wrong password  (HTTP 401, erwartet 400/401)

XSS
  PASS  Payload als Systemname  (vom Server abgelehnt (400))
  PASS  Payload in ?q= wird nicht als HTML gerendert  (nur escaped vorhanden (&lt;img ...))

Secrets
  PASS  8 JS-Dateien ohne Keys/NEXT_PUBLIC  (nichts gefunden)

Zugriff (A01)
  PASS  /api/me ohne Token  (HTTP 401, erwartet 401)
  PASS  /admin ohne Token leitet auf /login  (HTTP 307 /login?reason=missing)
  PASS  gefälschtes JWT (alg none)  (HTTP 401, erwartet 401)

Header (A05)
  FAIL  Content-Security-Policy gesetzt  (fehlt)
  FAIL  X-Content-Type-Options: nosniff  (fehlt)
  FAIL  Clickjacking-Schutz (X-Frame-Options oder frame-ancestors)  (fehlt)
  FAIL  Referrer-Policy gesetzt  (fehlt)
  FAIL  X-Powered-By verrät kein Framework  (Next.js)
  PASS  HSTS (nur unter HTTPS prüfbar)  (übersprungen, Ziel ist http://)

Ergebnis: 16 von 21 Checks bestanden, 5 Befund(e).

```

**Befund:** Die App sendet keine Security-Header und verrät mit `X-Powered-By: Next.js` das Framework.

### Fix

In `next.config.mjs`:

- `poweredByHeader: false`
- `Content-Security-Policy`: Skripte, Styles, Bilder und Requests nur von der eigenen Origin (`'self'`), `object-src 'none'`, `frame-ancestors 'none'`. Der Browser ruft nur die eigenen `/api`-Routen auf, externe APIs laufen über den Server, darum reicht `connect-src 'self'`.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security`: wirkt erst unter HTTPS, also nach dem Deployment (Tag 7)

**Bewusster Kompromiss:** `script-src` enthält `'unsafe-inline'`, weil Next.js für die Hydration Inline-Skripte einsetzt (im Dev-Server zusätzlich `'unsafe-eval'`). Strenger wären Nonces pro Request, was eine Proxy-/Middleware-Datei verlangt. Für dieses Projekt ist der Aufwand nicht verhältnismässig; die Hauptabwehr gegen XSS bleibt das Output-Encoding von React.

### Nachher

```text

Eingabe (/api/systems)
  PASS  empty title, value is a string  (HTTP 400, erwartet 400)
  PASS  value missing  (HTTP 400, erwartet 400)
  PASS  value out of range  (HTTP 400, erwartet 400)
  PASS  title too long (300 chars)  (HTTP 400, erwartet 400)
  PASS  wrong types (array, object)  (HTTP 400, erwartet 400)
  PASS  no JSON at all  (HTTP 400, erwartet 400)

Eingabe (/api/login)
  PASS  login: empty body  (HTTP 400, erwartet 400/401)
  PASS  login: wrong types  (HTTP 400, erwartet 400/401)
  PASS  login: wrong password  (HTTP 401, erwartet 400/401)

XSS
  PASS  Payload als Systemname  (vom Server abgelehnt (400))
  PASS  Payload in ?q= wird nicht als HTML gerendert  (nicht als HTML vorhanden)

Secrets
  PASS  8 JS-Dateien ohne Keys/NEXT_PUBLIC  (nichts gefunden)

Zugriff (A01)
  PASS  /api/me ohne Token  (HTTP 401, erwartet 401)
  PASS  /admin ohne Token leitet auf /login  (HTTP 307 /login?reason=missing)
  PASS  gefälschtes JWT (alg none)  (HTTP 401, erwartet 401)

Header (A05)
  PASS  Content-Security-Policy gesetzt  (default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none')
  PASS  X-Content-Type-Options: nosniff  (nosniff)
  PASS  Clickjacking-Schutz (X-Frame-Options oder frame-ancestors)  (DENY)
  PASS  Referrer-Policy gesetzt  (strict-origin-when-cross-origin)
  PASS  X-Powered-By verrät kein Framework  (nicht vorhanden)
  PASS  HSTS (nur unter HTTPS prüfbar)  (übersprungen, Ziel ist http://)

Ergebnis: 21 von 21 Checks bestanden, 0 Befund(e).

```

Danach im Browser nachgeprüft: Suche, Sortierung, Formular, Live-Panels und Login funktionieren mit der CSP, die Konsole zeigt keine CSP-Verletzung.

### Fertige Werkzeuge für dieselbe Aufgabe

| Werkzeug | Einsatz gegen die eigene App |
|---|---|
| `npm audit` | Bekannte Lücken in Abhängigkeiten (A06), siehe Punkt 6 |
| OWASP ZAP Baseline-Scan | `docker run -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3000` (passiver Scan, meldet u. a. fehlende Header) |
| Nikto | `nikto -h http://localhost:3000` (Webserver-Fehlkonfigurationen) |

## Hands-on 4: JWT-Login

Umgesetzt am 03.12.2026, Details in [TECHNIK.md](../TECHNIK.md) Abschnitt 7.1. Nachgeprüft am 07.12.2026:

- Falsches Passwort: **401**, ungültige Eingabe: **400**
- Richtiges Passwort: `Set-Cookie: sysdash_token=...; HttpOnly; SameSite=lax; Max-Age=3600` (in Produktion zusätzlich `Secure`)
- `document.cookie` in der Konsole ist leer, das Token ist für JavaScript unsichtbar
- `/admin` ohne Token leitet auf `/login?reason=missing`, ein gefälschtes Token wird abgelehnt (401)
- jwt.io: Header (`alg: HS256`) und Payload (`sub`, `role`, `iat`, `exp`) sind lesbar, weil sie nur Base64url-kodiert sind. Ändert man im Payload `role`, stimmt die Signatur nicht mehr. Ohne `JWT_SECRET` lässt sich keine passende Signatur berechnen, der Server lehnt das Token ab. **Lesbar, aber nicht fälschbar.**

## CSRF

Das Login-Cookie hat `SameSite=lax`. Fremde Seiten können damit keine POST-Requests mit dem SysDash-Cookie auslösen. Die einzige Aktion mit Cookie ist `POST /api/logout`.
