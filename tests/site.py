from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import os, subprocess, sys, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
class Page(HTMLParser):
    def __init__(self,source):
        super().__init__()
        self.attrs=[]; self.feed(source)
    def handle_starttag(self,tag,attr): self.attrs.append((tag,dict(attr)))
def run(origin):
    subprocess.run([sys.executable,'build.py'],cwd=root,env=dict(os.environ,PHALA_ORIGIN=origin),check=True)
    pages=list(dist.rglob('*.html')); assert len(pages)==10,len(pages)
    for path in pages:
        page=Page(path.read_text())
        ids=[a['id'] for t,a in page.attrs if 'id'in a];assert len(ids)==len(set(ids)),path
        assert sum(t=='h1' for t,a in page.attrs)==1,path
        assert len([a for t,a in page.attrs if t=='meta' and a.get('name')=='description'])==1,path
        assert all(a['for'] in ids for t,a in page.attrs if t=='label' and 'for' in a),path
        assert all('alt' in a for t,a in page.attrs if t=='img'),path
        assert not [(t,a) for t,a in page.attrs if 'style' in a or any(k.startswith('on') for k in a)],path
        canon=[a['href'] for t,a in page.attrs if t=='link' and a.get('rel')=='canonical']
        assert bool(canon)==bool(origin and path.name!='404.html'),path
        if not canon: assert 'noindex,nofollow' in path.read_text(),path
        for tag,attrs in page.attrs:
            if tag not in ['a','link','script','img']:continue
            u=attrs.get('href',attrs.get('src',''))
            if u.startswith('/'):
                p=dist/urlsplit(u).path.lstrip('/')
                assert p.is_file() or (p/'index.html').is_file(), (path,u)
    if origin:
        locs=ET.parse(dist/'sitemap.xml').findall('.//{*}loc')
        assert len(locs)==9 and len({x.text for x in locs})==9
        assert all(x.text.startswith(origin+'/') for x in locs)
        assert 'Sitemap: '+origin+'/sitemap.xml' in (dist/'robots.txt').read_text()
        assert (dist/'assets/share.png').stat().st_size>1000
    else:
        assert not (dist/'sitemap.xml').exists()
        assert 'Disallow: /\n' in (dist/'robots.txt').read_text()
try:
    run('')
    run('https://example.com')
    print('Static checks passed: 10 pages, internal links, accessibility basics, private robots and nine release sitemap URLs.')
finally:
    subprocess.run([sys.executable,'build.py'],cwd=root,check=True)
