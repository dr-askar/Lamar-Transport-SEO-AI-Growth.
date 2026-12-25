"""Apply the V4 layer to a fresh V3 build."""
from pathlib import Path
import sys,re,json,shutil
from html import escape
src,out=map(Path,sys.argv[1:3])
assert src.resolve()!=out.resolve()
shutil.copytree(src,out,dirs_exist_ok=True)
for path in ['style.css','motiv.webp','motiv-small.webp','plan.js','labels.js']:
 shutil.copyfile(path,out/path)
home=(src/'index.html').read_text()
site='https://lamar-transport.de'
def shell(s):
 start=s.index('<nav class="nav')
 stop=s.index('</nav>',start)
 n=s[start:stop].replace('href="/umzuege/"','href="/umzugsplaner/"').replace('>Umzüge<','>Umzugsplaner<')
 s=s[:start]+n+s[stop:]
 s=s.replace('</head>','<link rel="stylesheet" href="/style.css"></head>')
 return s.replace('<a href="/ratgeber/">Ratgeber</a><a href="/checkliste/">','<a href="/ratgeber/">Ratgeber</a><a href="/umzugsplaner/">Umzugsplaner</a><a href="/kartonetiketten/">Kartonetiketten</a><a href="/checkliste/">')
choices=[
 ('home','Wohnung & Haus','Vom WG-Zimmer bis zum Familienumzug','M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7'),
 ('single','Einzelne Möbel','Sofa, Schrank oder Waschmaschine','M5 12V8q0-3 3-3h8q3 0 3 3v4M5 14h14M5 18v2m14-2v2M5 14v-2a2 2 0 0 0-4 0v4q0 2 2 2h18q2 0 2-2v-4a2 2 0 0 0-4 0v2'),
 ('clear','Entrümpelung','Wohnung, Keller oder Dachboden','M3 8h18v13H3zM2 8l3-5h14l3 5M12 3v5M9 12h6'),
 ('rush','Kurzfristig','Wenn die Zeit knapp wird','M12 3a9 9 0 1 1-9 9M12 7v5l4 2M2 4h5M1 8h4')]
def choice(c):
 k,title,subtitle,d=c
 return f'<a href="/umzugsplaner/?type={k}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="{d}"/></svg><b>{title}</b><span>{subtitle}</span></a>'
intro=Path('home.html').read_text().replace('@CHOICES@',''.join(map(choice,choices)))
s=home[:home.index('<section class="wp-block-group hero')]+intro+home[home.index('<section id="leistungen"'):]
s=re.sub('<section class="grow gpad "><div class="container"><p class="ey">Häufig gesucht.*?</section>','',s,count=1,flags=re.S)
s=s.replace('Sechs Geschäftsbereiche, ein Ansprechpartner','Welche Aufgaben dürfen wir übernehmen?')
s=s.replace('Ein Dienstleister aus Wolfenbüttel mit breitem Leistungsspektrum','Lamar Transport aus Wolfenbüttel')
s=s.replace('Ihr Dienstleistungspartner für langfristige Kooperationen','Regelmäßige Touren und Aufträge für Unternehmen')
s=s.replace('href="/umzuege/">Umzüge</a>', 'href="/umzuege/">Umzüge</a>')
(out/'index.html').write_text(shell(s))
mapping={'studentenumzug':'student','seniorenumzug':'senior','firmenumzug':'office','kuechenumzug':'kitchen','kurzfristiger-umzug':'rush','entruempelung':'clear','moebeltransport':'single','kleintransport':'single','klaviertransport':'piano'}
for file in src.glob('*/index.html'):
 key=file.parent.name
 if key in ['original','preisrechner','impressum','datenschutz']:continue
 s=file.read_text()
 suffix='?type='+mapping.get(key,'home')
 if key.startswith('umzug-'):
  name=re.search('<h1>Umzug in (.*?)</h1>',s)
  if name:suffix+='&amp;city='+name[1]
 box='<div class="v4"><div class="below container"><div><strong>Was ist Ihr nächster Schritt?</strong>Planen Sie mit oder ohne festen Termin.</div><a class="yellow" href="/umzugsplaner/'+suffix+'">Persönlichen Plan erstellen →</a></div></div>'
 if key=='checkliste':
  box=box.replace('Was ist Ihr nächster Schritt?','Kartons schon gepackt?').replace('Planen Sie mit oder ohne festen Termin.','Drucken Sie farbige Etiketten für jeden Raum.').replace('/umzugsplaner/'+suffix,'/kartonetiketten/').replace('Persönlichen Plan erstellen','Etiketten gestalten')
 s=s.replace('</main>',box+'</main>')
 (out/key/'index.html').write_text(shell(s))
def sub(slug,title,desc,body):
 url=f'{site}/{slug}/'
 s=home.split('<main ')[0]+'<main id="inhalt">'+body+'</main>'+home.split('</main>')[1]
 s=s.replace('lt-new home','lt-new planning').replace('Originalansicht vergleichen','Ursprüngliche Startseite')
 s=re.sub('<title>.*?</title>',f'<title>{title} | Lamar Transport</title>',s)
 for key,value in [('og:title',title),('og:description',desc),('og:url',url),('description',desc)]:
  s=re.sub(f'(<meta (?:name|property)="{key}" content=")[^"]*',lambda m:m[1]+escape(value),s)
 s=re.sub('<link rel="canonical" [^>]*>',f'<link rel="canonical" href="{url}">',s)
 graph={'@context':'https://schema.org','@type':'WebPage','name':title,'description':desc,'url':url,'publisher':{'@id':site+'/#firma'},'inLanguage':'de'}
 s=re.sub('<script type="application/ld\\+json">.*?</script>','<script type="application/ld+json">'+json.dumps(graph,ensure_ascii=False)+'</script>',s,flags=re.S)
 (out/slug).mkdir(exist_ok=True)
 (out/slug/'index.html').write_text(shell(s))
sub('umzugsplaner','Umzugsplaner mit Kalender','Persönlicher Umzugsplan auf Deutsch, Englisch oder Arabisch. Termine in den Kalender übernehmen oder direkt eine Anfrage vorbereiten.','<div class="v4 tool" id="planner"><div class="container"><h1>Ihr persönlicher Umzugsplan</h1><p>Wählen Sie Ihren Umzug und Ihre Aufgaben. Für die interaktive Planung benötigen Sie JavaScript. <a href="/umzug-checkliste.pdf">Checkliste als PDF</a></p></div></div><script src="/plan.js" defer></script>')
sub('kartonetiketten','Kartonetiketten zum Ausdrucken','Etiketten für Umzugskartons nach Raum und Inhalt auf einem A4-Blatt erstellen.',Path('labels.html').read_text())
pages=sorted('/'+str(p.relative_to(out)).removesuffix('index.html') for p in out.rglob('index.html') if 'original' not in p.parts)
Path('sitemap-production.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+site+p+'</loc></url>' for p in pages)+'</urlset>')
