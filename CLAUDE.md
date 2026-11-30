# CLAUDE.md

Technische Leitplanken für dieses Projekt. Die fachliche Spezifikation des laufenden Umbaus zum Adventskalender steht in [Backlog.md](Backlog.md). Sie ist die Quelle für Abläufe und Regeln.

## Grundregeln

- UI-Texte, Spezifikation und Doku auf Deutsch. Code-Bezeichner und Commit-Messages auf Englisch.
- Keine Personennamen in Backlog, Doku, Kommentare oder Commits. Rollen verwenden (Admin, Teilnehmende, Gewinner\*in).
- Personenbezogene Testdaten nur mit Fantasienamen in `dev/seed.json`.

## Stack

- Frontend: Angular 15 + Angular Material, Hash-Routing (`/#/`, `/#/tuer/:day`, `/#/admin`).
  - `ApiService`: alle API-Aufrufe, Polling des Kalenders (2 s), Name und Admin-Token im `localStorage`.
  - `CalendarComponent`, `DoorComponent`, `AdminComponent`: die drei Seiten.
  - `DieComponent`: 3D-Würfel (wiederverwenden), `SnowComponent`: Schnee als Canvas außerhalb der Change Detection, vor dem Inhalt. Weicht dem Mauszeiger aus, bleibt auf Elementen mit `data-snow` und `.card` liegen (nur auf dem geraden Teil der Oberkante, rutscht an den abgerundeten Ecken ab, wegwischbar), `SnowService.boost()` lässt es kurz stärker schneien (beim Würfeln).
  - WebGL-Effekte (`src/app/fx/`), nur als Zusatz: `FxService` schaltet sie nur bei schnellem WebGL ein (nicht bei „Bewegung reduzieren“, Software-Rendering, schwachem Gerät) und bei Kontextverlust, Fehlern oder dauerhaft niedriger Bildrate wieder ab. Dann gilt überall die normale Variante. `AuroraComponent` (Polarlicht und Sterne auf dem Nachthimmel hinter dem Inhalt, anklickbare Sternschnuppen; ohne WebGL bleibt der dunkle Verlauf), `DeepSnowComponent` (Schnee mit Tiefe: ferne Flocken hinter, unscharfe große vor dem Inhalt, Wind aus `SnowService.wind()`), `LightsComponent` (Lichterkette über dem Kalender, schaukelt bei Berührung), `IciclesComponent` (Eiszapfen an der Unterkante des Rahmens: wachsen, tropfen, brechen bei Klick oder schnellem Wischen ab) und `FrostComponent` (Eis auf gesperrten Türchen, wegwischbar, taut beim Öffnen) in reinem WebGL. `Dice3dComponent` (Würfel mit Physik, landen auf dem Server-Ergebnis) und `TreeComponent` (Baum mit einer Kugel je geöffnetem Türchen) nutzen `three` und `cannon-es`, die erst bei Bedarf nachgeladen werden. Zum Testen erzwingen: `localStorage.fx = 'on'` bzw. `'off'`.
- Backend: eine Datei `src/api.php`, Daten als JSON in `DATA_DIR` (Default `.`, im Docker-Image `/data`). Eine gemeinsame Lock-Datei `.lock` (`flock`, lesen geteilt, schreiben exklusiv), geänderte Dateien werden atomar geschrieben (Temp-Datei + `rename`).
- Deployment: `Dockerfile` (php:8.3-apache), GitHub Actions (`.github/workflows/docker.yml`) pusht das Image nach ghcr.io.

## Lokale Entwicklung

```sh
npm run backend        # PHP-Backend auf :8081, src/api.php live gemountet
npm start              # ng serve auf :4200, Proxy /api.php → :8081
npm run backend:seed   # Testdaten aus dev/seed.json + dev/uploads/ laden
npm run backend:reset  # Backend stoppen und Daten-Volume löschen
```

Das Dev-Backend setzt „heute“ fest auf `2026-12-08` (`FAKE_TODAY`, überschreibbar: `FAKE_TODAY=2026-12-15 npm run backend`) und nutzt das Admin-Token `dev` (Admin-Bereich: `/#/admin`).

`dev/seed.json` deckt alle Türchen-Zustände ab: 1 und 2 abgeschlossen (2 nach Stechen), 3 Gewinner\*in darf öffnen, 4 geöffnet aber nicht angenommen, 5 Gleichstand (vergangen, vom Admin zum Würfeln geöffnet), 6 eindeutig wartend, 7 angenommen und nächstes Türchen befüllt aber nicht geschlossen, 8 heute mit Eingetragenen vor der Würfel-Freigabe, ab 9 gesperrt. Bei Änderungen am Datenmodell mitpflegen.

E2E-Tests (Playwright, `e2e/`): `npm run e2e` baut für Production und testet gegen `php -S` mit eigenem Datenverzeichnis `e2e/.data` (bei jedem Start geleert, „heute“ = `2026-12-08`). Abgedeckt: kompletter Ablauf mit 10 Teilnehmenden in parallelen Browsern, WebGL-Effekte an (erzwungen) und aus (Rückfall), parallele API-Zugriffe (Lock, doppelte Würfe, doppelte Auswahl), Stechen, Admin-Override, Admin-Token, Upload-Limit. In der CI laufen sie vor dem Docker-Build.

`ng build` baut standardmäßig für Production. Nur dieser Build kopiert `api.php` nach `dist/`.

## Zielarchitektur Adventskalender

### Datenmodell (`DATA_DIR`)

Drei Dateien, damit ein Wurf nie Preisliste oder Einstellungen anfasst:

```
settings.json   { "openUntil": 5 | null }
items.json      [ { "id": "…", "title": "…", … } ]
days.json       { "1": { … }, …, "24": { … } }
uploads/<id>.<ext>
.lock
```

