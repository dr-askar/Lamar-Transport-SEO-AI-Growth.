# Lamar V3 · Region, Ratgeber und Bewertungen

Die private Vorschau enthält 33 Seiten sowie die ursprüngliche Vergleichsansicht. Der Rechner und seine Dateien bleiben bytegleich mit V2. Die Medien und die WordPress-Kopie werden im privaten Projekt gehalten.

## Reproduzieren

Mit der vorbereiteten V2-Ausgabe aus dem Nachbarordner, Python 3.10+, Pillow mit WebP-Unterstützung und ReportLab in diesem Ordner ausführen. Für jeden Lauf ein frisches Zielverzeichnis verwenden.

```sh
python3 build.py ../preview-v2/output ../dist-v3
python3 verify.py ../preview-v2/output ../dist-v3
python3 -m http.server 8080 -d ../dist-v3
```

Der Test prüft interne Pfade, Bildvarianten, JSON-LD-Syntax, die Sitemap und die Übereinstimmung mit den Rechnerdateien und der Vergleichsfassung. Die lokale Checkliste speichert nur den Status ihrer 17 Häkchen. Die Stadtquellen stehen in links.json in der Reihenfolge von content.py. Die drei Beispiele beziehen sich auf die auf der Startseite veröffentlichten CHECK24-Auszüge. Stand der Inhalte ist der 25. Dezember 2026.

## Übernahme in WordPress

Die statische Vorschau ist absichtlich privat, mit noindex und gesperrtem Crawling. Keinesfalls als Ganzes über die WordPress-Installation kopieren. Der Formulardienst bleibt im Originalsystem.

1. Im Staging die Inhalte von Einsatzorte, Ratgeber, Checkliste und Bewerten als WordPress-Seiten mit den in sitemap-production.xml vorgesehenen Pfaden anlegen. Aus den erzeugten Seiten nur den individuellen Hauptinhalt übernehmen. Hauptnavigation, Fußzeile, lokale Bilder sowie growth.css und tasks.js ins Theme einbinden. Die V2-Formularsperren, Vorschauhinweise, Vergleichsseiten und robots.txt der Vorschau nicht übernehmen.
2. Bestehende Service-URLs erhalten. Das Theme oder SEO-Plugin soll je Seite nur einen kanonischen Link und eine abgestimmte maschinenlesbare Firmenidentität ausgeben. Die Adresse bleibt Wolfenbüttel. Alle anderen Orte sind Einsatzgebiete. Bewertungen vor Veröffentlichung erneut prüfen. Keine selbst vergebenen Sterne als strukturierte Bewertung auszeichnen.
3. Das bewährte Google-Unternehmensprofil mit Adresse oder zulässigem Servicegebiet, Telefon und Erreichbarkeit Mo–Sa 8–20 Uhr abgleichen. QR-Code vor dem Druck auf zwei Geräten mit dem Google-Unternehmensprofil vergleichen. Rückmeldung neutral und unabhängig von der Zufriedenheit erbitten. Textvorschlag für eine freigegebene Nachricht folgt unten.
4. Im Zielsystem mobile Ansicht und Tastaturbedienung prüfen. Vor Freigabe den Checklisten-Speicher in den Datenschutzhinweisen berücksichtigen und echte Formularwege mit einem Testpostfach abnehmen. Preise, Steuerung des Rechners und Versandlogik bleiben unberührt.
5. Erst nach Freigabe öffentliche URLs auf Status 200, noindex, Googlebot, Bingbot, OAI-SearchBot und CDN-Beschränkungen prüfen. Vorhandene Sperren für private Bereiche behalten. sitemap-production.xml ist eine Prüfliste. Nur erreichbare und kanonische Seiten über die WordPress-Sitemap bei Google Search Console und Bing Webmaster Tools anmelden. Keine Vorschau-URL einreichen.

## Kundenfeedback

Vielen Dank für Ihren Auftrag bei Lamar Transport. Wie ist der Umzug für Sie gelaufen? Über eine ehrliche Bewertung freuen wir uns. Was hat gut funktioniert und was können wir verbessern?

https://search.google.com/local/writereview?placeid=ChIJB3H7ZshReQwRpWOB45-NzSo

## Messung

Jede Woche die neun Kombinationen aus Wolfenbüttel, Braunschweig und Salzgitter mit Umzugsunternehmen, Möbeltransport und Entrümpelung vergleichen. Für Search Console zwei gleich lange Zeiträume und identische Filter wählen. Die Datei queries.py vergleicht zwei CSV-Exporte der Abfrage-Tabelle lokal. Keine Kundendaten oder nicht öffentlichen Messdaten einchecken.

```sh
python3 queries.py vorher.csv aktuell.csv
```

Zusätzlich auf dem Produktivsystem pro Kanal qualifizierte Anfragen und Aufträge als Summen dokumentieren. Klicks auf Kontaktwege sind keine Buchungen. Google Maps und CHECK24 separat bewerten. Eine Suchstichprobe ist kein exakter lokaler Rang. KI-Nennungen nur mit tatsächlich beobachteter Antwort und verlinkter Quelle zählen.
