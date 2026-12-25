# Lamar V2 · Vergleich mit der WordPress-Oberfläche

Die aktuelle private Vorschau verwendet diese Version. Der Entwurf im Stammverzeichnis bleibt als V1 erhalten. Die vollständigen gerenderten Seiten und Medien bleiben in der privaten Vorschau. Dieses öffentliche Verzeichnis enthält nur die Werkzeuge und Ergänzungen.

## Ablauf

In diesem Ordner mit Python 3.10+, curl und Node.js ausführen. Für einen neuen Durchlauf ein frisches Arbeitsverzeichnis verwenden.

```sh
python3 fetch.py
python3 build_mirror.py snapshots assets output
python3 check.py
node test.cjs assets
python3 -m http.server 8080 -d output
```

Die Referenz liegt unter /original/, die erweiterte Variante unter /. Beide enthalten die lokalen Leistungstabs und die unveränderte öffentlich gelieferte engine.js. Stand 25.12.2026. Das Skript ist auf die Struktur von Rechner 2.5.0 zugeschnitten. Bei einer Änderung des Quellformats die Ausgabe vor jeder Freigabe prüfen. Die Vorschau darf keine Anfragen auslösen und enthält keine WordPress-Anmeldung.

Die öffentliche Konfiguration enthält keine vollständigen Eurotarife. Die Erweiterung zeigt berechnete Mengen und Teamgröße an. Entfernungen werden manuell erfasst. Für die Produktivintegration werden das WordPress-Theme, das vollständige Rechner-Plugin, die freigegebenen Einstellungen und ein Testsystem für die E-Mail- und Entfernungsdienste benötigt. Keine Zugangsdaten, personenbezogenen Daten oder internen Tarife in GitHub ablegen.
