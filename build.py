"""Generate static pages. Preview is safe by default."""
import json, shutil, sys
from pathlib import Path
from html import escape
from datetime import date

root = Path(__file__).parent
live = '--production' in sys.argv
out = root / ('release' if live else 'dist')
out.mkdir(exist_ok=True)
site = 'https://lamar-transport.de/'
wa = 'https://wa.me/491727027748'
check = 'https://umzug.check24.de/umzug/profil/movmljqode'
pages = {
'umzuege': ('Umzüge', 'Umzüge in Wolfenbüttel und Braunschweig', 'Vom Einpacken bis zur Möbelmontage wählen Sie selbst, welche Arbeiten wir übernehmen. Auch Firmenumzüge und Küchenmontage sind möglich.', [
('Was kostet mein Umzug?', 'Für die Schätzung zählen unter anderem Möbelmenge, Strecke, Etagen und Montage. Geben Sie im Preisrechner auch die Kartons an, die das Team für Sie packen soll. Den verbindlichen Preis erhalten Sie nach Prüfung.'),
('Was ist beim Küchenumzug wichtig?', 'Senden Sie Fotos und Maße der alten und der neuen Küche. Klären Sie vorab, welche Teile wiederverwendet werden und welche Anschlüsse separat organisiert werden müssen.'),
('Wie organisiere ich einen Büroumzug?', 'Kennzeichnen Sie jeden Arbeitsplatz mit einer Nummer und dem Zielraum. Teilen Sie uns Zeitfenster, Ladezugang und die Reihenfolge der Abteilungen mit.')]),
'moebeltransport': ('Möbeltransport','Möbeltransport in Wolfenbüttel und Umgebung','Ein Sofa vom Verkäufer abholen oder eine Waschmaschine bis in die Wohnung tragen lassen? Wir transportieren auch einzelne Stücke.',[
('Welche Maße brauchen Sie?', 'Nennen Sie Breite, Höhe und Tiefe des größten unzerlegten Teils. Messen Sie auch die engste Tür und den Treppenabsatz an beiden Adressen.'),
('Was bedeutet 2-Mann-Handling?', 'Zwei Mitarbeiter übernehmen das Tragen und die Lieferung schwerer oder sperriger Gegenstände. Geben Sie bei der Anfrage an, wo das Stück abgestellt werden soll.'),
('Kann ich Montage dazubuchen?', 'Ja. Geben Sie an, ob das Möbel am Start zerlegt und am Ziel wieder aufgebaut werden soll. Ein Foto der Befestigungen hilft bei der Planung.')]),
'entruempelung': ('Entrümpelung','Entrümpelung und Haushaltsauflösung in Wolfenbüttel','Wir räumen Keller, Wohnungen und Gewerbeflächen und übernehmen Abtransport und fachgerechte Entsorgung.',[
('Wie schätze ich die Menge?', 'Bei einer ganzen Wohnung können Sie die Wohnfläche angeben. Für einen Teilbereich hilft das Volumen. Ein Stapel von 2 × 1 × 1,5 Metern entspricht etwa 3 m³.'),
('Wie bereite ich eine Haushaltsauflösung vor?', 'Sichern Sie persönliche Unterlagen und markieren Sie alles, was bleiben soll. Fotografieren Sie auch Dachboden, Keller und schwer zugängliche Bereiche.'),
('Kann ich eine Reinigung anfragen?', 'Ja. Beschreiben Sie die gewünschten Reinigungsarbeiten separat, damit der Umfang für die Übergabe abgestimmt werden kann.')]),
'klaviertransport': ('Klaviertransport','Klaviertransport in Wolfenbüttel und Braunschweig','Für Klavier, Flügel oder Digitalpiano planen wir den Transport passend zum Instrument und zum Zugang an beiden Adressen.',[
('Welche Fotos helfen bei der Planung?', 'Fotografieren Sie das Instrument, die engste Treppenkurve und die Hauseingänge. Geben Sie Modell, Maße und Gewicht an, soweit bekannt.'),
('Was passiert bei einem engen Treppenhaus?', 'Bitte messen Sie Türbreiten und Treppenabsätze. Teilen Sie uns mit, ob ein Außenaufzug oder ein Kran erforderlich sein könnte. Die Machbarkeit klären wir vor der Zusage.'),
('Kann das Klavier mit dem Hausrat umziehen?', 'Ja. Erwähnen Sie das Instrument ausdrücklich bei der Umzugsanfrage, damit wir den zusätzlichen Aufwand einplanen können.')]),
'umzug-braunschweig': ('Braunschweig','Umzug in Braunschweig','Wer aus Braunschweig wegzieht oder innerhalb der Stadt umzieht, kann bei unserem Team aus Wolfenbüttel Möbeltransport, Montage und Einpackhilfe kombinieren.',[
('Wie plane ich einen Umzug in ein Obergeschoss?', 'Bei einem auf CHECK24 bewerteten Umzug von Braunschweig nach Wuppertal mussten viele Kartons in den sechsten Stock ohne Aufzug. Geben Sie deshalb für beide Häuser die tatsächlichen Etagen und den Aufzugzugang an.'),
('Welche Angaben helfen bei einer Abholung in Braunschweig?', 'Nennen Sie die Abhol- und Zielpostleitzahl. Bei einem Hinterhaus beschreiben Sie zusätzlich den Weg vom möglichen Stellplatz bis zur Tür, einschließlich Stufen und Durchfahrten.'),
('Was muss ich für einen Fernumzug abstimmen?', 'Stimmen Sie die Schlüsselübergabe am Ziel mit der Ankunft ab. Informieren Sie uns über feste Zeitfenster für den Zugang zu beiden Wohnungen.')]),
'umzug-wolfenbuettel-braunschweig': ('Wolfenbüttel – Braunschweig','Von Wolfenbüttel nach Braunschweig umziehen','Ob in Richtung Braunschweig oder zurück nach Wolfenbüttel, so bereiten Sie beide Adressen für eine gemeinsame Anfrage vor.',[
('Welche Strecke soll ich im Rechner angeben?', 'Tragen Sie die Postleitzahlen beider Wohnungen ein. Der Preisrechner schätzt daraus die Entfernung. Der tatsächliche Trageweg zum Fahrzeug kommt bei der Planung hinzu.'),
('Wie vermeide ich Wartezeit zwischen den Wohnungen?', 'Klären Sie vor dem Beladen, wann Sie in die Zielwohnung dürfen. Bei zeitgleicher Übergabe kann eine zweite Person am Ziel die Räume öffnen und Kartons zuweisen.'),
('Lohnt sich ein separater Möbeltransport?', 'Wenn nur einzelne Stücke zwischen den Städten bewegt werden, wählen Sie im Rechner Möbeltransport. Für eine komplette Wohnung mit Kartons und Montage wählen Sie Umzug.')])
}
homefaq=[('Wo ist Lamar Transport ansässig?', 'Unser Sitz ist am Glatzer Weg 8 in Wolfenbüttel. Wir übernehmen unter anderem Aufträge in Braunschweig, Salzgitter, Wolfsburg, Goslar, Hildesheim, Peine, Helmstedt und Gifhorn. Weitere Ziele auf Anfrage.'),
('Wie bekomme ich eine Preisschätzung?', 'Wählen Sie im Preisrechner die Leistung und geben Sie die Details ein. Sie erhalten eine unverbindliche Schätzung per E-Mail. Ein verbindliches Angebot folgt nach Prüfung der Angaben.'),
('Kann ich kurzfristig einen Termin bekommen?', 'Rufen Sie uns montags bis samstags von 8 bis 20 Uhr an. Nennen Sie den Wunschtermin, beide Orte und die wichtigsten Möbelstücke. Wir prüfen die Verfügbarkeit.')]
company={'@type':'MovingCompany','@id':site+'#firma','name':'Lamar Transport UG','url':site,'telephone':'+491727027748','email':'info@lamar-transport.de','address':{'@type':'PostalAddress','streetAddress':'Glatzer Weg 8','postalCode':'38302','addressLocality':'Wolfenbüttel','addressCountry':'DE'},'areaServed':['Wolfenbüttel','Braunschweig','Salzgitter','Wolfsburg','Goslar','Hildesheim','Peine','Helmstedt','Gifhorn'],'openingHoursSpecification':{'@type':'OpeningHoursSpecification','dayOfWeek':['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],'opens':'08:00','closes':'20:00'},'sameAs':[check]}
for name in ['',*pages]:
    home=not name
    folder=out/name
    folder.mkdir(exist_ok=True)
    prefix='' if home else '../'
    def link(slug=''):
        return prefix+(slug+'/' if slug else '')+('' if live else 'index.html') or './'
    url=site+(name+'/' if name else '')
    short,title,desc,faq=pages.get(name,('Start','Umzugsunternehmen in Wolfenbüttel','Wir packen ein, transportieren und montieren Ihre Möbel. In Wolfenbüttel, Braunschweig und der Region – auch für einzelne Stücke.',homefaq))
    heading='Umziehen in <span>Wolfenbüttel</span> &amp; Umgebung' if home else title
    graph=[company,{'@type':'WebPage','url':url,'name':title,'inLanguage':'de','about':{'@id':site+'#firma'}}]
    if name:
        graph.append({'@type':'Service','name':title,'url':url,'provider':{'@id':site+'#firma'}})
    data=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)
    cards=''.join(f'<a class="card" href="{link(k)}"><span class="tag">0{i} / Service</span><h3>{v[0]}</h3><p>{v[2]}</p><b>Details ansehen →</b></a>' for i,(k,v) in enumerate(list(pages.items())[:4],1) if k!=name)
    questions=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in faq)
    opts=''.join(f'<option {"selected" if name==k else ""}>{v[0]}</option>' for k,v in list(pages.items())[:4])
    robots='' if live else '<meta name="robots" content="noindex, nofollow">'
    review='4,9 / 5 · 58 Bewertungen auf CHECK24 (12/2026)' if date.today().year<=2026 else 'Kundenbewertungen auf CHECK24'
    html=f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Lamar Transport UG</title>{robots}<meta name="description" content="{escape(desc)}"><link rel="canonical" href="{url}">
<meta property="og:title" content="{title} | Lamar Transport"><meta property="og:url" content="{url}"><meta property="og:description" content="{escape(desc)}">
<link rel="stylesheet" href="{prefix}style.css"><script type="application/ld+json">{data}</script></head><body>
<header><nav class="wrap"><a class="brand" href="{link()}"><i></i><span>LAMAR<small>TRANSPORT</small></span></a><a href="#service">Leistungen</a><a href="#region">Region</a><a href="#fragen">Fragen</a><a href="#plan">Anfrage</a><a class="phone" href="tel:+491727027748">Tel. 0172 702 77 48</a></nav></header>
<main><div class="hero"><div class="wrap"><div><p class="eyebrow">Lamar Transport UG · Wolfenbüttel</p>
<h1>{heading}</h1><p>{desc}</p>
<div class="buttons"><a class="btn" href="{site}preisrechner/">Preis berechnen</a><a class="btn outline" href="{wa}">WhatsApp</a></div>
<small>Unverbindliche Schätzung per E-Mail · <a href="#plan">Anfrage vorbereiten</a></small></div>
<img src="{prefix}van.svg" width="640" height="430" style="height:auto" alt="Illustration eines Lamar-Transporters mit Umzugskartons"></div></div>
<div class="strip"><div class="wrap"><a href="{check}"><span class="stars" aria-hidden="true">★★★★★</span> {review}</a><b>Mo–Sa · 8–20 Uhr</b></div></div>
<section class="wrap" id="service"><p class="tag">Unser Angebot</p><h2>{'Was möchten Sie bewegen?' if home else 'Weitere Leistungen'}</h2><div class="grid">{cards}</div></section>
<section class="wrap split" id="plan"><div><p class="tag">Anfrage vorbereiten</p><h2>Alle Details in einer Nachricht</h2><p>Erstellen Sie eine kurze Anfrage ohne Anmeldung. Ergänzen Sie vor dem Senden Ihren Wunschtermin und die wichtigsten Gegenstände.</p><a href="{site}preisrechner/">Direkt zur Preisschätzung</a></div>
<div class="panel"><form hidden id="planner"><div class="fields"><label>Leistung<select id="kind">{opts}</select></label><label>Umzugskartons<input id="boxes" type="number" min="0" max="9999" placeholder="Anzahl"></label>
<label>Start-PLZ<input required inputmode="numeric" id="start" pattern="[0-9]{{5}}" maxlength="5" placeholder="38302"></label><label id="dest">Ziel-PLZ<input required inputmode="numeric" id="end" pattern="[0-9]{{5}}" maxlength="5" placeholder="38100"></label>
<label>Etage am Start<input type="number" id="floor" min="-5" max="100" placeholder="0 = EG"></label><label>Aufzug am Start<select id="lift"><option>Unbekannt</option><option>Ja</option><option>Nein</option></select></label></div>
<div class="buttons"><button>Text erstellen →</button></div><output aria-live="polite"></output><div id="send" hidden><div class="buttons"><a class="btn dark" id="chat">WhatsApp öffnen</a><a id="mail">E-Mail öffnen</a></div></div><p>Die Eingaben bleiben bis zum Öffnen von WhatsApp oder E-Mail in Ihrem Browser.</p></form><noscript>Rufen Sie uns an oder schreiben Sie uns an info@lamar-transport.de.</noscript></div></section>
<section id="region" class="wrap"><p class="tag">In der Region</p><h2>Von hier aus geht’s weiter</h2><div class="links"><a href="{link('umzug-braunschweig')}">Umzug in Braunschweig →</a><a href="{link('umzug-wolfenbuettel-braunschweig')}">Wolfenbüttel ↔ Braunschweig</a><a href="{link('umzuege')}">Privat- und Firmenumzüge</a></div></section>
<section class="wrap split" id="fragen"><div><p class="tag">Gut zu wissen</p><h2>Häufige Fragen</h2></div><div>{questions}</div></section>
<section class="wrap"><h2>Weitere Dienste von Lamar</h2><div class="links"><a href="{site}anfrage/">Reinigung &amp; Sanierung</a><a href="{site}presse/">Unternehmensprofil</a><a href="mailto:info@lamar-transport.de">Logistik &amp; Glasfaserausbau anfragen</a></div></section></main>
<footer><div class="wrap"><p><b>Lamar Transport UG</b><br>Glatzer Weg 8, 38302 Wolfenbüttel</p><p><a href="tel:+491727027748">0172 702 77 48</a><br><a href="mailto:info@lamar-transport.de">info@lamar-transport.de</a></p><a href="{site}impressum/">Impressum</a><a href="{site}datenschutz/">Datenschutz</a></div></footer><script src="{prefix}plan.js"></script></body></html>'''
    (folder/'index.html').write_text(html,encoding='utf8')
for file in ['plan.js','style.css','van.svg']:
    shutil.copy(root/file,out/file)
if live:
    urls=[site]+[site+slug+'/' for slug in pages]
    (out/'lamar-sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
