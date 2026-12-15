const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { resolve, extname } = require('node:path');
const root = resolve(__dirname, '..');
const sizes = [320, 360, 390, 760, 761, 768, 1024, 1440, 1920];
const prices = ["R500","R1,250","R1,500","R100","R150","R150","R250","R350","R2,500","From R250","R199/month"];
const plans = [
  {
    "name": "Starter",
    "price": "R500",
    "features": [
      "Single-page website",
      "First-year .co.za domain registration",
      "Responsive design",
      "WhatsApp integration",
      "Basic SEO",
      "2 design revisions"
    ]
  },
  {
    "name": "Business",
    "price": "R1,250",
    "features": [
      "3-page website",
      "First-year .co.za domain registration",
      "Responsive design",
      "Custom design",
      "WhatsApp integration",
      "Contact form",
      "Basic SEO",
      "3 design revisions"
    ]
  },
  {
    "name": "Professional",
    "price": "R1,500",
    "features": [
      "5-page website",
      "First-year .co.za domain registration",
      "Responsive design",
      "Custom design",
      "WhatsApp integration",
      "Contact form",
      "Enhanced SEO",
      "Google Maps integration",
      "5 design revisions"
    ]
  }
];
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};

async function main() {
  const server = process.argv[2] ? null : createServer(async (req, res) => {
    const file = resolve(root, '.' + (new URL(req.url, 'http://local').pathname.replace(/^\/Phala-Digital(?=\/)/, '') || '/') + (req.url.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + '/')) return res.writeHead(404).end();
    try { res.writeHead(200, {'Content-Type': types[extname(file)] || 'text/plain'}).end(await readFile(file)); }
    catch { res.writeHead(404).end(); }
  });
  if (server) await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = process.argv[2] || `http://127.0.0.1:${server.address().port}/Phala-Digital/`;
  const pageOptions = process.env.TEST_PROXY ? {ignoreHTTPSErrors:true} : {};
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined, args:['--no-sandbox'], ...(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {})});
    const failures = [];
    for (const width of sizes) {
      const page = await browser.newPage({ ...pageOptions, viewport: {width, height:900}, reducedMotion:'reduce' });
      page.on('pageerror', e => failures.push(e.message));
      page.on('console', m => { if (m.type() === 'error') failures.push(m.text()); });
      page.on('response', r => { if (r.status() >= 400) failures.push(`${r.status()} ${r.url()}`); });
      assert.equal((await page.goto(url)).status(), 200);
      const logo = page.getByRole('link',{name:'Phala Digital',exact:true}).getByRole('img');
      assert.equal(await logo.getAttribute('src'),'public/assets/cut-p-logo.svg');
      assert.deepEqual(await logo.evaluate(async img => { await img.decode(); return [img.naturalWidth,img.naturalHeight]; }),[395,96]);
      assert.equal(await page.locator('link[rel=icon][type="image/svg+xml"]').getAttribute('href'),'public/assets/mark.svg?v=cut-p');
      assert.equal(await page.locator('link[rel=icon][type="image/png"]').getAttribute('href'),'public/assets/cut-p-favicon.png');
      if (process.env.AXE_PATH) {
        await page.addScriptTag({path: process.env.AXE_PATH});
        const violations = await page.evaluate(async () => (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));
        assert.deepEqual(violations, [], `${width}px accessibility violations`);
      }
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px has horizontal overflow`);
      assert.deepEqual(await page.locator('.card .price').allTextContents(), prices);
      assert.deepEqual(await page.locator('#design + .service-ledger h3').allTextContents(), ["Professional CV","Promotional poster","Business flyer","Logo design","Company profile","Business launch package"]);
      assert.deepEqual(await page.locator('#ongoing-support + .service-ledger h3').allTextContents(), ["Website repairs","Website maintenance"]);
      const packageCards = page.locator('.package-grid .package-plan');
      assert.equal(await packageCards.count(), 3);
      assert.equal(await page.getByText('Recommended',{exact:true}).count(), 1);
      assert.equal(await page.locator('.package-featured h3').textContent(), 'Professional');
      assert.match(await page.locator('.package-featured .package-upgrade').textContent(), /R250 more than Business/);
      assert.match(await page.locator('.package-disclosure').textContent(), /Hosting and annual domain renewals cost extra/);
      const jump = page.getByRole('link',{name:'See Professional at R1,500'});
      if (width <= 760) {
        await jump.focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.locator(':focus').getAttribute('id'), 'professional-package');
      } else {
        assert.equal(await page.locator('.package-jump').isVisible(),false);
      }
      for (const [i, plan] of plans.entries()) {
        const card = packageCards.nth(i);
        assert.equal(await card.locator('h3').textContent(), plan.name);
        assert.equal(await card.locator('.price').textContent(), plan.price);
        assert.equal(await card.locator('.package-payment').textContent(), 'Once-off payment');
        assert.deepEqual(await card.locator('li').allTextContents(), plan.features);
        const whatsapp = new URL(await card.locator('.package-cta').getAttribute('href'));
        assert.equal(whatsapp.origin + whatsapp.pathname, 'https://wa.me/27658524272');
        assert.ok(whatsapp.searchParams.get('text').includes(plan.name + ' website package (' + plan.price + ' once-off)'));
        assert.equal(await page.locator('#service option[value="'+plan.name+'"]').getAttribute('data-price'), plan.price);
      }
      assert.ok(await packageCards.evaluateAll((cards) => {
        const ys = cards.map(card => card.getBoundingClientRect().top);
        return innerWidth > 760 ? ys.every(y => y === ys[0]) : ys[0] < ys[1] && ys[1] < ys[2];
      }));
      const anchors = await page.locator('a[href^="#"]').evaluateAll(links => links.every(link => document.querySelector(link.getAttribute('href'))));
      assert.ok(anchors, 'A local link is missing its target');
      const ctas = page.locator('a[data-service]');
      assert.equal(await ctas.count(),13);
      for (const cta of await ctas.all()) {
        const service = await cta.getAttribute('data-service');
        await cta.click();
        assert.equal(await page.locator('#service').inputValue(), service);
        assert.ok(new URL(await page.locator('#whatsapp-direct').getAttribute('href')).searchParams.get('text').includes(service));
        const plan = plans.find(p => p.name === service);
        if (plan) {
          assert.ok(new URL(await page.locator('#whatsapp-direct').getAttribute('href')).searchParams.get('text').includes(plan.price));
          const email = new URL(await page.locator('#email-direct').getAttribute('href'));
          assert.equal(email.pathname,'phaladigital@gmail.com');
          assert.ok(email.searchParams.get('body').includes(plan.name + ' website package (' + plan.price + ' once-off)'));
        }
        assert.ok(page.url().endsWith('#contact'));
      }
      const images = page.locator('.project img');
      assert.equal(await images.count(),3);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(i => i.decode());
        assert.ok((await image.evaluate(i => i.currentSrc)).endsWith(width <= 600 ? '-mobile.jpg' : '-desktop.jpg'));
      }
      if (process.env.EVIDENCE_DIR && [390,1440].includes(width)) {
        await page.goto(url);
        for (const image of await page.locator('.project img').all()) { await image.scrollIntoViewIfNeeded(); await image.evaluate(i => i.decode()); }
        await page.evaluate(() => window.scrollTo(0,0));
        await page.screenshot({path:`${process.env.EVIDENCE_DIR}/phala-${width}.png`,fullPage:true});
      }
      assert.ok(await page.locator('[href="https://wa.me/27658524272"]').count());
      assert.ok(await page.locator('[href="mailto:phaladigital@gmail.com"]').count());
      await page.close();
      console.log(`${width}px: prices, focus, anchors, 13 service CTAs, responsive images and contact links passed`);
    }
    const page = await browser.newPage(pageOptions);
    const requests = [];
    await page.route('https://wa.me/**', async route => {requests.push(route.request().url()); await route.fulfill({status:200,body:'Test intercepted locally'});});
    await page.goto(url);
    await page.locator('[data-service="Starter"]').click();
    await page.getByRole('button',{name:'Continue to WhatsApp'}).click();
    assert.equal(requests.length,0, 'Blank brief should not open a draft');
    await page.locator('[name=details]').fill('  ');
    await page.getByRole('button',{name:'Continue to WhatsApp'}).click();
    assert.equal(requests.length,0, 'Whitespace brief should not open a draft');
    await page.locator('[name=details]').fill('Example project & question');
    await Promise.all([page.waitForURL('https://wa.me/**'), page.getByRole('button',{name:'Continue to WhatsApp'}).click()]);
    assert.deepEqual(requests.map(u=>new URL(u).pathname), ['/27658524272']);
    assert.match(new URL(requests[0]).searchParams.get('text'), /Package: Starter \(R500 once-off\)\nProject details: Example project & question/);
    for (const plan of plans) {
      await page.goto(url);
      await Promise.all([page.waitForURL('https://wa.me/**'), page.getByRole('link',{name:'Ask about '+plan.name+' on WhatsApp'}).click()]);
      const draft = new URL(requests.at(-1));
      assert.equal(draft.pathname, '/27658524272');
      assert.ok(draft.searchParams.get('text').includes(plan.name + ' website package (' + plan.price + ' once-off)'));
    }
    await page.goto(url);
    await page.locator('[data-service="Professional"]').click();
    await page.locator('[name=details]').fill('Test email brief');
    await page.getByRole('button',{name:'Open email draft'}).click();
    assert.match(await page.locator('#status').textContent(), /your email app/);
    const script = await page.evaluate(async () => (await fetch('script.js')).text());
    await page.close();
    const noJs = await browser.newPage({...pageOptions,javaScriptEnabled:false});
    await noJs.goto(url);
    assert.equal(await noJs.getByRole('button',{name:'Open email draft'}).isDisabled(),true);
    assert.equal(await noJs.locator('#whatsapp-direct').getAttribute('href'),'https://wa.me/27658524272');
    assert.equal(await noJs.getByRole('link',{name:/Ask about .* on WhatsApp/}).count(),3);
    assert.ok(await noJs.locator('[data-service="Starter"]').isHidden());
    await noJs.close();
    const vm = require('node:vm');
    for (const plan of plans) {
      const listeners = {};
      const details = {value:'Example & details',addEventListener(){}};
      const status = {};
      const fieldset = {disabled:true};
      const fields = {'#brief-fields':fieldset,'#status':status,'#whatsapp-direct':{},'#email-direct':{}};
      const service = {value:plan.name,selectedOptions:[{dataset:{price:plan.price}}],addEventListener(){}};
      fields['#brief'] = {elements:{service,name:{value:''},details},addEventListener:(key,fn)=>listeners[key]=fn};
      let mail;
      vm.runInNewContext(script,{document:{querySelector:sel=>fields[sel],querySelectorAll:()=>[]},window:{location:{assign:href=>mail=href}}});
      listeners.submit({preventDefault(){},submitter:{value:'email'}});
      assert.equal(fieldset.disabled,false);
      const draft = new URL(mail);
      assert.equal(draft.pathname,'phaladigital@gmail.com');
      assert.ok(draft.searchParams.get('subject').includes(plan.name + ' website package (' + plan.price + ' once-off)'));
      assert.ok(draft.searchParams.get('body').includes('Package: ' + plan.name + ' (' + plan.price + ' once-off)'));
      assert.match(draft.searchParams.get('body'),/Project details: Example & details/);
      assert.match(status.textContent,/Nothing was sent/);
    }
    assert.deepEqual(failures,[]);
    console.log('WhatsApp: intercepted and verified in Chromium. Email: draft recipient, subject and body verified without launching an email app. No messages sent.');
  } finally {
    await browser?.close();
    server?.close();
  }
}
main().catch(err=>{console.error(err);process.exitCode=1;});
