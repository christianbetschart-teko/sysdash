# SysDash

Ein Monitoring-Dashboard, das den Zustand von Systemen und echten Live-Datenquellen auf einen Blick zeigt. Entstanden im Modul **Web Engineering, Services (WES)** an der TEKO Luzern, HF Informatik Systemtechnik, WS 2026/27.

Repository: https://github.com/christianbetschart-teko/sysdash

## Funktionen

- **Systemkacheln** (CPU, Memory, Disk, Temperatur, Netzwerk, Uptime) mit Status, der aus Grenzwerten **berechnet** wird (`ok`, `warn`, `crit`)
- **Kopfzeile** fasst alle Kacheln zusammen (schlimmster Gesamtstatus und Anzahl pro Status)
- **Suche, Sortierung** (Schwere, Name, Wert) und Treffer-Hervorhebung; der Zustand steht in der URL (`?q=cpu&sort=name`)
- **Formular** zum Erfassen eines neuen Systems (`POST /api/systems`, serverseitig validiert)
- **Drei Live-Quellen**
  - Wetter Luzern von OpenWeatherMap (JSON, mit API-Key, nur auf dem Server)
  - Flughafen Zürich als METAR (XML, keylos, geparst mit `DOMParser`)
  - ÖV-Abfahrten Luzern von transport.opendata.ch (JSON, keylos)
- **Lade-, Leer- und Fehlerzustände**, Refresh-Button und automatisches Neuladen
- **Fehlertoleranz:** Fällt eine Quelle aus, bleibt der letzte Stand sichtbar und wird als „veraltet“ bzw. `degraded` markiert
- **Responsiv:** 1 Spalte (375 px), 2 Spalten (1024 px), 3 Spalten (1440 px)
- **Barrierefrei:** Lighthouse Accessibility 100, Status nie nur über Farbe, tastaturbedienbar
- **JWT-Login** (Übung Tag 6): Anmeldung unter `/login`, geschützte Seite `/admin`, Token im httpOnly-Cookie

## Technologien

| Bereich | Technologie |
|---|---|
| Framework | Next.js 16 (App Router) mit React 19 |
| Sprache | TypeScript (strict) |
| Styling | Tailwind CSS 4 mit eigenen Design-Tokens |
| Laufzeit | Node.js (LTS) |

## Installation

Voraussetzung: Node.js (LTS) und Git.

```bash
git clone https://github.com/christianbetschart-teko/sysdash.git
cd sysdash
npm install
```

### API-Key für OpenWeatherMap

1. Gratis-Key erstellen: openweathermap.org, Sign up, „My API keys“
2. Die Datei `.env.example` kopieren und als `.env.local` speichern
3. Den Key eintragen:

```
OWM_API_KEY=dein_key
```

`.env.local` ist in `.gitignore` eingetragen und gelangt nie ins Repository. Ohne Key läuft das Dashboard trotzdem; die Wetter-Kacheln zeigen dann einen Fehlerzustand.

### Login (JWT)

Für das Login braucht `.env.local` zwei weitere Einträge:

```
JWT_SECRET=mindestens_32_zufaellige_zeichen
APP_PASSWORD=dein_passwort
```

Ein Secret erzeugen: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Benutzer ist fest `admin`. Fehlt eine der Variablen, antwortet `/api/login` mit 500 und einer Meldung, das Dashboard läuft normal weiter.

## Starten

```bash
npm run dev      # Entwicklungsserver auf http://localhost:3000
npm run build    # Production-Build erstellen
npm run start    # Production-Build starten
npm run lint     # ESLint (Next.js-, React- und TypeScript-Regeln)
npm run typecheck  # Typprüfung ohne Build (tsc --noEmit)
npm test         # Unit- und Komponententests mit Vitest (npm run test:watch: läuft bei jeder Änderung)
npm run test:e2e # E2E-Tests mit Playwright (einmalig vorher: npx playwright install chromium)
npm run audit:security  # Security-Selbstaudit gegen die laufende App (http://localhost:3000)
```

Das Audit-Skript nur gegen die eigene, lokal laufende App verwenden. Ergebnisse stehen in [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md).

