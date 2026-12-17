# KI-Nutzung im Projekt SysDash

Der Kurs erlaubt und empfiehlt KI ausdrücklich. Diese Datei macht transparent, wie ich sie eingesetzt habe und wie die Ergebnisse geprüft wurden.

## Werkzeug und Rolle

- **Werkzeug:** Claude (Anthropic), verbunden mit dem lokalen Projektordner
- **Rolle der KI:** Pair-Programming-Partner. Die KI hat Code vorgeschlagen, erklärt, Fehler gesucht und Dokumentation entworfen.
- **Meine Rolle:** Aufgabe und Anforderungen vorgeben, Ergebnisse prüfen, entscheiden, committen und jede Zeile erklären können

## Projekt-Anweisungen an die KI

Für das Projekt gelten feste Regeln, die ich der KI zu Beginn mitgegeben habe (sinngemäss):

1. Das offizielle Punkteraster (A bis E) hat Vorrang vor Zusatzfunktionen.
2. Vor jeder Änderung: aktuellen Stand analysieren und mit dem Raster vergleichen.
3. Nach jeder Änderung: `tsc` ausführen und prüfen, dass bestehende Funktionen weiterlaufen.
4. Kein `any`, Logik als reine Funktionen, Code auf Englisch.
5. Keine unnötigen Abhängigkeiten oder überdimensionierten Lösungen; der Code muss für mich nachvollziehbar bleiben.
6. Kleine, echte Commits mit aussagekräftigen Messages; keine künstlichen oder rückdatierten Commits.
7. Programmierkonzepte (TypeScript, Union Types, `map`, Sortierung) anhand meines Projekts erklären, als Vorbereitung auf den Check-in.

## Arbeitsweise

- **Kleine Inkremente:** Pro Übung ein Schritt, danach testen und committen (siehe Git-History).
- **Geführt Schritt für Schritt:** Ich habe die Übungen zusammen mit der KI durchgearbeitet und ihre Anweisungen umgesetzt. Bei den Übungen „Wo läuft mein Code?“ (Tag 4) und „Was rendert neu?“ (Tag 5) wurde das Ergebnis jeweils am echten Verhalten geprüft (Terminal, Browser-Konsole).
- **Screenshots als Rückmeldung:** Browser, Terminal und Lighthouse-Ergebnisse habe ich der KI gezeigt, um Annahmen gegen das echte Verhalten zu prüfen.

## Wie die Ergebnisse geprüft wurden

| Prüfung | Werkzeug |
|---|---|
| Typen | `npx tsc --noEmit` |
| Logik, Komponenten und Abläufe | Vitest, Testing Library, Playwright, verbindlich in der Pipeline |
| Lauffähigkeit | `npm run dev` und `npm run build` |
| Fehlerfälle | Quellen absichtlich ausfallen lassen, Server ohne Internet, ungültige Eingaben an `/api/systems` |
| Barrierefreiheit | Lighthouse, Kontraste nachgerechnet |
| Sicherheit | `npm audit`, Suche nach Secrets in `git ls-files` und der History, Audit-Skript `npm run audit:security` gegen die lokal laufende App |
| Darstellung | DevTools bei 375, 1024 und 1440 px |

## Meine Entscheidungen

- **Kundenwunsch Tag 5:** Einen ersten Umsetzungsversuch habe ich wieder rückgängig gemacht. Bei der Schlusskontrolle hat sich gezeigt, dass die bestehende Lösung den Wunsch bereits erfüllt (Standard-Sortierung nach Schwere, Auto-Refresh ohne Verlust selbst erfasster Systeme), ohne Bestehendes zu brechen.
- **Least Privilege:** Die KI hat zwei Varianten aufgezeigt (Repo in eine Organisation verschieben oder Collaborator entfernen). Ich habe mich für die Organisation entschieden, damit der Dozent Zugriff behält, aber nur lesen kann.
- **Prüfen statt vertrauen:** Vor dem Zwischenstand habe ich eine vollständige Kontrolle gegen alle Folien, Übungsblätter und das Raster verlangt. Dabei wurden Punkte gefunden, die im Browser nicht auffielen: ein Build-Fehler, zu schwache Kontraste und eine kritische Lücke in einer Abhängigkeit. Alle wurden behoben, jede Korrektur als eigener Commit.

