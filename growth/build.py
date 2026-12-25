"""Generate V3 from an isolated V2 static preview. No change to calculator or original/."""
from pathlib import Path
from html import escape,unescape
import sys,json,re,shutil
from PIL import Image
from content import cities,guides,tasks
from assets import create,review
src,out=map(Path,sys.argv[1:3])
assert src.resolve()!=out.resolve()
shutil.copytree(src,out,dirs_exist_ok=True)
create(out)
for asset in ['growth.css','tasks.js']:shutil.copy(asset,out/asset)
origin='https://lamar-transport.de'
home=(src/'index.html').read_text()
photo='/wp-content/uploads/2026/12/lamar-transporter-wolfenbuettel'
hero=photo+'-1024x683.jpg'
def image(pic=photo):
 return f'<img src="{pic}-1024x683.jpg" width="1024" height="683" fetchpriority="high" decoding="async" alt="Transporter von Lamar aus Wolfenbüttel" srcset="{pic}-300x200.jpg 300w, {pic}-768x512.jpg 768w, {pic}-1024x683.jpg 1024w, {pic}.jpg 1536w" sizes="(max-width: 990px) 100vw, 46vw">'
webps={}
for p in (src/'wp-content/uploads').rglob('*.jpg'):
 target=(out/p.relative_to(src)).with_suffix('.webp')
 if not target.exists():
  with Image.open(p) as im:im.save(target,'WEBP',quality=79,method=5)
 if target.stat().st_size<p.stat().st_size:webps['/'+str(p.relative_to(src))]='/'+str(target.relative_to(out))
def optimize(m):
 t=m[0]
 if 'uploads/' not in t:return t
 if 'loading=' not in t and 'fetchpriority="high"' not in t:t=t.replace('<img ','<img loading="lazy" ')
 if 'width=' not in t:
  path=src/re.search('src="/(.*?)"',t)[1]
  with Image.open(path) as im:t=t.replace('<img ',f'<img width="{im.width}" height="{im.height}" ')
 for before,after in webps.items():t=t.replace(before,after)
 return t
def slug(city):
 return 'umzug-'+city.lower().replace('ü','ue')
urls=json.loads(Path('links.json').read_text())
cities_by_key={slug(c[0]):c for c in cities}
names={k:c[0] for k,c in cities_by_key.items()}|{k:c[0] for k,c in guides.items()}|dict(umzuege='Umzüge',moebeltransport='Möbeltransport',entruempelung='Entrümpelung',klaviertransport='Klaviertransport',anfrage='Reinigung anfragen',preisrechner='Preisrechner',einsatzorte='Einsatzorte',ratgeber='Ratgeber',checkliste='Umzugscheckliste',bewerten='Bewertung abgeben')
def link(k,label=None):
 return f'<a href="/{k}/">{label or names[k]}</a>'
def section(s,extra=''):
 return f'<section class="grow gpad {extra}"><div class="container">{s}</div></section>'
def cards(items):
 return '<div class="gcards">'+''.join(f'<a class="gc" href="/{k}/"><small>{a}</small><b>{b}</b><span>{d}</span></a>' for k,a,b,d in items)+'</div>'
def chips():
 return '<div class="chips">'+''.join(link(k) for k in cities_by_key)+'</div>'
jump=section(cards([('einsatzorte','Region','Wo ziehen Sie um?','Neun Städte mit Hinweisen zur Anfahrt und Links zur Verwaltung.'),('checkliste','Zum Abhaken','Umzugscheckliste','17 Aufgaben vor, während und nach dem Umzug.'),('ratgeber','Ratgeber','Gut vorbereitet','Von der Parkplatzplanung bis zur Wohnungsübergabe.')]),'pale')
topics=section('<p class="ey">Häufig gesucht</p><h2>Welcher Umzug steht an?</h2><div class="links3">'+''.join(link(k) for k in list(guides)[:6])+'</div>')
bottom=section('<div class="links3">'+''.join(link(k) for k in ['einsatzorte','ratgeber','checkliste','bewerten'])+'<a href="/presse/">Presse</a><a href="/#geschaeftskunden">Geschäftskunden</a></div>','pale')
hub=section('<p class="ey">Von Wolfenbüttel aus</p><h2>Umzüge in der Region</h2><p>Unser Standort ist Wolfenbüttel. Wählen Sie Ihren Start- oder Zielort für Hinweise zur Planung vor Ort.</p>'+chips())
def nav(s):
 def item(k):
  return f'<li class="wp-block-navigation-item wp-block-navigation-link"><a class="wp-block-navigation-item__content" href="/{k}/"><span class="wp-block-navigation-item__label">{names[k]}</span></a></li>'
 return re.sub(r'<li [^>]*><a [^>]*href="/presse/".*?</li>',item('ratgeber')+item('einsatzorte'),s,count=1)