Windows-Hinweis: In PowerShell `npm.cmd` statt `npm` verwenden, oder Git Bash nutzen.

### Mit Docker

```bash
docker build --build-arg GIT_SHA=$(git rev-parse --short HEAD) -t sysdash .
docker run --rm -p 3000:3000 --env-file .env.local sysdash
curl http://localhost:3000/api/health   # {"status":"ok","version":"<commit>",...}
```

Die Secrets aus `.env.local` kommen erst beim Start (`--env-file`) in den Container. Im Image selbst sind sie nicht enthalten, weil `.dockerignore` alle `.env*`-Dateien aus dem Build-Kontext ausschliesst.

### CI/CD-Pipeline (GitHub Actions und Vercel)

`.github/workflows/ci-cd.yml` läuft bei jedem Push und Pull Request auf `main`:

1. Job `pruefen`: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm audit`, `npm run build`, `npm run test:e2e`
2. Job `docker` (nur wenn `pruefen` grün ist): Image bauen, Container starten, `/api/health` abfragen
3. Job `deploy` (nur bei Push und wenn beide grün sind): mit der Vercel-CLI bauen, ausliefern und prüfen, ob die öffentliche URL unter `/api/health` genau diesen Commit meldet

Nötige Einstellungen in GitHub (Settings, Secrets and variables, Actions):

| Art | Name | Inhalt |
|---|---|---|
| Secret | `VERCEL_TOKEN` | Token von vercel.com/account/tokens, mit Ablaufdatum |
| Secret | `VERCEL_ORG_ID` | `orgId` aus `.vercel/project.json` |
| Secret | `VERCEL_PROJECT_ID` | `projectId` aus `.vercel/project.json` |
| Variable | `PROD_URL` | öffentliche Adresse, z. B. `https://<projekt>.vercel.app` |

Die App-Secrets (`JWT_SECRET`, `APP_PASSWORD`, `OWM_API_KEY`) liegen nur bei Vercel (Environment «Production»), nicht in GitHub.

Ergebnis im Tab **Actions** des Repos.

## Betrieb

- **Live:** https://sysdash-betschart.vercel.app
- **Deploy:** automatisch über GitHub Actions (`.github/workflows/ci-cd.yml`), nur wenn Lint, Typecheck, Unit-Tests, Audit, Build, E2E-Tests und Docker-Test grün sind. Die Git-Automatik von Vercel ist abgeschaltet (`vercel.json`).
- **Benötigte Variablen:** siehe `.env.example` (Werte liegen bei Vercel, nicht im Repo)
- **Health-Check:** `/api/health` (Status und laufender Commit)
- **Einschränkung:** Selbst erfasste Systeme werden nicht gespeichert (keine Datenbank)

## Qualität

Gemessen am 17.12.2026 mit dem Production-Build (`npm run build`, `npm run start`), Chrome im Inkognito-Fenster, Lighthouse Desktop.

| Messwert | Vorher | Nachher |
|---|---|---|
| Lighthouse Performance | 100 | 100 |
| Lighthouse Accessibility | 100 | 100 |
| LCP (grösstes Element sichtbar) | 0.2 s | 0.2 s |
| CLS (Layout-Verschiebung, Ziel höchstens 0.1) | 0 | 0 |
| Speed Index | 0.4 s | 0.2 s |
| Erste Antwort des Servers, Median aus 5 Messungen | 0.076 s | 0.024 s |
| Erste Antwort bei absichtlich 2 s langsamer ÖV-Quelle | 2.01 s | 0.01 s |
| axe-core, Dashboard bei 375 px Breite | 1 Verstoss | 0 Verstösse |

Die letzten zwei Zeilen stammen aus einer separaten Testumgebung mit simulierten Datenquellen. Lighthouse stand schon vorher auf 100, die Befunde kommen darum aus der Servermessung, aus axe-core und aus dem Tastatur-Durchgang.

**Mobile-Modus** (Live-Seite auf Vercel, nach den Verbesserungen): Performance 93, Accessibility 100, LCP 0.8 s, CLS 0, Total Blocking Time 330 ms, Speed Index 0.9 s.

**Behobene Befunde**