## Tag 6: Sicherheit

- **XSS am Juice Shop (03.12.):** Die KI hat die Schritte und die Erklärung geliefert (warum der Payload über `innerHTML` lief und wie React mit Output-Encoding schützt). Den Juice Shop habe ich lokal mit Docker gestartet und den Payload selbst ausgelöst.
- **JWT-Login (03.12.):** Mit der KI nach der Anleitung aus der Übung umgesetzt. Geprüft im Browser und in den DevTools: 401 bei falschem Passwort, httpOnly-Cookie, `/admin` nur mit gültigem Token.
- **Audit-Skript (07.12.):** Wie in Hands-on 3 verlangt, hat die KI das Skript `scripts/security-audit.mjs` geschrieben. Jeder Check ist im Code kommentiert und in `docs/SECURITY-AUDIT.md` erklärt (was er testet, warum, welcher OWASP-Punkt). Das Skript lief nur gegen die eigene, lokale App.
- **Audit-Loop:** Das Skript meldete vorher 5 Befunde (fehlende Security-Header). Die KI hat die Header in `next.config.mjs` ergänzt; danach 21 von 21. Zusätzlich im Browser geprüft, dass die CSP nichts blockiert. Den Bericht vorher und nachher habe ich in `docs/SECURITY-AUDIT.md` übernommen.
- **Vollständigkeit geprüft:** Auf meine Anweisung hat die KI alle Folien und Übungen von Tag 1 bis 6 erneut mit dem Repo abgeglichen. Dabei fiel auf, dass das eigene System aus Tag 2 (Hands-on 7) fehlte; ergänzt als «Latency».
- **Commits:** Die Änderungen habe ich mit `git diff` angesehen und selbst in einzelnen Commits eingecheckt und gepusht.

## Tag 7: Docker, Pipeline und Deploy

- **Docker und CI (10.12.):** Die KI hat `Dockerfile`, `.dockerignore`, die Health-Route und den Workflow vorgeschlagen. Ich habe das Image lokal gebaut und gestartet und einen Typfehler absichtlich gepusht, um den roten Lauf zu sehen.
- **Deploy auf Vercel (17.12.):** Die KI hat `vercel.json` und den Job `deploy` vorbereitet und mich durch die Einrichtung geführt. Projekt, Variablen, Token und GitHub-Secrets habe ich selbst angelegt. Kein Secret wurde an die KI gegeben: Ein zur Probe erzeugter Wert war auf einem Screenshot sichtbar, darum habe ich ihn nicht verwendet und einen neuen erzeugt.
- **Gefundener Fehler:** Bei der Kontrolle der Live-Seite fiel der KI auf, dass die ÖV-Zeiten eine Stunde falsch waren (Server in UTC). Behoben mit einer festen Zeitzone.

## Tag 8: Tests und Qualität

- **Tests (17.12.):** Die KI hat die Tests mit Vitest, Testing Library und Playwright geschrieben. Ich habe sie lokal ausgeführt und mit absichtlichen Fehlern geprüft, ob sie rot werden (Mutationsprobe).
- **Pipeline:** Ich habe einen Fehler in `getStatus` gepusht. Der Lauf wurde rot, der Deploy übersprungen, danach habe ich ihn mit `git revert` rückgängig gemacht.
- **Lighthouse und Tastatur:** Gemessen habe ich selbst (Desktop und Mobile). Die KI hat mit axe-core und einem automatischen Tastatur-Durchgang Befunde gesucht, die Lighthouse nicht zeigt, und die Korrekturen umgesetzt. Den Tastatur-Durchgang habe ich danach von Hand wiederholt.

## Was ich daraus mitnehme

KI beschleunigt die Umsetzung stark, aber sie ersetzt das Prüfen nicht. Ein Dashboard, das im Dev-Modus läuft, kann im Build scheitern; ein Score von gestern sagt nichts über die Buttons von heute. Darum gehören Messen und Testen zu jedem Schritt.
