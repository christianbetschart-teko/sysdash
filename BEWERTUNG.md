# SysDash: Abgleich mit dem Punkteraster

Quelle: `docs/WES_Bewertung.md` im Kursmaterial. Stand: 01.12.2026 (Zwischenstand, Stoff bis Tag 5).

Legende: ✅ erfüllt und überprüft, 🟡 teilweise erfüllt, ❌ nicht erfüllt, ⚪ noch nicht überprüft

## Übersicht

| Bereich | Max. | Geschätzt |
|---|---:|---:|
| A Funktionalität & Anforderungen | 32 | 32 |
| B Code-Qualität & TypeScript | 24 | 24 |
| C Daten & Robustheit | 18 | 18 |
| D Design, UX & Barrierefreiheit | 16 | 16 |
| E Prozess & Git | 10 | 10 |
| **Gesamt** | **100** | **97 bis 100** |

> **Schätzung, keine offizielle Bewertung.** Die Spanne berücksichtigt, dass die Beurteilung einzelner Kriterien (z. B. „sinnvolle Komponenten“, „konsistentes Design-System“) beim Dozenten liegt. Voraussichtliche Note: 5,85 bis 6,0, gerundet 6,0.

## A Funktionalität & Anforderungen (32)

| Kriterium | Status | Umsetzung | Überprüfung | Offen |
|---|:-:|---|---|---|
| Läuft ohne Fehler | ✅ | `npm run dev` und `npm run build` | Build grün, alle Routen erreichbar (`/` 200) | – |
| Daten per `map` | ✅ | `SystemGrid.tsx`, `LivePanel.tsx`, `TransportPanel.tsx`, `page.tsx` | Code-Review, jede Kachel aus Daten erzeugt | – |
| Status aus Schwellen abgeleitet | ✅ | `getStatus()` in `lib/status.ts`, Grenzwerte in `data/systems.ts` gemäss Übungsblatt Tag 3 | Disk 88 % ergibt Warnung, Uptime 99.9 % ergibt OK | – |
| Responsiv (1/2/3 Spalten) | ✅ | `grid-cols-1 md:grid-cols-2 xl:grid-cols-3` | DevTools bei 375, 1024 und 1440 px | – |
| Sortiert | ✅ | Standard nach Schwere (kritisch zuerst), wählbar Name und Wert, `lib/systemLogic.ts` | Disk (Warnung) steht zuoberst | – |
| Zwei Quellen angebunden | ✅ | OpenWeatherMap (JSON mit Key), METAR LSZH (XML, `DOMParser`), zusätzlich transport.opendata.ch | Live geprüft, Statuscodes 200 im Terminal | – |
| Refresh | ✅ | Button „Aktualisieren“ pro Live-Quelle, Polling alle 5 min, `AutoRefresh` alle 60 s | Klick lädt neu, Timer wird im Cleanup gestoppt | – |
| Zusätzlich | ✅ | Suche, Formular `POST /api/systems`, Filter in der URL, Treffer-Hervorhebung, generisches `sortBy<T>` | manuell getestet | – |

## B Code-Qualität & TypeScript (24)

| Kriterium | Status | Umsetzung | Überprüfung | Offen |
|---|:-:|---|---|---|
| `tsc` ohne Fehler | ✅ | `tsconfig.json` mit `"strict": true` | `npx tsc --noEmit` ohne Ausgabe | – |
| Kein `any` | ✅ | Unbekannte API-Daten als `unknown`, dann geprüft | Suche nach `any` im Code: kein Treffer | – |
| Logik als reine Funktion getrennt | ✅ | `lib/status.ts`, `lib/systemLogic.ts`, `lib/sortBy.ts`, Parser in `lib/weather.ts`, `lib/metar.ts`, `lib/transport.ts` | kein React-Import in `lib/`, 34 Unit-Tests mit Vitest, Mutationsprobe | – |
| Sinnvolle Komponenten | ✅ | `Tile`, `Header`, `SystemGrid`, `SystemForm`, `LivePanel`, `TransportPanel`, `AutoRefresh` | jede Komponente hat eine Aufgabe | – |
| Union-Typ vollständig | ✅ | `Status`, `Health`, `SortKey`, `Source`, `State`; Zuordnungen über `Record<Union, ...>` | fehlender Fall ergibt `tsc`-Fehler | – |
| Englische Bezeichner | ✅ | Code, Kommentare und Commits auf Englisch, Oberfläche auf Deutsch | Code-Review | – |

## C Daten & Robustheit (18)

