# Changelog

Chronologische Übersicht der Änderungen. Details pro Schritt stehen in der Git-History (`git log`).

## 17.12.2026 (Tag 8: Performance und Barrierefreiheit)

- ÖV-Abfahrten werden mit `<Suspense>` nachgeladen, die Seite wartet nicht mehr auf die Quelle (`TransportSkeleton` reserviert den Platz)
- `RefreshButton`: gemeinsamer Button für die Live-Panels, behält den Tastatur-Fokus und nennt die Quelle für Screenreader
- ÖV-Tabelle auf schmalen Bildschirmen mit der Tastatur scrollbar
- `e2e/a11y.spec.ts`: 5 Tests mit axe-core und Fokusprüfung
- Vorher/Nachher-Werte im README, Abschnitt «Qualität», inklusive Mobile-Modus
- 6 Komponententests mit Testing Library für `Tile` und `RefreshButton`
- Pipeline: `actions/upload-artifact@v6` (läuft auf Node 24, v5 noch auf dem veralteten Node 20)
- `LERNZETTEL.md`: Zeilenangaben auf den aktuellen Stand gebracht; `docs/KI-NUTZUNG.md`: Tag 7 und 8 ergänzt

## 17.12.2026 (Tag 8: Tests)

- Vitest mit 34 Unit-Tests: `getStatus` (Grenzwerte mit `it.each`), Zusammenfassung, Sortierung, Route `POST /api/systems` mit ungültiger Eingabe
- Zählung und schlimmster Status aus `Header.tsx` in reine Funktionen `countByStatus` und `worstStatus` ausgelagert (`lib/status.ts`)
- Playwright mit 2 E2E-Tests: Dashboard und Login
- Pipeline: Unit- und E2E-Tests im Job `pruefen`, bei rotem Test kein Deploy
- ÖV-Zeiten fest in Schweizer Zeitzone (der Vercel-Server läuft in UTC)

## 17.12.2026 (Deploy über die Pipeline)

- `vercel.json`: automatische Git-Deployments von Vercel ausgeschaltet (nur die Pipeline liefert aus)
- `ci.yml` durch `ci-cd.yml` ersetzt: `pruefen`, `docker`, `deploy`
- Job `deploy`: Build und Auslieferung mit der Vercel-CLI 68, danach Vergleich von `/api/health` auf der öffentlichen URL mit dem Commit-Hash
- `npm audit` (ab Schwere high) als zusätzlicher Schritt im Job `pruefen`
- `.gitignore`: alle `.env*` ausser `.env.example`
- `.vercel` von Git, Docker und ESLint ausgeschlossen

## 10.12.2026 (Tag 7: Container)

- `next.config.mjs`: `output: "standalone"` und `GIT_SHA` (Commit-Hash des Builds)
- Health-Route `GET /api/health` mit Status, Version, Uptime und Zeitstempel
- `Dockerfile` (Multi-Stage, Node 22 Alpine, läuft als Benutzer `node`, `HEALTHCHECK`) und `.dockerignore` (schliesst u. a. alle `.env*`-Dateien aus)
- README: Abschnitt «Mit Docker»
- ESLint 9 mit `eslint-config-next` (`eslint.config.mjs`), Skripte `npm run lint` und `npm run typecheck`
- TypeScript 7 (`tsc`) und TypeScript 6 (für typescript-eslint, das TS 7 noch nicht unterstützt) nebeneinander per npm-Alias
- Lint-Befund `react-hooks/set-state-in-effect` behoben: `LivePanel` und `NpmPanel` laden über eine Funktion, die den neuen Zustand zurückgibt (`fetchSourceState`, `fetchNpmState`); `setState` erst im `.then()`
- CI-Pipeline `.github/workflows/ci.yml`: Lint, Typecheck, Build, danach Docker-Image bauen und `/api/health` testen

## 07.12.2026 (Tag 6: Selbstaudit abgeschlossen)

