import re,json,shutil,sys
from pathlib import Path
src,assets,out=map(Path,sys.argv[1:])
site='https://lamar-transport.de'
out.mkdir(parents=True,exist_ok=True)
shutil.copytree(assets,out,dirs_exist_ok=True)
for f in ['upgrades.css','upgrades.js']:shutil.copy(f,out/f)
js=out/'wp-content/plugins/lamar-rechner/assets/js/rechner.js'
s=js.read_text()
# Retain the public calculator view. No request handlers or connections to WordPress in the sandbox.
s=s[:s.index('function fetchKm')] + '''
function setupAnfahrt(){return function(){};}
function setupDistance(panel,onChange){
  var input=panel.querySelector('[data-computed="route"]');
  if(!input)return function(){};
  var wrap=input.closest('[data-field-wrap]');
  function manual(){
    wrap.querySelector('[data-lr-distance-manual]').hidden=false;
    wrap.querySelector('[data-lr-distance-status]').textContent='Vorschau · Bitte die Strecke in Kilometern eintragen.';
  }
  manual();
  return manual;
}
''' + s[s.index('function initRechner'):s.index('function validateMode')]
s=s.replace('last = r;', 'last = r; if(window.updatePreview)updatePreview(panel,r,Engine);')
s+='''
activate(mode,false);
window.addEventListener("hashchange",function(){var key=location.hash.slice(1);if(Object.prototype.hasOwnProperty.call(panels,key)){activate(key,false);root.scrollIntoView();}});
}
document.querySelectorAll('[data-lr="rechner"]').forEach(initRechner);
})();
'''
js.write_text(s)
for file in src.iterdir():
 slug='' if file.name=='home' else file.name+'/'
 for modern in [False,True]:
  base='/' if modern else '/original/'
  other='/original/' if modern else '/'
  folder=out/base.strip('/')/slug
  folder.mkdir(parents=True,exist_ok=True)
  page=file.read_text()
  def script(m):
   tag=m[0]
   if 'application/ld+json' in tag:return tag
   if 'lamar-rechner-js-before' in tag:
    if slug!='preisrechner/':return ''
    data=json.loads(re.search(r'LamarRechnerData\|\|{},(.*)\);',tag)[1])
    safe={k:data[k] for k in ['schema','prices','settings','showPrice']}
    assert safe['showPrice'] is False
    return '<script>window.LamarRechnerData='+json.dumps(safe,ensure_ascii=False).replace('</','<\\/')+';</script>'
   if 'theme.js?' in tag or (slug=='preisrechner/' and ('/engine.js?' in tag or '/rechner.js?' in tag)):return tag
   return ''
  page=re.sub('<script\\b.*?</script>',script,page,flags=re.S|re.I)
  page=re.sub(r"""<link rel=['"](?:alternate|https://api.w.org/|EditURI|shortlink)['"][^>]*>""",'',page)
  page=re.sub(r"""<meta name=['"]robots['"][^>]*>""",'',page)
  page=page.replace('</head>','''<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="form-action 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; img-src 'self' data:; font-src 'self' data:">
<link rel="stylesheet" href="/upgrades.css"></head>''')
  page=page.replace(site+'/wp-content/','/wp-content/').replace(site+'/wp-includes/','/wp-includes/')
  page=re.sub(r'(<a\b[^>]*?href=")https://lamar-transport.de/',lambda m:m[1]+base,page)
  page=re.sub('<button [^>]*data-lamar-consent[^>]*>.*?</button>', '<span>Vorschau ohne Werbetracking</span>',page)
  page=page.replace('<form class="lr-form"','<form autocomplete="off" onsubmit="return false" class="lr-form"')
  page=page.replace('<fieldset class="lr-section lr-fieldset lr-contact">','<fieldset disabled class="lr-section lr-fieldset lr-contact">')
  page=page.replace('<button type="submit" class="lr-btn lr-submit">Unverbindlich anfragen</button>','<button type="button" disabled class="lr-btn lr-submit">Versand in Vorschau deaktiviert</button>')
  page=page.replace('<button type="submit"','<button disabled type="button"')
  if '<form' in page:
   note='<div class="lt-info">Private Vorschau · Nur Testdaten verwenden. Kein Versand, kein Upload. <a href="'+site+'/'+slug+'">Zum echten Formular ↗</a></div>'
   page=page.replace('<noscript>',note+'<noscript>')
  if modern:
   if slug in ['','preisrechner/']:
    page=page.replace('</main>',Path('questions.html').read_text()+'</main>',1)
   page=page.replace('<body class="','<body class="lt-new ')
   if not slug:
    page=re.sub('<h1 .*?</h1>','<h1 class="wp-block-heading"><em>Umzugsunternehmen</em> in Wolfenbüttel</h1>',page, count=1)
    page=re.sub('<p class="hero__text.*?</p>','<p class="hero__text wp-block-paragraph">Umzüge, Möbeltransporte und Entrümpelungen in Wolfenbüttel, Braunschweig und der Region. Auf Wunsch mit Einpackservice und Möbelmontage.</p>',page)
    page=page.replace('<em>Umzugsunternehmen','<em>Umzugs&shy;unternehmen')
    page=re.sub(r'(<div class="wp-block-buttons hero__actions.*?wa-button.*?</div>\s*</div>)',r'\1<a class="lt-stars" href="#kundenstimmen"><span>★★★★★</span> 4,9 von 5 · 58 CHECK24-Bewertungen · 12/2026</a>',page,count=1,flags=re.S)
    page=re.sub('<title>.*?</title>','<title>Umzugsunternehmen Wolfenbüttel &amp; Braunschweig | Lamar Transport</title>',page)
   if slug=='preisrechner/':
    page=re.sub('<p class="lead wp-block-paragraph">.*?</p>','<p class="lead wp-block-paragraph">Wählen Sie die Leistung und geben Sie den Umfang an. Hier sehen Sie Mengen und Aufwand. Den Preis erhalten Sie über das Originalformular.</p>',page,count=1)
    page=page.replace('<form autocomplete=', '''<script src="/upgrades.js"></script><div class="lt-price">Planungshilfe · Anfahrt nach Absprache
<strong id="local-price" aria-live="polite"></strong><div id="local-meta"></div><small id="local-notes"></small>
<details hidden><summary>Leistungen und Mengen anzeigen</summary><ul id="items"></ul></details></div>
<div class="lt-jumps" aria-label="Abschnitte"></div><form autocomplete=''')
    page=re.sub('<p class="lr-email-note">.*?</p>','<button type="button" class="lr-btn" id="return-price">Zur Übersicht ↑</button>',page)
  label='Originalansicht' if modern else 'Weiterentwicklung'
  page=page.replace('</body>',f'<div class="lt-switch">Private Vorschau · <a href="{other+slug}">{label} vergleichen</a></div></body>')
  (folder/'index.html').write_text(page)
