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
- **Erst vorhersagen, dann testen:** Bei den Übungen „Wo läuft mein Code?“ (Tag 4) und „Was rendert neu?“ (Tag 5) habe ich zuerst selbst getippt und dann geprüft.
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

## Wo mein eigenes Urteil entscheidend war

- **Kundenwunsch Tag 5:** Ein erster Umsetzungsversuch hat die Sortierwahl übersteuert. Ich habe ihn verworfen. Die bestehende Lösung (Standard-Sortierung nach Schwere, Auto-Refresh ohne Verlust selbst erfasster Systeme) erfüllt den Wunsch, ohne Bestehendes zu brechen.
- **Least Privilege:** Der Dozent soll nur lesen können. Weil das bei persönlichen Repos nicht geht, habe ich das Repo in eine eigene Organisation verschoben.
- **Prüfen statt vertrauen:** Bei der Schlusskontrolle wurden mehrere Punkte gefunden, die im Browser nicht auffielen: ein Build-Fehler, zu schwache Kontraste und eine kritische Lücke in einer Abhängigkeit. Alle wurden behoben.

## Was ich daraus mitnehme

KI beschleunigt die Umsetzung stark, aber sie ersetzt das Prüfen nicht. Ein Dashboard, das im Dev-Modus läuft, kann im Build scheitern; ein Score von gestern sagt nichts über die Buttons von heute. Darum gehören Messen und Testen zu jedem Schritt.