ld='<script type="application/ld\\+json">(.*?)</script>'
company=json.loads(re.search(ld,home)[1])
company.update({'@id':origin+'/#firma','logo':origin+'/wp-content/themes/lamar/assets/icons/logo-512.png','image':origin+hero})
company['sameAs'].append('https://umzug.check24.de/umzug/profil/movmljqode')
def schema(x):
 return '<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False).replace('</','<\\/')+'</script>'
def publish(k,s,title,desc,kind='WebPage',parent='',new=False):
 url=origin+'/'+(k+'/' if k else '')
 title=escape(title)
 desc=escape(desc)
 s=nav(s)
 s=re.sub('<title>.*?</title>',f'<title>{title}</title>',s)
 for key,value in [('og:title',title),('og:description',desc),('og:url',url),('og:image',origin+hero),('description',desc)]:
  s=re.sub(f'(<meta (?:name|property)="{key}" content=")[^"]*',lambda m:m[1]+value,s)
 s=re.sub('<link rel="canonical" [^>]*>',f'<link rel="canonical" href="{url}">',s)
 graph=[{'@type':kind,'@id':url+'#seite','url':url,'name':unescape(title),'description':unescape(desc),'inLanguage':'de','publisher':{'@id':origin+'/#firma'}}]
 if k:
  crumbs=[('', 'Start')]+([(parent,names[parent])] if parent else [])+[(k,names.get(k,unescape(title).split('|')[0].strip()))]
  graph.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':name,'item':origin+'/'+(key+'/' if key else '')} for i,(key,name) in enumerate(crumbs)]})
 if k in cities_by_key or k in ['umzuege','entruempelung','moebeltransport','klaviertransport']:
  graph.append({'@type':'Service','serviceType':'Umzug' if k in cities_by_key else names[k],'areaServed':names[k] if k in cities_by_key else company['areaServed'],'url':url,'provider':{'@id':origin+'/#firma'}})
 if not k or new:s=re.sub(ld,'',s)
 if not k:graph.append(company)
 else:graph.append({'@type':'MovingCompany','@id':origin+'/#firma','name':company['name'],'url':origin+'/','telephone':company['telephone'],'address':company['address']})
 s=s.replace('</head>','<link rel="stylesheet" href="/growth.css">'+schema({'@context':'https://schema.org','@graph':graph})+'</head>')
 s=s.replace('</main>',bottom+'</main>')
 s=re.sub('<img [^>]*>',optimize,s)
 path=out/k/'index.html'
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_text(s)
for file in [src/'index.html',*src.glob('*/index.html')]:
 k='' if file.parent==src else file.parent.name
 if k in ['original','preisrechner','impressum','datenschutz']:continue
 s=file.read_text()
 title=unescape(re.search('<title>(.*?)</title>',s)[1])
 desc=unescape(re.search('<meta name="description" content="(.*?)"',s)[1])
 if k=='':
  s=re.sub('<img fetchpriority="high"[^>]+>',image(),s,count=1)
  s=s.replace('<section id="leistungen"',jump+'<section id="leistungen"').replace('<section id="ueber-uns"',topics+'<section id="ueber-uns"').replace('<section id="kontakt"',hub+'<section id="kontakt"')
  s=s.replace('<section id="geschaeftskunden"',section('<div class="gactions"><b>Schon mit Lamar umgezogen?</b>'+link('bewerten','Erfahrungen auf Google teilen →')+'</div>')+'<section id="geschaeftskunden"')
  s=s.replace('<section id="kundenstimmen"',Path("projects.html").read_text()+'<section id="kundenstimmen"')
  desc='Umzug, Möbeltransport oder Entrümpelung in Wolfenbüttel, Braunschweig und Umgebung. Mit Einpackservice und Montage auf Wunsch. Jetzt anfragen.'
 elif k in ['umzuege','entruempelung','klaviertransport','moebeltransport']:
  s=s.replace('</main>',(topics if k=='umzuege' else '')+hub+'</main>')
 publish(k,s,title,desc)
def newpage(k,title,lead,body,parent='',kind='WebPage'):
 crumb=link(parent) if parent else '<a href="/">Lamar Transport</a>'
 cta='<div class="gactions"><a class="go" href="/preisrechner/">Zum Preisrechner →</a><a href="tel:+491727027748">0172 702 77 48</a></div>'
 if k=='checkliste':cta='<a class="go" download href="/umzug-checkliste.pdf">Checkliste als PDF ↓</a>'
 if k=='bewerten':cta=f'<a class="go" href="{review}">Auf Google bewerten ↗</a>'
 pic='/wp-content/uploads/2025/04/pexels-rdne-8292791'
 photo_tag=image()
 if k in guides or k in ['ratgeber','checkliste']:
  photo_tag=image(pic).replace('Transporter von Lamar aus Wolfenbüttel','Umzugskartons beim Einpacken').replace(pic+'.jpg',pic+'-1536x1024.jpg')
 intro=section(f'<div><p class="ey">{crumb}</p><h1>{title}</h1><p>{lead}</p>{cta}</div>'+photo_tag,'gintro')
 s=home.split('<main ')[0]+'<main id="inhalt">'+intro+body+'</main>'+home.split('</main>')[1]
 s=s.replace('lt-new home','lt-new growth').replace('Originalansicht vergleichen','Zur ursprünglichen Startseite')
 publish(k,s,title+' | Lamar Transport',lead,kind,parent,True)
