'use strict';
// Local editorial fixtures only. No source scraping, production changes or form submissions.
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),data=require('../../content/security-briefing.json');
const gheist=data.articles.find(a=>a.slug==='gheist-github-actions');
function editionStart(publishedAt) {
  const day = new Date(publishedAt + 'T00:00:00Z');
  day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
  return day.toISOString().slice(0, 10);
}
const currentEditions = data.articles.filter(a => a.status === 'published' && !a.archive)
  .map(a => editionStart(a.publishedAt)).sort();
const latestEdition = currentEditions.at(-1);
const featuredCount = Math.min(3, currentEditions.filter(edition => edition === latestEdition).length);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.xml':'application/xml'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep))throw Error('path');const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);}catch(_){res.writeHead(404);res.end('Not found');}});
async function geometry(page){const s=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(s.scroll<=s.width+1,JSON.stringify(s));}
async function main(){await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true});let journeys=0;
 try{
  // The initial document must display the current design even if enhancement never runs.
  for (const width of [390, 1440]) {
    const context = await browser.newContext({javaScriptEnabled:false, viewport:{width,height:900}});
    await context.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(base + '/index.html');
    const heading = page.getByRole('heading', {level:1});
    assert.equal(await heading.count(), 1);
    assert.match(await heading.innerText(), /Network expertise\./);
    assert.equal(await page.locator('.rail, #hero-title').count(), 0);
    assert.equal(await page.locator('.rack img').isVisible(), true);
    assert.equal(await page.locator('#rd-links a[href="store.html"]').isVisible(), true);
    await geometry(page);
    await context.close();
  }
  // Match primary navigation typography to Contact on phone and desktop.
  for(const width of [390,1440])for(const lang of ['en','ro','fr']){
    const context=await browser.newContext({viewport:{width,height:900}});
    await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    const page=await context.newPage();
    let reference,brandReference;
    for(const file of ['briefing.html','contact.html','store.html','tools.html','about.html','index.html']){

      await page.goto(base+'/'+file+'?lang='+lang);
      const selector=file==='index.html'?'#rd-links a[data-rd-text="home"]':'[data-global-nav] a[data-nav-label="home"]';
      const home=page.locator(selector);
      // About's legacy header has no Home navigation item. Its logo still participates in the comparison.
      if(file!=='about.html'){
      const toggle=page.locator(file==='index.html'?'#rd-menu':'[data-nav-toggle]');
      if(await toggle.isVisible())await toggle.click();
      await home.waitFor({state:'visible'});
      const expected={en:'Home',ro:'Acasă',fr:'Accueil'}[lang];
      await page.waitForFunction(({selector,expected})=>document.querySelector(selector)?.textContent===expected,{selector,expected});
      const style=await home.evaluate(a=>{const s=getComputedStyle(a);return [s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight];});
      if(!reference)reference=style;else assert.deepEqual(style,reference,file+' '+width+' '+lang);
      if(file!=='index.html'){
        const href=await home.evaluate(a=>new URL(a.href).href);
        assert.equal(href,base+'/index.html?lang='+lang+'#top');
      }
      }
      const brand=page.locator(file==='index.html'?'#rd-root .rd-brand':'.global-header .global-nav-shell > .brand');
      const lockup=await brand.evaluate(el=>{
        const img=el.querySelector('img'),mark=el.querySelector('.mark'),word=el.querySelector('[data-brand]');
        const style=getComputedStyle(el),w=getComputedStyle(word),m=getComputedStyle(mark),i=getComputedStyle(img);
        const box=x=>{const b=x.getBoundingClientRect();return [Math.round(b.width*100)/100,Math.round(b.height*100)/100]};
        const mid=x=>{const b=x.getBoundingClientRect();return b.top+b.height/2};
        return {image:img.getAttribute('src'),label:word.textContent,typography:[w.fontFamily,w.fontSize,w.fontWeight,w.lineHeight,w.letterSpacing,w.color],gap:style.columnGap,mark:[m.width,m.height],imageSize:[i.width,i.height],brandBox:box(el),imageBox:box(img),centered:Math.abs(mid(img)-mid(word))<1,divider:!!el.querySelector('.rd-divider')};
      });
      assert.equal(lockup.image,'assets/va-symbol.svg?v=2');
      assert.equal(lockup.label,'weownit');
      assert.equal(lockup.centered,true);
      assert.equal(lockup.divider,false);
      if(!brandReference)brandReference=lockup;else assert.deepEqual(lockup,brandReference,file+' brand '+width+' '+lang);
      await geometry(page);
    }
    await context.close();
  }
  for(const width of [360,390,430,1440])for(const lang of ['en','ro','fr']){
   const context=await browser.newContext({viewport:{width,height:900}});await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);
   await page.goto(base+'/briefing.html?lang='+lang);await page.waitForFunction(l=>document.documentElement.lang===l,lang);await geometry(page);
   await page.locator('#bc-journey').waitFor({state:'visible'});
   assert.equal(await page.locator('.global-header .mark img').getAttribute('src'),'assets/va-symbol.svg?v=2');
   assert.equal(await page.locator('.bc-photo').count(),4);
   await page.waitForFunction(()=>[...document.querySelectorAll('.bc-photo')].every(i=>i.complete&&i.naturalWidth>0));
   await page.locator('.bc-chapter[data-scene="2"]').click();
   await page.waitForFunction(()=>document.querySelector('.bc-chapter[data-scene="2"]').getAttribute('aria-current')==='step');
   await page.locator('.bc-explore').click();
   assert.equal(await page.locator('[data-sb-cat="3"]').getAttribute('aria-pressed'),'true');
   await page.locator('[data-sb-cat="0"]').click();
   // Restore the original archive state for the existing journey checks.
   const initialArchive=page.locator('[data-sb-archive]');
   if(await initialArchive.evaluate(e=>e.open))await initialArchive.locator(':scope > summary').click();
   await geometry(page);
   assert.equal(await page.locator('#sb-results .sb-card').count(),data.articles.length);assert.equal(await page.locator('meta[name=description]').getAttribute('content'),data.ui[lang].intro);
   const priorities = page.locator('.sb-priorities a');
   assert.equal(await priorities.count(), featuredCount);
   const leadAnchor = await priorities.first().getAttribute('href');
   await priorities.first().click();
   assert.equal(new URL(page.url()).hash, leadAnchor);
   const verification = page.locator(leadAnchor).locator('details.sb-card-action');
   await verification.locator('summary').click();
   assert.equal(await verification.evaluate(element => element.open), true);
   await geometry(page);
   const archive=page.locator('[data-sb-archive]');
   assert.equal(await archive.count(),1);
   assert.equal(await archive.evaluate(element=>element.open),false);
   await archive.locator(':scope > summary').click();assert.equal(await archive.evaluate(element=>element.open),true);
   await archive.locator(':scope > summary').click();assert.equal(await archive.evaluate(element=>element.open),false);
   await page.locator('[data-sb-cat="3"]').click();assert.equal(await page.locator('#sb-results .sb-card').count(),data.articles.filter(a=>a.cat===3).length);assert.equal(await page.locator('[data-sb-archive]').count(),0);assert.equal(await page.locator('#sb-results .sb-card:visible').count(),await page.locator('#sb-results .sb-card').count());assert.ok((await page.locator('#sb-results').innerText()).includes('Akira'));assert.ok((await page.locator('#sb-results').innerText()).includes('GlobalProtect'));
   await page.locator('[data-sb-cat="0"]').click();await page.locator('#sb-search').fill('zzznomatch');assert.equal(await page.locator('#sb-results .sb-card').count(),0);assert.ok((await page.locator('#sb-results').innerText()).includes(data.ui[lang].empty));
   await page.locator('#sb-search').fill('Gheist');assert.equal(await page.locator('#sb-results .sb-card').count(),1);assert.equal(await page.locator('[data-sb-archive]').count(),0);assert.equal(await page.locator('#sb-results .sb-card:visible').count(),await page.locator('#sb-results .sb-card').count());
   await page.locator('#sb-results a[href*="briefing/gheist-github-actions.html"]').first().click();await page.waitForURL('**/briefing/gheist-github-actions.html?lang='+lang);await page.waitForFunction(l=>document.documentElement.lang===l,lang);assert.equal(await page.locator('h1').innerText(),gheist[lang].title);await geometry(page);
   const next=lang==='fr'?'ro':'fr';await page.locator('[data-lang="'+next+'"]').click();assert.equal(await page.locator('h1').innerText(),gheist[next].title);assert.ok((await page.locator('.sb-support .sb-button').getAttribute('href')).includes('lang='+next));assert.ok((await page.locator('link[rel=canonical]').getAttribute('href')).includes('/briefing/gheist-github-actions.html?lang='+next));await geometry(page);
   const menu=page.locator('[data-nav-toggle]');if(await menu.isVisible()){await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await geometry(page);await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');}
   await page.goto(base+'/index.html?lang='+lang);await page.waitForFunction(l=>document.documentElement.lang===l,lang);assert.equal(await page.locator('#sb-home-cards .sb-card').count(),featuredCount);assert.equal(await page.locator('#rd-root').count(),1);
   // One cinematic, one sample and one service or resource view across breakpoints.
   assert.equal(await page.locator('#rd-root .rd-brand img').getAttribute('src'),'assets/va-symbol.svg?v=2');
   assert.equal(await page.locator('.f-journey').count(),1);
   assert.equal(await page.locator('.f-image').count(),5);
   assert.equal(await page.locator('.f-seek').count(),5);
   assert.equal(await page.locator('.f-image.on').count(),1);
   assert.equal(await page.locator('.f-description').isVisible(),true);
   assert.match(await page.locator('.f-description').innerText(),/Weownit\.net/);
   assert.equal(await page.locator('.path-picker [role=tab]').count(),3);
   assert.equal(await page.locator('.sample [role=tabpanel]:visible').count(),1);
   assert.equal(await page.locator('#work-panel-0 .entry-button').count(),4);
   assert.equal(await page.locator('.book-link').count(),6);
   assert.equal(await page.locator('.rd-header .join').getAttribute('href'),'#updates');
   const menuLabels = {
     en: ['Home','Services','Products','Briefing','Contact'],
     ro: ['Acasă','Servicii','Produse','Briefing','Contact'],
     fr: ['Accueil','Services','Produits','Briefing','Contact']
   };
   assert.deepEqual(await page.locator('#rd-links a').allTextContents(), menuLabels[lang]);
   if(width<=430){
     assert.equal(await page.locator('#rd-links').isVisible(),false);
     await page.locator('#rd-menu').click();
     assert.equal(await page.locator('#rd-links').isVisible(),true);
     await page.keyboard.press('Escape');
     assert.equal(await page.locator('#rd-links').isVisible(),false);
   }else assert.equal(await page.locator('#rd-links').isVisible(),true);
   const words = {
     en:['Network expertise.','Security insights.','Practical tools.'],
     ro:['Expertiză în rețele.','Perspective de securitate.','Instrumente practice.'],
     fr:['Expertise réseau.','Analyses de sécurité.','Outils pratiques.']
   };
   for(const next of ['fr','ro','en',lang]){
     await page.locator('[data-rd-lang="'+next+'"]').click();
     await page.waitForFunction(l=>document.documentElement.lang===l,next);
     assert.deepEqual(await page.locator('#f-title span').allTextContents(),words[next]);
     assert.match(await page.locator('.f-description').textContent(),/Weownit\.net/);
     assert.ok((await page.locator('.report-link').getAttribute('href')).endsWith('_'+next.toUpperCase()+'_2026.pdf'));
     await geometry(page);
   }
   for(const scene of [1,2,3,4,0]){
     await page.locator('.f-seek').nth(scene).click();
     await page.waitForFunction(i=>document.querySelector('.f-journey').dataset.step===String(i),scene);
     assert.equal(await page.locator('.f-image.on').count(),1);
     assert.equal(await page.locator('.f-image.on').evaluate(el=>getComputedStyle(el).backgroundImage.includes(el.classList.contains('image0')?'core.webp':'fibre.webp')),true);
     const links=await page.locator('.f-actions a').evaluateAll(as=>as.map(a=>[a.pathname,a.search,a.hash]));
     for(const [pathname,search] of links)if(pathname.endsWith('.html'))assert.equal(new URLSearchParams(search).get('lang'),lang);
     if(scene===3)assert.equal(links[0][2],'#demo');
     if(scene===4)assert.equal(links[1][2],'#updates');
     await geometry(page);
   }
   if(process.env.HOME_HERO_SCREENSHOT_DIR){
     await fs.mkdir(process.env.HOME_HERO_SCREENSHOT_DIR,{recursive:true});
     await page.screenshot({path:path.join(process.env.HOME_HERO_SCREENSHOT_DIR,'hero-'+width+'-'+lang+'.png')});
   }
   await page.locator('.f-skip').click();
   await page.locator('#example-0 button').last().click();
   assert.equal(await page.locator('.diagram.resolved').count(),1);
   await page.locator('#choice-1').click();
   await page.locator('.tick-list input').first().check();
   assert.equal(await page.locator('#complete').textContent(),'1 / 3');
   await page.locator('#choice-2').click();
   await page.locator('#example-2 button').last().click();
   assert.equal(await page.locator('.domain').innerText(),'old.example.org');
   await page.locator('#work-services').click();
   await page.locator('.entry-button').first().click();
   await page.locator('.related').first().click();
   await page.locator('#work-1-2').waitFor({state:'visible'});
   assert.equal(await page.locator('.book-details:visible').count(),1);
   await page.locator('.weekly-stories summary').click();
   assert.equal(await page.locator('#sb-home-cards').isVisible(),true);
   assert.equal(await page.locator('#sb-home-title').innerText(),data.ui[lang].homeNews);assert.ok(!(await page.locator('#sb-home-cards').innerText()).includes('Akira'));
   await page.locator('.dispatch a.join').click();
   await page.locator('#newsletter-form').waitFor({state:'visible'});
   assert.equal(await page.locator('#newsletter-form [name=consent]').isChecked(),false);
   await page.locator('.close-signup').click();
   await page.locator('#newsletter-form').waitFor({state:'hidden'});
   await geometry(page);
   for(const record of data.articles){
    await page.goto(base+'/briefing/'+record.slug+'.html?lang='+lang);
    await page.waitForFunction(l=>document.documentElement.lang===l,lang);
    assert.equal(await page.locator('h1').innerText(),record[lang].title);
    assert.equal(await page.locator('.sb-prose > ol > li').count(),record[lang].checks.length);
    assert.deepEqual(await page.locator('.sb-support li').allTextContents(),record[lang].deliverables ?? data.ui[lang].deliverableList);
    assert.equal(await page.locator('#sources a').count(),record.sources.length);
    await geometry(page);
   }
   assert.deepEqual(errors,[]);await context.close();journeys++;
  }
  for(const [width,scale] of [[1800,.8],[1152,1.25],[720,2]]){
    const zoom=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:scale});
    await zoom.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    const page=await zoom.newPage();await page.goto(base+'/index.html?lang=en');
    await page.locator('.f-image.on').waitFor();await geometry(page);
    const ratio=await page.locator('.f-image.on').evaluate(el=>{const b=el.getBoundingClientRect();return b.width/b.height;});
    assert.ok(Math.abs(ratio-1.5)<.02,'Cinematic artwork distorted at zoom scale '+scale);
    await zoom.close();
  }
  const offline=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});await offline.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());const page=await offline.newPage();await page.goto(base+'/briefing/php-critical-vulnerabilities.html');assert.ok((await page.locator('main').innerText()).includes('CVE-2026-109618'));assert.equal(await page.locator('.sb-support .sb-button').isVisible(),true);await offline.close();
  console.log(JSON.stringify({briefingJourneys:journeys,widths:[360,390,430,1440],languages:['en','ro','fr'],filters:'pass',search:'pass',nestedArticle:'pass',languageLinks:'pass',menu:'pass',home:'pass',overflow:'none',noJavaScriptArticle:'pass'}));
 }finally{await browser.close();server.close();}
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