| Bereich | Befund | Änderung und Grund |
|---|---|---|
| Performance | Die ganze Seite wartete auf die ÖV-Abfahrten, bei einer langsamen Quelle blieb der Bildschirm leer | `<Suspense>` in `app/page.tsx`: Die Seite wird sofort geschickt, die Abfahrten folgen. `TransportSkeleton` reserviert den Platz, damit nichts verrutscht (CLS) |
| A11y | Die ÖV-Tabelle liess sich auf schmalen Bildschirmen nicht mit der Tastatur scrollen (axe: `scrollable-region-focusable`) | Der Bereich ist fokussierbar und beschriftet (`tabIndex`, `role="region"`) |
| A11y | Nach «Aktualisieren» ging der Tastatur-Fokus verloren, weil der Button `disabled` wurde | `aria-disabled` in `RefreshButton.tsx`, der Fokus bleibt auf dem Button |
| A11y | Drei Buttons hiessen für Screenreader gleich («Aktualisieren») | Der Name enthält zusätzlich die Quelle, z. B. «Aktualisieren: Wetter Luzern» |

**Tastatur-Durchgang (Dashboard):** Alle Bedienelemente sind mit Tab erreichbar, in der Reihenfolge der Anzeige und mit sichtbarem Fokus. Befund war der verlorene Fokus nach «Aktualisieren», er ist behoben.

`e2e/a11y.spec.ts` prüft Dashboard und Login (1440 und 375 px) mit axe-core sowie den Fokus nach «Aktualisieren». Der Test läuft in der Pipeline mit.

## Bedienung

| Element | Funktion |
|---|---|
| Kopfzeile | Gesamtstatus aller Systeme |
| „System hinzufügen“ | Neues System mit Name und Wert in % erfassen (Warnung ab 80 %, kritisch ab 90 %) |
| Suchfeld | Filtert die Kacheln live nach Name |
| Schwere, Name, Wert | Sortierung umschalten |
| „Aktualisieren“ | Lädt Wetter bzw. METAR sofort neu |
| „Admin-Bereich“ | Führt zur geschützten Seite `/admin`, ohne gültiges Token weiter zu `/login` |
| Badge „veraltet“ / `degraded` | Quelle nicht erreichbar, angezeigt wird der letzte gültige Stand |

Selbst erfasste Systeme leben nur im Browser-State. Nach einem Reload sind sie weg, da es noch keine Datenbank gibt (folgt im Modul Cloud Serverless).

## Projektstruktur

```
app/
  page.tsx              Startseite (Server Component)
  layout.tsx            Grundgerüst, lang="de"
  globals.css           Design-Tokens (einzige Stelle für Farben)
  api/
    weather/route.ts    Proxy zu OpenWeatherMap (Key bleibt auf dem Server)
    metar/route.ts      Proxy zu aviationweather.gov (XML)
    systems/route.ts    POST: validiert und erzeugt ein System
components/             UI-Bausteine (Tile, Header, SystemGrid, LivePanel, ...)
lib/                    Reine Logik ohne React (status, systemLogic, sortBy, Parser)
data/systems.ts         Mock-Systemdaten mit Grenzwerten
e2e/                    E2E-Tests mit Playwright (Unit- und Komponententests liegen als *.test.ts(x) neben dem Code)
docs/                   Nachweise und KI-Dokumentation
```

## Dokumentation

| Datei | Inhalt |
|---|---|
| [BEWERTUNG.md](BEWERTUNG.md) | Abgleich mit dem Punkteraster |
| [TECHNIK.md](TECHNIK.md) | Architektur und technische Entscheidungen |
| [CHANGELOG.md](CHANGELOG.md) | Änderungen chronologisch |
| [LERNZETTEL.md](LERNZETTEL.md) | Erklärungen zum eigenen Code mit Zeilenangaben, Vorbereitung Check-in |
| [docs/KI-NUTZUNG.md](docs/KI-NUTZUNG.md) | Wie KI eingesetzt und geprüft wurde |
| [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md) | Security-Selbstaudit Tag 6 mit Vorher/Nachher |
| [docs/lighthouse-accessibility.png](docs/lighthouse-accessibility.png) | Nachweis Lighthouse Accessibility 100 |