Eine vorhandene `data.json` (früheres Format, alles in einer Datei) wird beim ersten Request automatisch aufgeteilt und als `data.json.migrated` behalten. `dev/seed.json` nutzt bewusst dieses Format und wird so beim Seeden aufgeteilt.

Aufbau zusammengefasst:

```
{
  "items": [
    { "id": "…", "title": "…", "description": "…",
      "link": "https://…", "image": "uploads/<id>.jpg", "assignedDay": 5 | null }
  ],
  "settings": { "openUntil": 5 | null },
  "days": {
    "5": {
      "itemId": "…" | null,
      "participants": ["…"],
      "rounds": [ { "players": ["…"], "rolls": { "<name>": [3, 6] }, "closed": false, "open": false } ],
      "winner": "…" | null,
      "revealed": false,
      "accepted": false,
      "pickedFor": 6 | null,
      "doorClosed": false,
      "playable": false
    }
  }
}
```

Beim Umbau den alten Datenstand (flache Liste `[{name, number}]`) nicht migrieren. Neues Format ab leerer Datei.

### API (`api.php?action=…`)

| Aktion | Wer | Zweck |
|---|---|---|
| `calendar` | alle | Tage mit Status, bis heute inkl. Preis und Ergebnis, künftige ohne Preis |
| `join` | alle | bei einem geöffneten, noch nicht ausgewürfelten Türchen eintragen |
| `roll` | eingetragene | in der aktuellen Runde würfeln (Server würfelt) |
| `open-door`, `accept`, `close-door` | Gewinner\*in (oder Admin) | Türchen öffnen, Preis annehmen, Spielaktion abschließen |
| `pick` | Gewinner\*in | Eintrag fürs nächste Türchen zuordnen, bis `close-door` tauschbar |
| `open-until` | Admin | geöffnete Türchen manuell festlegen (`value` 0–24), `null` = nach Datum |
| `release`, `playable` | Admin | Würfeln freigeben, vergangenes Türchen zum Würfeln öffnen |
| `close`, `winner`, `tiebreak`, `reveal`, `day-reset` | Admin | Runde schließen, Gewinner\*in setzen, Stechen starten (sofort freigegeben), Türchen öffnen (wie `open-door`), Türchen zurücksetzen (Option `undoPick`: Auswahl fürs nächste Türchen rückgängig, Preis zurück in die Preisliste) |
| `items`, `item-save`, `item-delete`, `upload`, `assign` | Admin | Preisliste pflegen, Bild hochladen, Preis manuell zuordnen |

Schreibende Aktionen per POST.

### Regeln, die der Server erzwingt (nicht nur das Frontend)

- Geöffnet sind die Türchen bis zum Datum, oder bis zum Wert, den der Admin per `open-until` festgelegt hat.
- `join`/`roll` nur beim heutigen Türchen (höchstes geöffnetes) oder bei Türchen mit `playable`, solange es keine Gewinner\*in hat. Datum kommt vom Server, nicht vom Client.
- `roll` erst nach `release` (Runde `open`). Stechen-Runden starten freigegeben.
- Pro Runde ein Wurf pro Person. Würfeln nur für Spieler\*innen der aktuellen Runde.
- `winner` nur bei eindeutiger Höchstsumme, `tiebreak` nur bei Gleichstand. Die neue Runde enthält nur die Gleichstehenden.
- Ein Eintrag kann nur einem Türchen zugeordnet werden. `pick` nur durch die Gewinner\*in eines Türchens, einmal pro Gewinn, für das nächste Türchen ohne Preis.
- Künftige Türchen liefern keinen Preis aus. Offene Türchen liefern den Preis erst nach `reveal` aus (Admin bekommt vorher `preview`).
- `open-door` nur mit Gewinner\*in, `accept` erst nach dem Öffnen, `pick` erst nach `accept`, `close-door` erst nach einem `pick`; danach kein `pick` mehr. Gewinner\*in per Name, Admin per Token.
- Alle Einträge sind gleichartig (Bild, Beschreibung, Link). Keine Typunterscheidung zwischen Sachpreis und Video o. Ä.
- Admin-Aktionen erfordern ein Token aus der Umgebungsvariable `ADMIN_TOKEN` (Header). Der bisherige Mechanismus „Name = Admin“ entfällt.
- Uploads: nur Bildtypen (jpeg, png, webp, gif), Größenlimit, Dateiname serverseitig aus der ID, nie aus dem Upload.

### Frontend

- Kalenderansicht mit 24 Türchen nach `docs/design-adventskalender.png`. `DoorTileComponent` hält Farbe und Motiv je Türchen. Reihenfolge bei jedem Aufruf zufällig, stabil während die Seite offen ist.
- Farben und Schriften als CSS-Variablen in `src/styles.scss` (inkl. Material-Theme), keine Farbwerte direkt in Komponenten.
- Türchen-Detail: Überschrift je Zustand, großes Türchen (`DoorTileComponent`), das die Gewinner\*in per Klick öffnet. Öffnungseffekt je Türchen aus `door/opening-effects.ts` (sechs Effekte), nur bei live beobachtetem Öffnen. Eintragen, Würfeln (ausgegraut bis zur Freigabe), Rundenübersicht inkl. Stechen. `PrizeViewComponent` zeigt Preise einheitlich (Türchen, Vorschau beim Befüllen, Admin-Vorschau).
- Admin-Bereich als eigene Route `/admin` (Token-Eingabe, Speicherung im `localStorage`).
- Listen immer mit `trackBy` rendern und abgeleitete Daten nur bei neuen Server-Daten berechnen (nicht in Gettern, die neue Objekte erzeugen), sonst baut `*ngFor` DOM und Würfel ständig neu auf.
