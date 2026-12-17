# SysDash: Technik und Entscheidungen

## 1. Architektur im Überblick

```
Browser                               Next.js-Server                     Externe APIs
-------                               --------------                     ------------
page.tsx (Server Component)  <------  rendert HTML bei jedem Aufruf
  Header        (Server)              getTransportStatus()  -----------> transport.opendata.ch
  SystemGrid    (Client)              Fallback im Speicher
    SystemForm  (Client)  -- POST --> /api/systems (validiert, vergibt id)
  TransportPanel (Server)
  LivePanel     (Client)  -- GET  --> /api/weather (Key aus .env.local) -> OpenWeatherMap
  LivePanel     (Client)  -- GET  --> /api/metar                       -> aviationweather.gov
  AutoRefresh   (Client)  router.refresh() alle 60 s
```

**Grundsatz:** Standard ist die Server Component. `"use client"` nur dort, wo State, Events oder Browser-APIs nötig sind (Suche, Formular, Refresh, localStorage).

## 2. Ordnerstruktur und Verantwortung

| Ordner | Verantwortung | Enthält React? |
|---|---|---|
| `app/` | Seiten und Server-Routen | ja (Seiten) |
| `components/` | Darstellung: State halten, Logik aufrufen, anzeigen | ja |
| `lib/` | Reine Logik und API-Schichten | nein |
| `data/` | Mock-Daten mit Typ `System` | nein |

## 3. Status ableiten statt speichern

`lib/status.ts` enthält die vorgegebene reine Funktion `getStatus(value, limits)`.

- `type Status = "ok" | "warn" | "crit"` ist ein **Union-Typ**.
- `Limits` hat vier optionale Grenzen. Eine nicht gesetzte Seite wird ignoriert. So deckt eine Funktion „nur oben“ (CPU), „nur unten“ (Uptime) und „beidseitig“ (Temperatur) ab.
- Der Status wird bei jedem Rendern **berechnet** und nie in den Daten gespeichert.
- **Vollständige Behandlung der Union:** Alle Zuordnungen nutzen `Record<Status, ...>` (z. B. `statusStyle` in `Tile.tsx`, `overallText` in `Header.tsx`, `severity` in `status.ts`). Fehlt ein Status, meldet `tsc` einen Fehler.

## 4. Filtern und Sortieren

`lib/systemLogic.ts` enthält nur reine Funktionen (kein React, kein JSX, keine Mutation):

| Funktion | Zweck |
|---|---|
| `filterSystems(rows, query)` | Filter nach Name, ohne Gross-/Kleinschreibung |
| `sortSystems(rows, key)` | Sortierung nach Schwere, Name oder Wert |
| `visibleSystems(rows, query, key)` | Zuerst filtern, dann sortieren |
| `parseSortKey(raw)` | URL-Wert prüfen, unbekannte Werte fallen auf den Standard zurück |
| `buildSearch(query, sort)` | Zustand in Query-Parameter umwandeln |
| `splitMatch(title, query)` | Titel in Teile vor, im und nach dem Treffer zerlegen |

`lib/sortBy.ts` ist ein **generischer** Helfer `sortBy<T>(items, ...criteria)`. Er gibt immer eine neue Liste zurück (`[...items]`), unterstützt mehrere Kriterien (bei Gleichstand entscheidet das nächste) und wird sowohl für Systeme als auch für ÖV-Abfahrten verwendet.

`SystemGrid.tsx` hält nur State und ruft diese Funktionen auf. Die sichtbare Liste wird beim Rendern **abgeleitet**, es gibt keine zweite State-Variable dafür. Suche und Sortierung stehen in der URL (`?q=...&sort=...`) und überstehen einen Reload.

## 5. Datenquellen

| Quelle | Format | Key | Schicht | Zugriff |
|---|---|---|---|---|
| OpenWeatherMap | JSON | ja | `lib/weather.ts` | Browser fragt `/api/weather`, Server ruft OWM mit Key |
| aviationweather.gov METAR LSZH | XML | nein | `lib/metar.ts` | Browser fragt `/api/metar` (Server-Proxy wegen CORS), Parsing mit `DOMParser` im Browser |
| transport.opendata.ch | JSON | nein | `lib/transport.ts` | Server ruft die API direkt beim Rendern |

