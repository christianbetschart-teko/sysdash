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
| Lauffähigkeit | `npm run dev` und `npm run build` |
| Fehlerfälle | Quellen absichtlich ausfallen lassen, Server ohne Internet, ungültige Eingaben an `/api/systems` |
| Barrierefreiheit | Lighthouse, Kontraste nachgerechnet |
| Sicherheit | `npm audit`, Suche nach Secrets in `git ls-files` und der History |
| Darstellung | DevTools bei 375, 1024 und 1440 px |

## Meine Entscheidungen

- **Kundenwunsch Tag 5:** Einen ersten Umsetzungsversuch habe ich wieder rückgängig gemacht. Bei der Schlusskontrolle hat sich gezeigt, dass die bestehende Lösung den Wunsch bereits erfüllt (Standard-Sortierung nach Schwere, Auto-Refresh ohne Verlust selbst erfasster Systeme), ohne Bestehendes zu brechen.
- **Least Privilege:** Die KI hat zwei Varianten aufgezeigt (Repo in eine Organisation verschieben oder Collaborator entfernen). Ich habe mich für die Organisation entschieden, damit der Dozent Zugriff behält, aber nur lesen kann.
- **Prüfen statt vertrauen:** Vor dem Zwischenstand habe ich eine vollständige Kontrolle gegen alle Folien, Übungsblätter und das Raster verlangt. Dabei wurden Punkte gefunden, die im Browser nicht auffielen: ein Build-Fehler, zu schwache Kontraste und eine kritische Lücke in einer Abhängigkeit. Alle wurden behoben, jede Korrektur als eigener Commit.

## Was ich daraus mitnehme

KI beschleunigt die Umsetzung stark, aber sie ersetzt das Prüfen nicht. Ein Dashboard, das im Dev-Modus läuft, kann im Build scheitern; ein Score von gestern sagt nichts über die Buttons von heute. Darum gehören Messen und Testen zu jedem Schritt.
