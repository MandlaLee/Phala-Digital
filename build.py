from pathlib import Path
from html import escape as E
from urllib.parse import urlsplit
import json, os, shutil, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parent
DIST=ROOT/'dist'
C=json.loads((ROOT/'config.json').read_text())
P=json.loads((ROOT/'projects.json').read_text())
ORIGIN=os.getenv('PHALA_ORIGIN',C['origin']).rstrip('/')
ENDPOINT=C['enquiryEndpoint']
KEY=C.get('turnstileSiteKey','')
PRICES=C['prices']
if ORIGIN:
    u=urlsplit(ORIGIN)
    assert u.scheme=='https' and u.hostname and u.path=='' and not (u.query or u.fragment or u.username), 'Set an HTTPS origin without a path.'
assert not ENDPOINT or ENDPOINT=='/api/enquiry', 'Use the same-origin enquiry endpoint.'
assert not ENDPOINT or KEY, 'Public submission requires a Turnstile site key.'
for social in C['socials']:
    u=urlsplit(social['url'])
    assert u.scheme=='https' and u.hostname and not u.username, 'Use verified HTTPS social links.'
if DIST.exists(): shutil.rmtree(DIST)
shutil.copytree(ROOT/'public',DIST)
PAGES={}
GH='https://github.com/MandlaLee/'
ART='<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 480 420" preserveAspectRatio="xMidYMid slice" fill="none"><path d="M24 24H456V396H24Z M24 120H456 M24 216H456 M24 312H456 M120 24V396 M216 24V396 M312 24V396 M408 24V396" stroke="#a2b3f6" opacity=".45"/><path d="M91 88H379V255H162V332H91V88Z M162 147V195H308V147H162Z" fill="#e7f995" fill-rule="evenodd"/><path d="M315 295H371V332H315z" fill="#fff"/><circle cx="418" cy="65" r="13" stroke="white" stroke-width="2"/><path d="M418 58v14m-7-7h14" stroke="white" stroke-width="2"/></svg><div class="art-label"><span>Phala Digital</span><span>Design &amp; development</span></div></div>'
def btn(url,label,cl=''):
    return f'<a class="btn {cl}" href="{E(url)}">{E(label)}</a>'
def title(tag,heading,description=''):
    lead=f'<p class="lede">{E(description)}</p>' if description else ''
    return f'<section class="intro wrap"><p class="kicker">{E(tag)}</p><h1 class="page-title">{E(heading)}</h1>{lead}</section>'
def cta():
    return '<section class="section cta"><div class="wrap"><p class="kicker">Work with Phala</p><h2>Start with the brief.</h2><p>Tell us what you need and what a good outcome looks like.</p><div class="actions">'+btn('/contact/','Start an enquiry','lime')+'</div></div></section>'
def project_path(p): return '/work/'+p['slug']+'/'
def landing(p): return p['live'] or project_path(p)
def project_cards():
    return '<div class="projects">'+''.join(f'<article class="project"><a href="{project_path(p)}" aria-label="Read about {E(p["name"])}"><img src="/assets/{p["slug"]}.svg" width="640" height="390" alt="" loading="lazy"></a><div><p class="kicker">{E(p["kind"])}</p><h3><a href="{project_path(p)}">{E(p["name"])}</a></h3><p>{E(p["description"])}</p></div></article>' for p in P)+'</div>'
def package_cards():
    packages=[('Starter Site','For a business that needs one clear page.',['One responsive page','Services and contact links','Page metadata and search basics']),('Business Site','For teams that need to explain several services and collect enquiries.',['Up to five pages','Project gallery and enquiry flow','Editing handover']),('Custom Build','For brands, tools or websites that need a more specific scope.',['Workflow and requirements discovery','Custom interface and implementation','Agreed milestones and handover'])]
    out=[]
    for name,desc,items in packages:
        slug=name.lower().replace(' ','-')
        price=E(PRICES.get(slug,'Request a quote' if slug!='custom-build' else 'By quotation'))
        out.append(f'<article class="card"><h3>{E(name)}</h3><p class="price">{price}</p><p>{E(desc)}</p><ul>'+''.join(f'<li>{E(x)}</li>' for x in items)+f'</ul>{btn("/contact/?package="+slug,"Choose "+name,"alt")}</article>')
    return '<div class="cards">'+''.join(out)+'</div>'