**Tolerant Reader:** Jede Schicht liest nur die benötigten Felder, prüft jeden Wert (`typeof`, `Number.isFinite`) und überspringt fehlende Werte. Eine unvollständige Antwort erzeugt weniger Kacheln, aber nie einen Absturz.

## 6. Robustheit und Fehlertoleranz

| Mechanismus | Wo |
|---|---|
| Timeout (5 bis 8 s) mit `AbortSignal.timeout` | alle Server-Fetches |
| `res.ok` prüfen, 429 gesondert melden | API-Routen und `LivePanel` |
| Fehler loggen (`console.error`) und sauber antworten (502/504) | API-Routen, `transport.ts`, `LivePanel` |
| Lade-, Leer-, Fehler- und Erfolgszustand als Union `State` | `LivePanel.tsx` |
| Letzter guter Stand in `localStorage`, Badge „veraltet“ | `LivePanel.tsx` |
| Letzter guter Stand im Server-Speicher, Status `ok` / `degraded` / `down` | `transport.ts`, `TransportPanel.tsx` |
| Gespeicherte Daten werden vor Verwendung geprüft | `readCache()` in `LivePanel.tsx` |

Fällt eine Quelle aus, bleiben alle anderen Bereiche nutzbar. Es entsteht nie ein weisser Bildschirm.

## 7. Sicherheit

