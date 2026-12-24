# Integration und Kontrolle

Quelle für Leistungen, Einzugsgebiet und Öffnungszeiten ist https://lamar-transport.de/ einschließlich der Unterseiten, abgerufen am 24.12.2026. Die damalige CHECK24-Angabe stammt von der Startseite. Vor Veröffentlichung beim Anbieter nachprüfen. Die Illustration stellt kein bestimmtes Fahrzeug dar.

## Vorschau

Nach dem Standard-Build erzeugt `python3 bundle.py` die lokale Lamar-Preview.html mit eingebetteten Seiten. Nur für die Ansicht mit JavaScript. Für die Website immer die einzelnen HTML-Seiten verwenden.

## Testsystem

1. Bestehende Website und Datenbank sichern. URL-Liste aus der bisherigen Sitemap und Search Console exportieren. Keine bestehende Installation mit dem Ausgabeordner überschreiben.
2. `python3 build.py --production` erzeugt release/ für https://lamar-transport.de/ mit indexierbaren Seiten. Testsystem separat vor Zugriff schützen. Die neuen Seiten einzeln integrieren. Bestehende Pfade /preisrechner/, /anfrage/, /presse/, /impressum/ und /datenschutz/ inklusive Formularverarbeitung und Einwilligungsverwaltung erhalten. Hinweise zu Kosten und Datenverarbeitung mit dem Betrieb abgleichen.
3. Bestehende Inhalte und eingehende Links der vier Leistungsseiten vergleichen, gute Inhalte und Bilder übernehmen. Die beiden neuen regionalen Seiten mit freigegebenen Projekten ergänzen. Kundenangaben anonymisieren. Die Verweise auf CHECK24, WhatsApp und beide Kontaktwege testen. Keine Anfragen ohne Zustimmung verschicken.
4. Preisrechner im Testsystem inklusive Bestätigung, Upload und E-Mail mit Testpostfach prüfen. Angaben zur Firma, insbesondere Zeiten auf Google Maps und anderen Portalen, abgleichen.
5. Tests nach beiden Builds mit Python, Playwright und installiertem Playwright Chromium über `python3 test_site.py` ausführen. Mobilgeräte, Tastaturbedienung und Ladezeiten zusätzlich am Zielsystem prüfen.

## Suche

Nach Freigabe die sieben URLs in die vorhandene Sitemap integrieren oder lamar-sitemap.xml zusätzlich anmelden. Bestehende robots.txt prüfen und nur öffentliche Seiten für Googlebot, Bingbot und OAI-SearchBot freigeben. Zugänglichkeit auch am CDN prüfen. Keine globalen Regeln für private Verzeichnisse ändern. Canonical, HTTP-Status, JSON-LD und Indexierbarkeit mit URL-Prüfung und Schema Validator kontrollieren.

Vorher und nach jeweils 28 Tagen die Suchanfragen ohne Firmennamen nach Stadt, Zielseite, Impressionen, Klicks und CTR vergleichen. Separat echte Angebotsanfragen und Aufträge nach Herkunft erfassen. Bei KI-Suchen dieselben Fragen, Quellen und Datum dokumentieren. Erwähnungen schwanken. Keine externen Tracker eingebaut.
