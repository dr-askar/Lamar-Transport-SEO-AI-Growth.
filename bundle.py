"""Portable offline preview. Internal links become fragment routes."""
import base64,json,re
from pathlib import Path
src=Path('dist')
pages={}
for f in sorted(src.rglob('index.html')):
    slug=f.parent.name if f.parent!=src else 'home'
    html=f.read_text()
    html=re.sub(r'href="(?:\.\./)?(?:([a-z-]+)/)?index.html"',lambda m:'href="#/'+(m[1] or 'home')+'"',html)
    html=re.sub(r'src="(?:\.\./)?van.svg"', 'src="data:image/svg+xml;base64,'+base64.b64encode((src/'van.svg').read_bytes()).decode()+'"',html)
    pages[slug]=html.split('<body>')[1].split('<script src=')[0]
assert len(pages)==7
script="""
function showPage(){
  const id=location.hash.slice(2);
  if(location.hash && !location.hash.startsWith('#/')) return;
  document.body.innerHTML=pages[id]||pages.home;
  document.title=document.querySelector('h1').innerText+' | Lamar Transport';
  scrollTo(0,0);
  initForm();
}
function initForm(){
"""+(src/'plan.js').read_text()+"""
}
window.addEventListener('hashchange',showPage);
showPage();
"""
Path('Lamar-Preview.html').write_text('<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><style>'+(src/'style.css').read_text()+'</style><body><noscript>Bitte JavaScript aktivieren.</noscript><script>const pages='+json.dumps(pages,ensure_ascii=False)+';'+script+'</script></body></html>')
