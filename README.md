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

### CI-Pipeline (GitHub Actions)

`.github/workflows/ci.yml` läuft bei jedem Push und Pull Request auf `main`:

1. Job «Lint, typecheck, build»: `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`
2. Job «Docker image» (nur wenn Job 1 grün ist): Image bauen, Container starten, `/api/health` abfragen

Ergebnis im Tab **Actions** des Repos.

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
