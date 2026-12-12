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
       const stage=page.locator('.ei-stage'),camera=page.locator('.ei-camera');
       assert.ok(await stage.isVisible());
       assert.equal(await stage.evaluate(el=>getComputedStyle(el).position),'sticky');
       assert.equal(await camera.locator('[data-ei-layer]').count(),13);
       assert.equal(await page.locator('.ei-mobile-scene').first().isVisible(),false);
       await page.waitForFunction(()=>document.querySelector('[data-ei-layer="0"]').classList.contains('active'));
       assert.equal(await camera.locator('.ei-layer.active .ei-ring').evaluate(el=>getComputedStyle(el).opacity),'1');
       assert.equal(await stage.locator('.ei-screen svg').getAttribute('viewBox'),'0 112 520 296');
       const desktopContext=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await desktopContext.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
       const desktop=await desktopContext.newPage();await desktop.goto(base+'/store.html?lang='+lang);await desktop.waitForFunction(()=>document.querySelector('#engineering-index')?.dataset.eiReady==='true');
       const artwork=p=>p.locator('.ei-camera [data-ei-layer]').evaluateAll(layers=>layers.map(layer=>({id:layer.dataset.eiLayer,markup:layer.innerHTML})));
       assert.deepEqual(await artwork(page),await artwork(desktop),profile+' '+lang+' desktop/mobile artwork');
       await desktopContext.close();
       console.log('PASS '+profile+' '+lang+' all 13 SVG layers equal desktop');
       for(const id of [3,6,10,1]){
        const before=await camera.getAttribute('transform');
        const diagnostic=()=>page.evaluate(id=>{const stage=document.querySelector('.ei-stage').getBoundingClientRect(),row=document.querySelector('[data-ei-row="'+id+'"]').getBoundingClientRect(),camera=document.querySelector('.ei-camera'),scroller=document.scrollingElement;return {id,y:scrollY,rootScroll:scroller.scrollTop,scrollHeight:scroller.scrollHeight,clientHeight:scroller.clientHeight,scrollBehavior:getComputedStyle(scroller).scrollBehavior,viewport:innerHeight,visualViewport:window.visualViewport?.height,stage:{top:stage.top,bottom:stage.bottom,height:stage.height},row:{top:row.top,bottom:row.bottom,height:row.height},active:camera.querySelector('.ei-layer.active')?.dataset.eiLayer,transform:camera.getAttribute('transform'),label:document.querySelector('.ei-stage-count').textContent}},id);
        console.log('BEFORE '+profile+' '+lang+' '+JSON.stringify(await diagnostic()));
        await page.locator('[data-ei-row="'+id+'"]').scrollIntoViewIfNeeded();
        const moved=await page.evaluate(id=>{const stage=document.querySelector('.ei-stage'),row=document.querySelector('[data-ei-row="'+id+'"]'),r=row.getBoundingClientRect(),h=stage.getBoundingClientRect().height,scroller=document.scrollingElement,old=scroller.scrollTop;const target=Math.max(0,Math.min(scroller.scrollHeight-scroller.clientHeight,old+r.top+r.height/2-(h+(innerHeight-h)*.5)));scroller.scrollTop=target;return {old,target,actual:scroller.scrollTop}},id);
        console.log('NATIVE SCROLL '+JSON.stringify(moved));
        try{await page.waitForFunction(({id,before})=>{const camera=document.querySelector('.ei-camera'),layer=camera.querySelector('[data-ei-layer="'+id+'"]'),r=document.querySelector('[data-ei-row="'+id+'"]').getBoundingClientRect(),stage=document.querySelector('.ei-stage').getBoundingClientRect();return camera.getAttribute('transform')!==before&&layer.classList.contains('active')&&r.bottom>stage.bottom&&r.top<innerHeight},{id,before},{timeout:8000})}
        catch(error){console.error('SCROLL FAILURE '+profile+' '+lang+' '+JSON.stringify(await diagnostic()));throw error}
        console.log('AFTER '+profile+' '+lang+' '+JSON.stringify(await diagnostic()));
        assert.equal(await stage.locator('.ei-stage-count').textContent(),String(id+1).padStart(2,'0')+' / 11');
       }
       await page.evaluate(()=>{document.scrollingElement.scrollTop=0});
       await page.waitForFunction(()=>scrollY<2&&document.querySelector('[data-ei-layer="0"]').classList.contains('active'));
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
