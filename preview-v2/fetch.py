import re,subprocess,concurrent.futures as cf
from pathlib import Path
src=Path('snapshots')
src.mkdir(exist_ok=True)
for page in 'home anfrage datenschutz entruempelung impressum klaviertransport moebeltransport preisrechner presse umzuege'.split():
 if not (src/page).exists():
  url='https://lamar-transport.de/'+('' if page=='home' else page+'/')
  subprocess.run(['curl','-fsSL','--max-time','45',url,'-o',str(src/page)],check=True)
def asset(u):
 p=Path('assets')/u.split('de/')[1].split('?')[0]
 if not p.resolve().is_relative_to(Path('assets').resolve()):raise ValueError(u)
 if p.is_file():return
 p.parent.mkdir(parents=True,exist_ok=True)
 for url in dict.fromkeys([u,u.split('?')[0]]):
  if not subprocess.call(['curl','-fsSL','--max-time','35',url,'-o',str(p)]):return
 print('missing',u,flush=True)
urls=set(re.findall(r"""https://lamar-transport.de/wp-[^\s'"()<>]+?\.(?:png|jpg|webp|ico|svg|woff2|css|js|jpeg)(?:\?ver=[.\d-]+)?""",' '.join(x.read_text() for x in src.iterdir())))
print(len(urls),flush=True)
with cf.ThreadPoolExecutor(7) as ex:list(ex.map(asset,[u for u in urls if not any(x in u for x in ('pow.js','quelle.js','consent.js'))]))
