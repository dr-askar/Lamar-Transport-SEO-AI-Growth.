# Lamar Transport · V4

[Live-Vorschau](https://lamar-transport-vorschau.dr-m-askar.chatgpt.site/) · [Fertige Website](site/) · [ZIP herunterladen](https://github.com/dr-askar/Lamar-Transport-SEO-AI-Growth./archive/refs/heads/main.zip)

**الإصدار الرابع جاهز في مجلد site.** فك ضغط الملف بالكامل ثم شغّل `python3 start_v4.py` أو `py start_v4.py` على ويندوز. يفتح الموقع في المتصفح. للاستضافة انسخ محتويات مجلد site فقط إلى جذر النطاق.

## Start

ZIP vollständig entpacken. Im Projektordner mit Python 3.10+ starten.

- Windows — `py start_v4.py`
- macOS / Linux — `python3 start_v4.py`
- Alternativ — `python3 -m http.server 8080 --bind 127.0.0.1 --directory site`, dann http://127.0.0.1:8080/

Kein Download von lamar-transport.de, kein Build, kein npm und kein WordPress nötig. Für eine statische Vorschau den Inhalt von site/ am Domain-Stamm bereitstellen. Wegen absoluter Pfade weder per file:// noch in einem Unterverzeichnis öffnen.

## Umfang

35 Seiten plus 10 Vergleichsseiten unter /original/. Alle lokalen Medien, Schriften, Skripte und Druckvorlagen sind enthalten. Geprüfter Vorschau-Stand 4a2c10021d4a206ec2f7a94f63e81832c336e8a9. Die Dateien in site/ sind die direkt ausführbare Version. Änderungen dort werden beim nächsten Neuaufbau nicht automatisch übernommen.

Die Preisrechner-Vorschau bleibt unverändert. Kein Backend für verbindliche Preise, Buchungen oder Formularversand. WhatsApp, E-Mail, externe Bewertungen und Links benötigen die entsprechenden Dienste. Die Vorschau behält noindex und robots.txt. Vor einer produktiven Veröffentlichung die Hinweise in growth/README.md beachten.

## Entwicklung

Die früheren Entwicklungsstände bleiben erhalten. build.py und Lamar-Preview.html im Stamm gehören zu V1. preview-v2/ enthält die Werkzeuge zum Erfassen der Referenz, growth/ die Erweiterungen V3 und studio/ das Design und die Werkzeuge V4. Zum Anzeigen von V4 sind diese Schritte nicht erforderlich.