def quick_services():
    offers=[('Professional CV','R100'),('Promotional poster','R150'),('Business flyer','R150'),('Logo design','R250'),('Website repairs','From R250'),('Company profile','R350'),('Starter website with .co.za domain','R650'),('Business launch package','R2,500'),('Website care','R199/month')]
    return '<div class="cards">'+''.join(f'<article class="card"><h3>{E(name)}</h3><p class="price">{E(price)}</p>{btn("/contact/","Request a quote","alt")}</article>' for name,price in offers)+'</div><p>Domain availability, renewal, hosting, revisions and ongoing support are confirmed in your quotation. The launch package includes a website, logo, company profile and three promotional graphics. Website care includes basic maintenance and limited content updates.</p>'
def layout(path,t,d,body):
    name=t if path=='/' else t+' | Phala Digital'
    url=ORIGIN+path
    robots='<meta name="robots" content="noindex,nofollow">' if not ORIGIN or path=='/404.html' else ''
    canonical=f'<link rel="canonical" href="{E(url)}"><meta property="og:url" content="{E(url)}"><meta property="og:image" content="{E(ORIGIN)}/assets/share.png"><meta name="twitter:card" content="summary_large_image">' if ORIGIN and path!='/404.html' else ''
    script='<script defer src="/assets/studio.js"></script>'
    if ENDPOINT and path=='/contact/': script+='<script defer src="https://challenges.cloudflare.com/turnstile/v0/api.js"></script>'
    org=''
    if path=='/' and ORIGIN:
        j={"@context":"https://schema.org","@type":"Organization","name":"Phala Digital","url":ORIGIN+'/',"logo":ORIGIN+'/assets/mark.svg',"description":d,"areaServed":{"@type":"Country","name":"South Africa"},"sameAs":[x['url'] for x in C['socials'] if x['label']!='GitHub']}
        if not j['sameAs']: del j['sameAs']
        org='<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False).replace('<','\\u003c')+'</script>'
    nav=[('/services/','Services'),('/work/','Work'),('/about/','About'),('/contact/','Start a project')]
    nav_html=''.join(f'<a href="{href}"'+(' aria-current="page"' if path==href or href=='/work/' and path.startswith(href) else '')+(' class="btn"' if href=='/contact/' else '')+f'>{label}</a>' for href,label in nav)
    social=''.join(f'<a href="{E(x["url"])}">{E(x["label"])}</a>' for x in C['socials'])
    html=f'''<!doctype html><html lang="en-ZA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(name)}</title><meta name="description" content="{E(d)}">{robots}{canonical}<meta property="og:type" content="website"><meta property="og:site_name" content="Phala Digital"><meta property="og:title" content="{E(name)}"><meta property="og:description" content="{E(d)}"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/studio.css">{org}{script}</head>
<body><a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap"><a class="brand" href="/"><img src="/assets/mark.svg" width="29" height="29" alt="">PHALA DIGITAL</a><nav class="nav" aria-label="Main navigation">{nav_html}</nav></div></header><main id="main">{body}</main><footer class="foot"><div class="wrap"><div><strong>Phala Digital</strong><br>Independent digital studio · South Africa</div><nav aria-label="Footer navigation"><a href="/privacy/">Privacy</a>{social}</nav></div></footer></body></html>'''
    file=DIST/('404.html' if path=='/404.html' else path.strip('/')+'/index.html' if path!='/' else 'index.html')
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(html)
    if path!='/404.html': PAGES[path]=name
