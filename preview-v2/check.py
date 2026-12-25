from pathlib import Path
import re, json
from urllib.parse import urlparse
out=Path('output')
missing=set()
for path in out.rglob('index.html'):
 s=path.read_text()
 for u in re.findall(r"""(?:href|src)=['"](/[^'"]*)['"]""",s)+re.findall(r"""(/wp-content/[^ '"()<>]+\.(?:jpg|jpeg|webp|png|woff2))""",s):
  target=out/urlparse(u).path.lstrip('/')
  if not target.exists():missing.add(u)
 assert not any(x in s for x in ['"nonce":','/wp-json/','lamar-ads-config','type="submit"'])
 for d in re.findall('<script type="application/ld\\+json">(.*?)</script>',s,re.S):json.loads(d)
 assert 'noindex' in s
print(len(list(out.rglob('index.html'))),'pages; missing',missing)
assert not missing
