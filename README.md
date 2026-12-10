# Quowerk

*Früher Arbeitsname „Stundenwerk“. Module heißen schlicht Quowerk Anfrage, Quowerk Einsatz, Quowerk Stunden, Quowerk Rechnung und Quowerk Preise.*

Preisbaukasten, Planung, Einsatz, Stunden und Rechnung in einem Ablauf – für kleine Handwerks- und Außendienstbetriebe in DACH. Mitarbeiter und Kunden nutzen nur WhatsApp, das Büro eine Web-Ansicht.

> Dieses Repository enthält einen klickbaren Prototyp für Kundengespräche, noch keine echte Software.

## Ablauf

1. **Angebot** wird aus Tags und früheren Rechnungen vorgeschlagen und per WhatsApp an den Kunden gesendet.
2. **Kunde nimmt an** – direkt im Chat.
3. **Team einplanen** – Mitarbeiter bekommen den Einsatz per WhatsApp und bestätigen.
4. **Einstempeln** mit „Start“, **Ausstempeln** per Sprachnachricht. Stunden und Material werden automatisch erkannt.
5. **Kunde bestätigt den Stundenzettel** im Chat (digitaler Stundenlohnzettel nach VOB/B §15).
6. **Büro gibt Stunden frei.**
7. **Rechnung** aus den freigegebenen Stunden – E-Rechnung (ZUGFeRD/XRechnung), GiroCode, Zahlungslink per WhatsApp.

## Prototyp ansehen

`index.html` im Browser öffnen. Die Leiste oben sagt jeweils, was als Nächstes zu klicken ist; „Demo neu starten“ setzt alles zurück.

Mit GitHub Pages (Settings → Pages → Branch `main`, Ordner `/`) ist der Prototyp unter `https://anitsirhc.github.io/Quowerk/` erreichbar.

## Personaldienstleister: Anfrage bis Einsatzbestätigung

`ablauf.html` zeigt den Ablauf für Zeitarbeit und Agenturen: Der Kunde stellt eine Anfrage per Formular, die Agentur plant im Posteingang und Einsatzplan in fünf Schritten:

1. **Anforderung** – KI-Auszug der Rollen und Qualifikationen prüfen und bestätigen.
2. **Planung** – KI plant passendes Personal, unverbindliche Vorabinfo per WhatsApp („Passt“ reserviert bis Angebotsablauf).
3. **Angebot** – nach Rollen und Stunden, ohne Namen; interne Kalkulation daneben. Der Kunde nimmt an.
4. **Zusagen** – verbindliche Arbeitsanfrage an die Mitarbeiter; grün erst nach Zusage, bei Absage plant die KI Ersatz.
5. **Einsatzbestätigung** – an den Kunden, mit Namen (AÜG).

Der Kunde sieht: Anfrage erhalten → In Bearbeitung → Angebot erhalten → Angebot angenommen → Einsatz bestätigt.

## Backlog und Roadmap

**Standard-Ablauf (Basis für die Entwicklung):** Der oben beschriebene Ablauf in fünf Schritten – Anforderung → Planung → Angebot → Zusagen → Einsatzbestätigung – ist der Standard, den wir bauen. Neue Funktionen setzen auf diesem Ablauf auf.

**Roadmap: Prozesse anpassbar machen.** Agenturen sollen ihre Abläufe selbst gestalten können, zum Beispiel:

- Schritte hinzufügen, entfernen, umbenennen oder neu anordnen
- einzelne Schritte ein- oder ausschalten (z. B. die unverbindliche Vorabinfo)
- Statusnachrichten an Kunden und Mitarbeiter bearbeiten

Pflichtschritte bleiben fest: die Nennung der Mitarbeiter vor dem Einsatz (AÜG, rechtlich noch zu prüfen) und die Schritte, die Planung, Angebot und Rechnung brauchen.

**Backlog: KI und Datenverarbeitung in der EU.**

- **Angebotszusammenfassung ohne KI:** Die WhatsApp-Kurzfassung des Angebots wird direkt aus den strukturierten Angebotsdaten erzeugt (Positionen, Stunden, Satz, Summe, Gültigkeit) – kein Auslesen des PDFs nötig. Das PDF bleibt das verbindliche Dokument.
- **KI erst dort, wo Daten unstrukturiert sind:** Freitext-Anfragen, PDFs oder E-Mails von Kunden in Rollen und Termine übersetzen, Sprachnachrichten von Mitarbeitern auswerten.
- **Verarbeitung in der EU:** Claude über Google Cloud Vertex AI (Region „eu“) oder Amazon Bedrock in Frankfurt. Die direkte Anthropic-API bietet derzeit keine reine EU-Verarbeitung.
- **Pflichten:** Auftragsverarbeitungsvertrag mit Google bzw. AWS, Nennung als Unterauftragsverarbeiter in der Datenschutzerklärung, nur nötige Daten senden (keine Gesundheitsdaten, keine Leistungsbewertung von Mitarbeitern).
- **Offen:** Falls Kunden rein europäische Anbieter verlangen, europäische KI-Anbieter prüfen.

**Backlog: Übergabe bei Ausfall (z. B. Krankheit).** Fällt eine Disponentin oder ein Projektleiter aus, soll eine Vertretung jeden Vorgang sofort lesen und weiterführen können:

- **Übergabe-Ansicht pro Vorgang:** Stand im Ablauf, nächster Schritt, offene Antworten (Kunde und Mitarbeiter), Zusagen an den Kunden, Fristen (Angebot gültig bis, Vormerkung bis, Einsatzbeginn).
- **KI-Kurzfassung** aus Verlauf, Nachrichten und Änderungsprotokoll – nur aus dem, was im System steht; der Mensch prüft.
- **Zuständigkeit übertragen** mit einem Klick, einzeln oder alle Vorgänge einer Person; Vertretung wird im Protokoll vermerkt.
- **Kunde und Mitarbeiter** erhalten optional eine kurze Nachricht mit der neuen Ansprechperson.
- **Ohne Gesundheitsdaten:** Der Grund des Ausfalls wird nicht gespeichert, nur „vertreten durch“.

Alle Firmen, Personen und Beträge im Prototyp sind erfunden.