- Audit-Skript `scripts/security-audit.mjs` (`npm run audit:security`): 21 Checks zu Eingabe, XSS, Secrets im Bundle, Zugriffsschutz und Security-Headern
- Befund vorher: keine Security-Header, `X-Powered-By: Next.js` sichtbar (16 von 21 Checks bestanden)
- Fix in `next.config.mjs`: CSP, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, HSTS, `poweredByHeader: false` (nachher 21 von 21)
- `npm audit fix`: `minimatch` 11.0.9 auf 11.0.10 (Lücke mit Schwere low), danach 0 Lücken
- Dokumentation des Selbstaudits in `docs/SECURITY-AUDIT.md`
- Eigenes System «Latency» (ms, Warnung ab 200, kritisch ab 500) in `data/systems.ts` ergänzt (Tag 2, Hands-on 7)
- Lighthouse erneut geprüft nach Login, Security-Headern und Latency: Accessibility weiterhin 100, Nachweis in `docs/` ersetzt
- `LERNZETTEL.md`: Erklärungen zu TypeScript, Union Types, `map()`, Sortierung, Web-APIs und Sicherheit mit Zeilenangaben, Bauplan für eine neue Kachel

## 03.12.2026 (Tag 6: Sicherheit)

- Einfaches JWT-Login als Übung: `POST /api/login` mit statischem Passwort-Abgleich (falsch: 401, ungültige Eingabe: 400)
- Token mit `jose` signiert (HS256, `JWT_SECRET` aus `process.env`) und als httpOnly-Cookie gesetzt
- Geschützte Seite `/admin` und Route `GET /api/me` (ohne gültiges Token: Weiterleitung bzw. 401), Logout per `POST /api/logout`
- Login-Seite `/login` mit Hinweis auf den Grund (fehlt, ungültig, abgelaufen)
- Link „Admin-Bereich“ im Dashboard, Doku in README und TECHNIK

## 01.12.2026 (Vorbereitung Zwischenstand)

- Seite wird dynamisch gerendert (`force-dynamic`), damit `npm run build` durchläuft
- Kontraste korrigiert: dunkle Schrift auf Akzent-Buttons (vorher 2.05 : 1, jetzt 8.74 : 1), Farbe `muted` aufgehellt (auf `raised` jetzt 4.98 : 1)
- Einheitliche deutsche Oberfläche (Untertitel im Header)
- API-Routen loggen Fehler der externen Quellen, nur Name und Meldung
- Serverseitige Allow-List für Systemnamen (blockiert HTML wie `<img onerror=...>`)
- Lighthouse-Nachweis aktualisiert (Accessibility 100)
- Sicherheitslücke in `cross-spawn` (über ESLint) mit `npm audit fix` behoben
- Repo in die Organisation `christianbetschart-teko` verschoben, Dozent mit Rolle Read
- Dokumentation: README, BEWERTUNG, TECHNIK, CHANGELOG, KI-NUTZUNG

## 26.11.2026 (Tag 5: Interaktiv & Logik)

- Live-Suche mit controlled Input, gefilterte Liste wird beim Rendern abgeleitet
- Formular „System hinzufügen“ mit `POST /api/systems` (Server vergibt die id, validiert die Eingaben)
- Filter- und Sortierlogik als reine Funktionen in `lib/systemLogic.ts`
- Sortier-Buttons Schwere, Name, Wert; Treffer im Titel hervorgehoben
- Generischer Helfer `sortBy<T>` mit mehreren Kriterien
- Suche und Sortierung in der URL (`?q=...&sort=...`)
- Zugnummern ohne führende Nullen (z. B. „EC 178“)

## 19.11.2026 (Tag 4: Web-APIs)

- Fehlertoleranz: letzter gültiger Wert mit Badge „veraltet“, Fehler werden geloggt
- Next.js auf 16.4.6 aktualisiert (Sicherheitslücke), Dependabot alerts aktiviert
- Dritte Quelle: ÖV-Abfahrten Luzern mit Status `ok` / `degraded` / `down`
- Kennzahlen (nächste Abfahrt, Abfahrten in 30 min, grösste Lücke) und Abfahrtstabelle
- Auto-Refresh per Polling mit Cleanup und Pause im Hintergrund

## 12.11.2026 (Tag 3: Design, UX & Barrierefreiheit)

- Status aus Grenzwerten abgeleitet (`getStatus`), Grenzwerte pro Metrik
- Kacheln aus Daten mit `map`, sortiert nach Schwere
- Kopfzeile mit Zusammenfassung per `reduce`
- Responsives Raster (1, 2, 3 Spalten)
- METAR Zürich als XML über Server-Proxy, geparst mit `DOMParser`
- OpenWeatherMap über Server-Route, Key nur auf dem Server
- Wiederverwendbares `LivePanel` mit Lade-, Leer- und Fehlerzustand und Refresh-Button
- Design-Tokens für Farben, Lighthouse Accessibility 100

## 05.11.2026 (Tag 2: Dashboard bauen)

- Projekt aus dem Template `teko-lab/sysdash-starter` erstellt
