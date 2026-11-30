# Backlog: Umbau zum Adventskalender

Fachliche Spezifikation (Soll-Stand). Technische Leitplanken stehen in [CLAUDE.md](CLAUDE.md).

## Ziel

Team-Adventskalender für die tägliche Videokonferenz um 12 Uhr: Die Spielleitung (Admin) teilt die Adresse, alle suchen das heutige Türchen in der zufällig gemischten Übersicht und würfeln aus, wer es öffnen darf. Die gewinnende Person öffnet das Türchen, nimmt den Preis an und füllt das nächste Türchen aus der Preisliste.

## Rollen

| Rolle | Darf |
|---|---|
| Teilnehmende | sich beim heutigen Türchen eintragen, nach der Freigabe würfeln, Ergebnisse und geöffnete Türchen ansehen |
| Gewinner\*in eines Türchens | das Türchen öffnen, den Preis annehmen, das nächste Türchen befüllen und schließen |
| Admin (Spielleitung) | Würfeln freigeben, Runden schließen, Gewinner\*in festlegen, Stechen starten, vergangene Türchen zum Würfeln öffnen, für eine abwesende Gewinner\*in einspringen, Preisliste pflegen |

## Kalender

- 24 Türchen (1.–24. Dezember), Titel „edu-sharing Adventskalender“, Untertitel „Kleine Überraschungen für das Team“.
- Türchen mit einem Datum bis einschließlich heute lassen sich ansehen. Künftige Türchen sind gesperrt (Schloss-Kästchen, rütteln beim Anklicken).
- Der Admin kann festlegen, bis zu welchem Türchen geöffnet ist (z. B. Wochenend-Türchen erst am Montag). „Automatisch“ stellt zurück auf das Datum.
- Gespielt wird nur das **heutige Türchen** (Etikett „Heute“). Vergangene, noch nicht ausgewürfelte Türchen kann der Admin gezielt „zum Würfeln öffnen“.
- Die Anordnung der Türchen ist bei jedem Aufruf zufällig. Farbe und Motiv gehören fest zur Türchen-Nummer.
- Design: nach der Design-Vorlage `docs/design-adventskalender.png` (Farben, Motive je Türchen). Gesperrte Türchen in voller Farbe mit Schloss-Kästchen unten rechts.
- Würfe anderer erscheinen live: Die Würfel wirbeln bei allen Zuschauenden kurz und landen, danach wandert der Wurf in die Rangliste.
- Ein ausgewürfeltes Türchen zeigt das Ergebnis: Gewinner\*in, Preis und alle Würfelrunden.
- Dezenter Link „Admin“ in der Fußzeile.

## Ablauf pro Türchen

1. **Eintragen:** Wer mitmachen möchte, trägt sich mit Namen ein (der Name wird im Browser gemerkt und vorausgefüllt).
2. **Freigabe:** Die Würfel sind ausgegraut, bis die Spielleitung „Würfeln freigeben“ klickt. Eintragen geht weiter, bis die Runde geschlossen wird.
3. **Würfeln:** Eingetragene Personen würfeln einmal mit zwei Würfeln. Gewertet wird die Augensumme. Die Liste sortiert sich live, höchstes Ergebnis oben.
4. **Auswerten:** Höchste Summe eindeutig → Admin legt die Gewinner\*in fest. Gleichstand → Admin startet ein **Stechen**; die Stechen-Runde ist sofort freigegeben, nur die Gleichstehenden würfeln, bis jemand allein vorne liegt. Alle Runden bleiben sichtbar.
5. **Öffnen:** Überschrift „[Name] darf das Türchen heute öffnen“. Die Gewinner\*in klickt das große Türchen an, es öffnet sich bei allen live mit dem Effekt dieses Türchens (sechs Effekte: Zittern und Aufspringen, Risse, Schneelawine, Wegfliegen wie Papier, Aufreißen wie Geschenkpapier, Konfetti). Der Admin kann ersatzweise öffnen.
6. **Preis annehmen:** Der Preis erscheint (Titel, Beschreibung, Bild, „Link zu deinem Preis“). Nur die Gewinner\*in sieht „Preis annehmen“. Danach heißt die Überschrift „[Name] hat dieses Türchen gewonnen“, für alle anderen ist der Preis ausgegraut und vernebelt.
7. **Nächstes Türchen befüllen:** Die Gewinner\*in zieht einen Preis aus der Preisliste auf das nächste Türchen ohne Preis (oder tippt ihn an) und sieht eine Vorschau, wie das Türchen morgen aussieht. Bis „Türchen schließen“ lässt sich der Preis tauschen, danach ist die Spielaktion abgeschlossen.

## Preisliste (Befüll-Backend)

- Zentrale Liste, gepflegt vom Admin.
- Jeder Eintrag ist ein **Preis** mit Bild, Beschreibung und Link. Ob der Link zu einem Shop oder zu einem lustigen Video führt, spielt für das Tool keine Rolle: Alle Einträge werden gleich behandelt und angezeigt.
- Bilder werden direkt im Admin hochgeladen (kein externes Hosting nötig).
- Richtwert für die Befüllung: mindestens die Hälfte der Einträge sollen kleine Sachpreise sein. Darauf achtet der Admin; das Tool prüft es nicht.
- Jeder Eintrag kann nur einmal vergeben werden. Sobald er einem Türchen zugeordnet ist, verschwindet er aus der Auswahl.
- Budget: Richtwert ca. 10 € pro Preis. Über Ausnahmen und das Gesamtbudget entscheidet der Admin beim Erfassen. Das Tool prüft hier nichts.

## Entscheidungen

- **Ende der Teilnahme:** Der Admin schließt eine Runde manuell. Wer bis dahin nicht gewürfelt hat, scheidet für dieses Türchen aus.
- **Keine Auswahl durch Gewinner\*in:** Hat die Gewinner\*in keinen Preis für das nächste Türchen gewählt, ordnet der Admin selbst zu.
- **Erstes Türchen:** Der Admin ordnet den Preis für Türchen 1 direkt zu.
- **Spät ausgewürfelte Türchen:** Wird ein Türchen erst nach seinem Kalendertag ausgewürfelt (z. B. Türchen 5 am 8.), wählt die Gewinner\*in den Preis für das nächste Türchen, das noch keinen Preis hat.
- **Mehrfachgewinne:** erlaubt, keine Einschränkung.
- **Art der Preise:** Alle Einträge werden gleich behandelt (Bild, Beschreibung, Link), egal ob Sachpreis oder Video-Link.
- **Nur heute:** Eintragen und Würfeln nur beim heutigen Türchen; vergangene, unentschiedene Türchen öffnet der Admin bei Bedarf.
- **Gewinner\*in festlegen:** bleibt ein Admin-Klick (nicht automatisch), damit die Spielleitung den Moment steuert.

## Nicht im Umfang

- Login und Benutzerkonten für Teilnehmende (Name per Eingabe wie bisher).
- Mehrere Kalender parallel.
- Bezahlung, Versand oder Budgetverwaltung im Tool.
- Titel und Bild automatisch aus dem Link holen, Auswahl alternativer Bilder der Webseite: bewusst kein Abruf externer Server durch den Server (Sicherheit). Preise werden von Hand mit Bild-Upload gepflegt.
- Automatisches Eintragen mit gemerktem Namen (Eintragen bleibt ein Klick).
- Zweispaltiges Layout der Würfelansicht (Karten bleiben untereinander).
