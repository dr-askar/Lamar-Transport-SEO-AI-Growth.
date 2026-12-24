from pathlib import Path
import json,shutil,xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
from urllib.parse import unquote
assert len(ET.parse('release/lamar-sitemap.xml').getroot())==7
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=None)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    for mode in ['release','dist']:
        files=list(Path(mode).rglob('index.html'))
        assert len(files)==7
        for f in files:
            page.goto(f.resolve().as_uri())
            assert page.locator('h1').count()==1
            assert bool(page.locator('meta[name=robots]').count())==(mode=='dist')
            assert json.loads(page.locator('script[type="application/ld+json"]').text_content())['@graph'][0]['@type']=='MovingCompany'
            for href in page.locator('a[href]').evaluate_all('(links)=>links.map(a=>a.getAttribute("href"))'):
                if href.startswith('#'): assert page.locator(href).count()
                elif ':' not in href: assert (f.parent/href).exists(),href
            for w in [320,390,768,1024,1440]:
                page.set_viewport_size(dict(width=w,height=850))
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(f,w)
                if f==Path('dist/index.html') and w in [390,1440]:
                    page.screenshot(path='/tmp/lamar'+str(w)+'.png')
    page.goto(Path('dist/index.html').resolve().as_uri())
    page.fill('#start','38302')
    page.fill('#end','38100')
    page.fill('#floor','0')
    page.click('button')
    assert 'Ziel: 38100' in unquote(page.get_attribute('#chat','href'))
    page.fill('#start','01234')
    assert not page.get_attribute('#chat','href')
    page.select_option('#kind',label='Entrümpelung')
    page.click('button')
    msg=unquote(page.get_attribute('#mail','href'))
    assert '38100' not in msg and '01234' in msg
    assert not errors,errors
    browser.close()
    print('OK: 7 pages, preview and release, 5 widths, internal links, metadata and draft')