| Kriterium | Status | Umsetzung | Überprüfung | Offen |
|---|:-:|---|---|---|
| Lade- & Fehlerzustand | ✅ | Union `State` in `LivePanel.tsx` (loading, error, empty, success) | Quelle absichtlich kaputt gemacht | – |
| Kein weisser Screen bei API-Fehler | ✅ | Fehler werden in jeder Schicht abgefangen, letzter Stand mit Badge „veraltet“ bzw. `degraded` | Production-Server ohne Internet gestartet: Seite lädt, alle Quellen zeigen Fehlerzustand | – |
| Defensiver Zugriff auf fehlende Felder | ✅ | Tolerant Reader in `lib/weather.ts`, `lib/metar.ts`, `lib/transport.ts`; `readCache()` prüft gespeicherte Daten | fehlender Niederschlag, METAR ohne Werte, `delay: null` beim ÖV | – |
| Timeout & Rate-Limit | ✅ | `AbortSignal.timeout`, 429 wird gesondert gemeldet | Timeout von aviationweather.gov live beobachtet: 504, Fallback greift | – |
| Ungültige Eingaben | ✅ | Serverseitige Validierung in `/api/systems` | getestet: leerer Name, Wert 500, kaputtes JSON, HTML im Namen ergeben je 400 | – |

## D Design/UX & Barrierefreiheit (16)

| Kriterium | Status | Umsetzung | Überprüfung | Offen |
|---|:-:|---|---|---|
| Lighthouse Accessibility ≥ 90 | ✅ | – | **100**, Screenshot `docs/lighthouse-accessibility.png`, erneut gemessen am 17.12.2026 (siehe README, «Qualität»), axe-core ohne Verstoss | – |
| Kontrast ≥ 4.5 : 1 | ✅ | Design-Tokens in `app/globals.css` | alle Farbpaare nachgerechnet, kleinster Wert 4.98 : 1 (siehe `TECHNIK.md`) | – |
| Status nicht nur über Farbe | ✅ | Badge mit Icon und Wort (✓ OK, ! Warnung, ✕ Kritisch), Quellenstatus als Text | Wort und Icon sind auch ohne Farbe lesbar | – |
| Konsistentes Design-System | ✅ | Farb-Tokens als einzige Farbquelle, einheitliche Kachel, Abstände und Typo-Stufen | Code-Review: keine festen Farbwerte in Komponenten | – |
| Tastatur & Fokus | ✅ | native `<button>`, `focus-visible:ring`, Labels, `aria-live`, Landmarks | Code-Review: native Buttons und Inputs, Fokusring per `focus-visible`; Tab-Reihenfolge im Browser geprüft | – |

## E Prozess & Git (10)

| Kriterium | Status | Umsetzung | Überprüfung | Offen |
|---|:-:|---|---|---|
| ≥ 6 Commits | ✅ | über 65 Commits | `git log --oneline` | – |
| Über mehrere Tage verteilt | ✅ | 05.11., 12.11., 19.11., 26.11., 01.12., 03.12., 07.12., 10.12., 17.12.2026 | `git log --date=short` | – |
| Aussagekräftige Messages | ✅ | imperativ, Englisch, ein Thema pro Commit | `git log` | – |
| Repo-Zugriff erteilt | ✅ | `falko-burghausen` als Outside Collaborator mit Rolle **Read** | GitHub Settings, Collaborators and teams | – |
| Keine Secrets im Repo | ✅ | `.env.local` ignoriert, nur `.env.example` | `git ls-files`, Suche in der gesamten History | – |

**Hinweis Least Privilege:** Bei Repositories eines persönlichen GitHub-Accounts erhalten Collaborators automatisch Schreibzugriff, eine Rolle „Read“ gibt es dort nicht. Deshalb wurde das Repo am 01.12.2026 in die eigene Organisation `christianbetschart-teko` verschoben. Dort hat der Dozent nur Lesezugriff. Die Git-History blieb dabei vollständig erhalten.

## Zusätzlich umgesetzt (über den Mindeststandard hinaus)

- Dritte Quelle (ÖV Luzern) mit Status `ok` / `degraded` / `down`
- Auto-Refresh per Polling mit Cleanup und Pause im Hintergrund
- Fehlertoleranz mit letztem gültigem Stand (Tag 4)
- Lighthouse Accessibility 100
- Generisches `sortBy<T>` mit mehreren Kriterien
- Filter und Sortierung in der URL
- 34 Unit-Tests und 6 Komponententests (Vitest, Testing Library) und 7 E2E-Tests (Playwright, 5 davon für Barrierefreiheit mit axe-core), verbindlich in der Pipeline
- Automatische Auslieferung auf Vercel nach grünen Prüfungen
- Dependabot alerts aktiv, `npm audit` ohne Befund
- Kundenwunsch Tag 5 bewusst hinterfragt (Begründung in `TECHNIK.md`, Abschnitt 9)