| Thema | Umsetzung |
|---|---|
| API-Key | Nur serverseitig in `process.env.OWM_API_KEY`, kein `NEXT_PUBLIC_`. `.env.local` ist ignoriert, im Repo liegt nur `.env.example` mit leerem Platzhalter. Die Git-History enthält keinen Key. |
| Never trust the client | `/api/systems` prüft Name (2 bis 40 Zeichen, Allow-List für erlaubte Zeichen) und Wert (Zahl von 0 bis 100) erneut auf dem Server. Die `id` vergibt der Server. |
| XSS | Kein `dangerouslySetInnerHTML`. Die Treffer-Hervorhebung zerlegt den Text und rendert die Teile als JSX; React escaped automatisch. Zusätzlich lehnt der Server Namen mit `<`, `>` oder Anführungszeichen ab. |
| URL-Parameter | `parseSortKey()` akzeptiert nur bekannte Werte. |
| Security-Header | `next.config.mjs`: Content-Security-Policy (nur eigene Origin, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, HSTS (wirkt unter HTTPS). `poweredByHeader: false`, damit kein `X-Powered-By: Next.js` mitgeht. `script-src` braucht `'unsafe-inline'` für die Inline-Skripte von Next.js; Nonces wären strenger, brauchen aber eine Middleware. |
| Selbstaudit | `scripts/security-audit.mjs` (`npm run audit:security`) prüft die laufende App auf Eingabe-Validierung, XSS, Secrets im Bundle, Zugriffsschutz und Header. Ergebnis vorher/nachher in [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md). |
| Login (JWT) | Siehe Abschnitt 7.1 |

### 7.1 JWT-Login (Übung Tag 6)

Ablauf:

1. `/login` schickt Benutzer und Passwort per `POST /api/login`.
2. Die Route prüft die Eingabe (`parseCredentials`, sonst 400) und vergleicht sie statisch mit Benutzer `admin` und `process.env.APP_PASSWORD` (`credentialsMatch`, sonst **401**). Für falschen Benutzer und falsches Passwort gibt es dieselbe Meldung.
3. Bei Erfolg signiert der Server mit `jose` ein JWT (HS256, `sub`, `iat`, `exp` nach 1 Stunde) mit `process.env.JWT_SECRET` und setzt es als Cookie `sysdash_token` mit `httpOnly`, `sameSite: "lax"`, `path: "/"` und in Produktion `secure`. Das Token steht nicht im Response-Body.
4. `/admin` und `GET /api/me` lesen das Cookie und prüfen es mit `verifyJwt` (Signatur, Ablauf, nur Algorithmus HS256). Ohne gültiges Token leitet `/admin` auf `/login?reason=...` um, `/api/me` antwortet mit **401**.
5. `POST /api/logout` löscht das Cookie.

Entscheidungen:

| Entscheidung | Begründung |
|---|---|
| Abgleich und Signieren nur in Route Handlers | Passwort und Secret verlassen den Server nie, kein `NEXT_PUBLIC_` |
| httpOnly-Cookie statt `localStorage` | `document.cookie` und XSS-Code können das Token nicht auslesen |
| `verifyJwt` wirft nie, sondern gibt die Union `TokenCheck` zurück | Aufrufer müssen `ok: true` und `ok: false` behandeln; `tokenProblemText` ist ein `Record<TokenProblem, string>`, damit jeder Grund (`missing`, `invalid`, `expired`, `no-secret`) einen Text hat |
| `algorithms: ["HS256"]` | Tokens mit `alg: "none"` oder anderem Algorithmus werden abgelehnt |
| Payload enthält nur `sub`, `role`, `iat`, `exp` | Der Payload ist nur Base64url-kodiert und auf jwt.io für alle lesbar, darum keine Geheimnisse darin |
| Statischer Benutzer | Übung zum Verständnis. In echten Projekten Login nicht selbst bauen, sondern einen Identity-Provider verwenden |
| Abhängigkeiten | Next.js 16.4.6 (gepatcht), `npm audit` ohne Befund (zuletzt `minimatch` 11.0.10 per `npm audit fix`, 07.12.2026), Dependabot alerts aktiv |
| Least Privilege | Repo liegt in der Organisation `christianbetschart-teko`, damit der Dozent nur **Read** erhält. Bei persönlichen Repos bietet GitHub für Collaborators nur Schreibzugriff an. |

### 7.2 Auslieferung (CI/CD und Vercel)

Ablauf: Push auf `main`, dann `pruefen`, `docker`, `deploy` in `.github/workflows/ci-cd.yml`.

| Entscheidung | Begründung |
|---|---|
| `git.deploymentEnabled: false` in `vercel.json` | Vercel würde sonst bei jedem Push selbst ausliefern, auch wenn die Prüfungen rot sind |
| `needs: [pruefen, docker]` | Fehlerhafter Code kommt nie auf die öffentliche URL |
| `vercel build` und `vercel deploy --prebuilt` | Der Build läuft in der Pipeline, Vercel erhält nur das fertige Ergebnis |
| `GIT_SHA` beim Build gesetzt | `/api/health` zeigt, welcher Commit live ist |
| Prüfung der öffentlichen URL am Schluss | Grün heisst: genau dieser Commit ist erreichbar, nicht nur «hochgeladen» |
| Feste Hauptversion `vercel@68` | Eine neue Hauptversion kann die Pipeline nicht unbemerkt brechen |
| App-Secrets bei Vercel, Deploy-Secrets in GitHub | Jedes System kennt nur, was es braucht (Least Privilege). `PROD_URL` ist öffentlich und darum eine Variable |

Vercel verwendet das Docker-Image nicht, sondern Serverless Functions. Der Job `docker` stellt sicher, dass SysDash auch auf einem eigenen Server laufen würde.

### 7.3 Tests

| Art | Werkzeug | Was wird geprüft |
|---|---|---|
| Unit | Vitest (`npm test`) | Reine Funktionen in `lib/` und die Route `POST /api/systems`, ohne Server und Netzwerk |
| Komponente | Vitest mit Testing Library und jsdom (`npm test`) | `Tile` (Status als Wort lesbar) und `RefreshButton` (Name, Klick beim Laden ignoriert) |
| E2E | Playwright (`npm run test:e2e`) | Dashboard und Login im echten Browser gegen den Production-Build |
| Barrierefreiheit | axe-core in Playwright (`e2e/a11y.spec.ts`) | Dashboard und Login bei 1440 und 375 px, Tastatur-Fokus nach «Aktualisieren» |

| Entscheidung | Begründung |
|---|---|
| Viele Unit-Tests, wenige E2E-Tests | Unit-Tests laufen in Millisekunden und zeigen den Fehler genau, E2E-Tests sind langsamer, prüfen dafür das Zusammenspiel |
| Grenzwerte knapp daneben und genau darauf | Dort passieren Fehler wie `>` statt `>=` |
| Eigenes Testpasswort in `e2e/testUser.ts` | Der Testserver startet mit eigenen Werten, echte Secrets werden nicht gebraucht |
| E2E prüft keine Live-Daten | Externe Quellen können ausfallen, der Test soll nur bei eigenen Fehlern rot werden |

## 8. Design-System und Barrierefreiheit

- Alle Farben sind als Tokens in `app/globals.css` definiert (`page`, `surface`, `raised`, `fg`, `muted`, `accent`, `ok`, `warn`, `crit` und je eine `-soft`-Variante). Komponenten verwenden nur diese Tokens.
- Kontraste (WCAG, mindestens 4.5 : 1), nachgerechnet:

| Paar | Kontrast |
|---|---|
| `fg` auf `surface` | 13.98 : 1 |
| `muted` auf `surface` | 7.04 : 1 |
| `muted` auf `raised` | 4.98 : 1 |
| `page` auf `accent` (aktive Buttons) | 8.74 : 1 |
| `ok` auf `ok-soft` | 6.38 : 1 |
| `warn` auf `warn-soft` | 6.29 : 1 |
| `crit` auf `crit-soft` | 5.28 : 1 |

- Status immer mit **Icon und Wort** (✓ OK, ! Warnung, ✕ Kritisch), kritische Kacheln zusätzlich mit Ring
- Native `<button>`-Elemente, sichtbarer Fokus (`focus-visible:ring`), Labels für alle Eingaben, `aria-live` für Zähler und Ladezustände, Landmarks und Überschriften-Hierarchie
- `aria-disabled` statt `disabled` beim Button «Aktualisieren», damit der Tastatur-Fokus beim Laden nicht verloren geht
- Lighthouse Accessibility: 100 (Nachweis in `docs/`), zusätzlich axe-core in der Pipeline

## 9. Wichtige Entscheidungen

| Entscheidung | Begründung |
|---|---|
| `<Suspense>` um die ÖV-Abfahrten | Der Server schickt die Seite sofort und die Abfahrten, sobald die Quelle antwortet. Eine langsame Quelle bremst nicht mehr das ganze Dashboard |
| `export const dynamic = "force-dynamic"` in `page.tsx` | Live-Dashboard mit ÖV-Daten und Suchparametern. Ohne diese Zeile versucht Next.js die Seite beim Build statisch vorzurendern, und `npm run build` bricht ab. |
| Kein `useMemo` | Bei wenigen Kacheln kostet Filtern und Sortieren Mikrosekunden. Erst messen, dann optimieren. |
| Stabile `key={s.id}` statt Index | Beim Filtern, Sortieren und Hinzufügen verschieben sich Indizes. |
| Keine Mutation | Immer neue Arrays (`[...items]`, `filter`, `map`) und die Updater-Form `setX(prev => ...)`. |
| Kundenwunsch „Wichtigste zuoberst, aktualisiert sich selbst“ (Tag 5) | Nicht als zusätzliche Zwangs-Sortierung umgesetzt, weil sie die Sortierwahl des Benutzers überschreiben würde. Lösung: Standard-Sortierung ist „Schwere“ (kritisch zuerst), eine bewusste Wahl wie „Name“ bleibt erhalten. Das automatische Neuladen (`AutoRefresh`, `LivePanel`) aktualisiert nur Server-Daten; selbst erfasste Systeme liegen im Client-State `added` und gehen dabei nicht verloren. |
| Auto-Refresh pausiert im Hintergrund | Prüfung von `document.visibilityState` spart API-Kontingent; das Intervall wird im `useEffect`-Cleanup gestoppt. |
