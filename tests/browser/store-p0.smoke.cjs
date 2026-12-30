'use strict';
// Static Products-page acceptance only. External requests and checkout are blocked.
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.mp4':'video/mp4','.vtt':'text/vtt','.webp':'image/webp'};
const labels={
  en:{intro:'Security, with a clear next step.',catalog:'Browse toolkit prices',note:'Online checkout is not active',sample:'PREVIEW SAMPLE REPORT',currency:'€29'},
  ro:{intro:'Securitate, cu un pas următor clar.',catalog:'Explorează prețurile',note:'Checkout-ul online nu este activ',sample:'VEZI UN RAPORT EXEMPLU',currency:'149 RON'},
  fr:{intro:'Une sécurité aux prochaines étapes claires.',catalog:'Parcourir les prix',note:"Le paiement en ligne n'est pas actif",sample:'VOIR',currency:'€29'}
};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+path.sep))throw Error('outside root');
    const bytes=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
    res.end(bytes);
  }catch(_){res.writeHead(404);res.end('Not found');}
});
async function main(){
  const store=await fs.readFile(path.join(root,'store.html'),'utf8');
  assert.doesNotMatch(store,/lemonsqueezy|lemon\.js|LEMON_CHECKOUT_URLS/i);
  assert.equal((store.match(/data-offer-card="\d"/g)||[]).length,4);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.WIT_CHROMIUM_PATH||undefined});
  let journeys=0;
  try{
    for(const width of [360,390,430,1440])for(const lang of ['en','ro','fr']){
      const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true});
      await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
      const page=await context.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'/store.html?lang='+lang);
      await page.waitForFunction(l=>document.documentElement.lang===l,lang);
      // Motion Edition must reflect the original catalogue, not create independent checkout links.
      await page.waitForSelector('#engineering-index');
      const index=page.locator('#engineering-index');
      // The hero connection must remain faithful to the approved Motion Edition.
      const connection=index.locator('.ei-hero-art .ei-hero-connection');
      const pulse=index.locator('.ei-hero-art .ei-hero-pulse');
      assert.equal(await connection.count(),1);
      assert.equal(await connection.getAttribute('d'),'M260 0V47M260 209V270');
      assert.equal(await pulse.getAttribute('d'),await connection.getAttribute('d'));
      assert.equal(await index.locator('.ei-hero-art .ei-hero-outline').count(),1);
      assert.equal(await pulse.evaluate(el=>getComputedStyle(el).animationName),'ei-travel');
      await page.emulateMedia({reducedMotion:'reduce'});
      assert.equal(await pulse.evaluate(el=>getComputedStyle(el).animationName),'none');
      await page.emulateMedia({reducedMotion:'no-preference'});
      assert.equal(await index.locator('[data-ei-row]').count(),11);
      assert.equal(await index.locator('[data-ei-row]:visible').count(),11);
      assert.equal(await index.locator('[data-buy-key]').count(),0);
      assert.equal(await index.locator('[data-ei-row="0"] .ei-price').innerText(),'$33');
      assert.equal(await index.locator('[data-ei-row="9"] .ei-price').innerText(),'$29');
      assert.equal(await index.locator('[data-ei-row="10"] .ei-price').innerText(),'$19');
      assert.equal(await index.locator('[data-ei-row="9"] .ei-link').getAttribute('href'),'contact.html?lang='+lang);
      assert.equal(await index.locator('[data-ei-row="10"] .ei-link').getAttribute('href'),'contact.html?lang='+lang);
      assert.equal(await index.locator('[data-ei-row="0"] .ei-coverage-summary').textContent(),await page.locator('#network-security-assessment-toolkit .desc').textContent());
      await index.locator('[data-ei-filter="firewall"]').click();
      assert.equal(await index.locator('[data-ei-row]:visible').count(),4);
      assert.equal(await index.locator('[data-ei-layer]').count(),6);
      await index.locator('[data-ei-currency="EUR"]').click();
      assert.equal(await index.locator('[data-ei-row="2"] .ei-price').innerText(),'€35');
      await index.locator('[data-ei-filter="all"]').click();
      await index.locator('[data-ei-currency="USD"]').click();
      assert.equal(await index.locator('[data-ei-row]:visible').count(),11);
      assert.equal(await index.locator('[data-ei-layer]').count(),13);
      if(width===1440){
        assert.equal(await index.locator('.ei-stage').isVisible(),true);
        await index.locator('[data-ei-row="6"]').scrollIntoViewIfNeeded();
        await index.locator('[data-ei-jump="6"]').click();
        await page.waitForFunction(()=>document.querySelector('[data-ei-layer="6"]').classList.contains('active'));
        await index.locator('[data-ei-ending="12"]').scrollIntoViewIfNeeded();
        await index.locator('[data-ei-jump="12"]').click();
        await page.waitForFunction(()=>document.querySelector('[data-ei-layer="12"]').classList.contains('active'));
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.waitForFunction(()=>document.querySelector('.ei-play').disabled);
        await page.emulateMedia({reducedMotion:'no-preference'});
      }else{
        assert.equal(await index.locator('.ei-stage').isVisible(),true);
        assert.equal(await index.locator('.ei-mobile-scene svg').count(),11);
        assert.equal(await index.locator('.ei-mobile-connection svg:visible').count(),0);
        assert.equal(await index.locator('.ei-screen svg').getAttribute('viewBox'),'0 0 520 520');
      }
      assert.equal(await page.locator('[data-offer-card]').count(),4);
      assert.equal(await page.locator('.offer-intro h2').textContent(),labels[lang].intro);
      assert.equal(await page.locator('main > .store').isVisible(),false);
      assert.equal(await index.locator('[data-ei-ending]').count(),2);
      assert.equal(await index.locator('.ei-outcome-row').count(),5);
      assert.equal(await index.locator('#servicewatch-product').isVisible(),true);
      assert.equal(await index.locator('#exposure-snapshot').isVisible(),true);
      assert.equal(await index.locator('#advanced-validation-product').isVisible(),true);
      assert.equal(await index.locator('#network-security-assessment-sample').isVisible(),true);
      assert.equal(await index.locator('#final-node .ei-outcome-art svg').count(),1);
      assert.equal(await index.locator('.ei-faq details').count(),3);
      await index.locator('.ei-faq summary').first().click();
      assert.equal(await index.locator('.ei-faq details[open]').count(),1);
      await index.locator('.ei-faq summary').first().click();
      assert.equal(await page.locator('#planned-catalog').evaluate(el=>el.open),false);
      assert.equal(await page.locator('#network-security-assessment-sample').evaluate(el=>el.open),true);
      assert.equal(await page.locator('[data-buy-key]').count(),9);
      for(const link of await page.locator('[data-buy-key]').all()){
        assert.ok((await link.getAttribute('href')).endsWith('/contact.html?lang='+lang));
        assert.equal(await link.getAttribute('target'),null);
      }
      const notes=await page.locator('.catalog-archive .product-side:has([data-buy-key]) .checkout-note').allTextContents();
      assert.equal(notes.length,9);
      assert.ok(notes.every(note=>note.includes(labels[lang].note)));
      const freeChecks=page.locator('#exposure-snapshot #free-tools');
      assert.equal(await freeChecks.evaluate(el=>el.open),true);
      await freeChecks.locator('summary').click();
      assert.equal(await freeChecks.evaluate(el=>el.open),false);
      await freeChecks.locator('summary').click();
      assert.equal(await freeChecks.evaluate(el=>el.open),true);
      assert.deepEqual(await freeChecks.locator('a').evaluateAll(links=>links.map(a=>[a.pathname,new URL(a.href).searchParams.get('lang'),a.hash])),
        ['web-check','cve-risk-lens','exposure-compare'].map(id=>['/tools.html',lang,'#'+id]));
      await freeChecks.locator('summary').click();
      assert.equal(await freeChecks.evaluate(el=>el.open),false);
      const dims=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(dims.scroll<=dims.width+1,JSON.stringify({width,lang,dims}));
      // The old product records stay available to the pricing and checkout modules,
      // but are no longer a second customer-facing catalogue.
      assert.equal(await page.locator('#planned-catalog').isVisible(),false);
      assert.equal(await page.locator('#security-architecture-engineering-field-guide').isVisible(),false);
      assert.equal(await page.locator('#nis2-ro').isVisible(),false);
      assert.equal(await page.locator('#nis2-ro-title').textContent(), {
        en:'NIS2 self-assessment in Romania', ro:'Autoevaluare NIS2 în România', fr:'Autoévaluation NIS2 en Roumanie'
      }[lang]);
      assert.equal(await index.locator('.ei-details').count(),11);
      assert.equal(await index.locator('.ei-details[open]').count(),0);
      const first=index.locator('[data-ei-row="0"]');
      const second=index.locator('[data-ei-row="1"]');
      assert.equal(await index.locator('.ei-edition-select').count(),33);
      assert.equal(await index.locator('.ei-edition-select[aria-pressed=true]').count(),11);
      assert.ok(await first.locator('.ei-description').isVisible());
      assert.ok(await first.locator('.ei-audience').isVisible());
      await first.locator('.ei-details > summary').click();
      assert.equal(await first.locator('.ei-coverage-list li').count(),4);
      assert.ok(await first.locator('.ei-edition-domain-limit').isVisible());
      assert.ok(await first.locator('.ei-purchase').isVisible());
      assert.equal(await first.locator('.ei-purchase').getAttribute('href'),'contact.html?lang='+lang);
      await second.locator('.ei-details > summary').click();
      await page.waitForFunction(()=>document.querySelector('[data-ei-row="1"] details').open&&!document.querySelector('[data-ei-row="0"] details').open);
      await second.locator('.ei-details > summary').click();
      assert.equal(await page.locator('#store-currency-picker button').count(),3);
      assert.deepEqual(await page.locator('#store-currency-picker button').allTextContents(),['RON','USD','EUR']);
      assert.equal(await first.locator('.ei-price').innerText(),'$33');
      await index.locator('[data-ei-currency="RON"]').click();
      assert.equal(await first.locator('.ei-price').innerText(),'149 RON');
      await index.locator('[data-ei-currency="USD"]').click();
      assert.equal(await first.locator('.ei-price').innerText(),'$33');
      assert.equal(await page.locator('#security-toolkits-product .offer-outcome').count(),0);
      assert.equal(await page.locator('#security-toolkits-product').isVisible(),false);
      await page.evaluate(()=>location.hash='#network-security-assessment-toolkit');
      assert.equal(new URL(page.url()).hash,'#network-security-assessment-toolkit');
      await page.waitForFunction(()=>document.querySelector('[data-ei-row="0"] details').open);
      await page.waitForFunction(()=>{
        const row=document.querySelector('[data-ei-row="0"]').getBoundingClientRect(),headerBottom=document.querySelector('header').getBoundingClientRect().bottom;
        if(matchMedia('(max-width:850px)').matches){
          const stage=document.querySelector('.ei-stage').getBoundingClientRect(),body=document.body.getBoundingClientRect(),viewportBottom=Math.min(innerHeight,body.bottom);
          return row.bottom>stage.bottom&&row.top<viewportBottom&&document.querySelector('[data-ei-layer="0"]').classList.contains('active');
        }
        return row.top>=headerBottom&&row.top<innerHeight*.6;
      });
      assert.equal(await page.locator('#planned-catalog').isVisible(),false);
      assert.equal(await index.locator('[data-ei-row="0"] .ei-purchase').isVisible(),true);
      assert.equal(await page.locator('#network-security-assessment-sample').evaluate(el=>el.open),true);
      await page.locator('#network-security-assessment-sample > summary').click();
      await page.locator('#network-security-assessment-sample > summary').click();
      assert.ok((await page.locator('[data-sample-download]').getAttribute('href')).includes('_'+lang.toUpperCase()+'_2026.pdf'));
      await page.locator('#servicewatch-product .sw-how').click();
      await page.waitForURL('**/servicewatch-how.html*');
      await page.waitForFunction(expected => document.documentElement.lang === expected, lang);
      const guideTitle = { en: 'What the pilot checks', ro: 'Ce verificăm în pilot', fr: 'Les contrôles du pilote' };
      assert.equal(await page.locator('#checks h2').innerText(), guideTitle[lang]);
      assert.equal(await page.locator('.checks dt').count(), 5);
      assert.equal(await page.locator('#review-paths article').count(), 3);
      for (const detail of await page.locator('#review-paths details').all()) {
        await detail.locator('summary').click();
        assert.equal(await detail.locator('p').isVisible(), true);
      }
      const demo = page.locator('#demo video');
      assert.ok(await demo.evaluate(v => v.paused && v.controls && !v.autoplay));
      assert.equal(await demo.getAttribute('src'), 'assets/servicewatch-demo/evidence-to-decision.mp4');
      assert.deepEqual(await demo.locator('track').evaluateAll(tracks => tracks.map(t => t.srclang)), ['en', 'ro', 'fr']);
      assert.equal(await demo.locator('track[default]').getAttribute('srclang'), lang);
      await demo.evaluate(v => { v.muted = true; return v.play(); });
      await page.waitForFunction(() => document.querySelector('#demo video').currentTime > 0.1);
      const seconds = await demo.evaluate(v => { v.pause(); return v.duration; });
      assert.equal(seconds, 55);
      await page.waitForFunction(() => document.querySelector('#demo track[default]').track.cues?.length === 6);
      await page.locator('#demo summary').click();
      const transcript = page.locator('#demo details li:visible');
      assert.equal(await transcript.count(), 6);
      assert.deepEqual(await transcript.allTextContents(), await demo.locator('track[default]').evaluate(t => Array.from(t.track.cues, c => c.text)));
      await page.locator('#review-paths a[href="#advanced-validation-demo"]').click();
      const advanced = page.locator('#advanced-validation-demo');
      const film = advanced.locator('video');
      const expectedTitle = { en: 'Advanced Validation', ro: 'Validare avansată', fr: 'Validation avancée' };
      assert.equal(await advanced.locator('h2').innerText(), expectedTitle[lang]);
      assert.deepEqual(await advanced.locator('.av-evidence dt').allTextContents(), ['Darknet MCP', 'ARES', 'Infection Monkey', 'ServiceWatch']);
      const timeline = await advanced.locator('[data-i18n="avServiceWatch"]').innerText();
      assert.match(timeline, { en: /wrong queue/, ro: /coada greșită/, fr: /mauvaise file/ }[lang]);
      assert.match(timeline, /\b8\b.*\b42\b/);
      const decision = await advanced.locator('.av-decision').innerText();
      assert.match(decision, { en: /investigation open/, ro: /deschisă investigația/, fr: /enquête sur le compte reste ouverte/ }[lang]);
      if (width <= 430) {
        assert.ok(await advanced.evaluate(section => section.querySelector('video').getBoundingClientRect().bottom < section.querySelector('.av-summary').getBoundingClientRect().top));
      }
      assert.equal(await film.getAttribute('src'), 'assets/servicewatch-demo/advanced-validation.mp4');
      assert.deepEqual(await film.locator('track').evaluateAll(ts => ts.map(t => t.srclang)), ['en', 'ro', 'fr']);
      const captions = film.locator('track[default]');
      assert.equal(await captions.getAttribute('srclang'), lang);
      assert.ok(await film.evaluate(v => v.paused && v.controls && !v.autoplay));
      await film.evaluate(v => { v.muted = true; return v.play(); });
      await page.waitForFunction(() => document.querySelector('#advanced-validation-demo video').currentTime > 0.1);
      const duration = await film.evaluate(v => { v.pause(); return v.duration; });
      assert.ok(duration >= 93 && duration < 94);
      await page.waitForFunction(() => document.querySelector('#advanced-validation-demo track[default]').track.cues?.length === 14);
      await advanced.locator('summary').click();
      const paragraphs = await advanced.locator('details li:visible').allTextContents();
      assert.equal(paragraphs.length, 7);
      assert.equal(paragraphs.join(' '), await captions.evaluate(t => Array.from(t.track.cues, c => c.text).join(' ')));
      assert.ok(await page.locator('[data-lang-link]').evaluateAll(links => links.every(a => a.hash === '#advanced-validation-demo')));
      assert.equal(await page.locator('.phase.prototype').count(), 1);
      assert.equal(await page.locator('.checks samp').count(), 5);
      assert.equal(await page.locator('.phase.research').count(), 1);
      for (const route of await page.locator('details.route').all()) {
        if (!(await route.evaluate(el => el.open))) await route.locator('summary').click();
        assert.equal(await route.locator('.route-map li:visible').count(), 3);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      }
      assert.equal(await page.locator('.phase.planned').count(), 3);
      await page.locator('a[href="#checks"]').click();
      assert.equal(new URL(page.url()).hash, '#checks');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.equal(await page.locator('.actions .btn').getAttribute('href'), '/contact.html?lang='+lang);
      assert.deepEqual(errors,[]);
      await context.close();journeys++;
    }
    // A validated, synthetic backend catalogue authorizes exactly the original
    // checkout URLs, and a mismatched catalogue must fail closed. No payment is made.
    const expected=[
      ["Network Security Assessment Toolkit 2026",14900,2900,3300],
      ["Network Automation & Compliance Toolkit 2026",17900,3500,3900],
      ["Firewall Security & Hardening Toolkit 2026",17900,3500,3900],
      ["Fortinet FortiGate Security Hardening Toolkit 2026",12900,2500,2900],
      ["Palo Alto NGFW & Panorama Security Hardening Toolkit 2026",12900,2500,2900],
      ["Check Point Gateway & Management Security Hardening Toolkit 2026",12900,2500,2900],
      ["Network Architecture & Segmentation Toolkit 2026",19900,3900,4500],
      ["Cybersecurity Incident Response Toolkit 2026",17900,3500,3900],
      ["Troubleshooting & Incident Diagnostics Toolkit 2026",14900,2900,3300],
      ["NIS2 Self-Assessment Toolkit Romania",12900,2500,2900],
      ["Security Architecture & Engineering Field Guide",8900,1700,1900]
    ];
    for(const valid of [true,false]){
      const context=await browser.newContext({viewport:{width:1440,height:900}});
      const fixture=expected.map(([title,ron,eur,usd],i)=>({id:"00000000-0000-4000-8000-"+String(i+1).padStart(12,"0"),title,currency:"ron",unit_amount:ron,prices:[{currency:"ron",unit_amount:ron},{currency:"eur",unit_amount:eur},{currency:"usd",unit_amount:usd}]}));
      if(!valid)fixture[0].prices[2].unit_amount++;
      await context.route('**/*',route=>{
        const url=route.request().url();
        if(url==='https://checkout.weownit.net/catalog')return route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({products:fixture})});
        return url.startsWith(base+'/')?route.continue():route.abort();
      });
      const page=await context.newPage();
      const response=page.waitForResponse(r=>r.url()==='https://checkout.weownit.net/catalog');
      await page.goto(base+'/store.html?lang=en');
      await response;
      await page.waitForSelector('#engineering-index');
      const index=page.locator('#engineering-index');
      if(valid)await page.waitForFunction(()=>document.querySelectorAll('#engineering-index .ei-purchase[href^="https://checkout.weownit.net/buy/"]').length===11);
      else {
        // Wait for the response handler and subsequent mutation-observer frame.
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        assert.equal(await index.locator('.ei-purchase[href^="https://checkout.weownit.net/buy/"]').count(),0);
      }
      for(let i=0;i<11;i++){
        const link=index.locator('[data-ei-row="'+i+'"] .ei-purchase');
        const row=index.locator('[data-ei-row="'+i+'"]');
        const url='https://checkout.weownit.net/buy/'+fixture[i].id+'?lang=en&edition=';
        for(const tier of ['essential','professional','business']){
          await row.locator('.ei-edition-select[data-edition="'+tier+'"]').evaluate(el=>el.click());
          assert.equal(await row.locator('.ei-edition-select[aria-pressed=true]').getAttribute('data-edition'),tier);
          assert.equal(await row.locator('.ei-edition-specific').getAttribute('data-edition'),tier);
          assert.ok(await row.locator('.ei-edition-level-limit').isVisible());
          assert.equal(await link.getAttribute('href'),valid?url+tier+'&currency=usd':'contact.html?lang=en');
        }
      }
      if(valid){
        await index.locator('[data-ei-row="0"] .ei-edition-select[data-edition="professional"]').evaluate(el=>el.click());
        assert.ok(await index.locator('[data-ei-row="0"] .ei-price-note').isVisible());
        await index.locator('[data-ei-currency="EUR"]').click();
        await page.locator('.lang-switch [data-lang="fr"]').click();
        await page.waitForFunction(url=>document.querySelector('[data-ei-row="0"] .ei-purchase').href===url,
          'https://checkout.weownit.net/buy/'+fixture[0].id+'?lang=fr&edition=professional&currency=eur');
      }
      await context.close();
    }
    // Exercise a cold render while the deferred enhancement is deliberately held.
    for(const [width,lang] of [[1440,'en'],[390,'ro'],[360,'fr']]){
      const context=await browser.newContext({viewport:{width,height:900}});
      let release;const gate=new Promise(r=>{release=r});
      await context.route('**/*',async route=>{
        const url=route.request().url();
        if(url.includes('/assets/store-engineering-index.js?')){await gate;return route.continue()}
        return url.startsWith(base+'/')?route.continue():route.abort();
      });
      const page=await context.newPage();
      try{
        await page.goto(base+'/store.html?lang='+lang,{waitUntil:'commit'});
        await page.waitForSelector('#ei-first-paint',{state:'visible'});
        assert.equal(await page.locator('main > .hero').isVisible(),false);
        assert.equal(await page.locator('main > .store').isVisible(),false);
        const first=page.locator('#ei-first-paint [data-ei-first-lang="'+lang+'"]');
        assert.equal(await first.isVisible(),true);
        const title=await first.locator('.ei-first-title').innerText();
        const geometry=await page.locator('#ei-first-paint .ei-hero-connection').getAttribute('d');
        release();
        await page.waitForSelector('#engineering-index[data-ei-ready="true"]');
        assert.equal(await page.locator('#ei-first-paint').isVisible(),false);
        assert.equal(await page.locator('#engineering-index h1').innerText(),title);
        assert.equal(await page.locator('#engineering-index .ei-hero-connection').getAttribute('d'),geometry);
        assert.equal(await page.locator('#engineering-index .ei-details').count(),11);
        assert.equal(await page.locator('#planned-catalog').isVisible(),false);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }finally{release();await context.close()}
    }
    // A missing enhancement must never leave the old catalogue inaccessible.
    for(const javaScriptEnabled of [true,false]){
      const context=await browser.newContext({javaScriptEnabled});
      await context.route('**/*',route=>{
        const url=route.request().url();
        return url.startsWith(base+'/')&&!url.includes('/assets/store-engineering-index.js?')?route.continue():route.abort();
      });
      const page=await context.newPage();
      await page.goto(base+'/store.html?lang=en',{waitUntil:'load'});
      await page.waitForSelector('main > .hero',{state:'visible'});
      assert.equal(await page.locator('#ei-first-paint').isVisible(),false);
      await page.locator('#planned-catalog > summary').click();
      assert.equal(await page.locator('#network-security-assessment-toolkit').isVisible(),true);
      await context.close();
    }
  }finally{await browser.close();server.close();}
  console.log(JSON.stringify({productJourneys:journeys,widths:[360,390,430,1440],languages:['en','ro','fr'],offers:4,checkout:'disabled',legacyProvider:'removed',overflow:'none'}));
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