def article(a,b,q,answer,source,related):
 return section(f'<div class="gcols"><article><div><h2>{a}</h2><p>{b}</p></div><div><h2>{q}</h2><p>{answer}</p>{source}</div></article><aside class="gside"><p class="ey">Weiter planen</p>'+''.join(link(k) for k in dict.fromkeys(related))+'</aside></div>')
for idx,(k,(city,focus,lead,a,b,q,answer,caption,key)) in enumerate(cities_by_key.items()):
 ref=f'<a href="{escape(urls[idx])}">Stadt {city} · {caption} ↗</a>'
 newpage(k,'Umzug in '+city,lead,article(a,b,q,answer,ref,[key,'checkliste','halteverbot','umzugskosten'])+hub,'einsatzorte')
newpage('einsatzorte','Umzüge in der Region','Unser Team startet in Wolfenbüttel. Hier finden Sie Hinweise für neun Orte in unserem Einsatzgebiet. Weitere Ziele stimmen wir persönlich mit Ihnen ab.',section(cards([(k,'Umzug',c[0],c[1]) for k,c in cities_by_key.items()]))+topics,kind='CollectionPage')
for k,(title,focus,lead,a,b,q,answer,key) in guides.items():
 source='<a href="https://www.gesetze-im-internet.de/sgb_2/__22.html">§ 22 Abs. 6 SGB II · Gesetzestext ↗</a>' if k=='jobcenter-umzug' else ''
 newpage(k,title,lead,article(a,b,q,answer,source,[key,'checkliste','ratgeber','einsatzorte'])+(hub if k=='halteverbot' else ''),'ratgeber','Article')
newpage('ratgeber','Ratgeber für Ihren Umzug','Was muss zuerst passieren? Wählen Sie Ihr Thema oder starten Sie mit der Checkliste zum Abhaken.',section(cards([('checkliste','Interaktiv','Umzugscheckliste','17 Aufgaben zum Abhaken oder Ausdrucken.')]+[(k,'Ratgeber',g[0],g[1]) for k,g in guides.items()]+[('einsatzorte','Region','Vor Ort','Städtische Anlaufstellen und lokale Hinweise.')])),kind='CollectionPage')
check=''.join('<div><h2>'+h+'</h2>'+''.join(f'<label><input type="checkbox"><span>{t}</span></label>' for t in items)+'</div>' for h,items in tasks)
newpage('checkliste','Ihre Umzugscheckliste','Vom ersten Termin bis zur letzten Kiste. Haken Sie Aufgaben hier ab oder nehmen Sie die Liste ausgedruckt mit.',section('<div class="gcols"><article id="tasks">'+check+'</article><aside class="gside"><h2 id="status" aria-live="polite">Ihr Fortschritt</h2><progress max="17" value="0" aria-label="Erledigte Aufgaben"></progress><p id="local">Die Häkchen werden nur in diesem Browser gespeichert.</p><button class="reset" id="clear">Fortschritt zurücksetzen</button><a href="/wohnungsuebergabe/">Zur Wohnungsübergabe →</a></aside></div><script src="/tasks.js" defer></script>'),'ratgeber')
newpage('bewerten','Wie lief Ihr Auftrag?','Ihre ehrliche Erfahrung hilft anderen bei der Auswahl. Was lief gut und was hätten wir besser machen können?',section('<div class="feedback"><div><h2>Mit dem Handy bewerten</h2><p>Scannen Sie den Code für Google oder öffnen Sie den Link oben. Wenn Sie über CHECK24 gebucht haben, nutzen Sie auch die Einladung zu Ihrer Buchung.</p><a href="https://maps.google.com/?cid=3084277037674881957">Lamar Transport UG auf Google Maps ↗</a></div><img class="qr" width="240" height="240" alt="QR-Code zur Google-Bewertung von Lamar Transport UG" src="/feedback.svg"></div>'))
pages=sorted('/'+str(p.relative_to(out)).removesuffix('index.html') for p in out.rglob('index.html') if 'original' not in p.parts)
print(len(pages),'pages',len(webps),'webp assets')
Path('sitemap-production.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+origin+p+'</loc></url>' for p in pages)+'</urlset>')
(out/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