rail=''.join(f'<li><a href="{E(landing(p))}"><img src="/assets/{p["slug"]}-mark.svg" width="34" height="34" alt="">{E(p["label"])}</a></li>' for p in P)
home='<section class="hero wrap"><div><p class="kicker">Digital studio · Phalaborwa, South Africa</p><h1>Built to <span>be found.</span></h1><p class="lede">Affordable websites, branding and digital design for South African businesses. Websites from R500. Professional design from R100.</p><div class="actions">'+btn('/contact/','Start a project')+btn('/work/','Explore our work','alt')+'</div></div>'+ART+'</section>'
home+='<section class="band" aria-labelledby="band-title"><div class="wrap"><div class="headrow"><h2 id="band-title" class="kicker">Work from the studio</h2><button class="motion" type="button" aria-pressed="false" hidden>Pause motion</button></div><div class="rail"><div class="track"><ul>'+rail+'</ul></div></div></div></section>'
home+='<section class="section wrap"><p class="kicker">Services &amp; packages</p><h2>A clear place to start.</h2><p class="lede">Choose an affordable website package or explore our design services.</p>'+package_cards()+'</section><section class="section divider"><div class="wrap"><p class="kicker">Real projects</p><h2>What the work does.</h2>'+project_cards()+'</div></section>'+cta()
layout('/','Phala Digital | Web Design & Development in South Africa','Phala Digital is a Phalaborwa-based studio designing websites, web apps and digital identities for South African businesses.',home)
services=title('Services','What are we building?','From a single business website to a custom web app, start with the scope you need.')
services+='<section class="wrap section" aria-label="Website packages">'+package_cards()+'<p class="lede">Scope and pricing are agreed before work starts. Hosting, domain registration, content and ongoing support are quoted separately when needed.</p><h2>Design and business services.</h2>'+quick_services()+'</section>'
services+='<section class="section divider"><div class="wrap grid2"><div><p class="kicker">Studio services</p><h2>Built around the brief.</h2></div><div class="content"><h2>Web design and development</h2><p>Responsive sites, landing pages and redesigns, with clear information, accessible navigation and a practical handover.</p><h2>Web apps and workflows</h2><p>Browser-based tools, bookings and forms shaped around the people who will use them.</p><h2>Digital identity</h2><p>Typography, colour and visual rules that connect your website and digital materials.</p></div></div></section>'
services+='<section class="section divider faq"><div class="wrap grid2"><h2>Common questions.</h2><div><details><summary>What do I need to get started?</summary><p>Tell us what you offer, who needs it and the main action you want people to take. If you already have a site or brand assets, share their links in the brief.</p></details><details><summary>Can you improve an existing website?</summary><p>Yes. Start by sharing the current URL and where the site is falling short. The right fix may be a targeted update rather than a rebuild.</p></details><details><summary>Will my site appear on Google?</summary><p>We can set up your site so search engines can discover and understand it. No studio can promise a ranking or an indexing date.</p></details></div></div></section>'+cta()
layout('/services/','Website Packages & Digital Services','Compare Phala Digital’s Starter Site, Business Site and Custom Build packages. Explore web design, apps and digital identity.',services)
layout('/work/','Selected Work','Explore real websites and web tools built by the studio, with links to public project repositories and featured sites.',title('Selected work','Projects with a purpose.','A look at the problems behind the work, not just the final screen.')+'<section class="section wrap" aria-label="Projects">'+project_cards()+'</section>'+cta())
for p in P:
    bg,accent,mark,words=p['visual']; slug=p['slug']
    (DIST/'assets'/f'{slug}-mark.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="{bg}"/><text x="32" y="41" font-family="Arial,sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="{accent}">{E(mark)}</text></svg>')
    (DIST/'assets'/f'{slug}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 390"><rect width="640" height="390" fill="{bg}"/><path d="M25 25H615V365H25ZM25 107H615M25 279H615M172 25V365M468 25V365" fill="none" stroke="{accent}" opacity=".3"/><text x="320" y="232" fill="{accent}" font-family="Arial,sans-serif" font-size="137" font-weight="bold" text-anchor="middle">{E(mark)}</text><text x="320" y="328" fill="{accent}" font-family="Arial,sans-serif" font-size="22" text-anchor="middle">{E(words)}</text></svg>')
    links=(btn(p['live'],'Visit website') if p['live'] else '')+btn(GH+p['repo'],'View public repository','alt')
    article=f'<section class="wrap section"><p class="kicker">Project overview</p><div class="content"><p>Portfolio artwork below is a title card, not a screenshot or official logo.</p><img class="wide-art" src="/assets/{slug}.svg" width="640" height="390" alt=""><h2>The brief</h2><p>{E(p["challenge"])}</p><h2>The approach</h2><p>{E(p["approach"])}</p><div class="actions">{links}</div></div></section>'
    layout(project_path(p),p['name']+' Case Study',p['description'],title(p['kind'],p['name'],p['description'])+article+cta())
