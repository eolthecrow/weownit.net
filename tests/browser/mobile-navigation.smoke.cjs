'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error('path');const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch(_){res.writeHead(404);res.end('Not found')}});
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const pages=['index.html','store.html','briefing.html','contact.html','tools.html','about.html','privacy.html','schedule.html','tools-existing.html','briefing/20261203-nsa-post-quantum.html'];
 const labels={en:['Home','Services','Products','Briefing','Contact'],ro:['Acasă','Servicii','Produse','Briefing','Contact'],fr:['Accueil','Services','Produits','Briefing','Contact']};
 try{
  for(const [engine,profile] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']]){
   const browser=await engine.launch({headless:true});
   try{
    for(const lang of ['en','ro','fr']){
     const ctx=await browser.newContext({...devices[profile],reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
     const page=await ctx.newPage();let reference;
     for(const file of pages){
      await page.goto(base+'/'+file+'?lang='+lang);const home=file==='index.html',menu=page.locator(home?'#rd-menu':'.global-nav-toggle'),panel=page.locator(home?'#rd-links':'.global-nav-panel'),header=page.locator(home?'.rd-header':'.global-header'),links=panel.locator('a:visible');
      if(file==='store.html'){
       await page.waitForFunction(()=>document.querySelector('#engineering-index')?.dataset.eiReady==='true'&&document.querySelectorAll('[data-ei-mobile-layer]').length===13);
       const scenes=await page.evaluate(()=>[...document.querySelectorAll('[data-ei-mobile-layer]')].map(layer=>{const desktop=document.querySelector('[data-ei-layer="'+layer.dataset.eiMobileLayer+'"]'),surface=layer.querySelector('.ei-surface'),ring=layer.querySelector('.ei-ring');return {id:layer.dataset.eiMobileLayer,same:layer.innerHTML===desktop?.innerHTML,opacity:getComputedStyle(layer).opacity,svgOpacity:getComputedStyle(layer.ownerSVGElement).opacity,ring:getComputedStyle(ring).opacity,filter:getComputedStyle(surface).filter,visible:layer.ownerSVGElement.getBoundingClientRect().width>0}}));
       assert.equal(scenes.length,13);
       for(const scene of scenes){assert.ok(scene.same,'desktop/mobile SVG mismatch '+scene.id);assert.equal(scene.opacity,'1');assert.equal(scene.svgOpacity,'1');assert.equal(scene.ring,'1');assert.match(scene.filter,/drop-shadow/);assert.ok(scene.visible)}
       const first=page.locator('[data-ei-mobile-layer="0"]');assert.equal(await first.getAttribute('transform'),'translate(0 0.00)');
       await page.emulateMedia({reducedMotion:'no-preference'});
       await first.evaluate(el=>el.ownerSVGElement.scrollIntoView({block:'center',behavior:'instant'}));
       await page.waitForFunction(()=>{const el=document.querySelector('[data-ei-mobile-layer="0"]');const r=el.ownerSVGElement.getBoundingClientRect();return Math.abs(r.top+r.height/2-innerHeight/2)<20&&Math.abs(Number(el.getAttribute('transform')?.match(/translate\\(0 ([^)]*)\\)/)?.[1]))<5});
       const initial=await first.getAttribute('transform');await page.evaluate(()=>window.scrollBy(0,100));
       await page.waitForFunction(previous=>document.querySelector('[data-ei-mobile-layer="0"]').getAttribute('transform')!==previous,initial);
       await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('[data-ei-mobile-layer="0"]').getAttribute('transform')==='translate(0 0.00)');
       await page.evaluate(()=>window.scrollTo(0,0));
      }
      await menu.waitFor({state:'visible'});assert.equal(await panel.isVisible(),false,file);
      const before=await header.evaluate(el=>el.getBoundingClientRect().height);
      await menu.tap();assert.equal(await menu.getAttribute('aria-expanded'),'true');assert.equal(await panel.isVisible(),true);
      await page.waitForFunction(({sel,expected})=>[...document.querySelectorAll(sel+' a')].filter(a=>a.getClientRects().length).map(a=>a.textContent.trim()).join('|')===expected.join('|'),{sel:home?'#rd-links':'.global-nav-panel',expected:labels[lang]});
      assert.deepEqual((await links.allTextContents()).map(s=>s.trim()),labels[lang],file);
      const rect=await panel.evaluate(el=>{const box=el.getBoundingClientRect(),nav=el.matches('nav')?el:el.querySelector('nav'),style=getComputedStyle(nav),links=[...nav.querySelectorAll('a')].filter(a=>a.getClientRects().length);return {left:box.left,right:innerWidth-box.right,width:box.width,position:getComputedStyle(el).position,background:style.backgroundColor,radius:style.borderRadius,direction:style.flexDirection,linkHeight:links[0].getBoundingClientRect().height}});
      assert.equal(rect.position,'absolute');assert.equal(rect.direction,'column');assert.ok(rect.left>=10&&rect.right>=10&&rect.width>250);assert.ok(rect.linkHeight>=38);
      if(!reference)reference=rect;else{assert.equal(rect.background,reference.background,file);assert.equal(rect.radius,reference.radius,file);assert.ok(Math.abs(rect.width-reference.width)<=1,file+' width');assert.ok(Math.abs(rect.linkHeight-reference.linkHeight)<=2,file+' links')}
      assert.ok(Math.abs((await header.evaluate(el=>el.getBoundingClientRect().height))-before)<1,'dropdown changed header height '+file);
      await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');assert.equal(await panel.isVisible(),false);
      await menu.tap();await links.last().tap();if(file!=='contact.html')await page.waitForURL(u=>u.pathname.endsWith('/contact.html'));assert.equal(new URL(page.url()).searchParams.get('lang'),lang);
     }
     console.log('PASS '+profile+' '+lang+' all '+pages.length+' navigation pages');
     await ctx.close();
    }
   }finally{await browser.close()}
  }
 }finally{server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
