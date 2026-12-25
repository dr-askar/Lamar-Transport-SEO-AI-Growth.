from pathlib import Path
import re,sys,json,xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlparse
src,out=map(Path,sys.argv[1:])
class Check(HTMLParser):
 def handle_starttag(self,t,a):
  a=dict(a)
  for key in ['src','href','srcset']:
   if key not in a:continue
   for ref in (a[key].split(',') if key=='srcset' else [a[key]]):
    ref=ref.strip().split()[0]
    if not ref.startswith('/'):continue
    dest=out/urlparse(ref).path.lstrip('/')
    if dest.is_dir():dest=dest/'index.html'
    if not dest.is_file():errors.add(str(dest))
errors=set()
for f in out.rglob('index.html'):
 s=f.read_text()
 Check().feed(s)
 if 'original' in f.parts:continue
 assert 'noindex' in s and s.count('<h1 ')+s.count('<h1>')==1,f
 for d in re.findall('<script type="application/ld\\+json">(.*?)</script>',s,re.S):json.loads(d)
 if 'growth' in s and '/growth.css' in s:
  assert 'href="/ratgeber/"' in s,f
for folder in ['original','preisrechner','wp-content/plugins/lamar-rechner']:
 for f in (src/folder).rglob('*'):
  if f.is_file():assert f.read_bytes()==(out/f.relative_to(src)).read_bytes()
assert len(ET.parse('sitemap-production.xml').getroot())==35
assert (out/'checkliste/index.html').read_text().count('type="checkbox"')==17
print('Broken paths:',errors)
assert not errors
for p in [src,out]:
 files=[(p/i.lstrip('/')) for i in re.findall('<img [^>]+?src="(.*?)"',(p/'index.html').read_text())]
 print('Home image src bytes',sum(f.stat().st_size for f in files))