layout('/about/','About the Studio','Phala Digital is an independent Phalaborwa studio focused on websites, apps and digital identities for South African businesses.',title('The studio','Design that earns its space.','Phala Digital is an independent digital studio based in Phalaborwa, South Africa. We build for businesses and organisations that need their digital presence to do a clear job.')+'''<section class="section divider"><div class="wrap grid2"><div><p class="kicker">How we work</p><h2>From brief to handover.</h2></div><div class="content"><h2>Understand the job</h2><p>We agree on the audience, scope and most important action before choosing a design direction.</p><h2>Design the experience</h2><p>We turn that plan into a layout, with typography, colour and interactions that suit the brand.</p><h2>Build and test</h2><p>We check how it works across screen sizes, test key links and forms, then hand over the site and what you need to manage it.</p></div></div></section>'''+cta())
formnotice='Your details will be sent to Phala Digital to respond to this enquiry.' if ENDPOINT else 'Online delivery isn’t connected in this preview. You can fill in the form and download a copy of your brief. Nothing is sent.'
challenge=f'<div class="cf-turnstile" data-action="project-enquiry" data-sitekey="{E(KEY)}"></div>' if ENDPOINT else ''
form=f'''<section class="section wrap grid2"><div><p class="kicker">Your project</p><h2>Tell us what you need.</h2><p class="lede">Share your goal, what needs to be built and anything that could affect the scope. Please don’t include passwords, ID numbers or payment details.</p></div><div><form id="brief" class="form" method="post" action="/api/enquiry" data-endpoint="{E(ENDPOINT)}"><p class="notice">{E(formnotice)}</p><noscript><p>Enable JavaScript to use the project enquiry form.</p></noscript><fieldset id="brief-fields" disabled style="border:0;padding:0;margin:0;display:grid;gap:.9rem;min-width:0">
<div class="pair"><div class="field"><label for="name">Your name (required)</label><input id="name" name="name" maxlength="100" autocomplete="name" required></div><div class="field"><label for="email">Email (required)</label><input id="email" name="email" type="email" maxlength="180" autocomplete="email" required></div></div>
<div class="pair"><div class="field"><label for="company">Business or organisation</label><input id="company" name="company" autocomplete="organization" maxlength="120"></div><div class="field"><label for="package">Package</label><select id="package" name="package"><option value="">Not sure yet</option><option value="starter-site">Starter Site</option><option value="business-site">Business Site</option><option value="custom-build">Custom Build</option></select></div></div>
<div class="pair"><div class="field"><label for="budget">Budget range</label><select id="budget" name="budget"><option value="">Prefer not to say</option><option>Under R500</option><option>R500–R999</option><option>R1,000–R2,499</option><option>R2,500–R4,999</option><option>R5,000 or more</option></select></div><div class="field"><label for="website">Existing website</label><input id="website" name="website" type="url" placeholder="https://" autocomplete="url" maxlength="250"></div></div>
<div class="field"><label for="message">Project details (required)</label><textarea id="message" name="message" required minlength="15" maxlength="2500"></textarea></div>
<div hidden><label for="fax">Leave this blank</label><input id="fax" name="fax" tabindex="-1" autocomplete="off"></div>
<label class="consent"><input type="checkbox" name="consent" value="yes" required><span>I’ve read the <a href="/privacy/">privacy notice</a>.</span></label>{challenge}
<button class="btn" type="submit">{'Send enquiry' if ENDPOINT else 'Download brief'}</button></fieldset><p id="status" class="status" role="status" aria-live="polite"></p></form></div></section>'''
# Move the fieldset layout out of inline styling so the CSP can disallow inline CSS.
form=form.replace(' style="border:0;padding:0;margin:0;display:grid;gap:.9rem;min-width:0"',' class="brief-fields"')
layout('/contact/','Start a Project','Tell Phala Digital about the website, web app or identity you need. Prepare a project enquiry with scope and budget.',title('Get in touch','Start a project.','Tell us about the business, the people you want to reach and what you’d like the site or app to do.')+form)
privacy=('If you send an enquiry, the details you provide are processed by the site’s hosting, spam prevention and email delivery providers so Phala Digital can receive and respond to your request. No payment or identity documents are needed.' if ENDPOINT else 'In this review version, the enquiry form does not transmit your entries to Phala Digital. If you download a copy of the brief, it is saved on your own device.')
layout('/privacy/','Privacy Notice','How the Phala Digital website handles project briefs and links to external sites.',title('Site information','Privacy notice.')+f'<section class="wrap section"><div class="content"><h2>Project enquiries</h2><p>{E(privacy)}</p><h2>External links</h2><p>Project and profile links lead to other websites, whose privacy practices may differ from ours.</p><h2>Questions</h2><p>Use the <a href="/contact/">project contact page</a> to find the available enquiry options.</p></div></section>')
layout('/404.html','Page Not Found','This page could not be found.',title('404','Page not found.')+'<div class="wrap section">'+btn('/','Back to home')+'</div>')
if ORIGIN:
    root=ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for path in PAGES: ET.SubElement(ET.SubElement(root,'url'),'loc').text=ORIGIN+path
    ET.ElementTree(root).write(DIST/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    (DIST/'robots.txt').write_text('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+ORIGIN+'/sitemap.xml\n')
else:
    (DIST/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
