# Lernzettel SysDash

Zum Nachschlagen beim Check-in (Open Book). Alle Zeilenangaben beziehen sich auf den Stand vom 17.12.2026.

**Inhalt**

1. [Schnellfinder: Wo steht was?](#1-schnellfinder-wo-steht-was)
2. [Architektur in einem Bild](#2-architektur-in-einem-bild)
3. [TypeScript](#3-typescript)
4. [Union Types](#4-union-types)
5. [Status ableiten](#5-status-ableiten)
6. [map(), filter(), reduce()](#6-map-filter-reduce)
7. [Sortieren und Generics](#7-sortieren-und-generics)
8. [Logik und Darstellung trennen](#8-logik-und-darstellung-trennen)
9. [React: State, Re-Render, useEffect](#9-react-state-re-render-useeffect)
10. [Formular und POST](#10-formular-und-post)
11. [Web-APIs: fetch, Lade- und Fehlerzustand](#11-web-apis-fetch-lade--und-fehlerzustand)
12. [Server-Route und API-Key](#12-server-route-und-api-key)
13. [Sicherheit](#13-sicherheit)
14. [Design und Barrierefreiheit](#14-design-und-barrierefreiheit)
15. [Git und Prozess](#15-git-und-prozess)
16. [Bauplan für den Check-in](#16-bauplan-für-den-check-in)
17. [Typische Fragen mit Antwort](#17-typische-fragen-mit-antwort)
18. [Befehle](#18-befehle)
19. [Pipeline und Deploy](#19-pipeline-und-deploy)
20. [Tests](#20-tests)

---

## 1. Schnellfinder: Wo steht was?

| Thema | Datei | Zeilen |
|---|---|---|
| Union-Typ `Status` | `lib/status.ts` | 2 |
| Grenzwerte `Limits` | `lib/status.ts` | 5 bis 10 |
| `getStatus()` (reine Funktion) | `lib/status.ts` | 13 bis 19 |
| `severity` (Record, alle Fälle erzwungen) | `lib/status.ts` | 22 bis 26 |
| `compareBySeverity()` | `lib/status.ts` | 29 bis 31 |
| Mock-Daten mit Grenzwerten | `data/systems.ts` | 13 bis 22 |
| Status ableiten mit `map()`, sortieren | `app/page.tsx` | 26 bis 28 |
| Zusammenfassung: Zählen mit `reduce()` | `lib/status.ts` | 34 bis 44 |
| Kachel: Status mit Farbe, Icon und Wort | `components/Tile.tsx` | 13 bis 17, 26 bis 28 |
| Kacheln mit `map()` rendern | `components/SystemGrid.tsx` | 99 bis 107 |
| Suche und Sortierung (State aus der URL) | `components/SystemGrid.tsx` | 43 bis 56 |
| Filter- und Sortierlogik (rein) | `lib/systemLogic.ts` | 36 bis 49 |
| Generisches `sortBy<T>` | `lib/sortBy.ts` | 19 bis 27 |
| Formular (controlled inputs) | `components/SystemForm.tsx` | 15 bis 52 |
| POST-Route mit Validierung | `app/api/systems/route.ts` | 9 bis 43 |
| Union `State` (loading, error, empty, success) | `components/LivePanel.tsx` | 58 bis 69 |
| `fetch`, `res.ok`, `try/catch`, Fallback | `components/LivePanel.tsx` | 79 bis 106 |
| Polling mit Cleanup | `components/LivePanel.tsx` | 121 bis 128 |
| Lade-, Fehler-, Leer-Anzeige | `components/LivePanel.tsx` | 152 bis 177 |
| JSON-Parser (defensiv) | `lib/weather.ts` | 24 bis 39 |
| XML-Parser mit `DOMParser` | `lib/metar.ts` | 29 bis 46 |
| Server-Route mit API-Key | `app/api/weather/route.ts` | 4 bis 32 |
| ÖV-Quelle mit `ok`/`degraded`/`down` | `lib/transport.ts` | 16 bis 19, 76 bis 95 |
| JWT signieren und prüfen | `lib/auth.ts` | 54 bis 82 |
| Login-Route mit httpOnly-Cookie | `app/api/login/route.ts` | 15 bis 58 |
| Security-Header (CSP) | `next.config.mjs` | 12 bis 47 |
| Design-Tokens (Farben) | `app/globals.css` | 5 bis 21 |
| `strict: true` | `tsconfig.json` | 11 |

---

## 2. Architektur in einem Bild

```text
Browser (Client Components)                Server (Next.js)                    Externe APIs
---------------------------                ----------------                    ------------
SystemGrid  --POST /api/systems-->         app/api/systems/route.ts
LivePanel   --GET  /api/weather-->         app/api/weather/route.ts  --Key-->  OpenWeatherMap (JSON)
LivePanel   --GET  /api/metar---->         app/api/metar/route.ts    ------->  aviationweather.gov (XML)
                                           app/page.tsx (Server Component)
                                             getTransportStatus()    ------->  transport.opendata.ch (JSON)
LoginForm   --POST /api/login---->         app/api/login/route.ts  (setzt httpOnly-Cookie)
```

| Ordner | Inhalt | React? |
|---|---|---|
| `app/` | Seiten (`page.tsx`) und API-Routen (`api/*/route.ts`) | ja (Seiten) |
| `components/` | Darstellung: Tile, Header, SystemGrid, LivePanel ... | ja |
| `lib/` | Logik als reine Funktionen: Status, Sortierung, Parser, Auth | **nein** |
| `data/` | Mock-Daten mit Typ `System` | nein |
| `scripts/` | Security-Audit (Node) | nein |

**Server Component vs. Client Component**

| | Server Component (Standard) | Client Component (`"use client"`) |
|---|---|---|
| Läuft | nur auf dem Server | im Browser (und einmal zum Vorrendern auf dem Server) |
| Darf | Daten holen, Secrets lesen (`process.env`) | `useState`, `useEffect`, Events (`onClick`) |
| Beispiel | `app/page.tsx`, `TransportPanel.tsx` | `SystemGrid.tsx`, `LivePanel.tsx`, `SystemForm.tsx` |

Faustregel: Lesen und Anzeigen auf dem Server, Interaktion und Live-Updates im Client.

---

## 3. TypeScript

**Warum TypeScript?** Fehler fallen beim Schreiben auf, nicht erst beim Benutzer. `tsc` prüft das ganze Projekt. Bei KI-Code ist der Compiler eine Kontrolle.

**`strict: true`** (`tsconfig.json`, Zeile 11): u. a. kein implizites `any`, `null`/`undefined` müssen behandelt werden.

**Kein `any`.** Stattdessen `unknown` und dann prüfen (Narrowing):

```ts
// app/api/systems/route.ts, Zeile 10 bis 20
let body: unknown;                       // was von aussen kommt, ist unbekannt
body = await req.json();
const raw = typeof body === "object" && body !== null ? (body as { title?: unknown; value?: unknown }) : {};
const title = typeof raw.title === "string" ? raw.title.trim() : "";
```

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| `any` | Typprüfung aus, alles erlaubt | verboten |
| `unknown` | Typ unbekannt, man muss zuerst prüfen | `const data: unknown = await res.json()` |
| Optionales Feld `?` | kann fehlen (`undefined`) | `limits?: Limits` (`data/systems.ts`, Zeile 10) |
| Type Guard | Funktion, die TS den Typ beweist (`d is X`) | `isSystemRow` (`SystemForm.tsx`, Zeile 7 bis 11) |
| Optional Chaining `?.` | bricht bei `undefined` ab statt zu crashen | `d.main?.temp` (`lib/weather.ts`, Zeile 28) |
| Nullish `??` | Ersatzwert bei `null`/`undefined` | `searchParams.get("q") ?? ""` (`SystemGrid.tsx`, Zeile 45) |
| `as const` | Array wird zu festen Literal-Typen | `SORT_KEYS` (`lib/systemLogic.ts`, Zeile 15) |
| Typ aus Wert ableiten | Liste und Typ bleiben gleich | `type SortKey = (typeof SORT_KEYS)[number]` (Zeile 16) |

**Typisierte Props:** `Tile` bekommt `TileProps` (`components/Tile.tsx`, Zeile 4 bis 9). Fehlt ein Prop oder hat er den falschen Typ, meldet der Editor sofort einen Fehler.

---

## 4. Union Types

Ein Union-Typ ist eine **feste Auswahl** an Möglichkeiten. Alles andere ist ein Typfehler.

```ts
// lib/status.ts, Zeile 2
export type Status = "ok" | "warn" | "crit";
```

**Alle Unions im Projekt**

| Typ | Werte | Datei, Zeile |
|---|---|---|
| `Status` | `ok`, `warn`, `crit` | `lib/status.ts`, 2 |
| `Source` | `metar`, `weather` | `components/LivePanel.tsx`, 9 |
| `State` | `loading`, `error`, `empty`, `success` | `components/LivePanel.tsx`, 58 bis 69 |
| `Health` | `ok`, `degraded`, `down` | `lib/transport.ts`, 4 |
| `TransportResult` | je nach `health` andere Felder | `lib/transport.ts`, 16 bis 19 |
| `TokenCheck` | `{ ok: true, ... }` oder `{ ok: false, reason }` | `lib/auth.ts`, 11 bis 13 |
| `TokenProblem` | `missing`, `invalid`, `expired`, `no-secret` | `lib/auth.ts`, 15 |
| `SortKey` | `severity`, `name`, `value` | `lib/systemLogic.ts`, 16 |
| `Direction` | `asc`, `desc` | `lib/sortBy.ts`, 3 |

### Vollständig behandeln mit `Record<Union, ...>`

`Record<Status, X>` heisst: ein Objekt mit **genau einem Eintrag pro Status**. Fehlt einer, meldet `tsc` einen Fehler.

```ts
// components/Tile.tsx, Zeile 13 bis 17
const statusStyle: Record<Status, { label: string; icon: string; badge: string; card: string }> = {
  ok:   { label: "OK",       icon: "✓", ... },
  warn: { label: "Warnung",  icon: "!", ... },
  crit: { label: "Kritisch", icon: "✕", ... },
};
```

Weitere Stellen: `severity` (`lib/status.ts`, 22), `overallText` und `overallStyle` (`Header.tsx`, 7 und 13), `loaders` (`LivePanel.tsx`, 14), `healthStyle` (`TransportPanel.tsx`, 6), `SORT_LABELS` (`SystemGrid.tsx`, 21), `sortCriteria` (`systemLogic.ts`, 30), `tokenProblemText` (`auth.ts`, 18).

**Beweis, dass es funktioniert** (am 07.12. getestet): Erweitert man `Source` um `"iss"`, meldet `tsc` sofort:

```text
components/LivePanel.tsx(14,7): error TS2741: Property 'iss' is missing in type ... 'Record<Source, ...>'
```

TypeScript zwingt einen also, den neuen Fall zu behandeln.

### Discriminated Union (Union mit Kennfeld)

Jede Variante hat ein gemeinsames Feld (`kind`), das sagt, welche Variante es ist. Nur die passende Variante hat die passenden Felder.

```ts
// components/LivePanel.tsx, Zeile 58 bis 69
type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "empty" }
  | { kind: "success"; tiles: MetricTile[]; fetchedAt: number; stale: boolean; ... };
```

Nach `if (state.kind === "error")` weiss TypeScript, dass `state.message` existiert. Bei `loading` gibt es keine `message`. So kann man nicht aus Versehen auf Daten zugreifen, die es noch gar nicht gibt.

### Alternative: `never`-Check (Stretch Tag 3)

Mit `switch` statt `Record` sichert man so ab:

```ts
function label(s: Status): string {
  switch (s) {
    case "ok": return "OK";
    case "warn": return "Warnung";
    case "crit": return "Kritisch";
    default: {
      const unreachable: never = s; // Fehler, sobald ein Fall fehlt
      return unreachable;
    }
  }
}
```

`Record<Status, ...>` erreicht dasselbe kürzer, darum verwendet SysDash `Record`.

---

## 5. Status ableiten

**Ableiten statt speichern:** Der Status steht nirgends als Text in den Daten. Er wird bei jedem Rendern aus `value` und `limits` **berechnet**. Ändert sich der Wert, stimmt der Status automatisch.

```ts
// lib/status.ts, Zeile 13 bis 19
export function getStatus(value: number, l: Limits = {}): Status {
  if (l.critLow  !== undefined && value <= l.critLow)  return "crit";
  if (l.critHigh !== undefined && value >= l.critHigh) return "crit";
  if (l.warnLow  !== undefined && value <= l.warnLow)  return "warn";
  if (l.warnHigh !== undefined && value >= l.warnHigh) return "warn";
  return "ok";
}
```

- Zuerst `crit`, dann `warn`: Der schlimmere Zustand gewinnt.
- Nicht gesetzte Grenzen (`undefined`) werden übersprungen. So deckt **eine** Funktion "nur oben" (CPU), "nur unten" (Uptime) und "beidseitig" (Temperatur) ab.
- **Rein:** gleiche Eingabe ergibt immer die gleiche Ausgabe, keine Seiteneffekte. Darum testbar (Tag 8).

**Grenzwerte** (`data/systems.ts`, Zeile 14 bis 21)

| System | critLow | warnLow | warnHigh | critHigh |
|---|---|---|---|---|
| CPU Load (%) | | | 75 | 90 |
| Memory (%) | | | 80 | 95 |
| Disk (%) | | | 80 | 95 |
| Temperature (°C) | 5 | 10 | 65 | 80 |
| Network (MB/s) | | | 90 | 100 |
| Uptime (%) | 99.0 | 99.5 | | |
| Latency (ms), selbst ergänzt | | | 200 | 500 |

**Wo wird abgeleitet?**
- Mock-Systeme: `app/page.tsx`, Zeile 27
- Live-Kacheln: `components/LivePanel.tsx`, Zeile 173
- ÖV-Kennzahlen: `components/TransportPanel.tsx`, Zeilen 56, 62, 68
- Formular-Systeme: auf dem Server, `app/api/systems/route.ts`, Zeile 39

---

## 6. map(), filter(), reduce()

Alle drei erzeugen ein **neues** Ergebnis und verändern das Original nicht.

| Methode | Macht | Rückgabe |
|---|---|---|
| `map` | jedes Element umwandeln | neues Array, gleich lang |
| `filter` | Elemente behalten, die eine Bedingung erfüllen | neues Array, gleich lang oder kürzer |
| `reduce` | alle Elemente zu **einem** Wert zusammenfassen | ein Wert (Zahl, Objekt ...) |

**`map` für Daten** (`app/page.tsx`, Zeile 26 bis 28): jedes System bekommt seinen Status.

```ts
const rows = systems
  .map((s) => ({ ...s, status: getStatus(s.value, s.limits) }))   // Kopie + neues Feld
  .sort((a, b) => compareBySeverity(a.status, b.status));
```

**`map` für JSX** (`components/SystemGrid.tsx`, Zeile 99 bis 107): aus jedem Datensatz eine Kachel.

```tsx
{visible.map((s) => (
  <Tile key={s.id} title={...} value={s.value} unit={s.unit} status={s.status} />
))}
```

**Warum `key`?** React erkennt damit, welche Kachel welche ist, wenn sich die Liste ändert (filtern, sortieren, hinzufügen). Immer eine **stabile id**, nie den Index: Beim Sortieren würde der Index zur falschen Kachel gehören.

**`reduce`** (`lib/status.ts`, Zeile 34 bis 44): `countByStatus` zählt die Status, `worstStatus` findet den schlimmsten. `Header.tsx` (Zeile 20 bis 21) ruft beide nur auf.

```ts
return statuses.reduce<Record<Status, number>>(
  (acc, s) => ({ ...acc, [s]: acc[s] + 1 }),   // jedes Mal ein neues Objekt
  { ok: 0, warn: 0, crit: 0 },                 // Startwert
);
```

**`filter`** (`lib/systemLogic.ts`, Zeile 39): Suche nach Name, Gross- und Kleinschreibung egal.

---

## 7. Sortieren und Generics

**Grundsatz: nie das Original verändern.** `Array.sort()` sortiert **in place**. Darum zuerst kopieren:

```ts
return [...items].sort(...);   // lib/sortBy.ts, Zeile 20
```

Warum? React erkennt Änderungen an einer neuen Referenz. Wird das Original verändert, sieht React keine Änderung, und andere Stellen, die dieselbe Liste nutzen, bekommen plötzlich eine andere Reihenfolge.

**Vergleichsfunktion:** `sort((a, b) => ...)` erwartet eine Zahl: negativ heisst `a` zuerst, positiv heisst `b` zuerst, `0` heisst gleich.

```ts
// lib/status.ts, Zeile 29 bis 31: kritisch zuerst
export function compareBySeverity(a: Status, b: Status): number {
  return severity[b] - severity[a];   // crit=2, warn=1, ok=0
}
```

**Generics: ein Sortierer für jeden Typ** (`lib/sortBy.ts`, Zeile 19 bis 27)

```ts
export function sortBy<T>(items: readonly T[], ...criteria: Criterion<T>[]): T[] {
  return [...items].sort((a, b) => {
    for (const { by, dir = "asc" } of criteria) {
      const result = compareValues(by(a), by(b));
      if (result !== 0) return dir === "asc" ? result : -result;
    }
    return 0;
  });
}
```

- `<T>` ist ein **Platzhalter** für einen Typ. Beim Aufruf setzt TypeScript ihn selbst ein: Bei Systemen ist `T = SystemRow`, bei Abfahrten `T = Departure`.
- Dieselbe Funktion sortiert Systeme (`lib/systemLogic.ts`, Zeile 43) **und** Abfahrten (`lib/transport.ts`, Zeile 72).
- `readonly T[]`: Die Funktion verspricht, die Eingabe nicht zu verändern.
- Mehrere Kriterien: Ist das erste gleich, entscheidet das nächste (Tie-Breaker nach Titel, `lib/systemLogic.ts`, Zeile 27 und 31).
- `compareValues` (Zeile 11 bis 15): Zahlen werden subtrahiert, Texte mit `localeCompare("de-CH", { numeric: true })`, damit "Server 2" vor "Server 10" kommt.

**Sortierkriterien pro Taste** (`lib/systemLogic.ts`, Zeile 30 bis 34)

| SortKey | Kriterium |
|---|---|
| `severity` | Schwere absteigend, dann Titel |
| `name` | Titel aufsteigend |
| `value` | Wert absteigend, dann Titel |

**Warum wird in `page.tsx` schon sortiert und in `SystemGrid` nochmals?** `page.tsx` liefert eine sinnvolle Grundreihenfolge (Server). `SystemGrid` sortiert nach der Wahl des Benutzers und schliesst selbst erfasste Systeme mit ein. Die zweite Sortierung entscheidet, was man sieht.

---

## 8. Logik und Darstellung trennen

**Reine Funktion:** gleiche Eingabe ergibt immer die gleiche Ausgabe, keine Seiteneffekte (kein `fetch`, kein State, keine Änderung der Eingabe, kein DOM).

| Logik (rein, in `lib/`) | Darstellung (React, in `components/`) |
|---|---|
| `getStatus`, `compareBySeverity` | `Tile`, `Header` |
| `filterSystems`, `sortSystems`, `visibleSystems`, `parseSortKey`, `buildSearch`, `splitMatch` | `SystemGrid` hält nur `query` und `sortKey` und ruft auf |
| `parseWeather`, `parseMetar`, `readBoard`, `summarize` | `LivePanel`, `TransportPanel` |
| `parseCredentials`, `credentialsMatch` | `LoginForm` |

```ts
// components/SystemGrid.tsx, Zeile 55 bis 56: die Komponente entscheidet nichts selbst
const all = [...rows, ...added];
const visible = visibleSystems(all, query, sortKey);
```

**Vorteile:** testbar ohne Browser (Vitest, Tag 8), wiederverwendbar, verständlich, und die UI bleibt schlank.

---

## 9. React: State, Re-Render, useEffect

**`UI = f(State)`**: Man ändert nie das DOM selbst. Man ändert den State (`setX`), React rendert neu.

**Ableiten statt speichern:** Was sich aus vorhandenem State berechnen lässt, ist **kein eigener State**. Die gefilterte Liste `visible` wird bei jedem Rendern berechnet (`SystemGrid.tsx`, Zeile 56). Mit einem zweiten State `filtered` würden zwei Quellen auseinanderlaufen: Ein neu hinzugefügtes System würde in der Suche fehlen.

**State in SysDash**

| State | Wo | Wofür |
|---|---|---|
| `added` | `SystemGrid.tsx`, 40 | per Formular erfasste Systeme |
| `query`, `sortKey` | aus der URL, `SystemGrid.tsx`, 45 bis 46 | Suche und Sortierung |
| `title`, `value`, `busy`, `error` | `SystemForm.tsx`, 15 bis 19 | Formular |
| `state` (Union) | `LivePanel.tsx`, 77 | Lade-, Fehler-, Leer-, Erfolgszustand |

**Suche und Sortierung in der URL** (Stretch Tag 5): `?q=cpu&sort=name`. Die URL ist die einzige Quelle. `parseSortKey` (`systemLogic.ts`, 53 bis 55) akzeptiert nur bekannte Werte, alles andere wird zum Standard. Geschrieben wird mit `window.history.replaceState` (`SystemGrid.tsx`, 52): kein Server-Aufruf, und die Zurück-Taste füllt sich beim Tippen nicht. Next.js synchronisiert `useSearchParams` damit; `router.replace` aus der Folie ginge auch, würde aber einen Server-Roundtrip auslösen.

**Was löst einen Re-Render aus? (Tag 5, Hands-on 3)**

| Fall | Rendert neu? | Warum |
|---|---|---|
| A: Tippen ins Suchfeld | ja | `query` ändert sich (URL), die Komponente rendert mit neuem Wert |
| B: Sortier-Button klicken | ja | `sortKey` ändert sich |
| C: Kachel, deren Daten gleich bleiben | ja, die Funktion läuft mit | Kinder rendern mit, wenn der Elternteil rendert. React ändert im DOM aber nur, was sich wirklich unterscheidet |

Rendern ist **nicht** Neuladen: kein weisser Blitz, Scroll-Position und State bleiben.

**Regeln für Hooks:** nur ganz oben in der Komponente aufrufen, nie in `if` oder Schleifen.

**`useEffect` mit Cleanup** (`LivePanel.tsx`, Zeile 121 bis 128)

```ts
useEffect(() => {
  load();
  const id = setInterval(() => {
    if (document.visibilityState === "visible") load();   // Pause im Hintergrund-Tab
  }, refreshMs);
  return () => clearInterval(id);   // Cleanup: sonst laufen beim Verlassen mehrere Timer weiter
}, [load, refreshMs]);
```

`AutoRefresh.tsx` (Zeile 11 bis 16) macht dasselbe für Server-Daten mit `router.refresh()`.

---

## 10. Formular und POST

**Ablauf** (Client, Server, Client)

1. Controlled Inputs: `value={title}` und `onChange` (`SystemForm.tsx`, 61 bis 87)
2. `onSubmit`: `e.preventDefault()` verhindert den Reload (Zeile 22)
3. `fetch("/api/systems", { method: "POST", body: JSON.stringify(...) })` (Zeile 27 bis 32)
4. Server prüft und vergibt die `id` (`app/api/systems/route.ts`)
5. Antwort mit `isSystemRow` prüfen (Zeile 42), dann `onCreated(data)` hängt es an den State (Zeile 44)

**Server-Validierung** (`app/api/systems/route.ts`)

| Prüfung | Zeile | Antwort |
|---|---|---|
| Kein gültiges JSON | 11 bis 15 | 400 |
| Name 2 bis 40 Zeichen | 22 bis 24 | 400 |
| Nur erlaubte Zeichen (Allow-List, blockiert `<img ...>`) | 26 bis 28 | 400 |
| Wert ist Zahl von 0 bis 100 | 29 bis 31 | 400 |
| Alles gut | 34 bis 42 | **201 Created** mit `id` vom Server |

**Warum auf dem Server, wenn das Formular schon `required`/`min`/`max` hat?** Client-Prüfung ist Komfort und lässt sich umgehen (Konsole, `curl`). Nur die Server-Prüfung schützt.

**Warum vergibt der Server die `id`?** Der Client darf nicht bestimmen, welche id ein Eintrag bekommt (Vertrauen, Eindeutigkeit, später Datenbank).

**Nach dem Reload weg?** Ja, das ist so gewollt: keine Datenbank, Client-State ist flüchtig. Die Datenbank kommt in Cloud Serverless.

---

## 11. Web-APIs: fetch, Lade- und Fehlerzustand

**Ablauf beim Laden** (`components/LivePanel.tsx`, Funktion `fetchSourceState`, Zeile 79 bis 106)

```ts
try {
  const res = await fetch(`/api/${source}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Serverfehler (${res.status})`);   // fetch wirft bei 404/500 NICHT
  const { tiles } = await loaders[source](res);
  if (tiles.length === 0) return fallback(...) ?? { kind: "empty" };
  return { kind: "success", ... };
} catch (e) {
  console.error(...);                                             // 1) loggen
  // 2) letzten guten Wert zeigen ("veraltet") oder Fehlerzustand
}
```

| Begriff | Erklärung |
|---|---|
| Promise | Platzhalter für ein späteres Ergebnis: pending, dann fulfilled oder rejected |
| `async`/`await` | wartet auf das Promise, ohne den Browser zu blockieren |
| `res.ok` | `true` nur bei Status 200 bis 299. **`fetch` wirft bei 404 oder 500 nicht**, darum selbst prüfen |
| `try/catch` | fängt Netzwerkfehler, Timeouts und kaputtes JSON |
| Tolerant Reader | nur die benötigten Felder lesen, alles als optional behandeln, unbekannte Felder ignorieren |

**Die vier Zustände** (`LivePanel.tsx`, Zeile 152 bis 177)

| Zustand | Anzeige |
|---|---|
| `loading` | "Daten werden geladen..." |
| `error` | rote Meldung mit `role="alert"` |
| `empty` | "Keine aktuellen Messwerte verfügbar." |
| `success` | Kacheln, bei `stale: true` mit Badge "veraltet" |

**Kein weisser Screen, weil:**
- jede Quelle ihren eigenen Fehlerzustand hat und die anderen Bereiche weiterlaufen
- alle Fehler gefangen werden (`try/catch` in Client und Server-Route)
- Parser bei kaputten Daten `null` oder `undefined` zurückgeben statt zu werfen
- der letzte gute Wert aus `localStorage` angezeigt wird (Graceful Degradation, Zeile 80 bis 84)

**Defensiver Zugriff**

```ts
// lib/weather.ts, Zeile 12 bis 14: nur echte Zahlen akzeptieren
function num(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}
// Zeile 28: fehlt "main", gibt es undefined statt eines Absturzes
const temp = num(d.main?.temp);
```

Fehlende Werte werden in `weatherToTiles` übersprungen (Zeile 42 bis 57): Eine unvollständige Antwort zeigt einfach weniger Kacheln.

**JSON vs. XML**
- JSON: `await res.json()` (`LivePanel.tsx`, Zeile 21)
- XML: `await res.text()`, dann `new DOMParser().parseFromString(xml, "application/xml")` (`lib/metar.ts`, Zeile 30). Kaputtes XML erkennt man an `parsererror` (Zeile 31).

**Status pro Quelle** (`lib/transport.ts`, Zeile 16 bis 19, 76 bis 95)

| Health | Bedeutung |
|---|---|
| `ok` | frische Daten |
| `degraded` | Quelle ausgefallen, letzter Stand wird gezeigt |
| `down` | Quelle ausgefallen und kein alter Stand vorhanden |

**Weitere Absicherung:** Timeout mit `AbortSignal.timeout(8000)` (`app/api/weather/route.ts`, Zeile 17), Rate-Limit 429 wird weitergereicht (Zeile 21).

---

## 12. Server-Route und API-Key

**Problem:** Alles, was im Browser landet, ist öffentlich lesbar (Network-Tab, Sources). `NEXT_PUBLIC_...` wird ins Browser-Bundle kompiliert.

**Lösung:** Eine eigene **Server-Route als Proxy**. Der Browser ruft nur `/api/weather` auf, der Server hängt den Key an.

```ts
// app/api/weather/route.ts
const key = process.env.OWM_API_KEY;              // Zeile 5: nur auf dem Server, ohne NEXT_PUBLIC
if (!key) return Response.json({ error: "API key missing on server" }, { status: 500 });
const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
if (!res.ok) return Response.json({ error: ... }, { status: 502 });   // Bad Gateway
```

| Status | Bedeutung in SysDash |
|---|---|
| 200 | alles gut |
| 201 | erstellt (`POST /api/systems`) |
| 400 | ungültige Eingabe |
| 401 | nicht angemeldet oder falsches Passwort |
| 429 | zu viele Anfragen (Rate-Limit der Quelle) |
| 500 | Server falsch konfiguriert (z. B. Key fehlt) |
| 502 | Quelle hat einen Fehler geliefert |
| 504 | Quelle nicht erreichbar oder Timeout |

**Weitere Vorteile der Server-Route:** kein CORS-Problem (METAR), eine Stelle für Fehlerbehandlung und Logging, Vorbereitung auf Cloud Serverless.

**Key-Verwaltung:** `.env.local` (in `.gitignore`), im Repo nur `.env.example` mit leeren Platzhaltern. Ein Key, der je im Browser oder im Repo war, gilt als verbrannt und muss neu erstellt werden.

---

## 13. Sicherheit

**OWASP Top 10 in SysDash**

| Nr. | Thema | Umsetzung in SysDash |
|---|---|---|
| A01 | Broken Access Control | `/admin` und `/api/me` prüfen das JWT bei **jeder** Anfrage auf dem Server |
| A02 | Cryptographic Failures | JWT mit HS256 signiert, Secret nur in `process.env` |
| A03 | Injection (inkl. XSS) | React escaped `{wert}`, Server-Validierung mit Allow-List, kein `dangerouslySetInnerHTML` |
| A05 | Security Misconfiguration | Security-Header in `next.config.mjs`, `poweredByHeader: false`, Key nicht im Frontend |
| A06 | Outdated Components | `npm audit` ohne Befund, Dependabot aktiv, Next.js 16.4.6 |
| A07 | Auth Failures | Token im httpOnly-Cookie, Ablauf nach 1 Stunde, gleiche Meldung bei falschem Benutzer oder Passwort |
| A09 | Logging | `console.error` in allen `catch`-Blöcken, ohne Secrets |
| A10 | SSRF | Routen holen nur feste URLs, nie eine URL vom Client |

**XSS:** Fremder JavaScript-Code läuft im Browser anderer Benutzer, weil eine Eingabe als HTML statt als Text ausgegeben wird. React schützt automatisch: `{query}` wird als Text eingefügt (Output-Encoding). Lücken entstehen nur über `dangerouslySetInnerHTML`, `.innerHTML` oder `href` mit `javascript:`. Die Treffer-Hervorhebung (`SystemGrid.tsx`, Zeile 24 bis 36) zerlegt den Text mit `splitMatch` und rendert die Teile als JSX, ganz ohne HTML-String.

**JWT** (`lib/auth.ts`)
- Aufbau: `Header.Payload.Signatur`, jeweils Base64url
- Header und Payload sind **lesbar** (jwt.io), darum nie ein Geheimnis ins Payload
- Signatur = HMAC-SHA256 über Header und Payload mit `JWT_SECRET`. Wer das Payload ändert, hat keine passende Signatur mehr
- `verifyJwt` (Zeile 66 bis 82) akzeptiert nur `HS256` (Zeile 73), sonst ginge ein Token mit `alg: none` durch
- `verifyJwt` wirft nie, sondern gibt die Union `TokenCheck` zurück

**Cookie-Flags** (`app/api/login/route.ts`, Zeile 48 bis 54)

| Flag | Schützt vor |
|---|---|
| `httpOnly` | XSS: JavaScript kann das Token nicht lesen (`document.cookie` ist leer) |
| `secure` | Mitlesen: nur über HTTPS (in Produktion) |
| `sameSite: "lax"` | CSRF: fremde Seiten können keine POST-Anfragen mit dem Cookie auslösen |
| `maxAge: 3600` | Token läuft nach 1 Stunde ab |

**Warum nicht `localStorage`?** Jede XSS-Lücke kann `localStorage` auslesen. In SysDash liegen dort nur die letzten Wetterwerte, nichts Geheimes.

**Session vs. JWT:** Bei einer Session speichert der Server den Zustand, Logout ist sofort wirksam. Ein JWT ist zustandslos (nur Signatur prüfen), aber schwer zu widerrufen, es gilt bis `exp`.

**Security-Header** (`next.config.mjs`): CSP erlaubt Skripte, Styles und Requests nur von der eigenen Origin, `frame-ancestors 'none'` verhindert Einbetten (Clickjacking). Nachweis: `npm run audit:security`, vorher 16 von 21, nachher 21 von 21 (`docs/SECURITY-AUDIT.md`).

**Passwörter in echten Apps:** nie Klartext, sondern mit bcrypt oder argon2 und Salt hashen. Auth nicht selbst bauen (Auth.js, Clerk, Entra ID). Das statische Passwort in SysDash ist nur eine Übung.

---

## 14. Design und Barrierefreiheit

- **Design-Tokens** (`app/globals.css`, Zeile 5 bis 21): alle Farben an einer Stelle. Komponenten nutzen nur `bg-surface`, `text-fg`, `text-ok`, `bg-crit-soft` usw.
- **Status nie nur über Farbe:** Badge mit Icon und Wort ("✓ OK", "! Warnung", "✕ Kritisch") (`Tile.tsx`, Zeile 26 bis 28). Kritisch zusätzlich mit Rahmen und Ring. Grund: etwa 8 % der Männer haben eine Rot-Grün-Schwäche.
- **Kontrast mindestens 4.5 : 1**, z. B. Akzent-Button mit dunkler Schrift (8.74 : 1).
- **Tastatur:** echte `<button>`- und `<input>`-Elemente, sichtbarer Fokus mit `focus-visible:ring-2`.
- **Semantik:** `<main>`, `<header>`, `<nav>`, `<section aria-labelledby>`, Überschriften-Hierarchie h1, h2, h3, `<label htmlFor>` für jedes Feld.
- **Screenreader:** `aria-live="polite"` für wechselnde Inhalte, `role="alert"` für Fehler, `aria-pressed` für die Sortier-Buttons, `aria-hidden` für die Icons.
- **Responsiv:** `grid-cols-1 md:grid-cols-2 xl:grid-cols-3`. Ohne Präfix gilt mobil, `md:` ab 768 px, `xl:` ab 1280 px. Geprüft: 375 px ergibt 1 Spalte, 1024 px 2, 1440 px 3.
- **Lighthouse Accessibility:** 100 (Nachweis `docs/lighthouse-accessibility.png`, 07.12.2026).

---

## 15. Git und Prozess

- Kleine Commits, Messages auf Englisch im Imperativ ("Add ...", "Fix ...", "Update ...")
- Commits über mehrere echte Tage verteilt, nichts rückdatiert
- `.gitignore`: `node_modules/`, `.next/`, `.env*` bleiben draussen. `package-lock.json` wird committet, weil es exakte Versionen festlegt
- Dozent hat nur **Read** (Least Privilege): Repo in der Organisation `christianbetschart-teko`
- KI-Nutzung offen dokumentiert in `docs/KI-NUTZUNG.md`

---

## 16. Bauplan für den Check-in

Aufgabe (laut Bewertung): Eine unbekannte API ohne Key anbinden, Wert X lesen, sinnvoll darstellen, Fehler sauber behandeln.

**Punkte**

| Bereich | Punkte |
|---|---:|
| Kachel zeigt richtige Daten (Hauptwert 15, abgeleiteter Wert 10) | 25 |
| Status korrekt abgeleitet, als reine Funktion | 15 |
| Abruf über eigene Server-Route | 15 |
| Lade- und Fehlerzustand, kein weisser Screen | 15 |
| Typsicher, kein `any` | 5 |
| `CHECKIN.md` passend zum eigenen Code | 20 |
| Commits im Zeitfenster | 5 |

**Schnellster Weg: bestehendes `LivePanel` erweitern.** Lade-, Fehler-, Leerzustand, Refresh-Button und Polling gibt es dort schon. Am 07.12. mit der ISS-API getestet, `tsc` ohne Fehler.

**Schritt 1: Server-Route** `app/api/<name>/route.ts` (der Ordnername muss gleich heissen wie die neue `Source`)

```ts
// Server route (proxy): the browser only talks to /api/iss, never to the foreign API.
const ISS_URL = "https://api.wheretheiss.at/v1/satellites/25544";

export async function GET() {
  try {
    const res = await fetch(ISS_URL, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      const status = res.status === 429 ? 429 : 502;
      return Response.json({ error: `Upstream error ${res.status}` }, { status });
    }
    const data: unknown = await res.json();
    return Response.json(data);
  } catch (e) {
    console.error("[api/iss] upstream unreachable:", e instanceof Error ? `${e.name}: ${e.message}` : e);
    return Response.json({ error: "Upstream unreachable" }, { status: 504 });
  }
}
```

Testen: `http://localhost:3000/api/iss` im Browser öffnen. Commit.

**Schritt 2: Parser, abgeleiteter Wert und Kacheln** `lib/<name>.ts` (reine Funktionen)

```ts
import type { MetricTile } from "@/lib/metar";

export type Iss = {
  velocityKmh?: number;
  altitudeKm?: number;
};

function num(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

// Tolerant reader: only the fields we need, everything optional.
export function parseIss(json: unknown): Iss | null {
  if (typeof json !== "object" || json === null) return null;
  const d = json as { velocity?: unknown; altitude?: unknown };
  return { velocityKmh: num(d.velocity), altitudeKm: num(d.altitude) };
}

// Derived value as a pure function: km/h -> km/s, rounded to 2 decimals.
export function toKmPerSecond(kmh: number): number {
  return Math.round((kmh / 3600) * 100) / 100;
}

// Missing values are skipped, so a partial response still renders.
export function issToTiles(i: Iss): MetricTile[] {
  const tiles: MetricTile[] = [];
  if (i.altitudeKm !== undefined)
    tiles.push({ id: "iss-alt", title: "ISS Höhe", value: Math.round(i.altitudeKm), unit: "km",
      limits: { critLow: 370, warnLow: 390 } });
  if (i.velocityKmh !== undefined)
    tiles.push({ id: "iss-speed", title: "ISS Geschwindigkeit", value: toKmPerSecond(i.velocityKmh), unit: "km/s" });
  return tiles;
}
```

Den Status leitet `LivePanel` mit `getStatus(t.value, t.limits)` ab (Zeile 173). Die Grenzwerte (`limits`) bestimmen, ab wann `warn` oder `crit` gilt. Verlangt die Aufgabe eine eigene Status-Funktion, z. B.:

```ts
import { getStatus, type Status } from "@/lib/status";
export function getAltitudeStatus(altitudeKm: number): Status {
  return getStatus(altitudeKm, { critLow: 370, warnLow: 390 });
}
```

Commit.

**Schritt 3: `LivePanel` erweitern** (`components/LivePanel.tsx`)

1. Zeile 10: `export type Source = "metar" | "weather" | "iss";`
2. `tsc` meldet jetzt einen Fehler in Zeile 15: Im `Record<Source, ...>` fehlt `iss`. **Genau das ist die Union-Vollständigkeit.**
3. Import ergänzen: `import { parseIss, issToTiles } from "@/lib/iss";`
4. In `loaders` (nach `weather`) ergänzen:

```ts
  iss: async (res) => {
    const i = parseIss(await res.json()); // JSON
    return { tiles: i ? issToTiles(i) : [] };
  },
```

**Schritt 4: In die Seite einbauen** (`app/page.tsx`, nach Zeile 64)

```tsx
<LivePanel title="ISS (wheretheiss.at)" source="iss" refreshMs={30_000} />
```

**Schritt 5: Prüfen**

- `npx tsc --noEmit` ohne Fehler
- Seite lädt, Kacheln mit Wert, Einheit und Status sichtbar
- Fehlerfall: URL in der Route kaputt machen (z. B. `/satellites/99999`), Seite neu laden: Fehlerzustand oder "veraltet", **kein weisser Screen**. Danach URL zurückstellen
- Kein `any`: `git grep -nw any -- lib app components` darf nur den Kommentar in `lib/sortBy.ts`, Zeile 1 zeigen
- Commit und **push vor Ende der 60 Minuten**

**Andere Datenform?**

| Fall | Anpassung |
|---|---|
| Wert in einem Unterobjekt | `num(d.current?.temperature_2m)` (Optional Chaining) |
| Wert in einer Liste | `Array.isArray(d.features) ? d.features : []`, dann z. B. erstes Element, `length` oder `reduce` für Summe oder Maximum |
| Antwort ist XML | `await res.text()` und `DOMParser` wie in `lib/metar.ts` |
| Wert ist ein String ("12.5") | `parseFloat(text)` und `Number.isFinite()` prüfen |
| Zeitstempel | Sekunden mal 1000 für `new Date(...)` |

**Vorlage zum Ausfüllen einer Antwort in `CHECKIN.md`**

````markdown
## Frage 1: <Frage>

In `lib/iss.ts`, Zeile 20 bis 22, berechne ich den abgeleiteten Wert:

```ts
export function toKmPerSecond(kmh: number): number {
  return Math.round((kmh / 3600) * 100) / 100;
}
```

Das ist eine reine Funktion: gleiche Eingabe, gleiche Ausgabe, keine Seiteneffekte. Darum ...
````

Muster: **Wo** (Datei und Zeilen), **Code-Zitat**, **Warum** (Begriff aus dem Kurs).

---

## 17. Typische Fragen mit Antwort

**Wo leitest du den Status ab, und warum speicherst du ihn nicht?**
In `getStatus` (`lib/status.ts`, 13 bis 19) aus Wert und Grenzwerten. Gespeichert würde er veralten, sobald sich der Wert ändert. Abgeleitet stimmt er immer.

**Was ist eine reine Funktion?**
Gleiche Eingabe ergibt immer gleiche Ausgabe, keine Seiteneffekte. Beispiel `getStatus`, `sortBy`, `parseWeather`. Vorteil: testbar und wiederverwendbar.

**Was ist ein Union Type, und wie stellst du sicher, dass alle Fälle behandelt sind?**
Eine feste Auswahl, z. B. `"ok" | "warn" | "crit"`. Mit `Record<Status, ...>` muss jeder Fall einen Eintrag haben, sonst meldet `tsc` einen Fehler (Beispiel `Tile.tsx`, 13 bis 17).

**Warum kein `any`?**
`any` schaltet die Typprüfung aus. Ich verwende `unknown` und prüfe den Typ (z. B. `app/api/systems/route.ts`, 10 bis 20).

**Wozu brauchst du `key` bei `map()`?**
Damit React jede Kachel eindeutig wiedererkennt, wenn sich die Liste ändert. Ich nutze die `id`, nie den Index.

**Warum `[...items].sort()` statt `items.sort()`?**
`sort` verändert das Array selbst. Mit der Kopie bleibt das Original unverändert, und React erkennt die neue Liste.

**Was macht `<T>` in `sortBy<T>`?**
Ein Platzhalter für einen Typ. Dieselbe Funktion sortiert typsicher Systeme und Abfahrten. TypeScript setzt `T` beim Aufruf selbst ein und prüft, dass `by` ein passendes Feld liest.

**Warum läuft der Abruf über eine eigene Server-Route?**
Der Key bleibt auf dem Server, der Browser sieht nur das Ergebnis. Dazu: kein CORS-Problem, Fehlerbehandlung und Logging an einer Stelle.

**Wie verhinderst du einen weissen Screen?**
`try/catch` in Route und Client, `res.ok` prüfen, eigener Fehlerzustand pro Quelle, Parser geben bei kaputten Daten `null` zurück, letzter guter Wert als "veraltet".

**`fetch` hat 404 geliefert, warum landet der Code nicht im `catch`?**
`fetch` wirft nur bei Netzwerkfehlern. Bei 404 oder 500 ist das Promise erfüllt, darum prüfe ich `res.ok` selbst und werfe dann einen Fehler.

**Was ist der Unterschied zwischen Leer- und Fehlerzustand?**
Fehler: Die Quelle ist nicht erreichbar oder antwortet mit einem Fehlerstatus. Leer: Die Antwort kam an, enthielt aber keine gültigen Werte.

**Was macht der Cleanup in `useEffect`?**
`return () => clearInterval(id)` stoppt den Timer, wenn die Komponente verschwindet. Sonst laufen mehrere Timer parallel.

**Warum ist das Token im Cookie und nicht im `localStorage`?**
httpOnly-Cookies kann JavaScript nicht lesen, also auch kein XSS-Code. `localStorage` kann jedes Skript auslesen.

**Ist ein JWT verschlüsselt?**
Nein, nur Base64url-kodiert und signiert. Lesbar, aber ohne Secret nicht fälschbar.

**Wie schützt React vor XSS?**
`{wert}` wird immer als Text eingefügt (Output-Encoding). Gefährlich wird es nur mit `dangerouslySetInnerHTML`, `.innerHTML` oder `href` mit `javascript:`.

**Warum gibt es npm-Warnungen zu `typescript-eslint`?**
`eslint-config-next` erwartet TypeScript unter 6.1, das Projekt nutzt 7.0.2. Betrifft nur den Linter, der in SysDash nicht verwendet wird. `tsc` und `build` laufen ohne Fehler.

---

## 18. Befehle

PowerShell im Ordner `C:\Users\chrbe\Documents\GitHub\sysdash`:

```powershell
npm run dev                 # Entwicklungsserver, http://localhost:3000
npx tsc --noEmit            # Typprüfung
npm run build               # Production-Build
npm run start               # Build starten
npm run audit:security      # Security-Audit (Server muss laufen, zweites Terminal)
npm audit                   # Lücken in Abhängigkeiten

git status                  # was ist geändert?
git diff                    # Änderungen ansehen
git add <datei>
git commit -m "Add iss tile via server route"
git push
git log --oneline -5        # letzte Commits
```

Probleme:

| Meldung | Lösung |
|---|---|
| `npm.ps1 kann nicht geladen werden` | `npm.cmd` verwenden oder `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Port 3000 is in use` | anderen Server mit Strg+C stoppen, Juice Shop mit `docker ps` und `docker stop <id>` |
| `Cannot find module '@/lib/...'` | Dateiname und Ordner prüfen (z. B. versehentlich `lib/lib/`) |
| Seite zeigt alten Stand | Strg+Shift+R (Hard Reload) |

---

## 19. Pipeline und Deploy

Datei: `.github/workflows/ci-cd.yml`. Jeder Job startet auf einer frischen Ubuntu-VM.

```
git push -> pruefen -> docker -> deploy -> Smoke-Test auf der öffentlichen URL
```

| Begriff | Erklärung |
|---|---|
| CI (Continuous Integration) | Jeder Push wird automatisch geprüft: Jobs `pruefen` und `docker` |
| CD (Continuous Deployment) | Ist alles grün, geht der Stand ohne Handarbeit live: Job `deploy` |
| `needs` | Der Job startet erst, wenn die genannten Jobs grün sind |
| `if` | `deploy` läuft nur bei einem Push, nicht bei einem Pull Request |
| `vercel pull` | Holt die Projekt-Einstellungen von Vercel |
| `vercel build --prod` | Baut die App auf der GitHub-VM nach `.vercel/output` |
| `vercel deploy --prebuilt --prod` | Lädt genau dieses Ergebnis hoch, Vercel baut nicht noch einmal |
| Smoke-Test | Fragt `/api/health` ab und vergleicht den Commit-Hash |

**Wo liegt welches Geheimnis?**

- GitHub Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (braucht die Pipeline)
- GitHub Variable: `PROD_URL` (öffentlich, nicht geheim)
- Vercel: `JWT_SECRET`, `APP_PASSWORD`, `OWM_API_KEY` (braucht die App zur Laufzeit)
- Im Repo: nur die Namen in `.env.example`

**Was passiert bei Rot?** Nichts geht live, die Domain zeigt weiter auf den letzten grünen Stand. Ausnahme: Ist nur der Smoke-Test rot, ist der neue Stand bereits ausgeliefert und muss angeschaut werden.

**Warum ist `deploymentEnabled` auf `false`?** Vercel kennt die Pipeline nicht und würde sonst auch rote Stände ausliefern.

---

## 20. Tests

| | Unit- und Komponententest (Vitest) | E2E-Test (Playwright) |
|---|---|---|
| Prüft | eine Funktion oder eine Komponente | die ganze App im Browser |
| Dauer | Millisekunden | Sekunden |
| Anzahl | viele (40) | wenige (7) |
| Dateien | `lib/*.test.ts`, `app/api/systems/route.test.ts`, `components/*.test.tsx` | `e2e/dashboard.spec.ts`, `e2e/a11y.spec.ts` |
| Befehl | `npm test` | `npm run test:e2e` |

| Begriff | Erklärung |
|---|---|
| `describe` / `it` | Gruppe von Tests / ein einzelner Test |
| `expect(x).toBe(y)` | Vergleicht einfache Werte; für Objekte und Listen `toEqual` |
| `it.each([...])` | Ein Test für viele Fälle, ein neuer Fall ist nur eine Zeile |
| Mutationsprobe | Absichtlich einen Fehler einbauen. Bleibt alles grün, fehlt ein Test |
| jsdom | Simulierter Browser in Node, darin rendert Testing Library eine einzelne Komponente |
| `getByRole`, `getByLabel` | Testing Library und Playwright suchen wie ein Benutzer: nach Rolle und Beschriftung, nicht nach CSS-Klassen |

**Warum ist `getStatus` leicht zu testen?** Reine Funktion: gleiche Eingabe, gleiches Ergebnis, kein React und kein Netzwerk.

**Warum genau auf der Grenze testen?** CPU 90 muss `crit` sein. Bei `>` statt `>=` würde nur dieser Test rot.

**Was passiert bei einem roten Test in der Pipeline?** `pruefen` wird rot, `docker` und `deploy` werden wegen `needs` übersprungen. Live bleibt der letzte grüne Stand.

### Performance und Barrierefreiheit (Hands-on 5)

| Begriff | Erklärung |
|---|---|
| LCP | Zeit, bis das grösste sichtbare Element da ist. Gut: höchstens 2.5 s |
| CLS | Wie stark der Inhalt beim Laden verrutscht. Gut: höchstens 0.1 |
| `<Suspense>` | Zeigt zuerst einen Platzhalter (`fallback`) und ersetzt ihn, sobald die Daten da sind |
| axe-core | Findet häufige Barrierefreiheitsfehler automatisch, aber nicht alle |

**Warum noch etwas verbessern, wenn Lighthouse 100 zeigt?** Lighthouse misst einen einzelnen Ladevorgang mit schneller Quelle. Eine langsame ÖV-Quelle oder einen verlorenen Tastatur-Fokus sieht es nicht.

**Warum `aria-disabled` statt `disabled`?** Ein Button mit `disabled` verliert den Fokus. Wer mit der Tastatur arbeitet, weiss danach nicht mehr, wo er ist.
