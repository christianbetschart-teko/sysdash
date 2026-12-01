# Changelog

Chronologische Übersicht der Änderungen. Details pro Schritt stehen in der Git-History (`git log`).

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
