'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error('outside root');const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch(_){res.writeHead(404);res.end('Not found')}});
async function checkScale(page,selectors,expected=.9){
 for(const selector of selectors){
  const scale=await page.locator(selector).evaluate(el=>parseFloat(getComputedStyle(el).zoom));
  assert.ok(Math.abs(scale-expected)<.001,selector+' scale '+scale);
 }
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  for(const [engine,profile] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']]){
   const browser=await engine.launch({headless:true});
   try{
    for(const lang of ['en','ro','fr']){
     const ctx=await browser.newContext({...devices[profile],reducedMotion:'no-preference'});
     await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
     const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
     await page.goto(base+'/briefing.html?lang='+lang);
     await page.waitForFunction(()=>document.documentElement.classList.contains('va-mobile-dock')&&getComputedStyle(document.body).overflowY==='auto');
     await page.locator('#bc-journey.bc-phone-cinema').waitFor({state:'visible'});
     await checkScale(page,['.bc-copy','main.sb-wrap','.sb-footer']);
     assert.ok(await page.locator('.bc-explore').evaluate(el=>el.getBoundingClientRect().height>=44));
     assert.equal(await page.locator('.bc-mobile-list').isVisible(),false);
     assert.equal(await page.locator('.bc-screen').evaluate(el=>getComputedStyle(el).position),'sticky');
     await page.waitForFunction(()=>[...document.querySelectorAll('.bc-photo')].every(i=>i.complete&&i.naturalWidth>0));
     async function verify(i){
       await page.waitForFunction(n=>{const el=document.querySelectorAll('.bc-photo')[n],r=el.getBoundingClientRect(),b=document.querySelector('.bc-chapter[data-scene="'+n+'"]');return el.naturalWidth>0&&Number(getComputedStyle(el).opacity)>.9&&r.width>250&&r.height>300&&b.getAttribute('aria-current')==='step'},i);
       const bounds=await page.evaluate(()=>{const screen=document.querySelector('.bc-screen').getBoundingClientRect(),copy=document.querySelector('.bc-copy').getBoundingClientRect(),nav=document.querySelector('.bc-timeline').getBoundingClientRect(),action=document.querySelector('.bc-explore').getBoundingClientRect();return {screen:screen.bottom,copy:copy.bottom,nav:nav.top,navBottom:nav.bottom,bodyBottom:document.body.getBoundingClientRect().bottom,action:document.elementFromPoint(action.left+action.width/2,action.top+action.height/2)?.closest('.bc-explore')!==null}});
       assert.ok(bounds.copy<=bounds.nav+1&&bounds.navBottom<=bounds.screen+1&&bounds.navBottom<=bounds.bodyBottom+1&&bounds.action,JSON.stringify(bounds));
     }
     async function visit(i){
       await page.evaluate(n=>{const stage=document.getElementById('bc-journey'),screen=stage.querySelector('.bc-screen'),root=document.body,start=root.scrollTop+stage.getBoundingClientRect().top-root.getBoundingClientRect().top-root.clientTop-parseFloat(getComputedStyle(screen).top);root.scrollTo({top:start+(stage.offsetHeight-screen.offsetHeight)*Math.max(.02,Math.min(.98,n/3)),behavior:'instant'})},i);
       try{await verify(i)}catch(error){console.error('Scene return diagnostic',i,await page.evaluate(()=>{const s=document.querySelector('#bc-journey'),p=s.querySelector('.bc-screen');return {y:scrollY,bodyY:document.body.scrollTop,bodyHeight:document.body.clientHeight,top:s.getBoundingClientRect().top,height:s.offsetHeight,screenHeight:p.offsetHeight,active:s.querySelector('[aria-current=step]')?.dataset.scene,photos:[...s.querySelectorAll('.bc-photo')].map(e=>({opacity:getComputedStyle(e).opacity,height:e.getBoundingClientRect().height})),category:document.querySelector('[data-sb-cat][aria-pressed=true]')?.dataset.sbCat,focus:document.activeElement?.id,phone:s.className}}));throw error}
     }
     await verify(0); // All four chapter controls must clear the assistant dock before scrolling.
     for(let i=0;i<4;i++)await visit(i);
     assert.ok(await page.evaluate(()=>document.body.scrollTop>100&&window.scrollY===0),'mobile dock uses body scroll, not window');
     for(let i=3;i>=0;i--)await visit(i);
     await page.locator('.bc-chapter[data-scene="2"]').tap();await verify(2);
     for(let i=0;i<4;i++){
       await visit(i);await page.locator('.bc-explore').tap();
       await page.waitForFunction(n=>document.querySelector('[data-sb-cat="'+(n+1)+'"]').getAttribute('aria-pressed')==='true',i);
     }
     await page.emulateMedia({reducedMotion:'reduce'});
     await page.locator('.bc-mobile-list').waitFor({state:'visible'});
     assert.equal(await page.locator('.bc-mobile-photo').count(),4);
     assert.equal(await page.locator('.bc-screen').isVisible(),false);
     await page.locator('[data-sb-cat="0"]').tap();
     assert.ok(await page.locator('#sb-search').evaluate(el=>el.getBoundingClientRect().height>=44));
     await page.locator('#sb-search').fill('Microsoft');
     await page.waitForFunction(()=>document.querySelector('#sb-search').value==='Microsoft');
     await page.locator('#sb-search').fill('');
     // Searching automatically expands matching archived articles; clearing
     // search deliberately preserves the disclosure state. Test both transitions.
     const archive=page.locator('.sb-archive');
     const wasOpen=await archive.evaluate(el=>el.open);
     await page.locator('.sb-archive-toggle').tap();
     assert.equal(await archive.evaluate(el=>el.open),!wasOpen);
     await page.locator('.sb-archive-toggle').tap();
     assert.equal(await archive.evaluate(el=>el.open),wasOpen);
     const link=page.locator('.sb-feature .sb-read').first();
     const href=await link.getAttribute('href');
     await link.tap();await page.waitForURL(u=>u.pathname.endsWith(href.split('?')[0]));
     await checkScale(page,['main.sb-wrap','.sb-footer']);
     assert.ok(await page.locator('.sb-prose').isVisible());
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
     assert.deepEqual(errors,[]);
     console.log('PASS '+profile+' '+engine.name()+' '+lang);
     await ctx.close();
    }
   }finally{await browser.close()}
  }
  // First-paint regression: a slow enhancement must not show the old listing
  // in the first viewport. Failed scripts and no-JS visits must remain readable.
  const firstPaintBrowser=await chromium.launch({headless:true});
  try{
   const ctx=await firstPaintBrowser.newContext({viewport:{width:1440,height:900}});
   await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const page=await ctx.newPage();let release;
   const gate=new Promise(r=>{release=r});
   await page.route(/briefing-cinematic\.[a-f0-9]+\.js$/,async r=>{await gate;await r.continue()});
   try{
    await page.goto(base+'/briefing.html?lang=en',{waitUntil:'commit'});
    await page.locator('#main').waitFor({state:'attached'});
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#main'),'::before').content!=='none'&&getComputedStyle(document.querySelector('#main'),'::before').visibility==='visible');
    assert.ok(await page.locator('.sb-heading').evaluate(el=>el.getBoundingClientRect().top>=innerHeight-1),'old listing must remain below the initial viewport');
   }finally{release()}
   await page.locator('#bc-journey').waitFor({state:'visible'});
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('#main'),'::before').content==='none');
   await ctx.close();
   const failed=await firstPaintBrowser.newContext({viewport:{width:1440,height:900}});
   await failed.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await failed.route(/briefing-cinematic\.[a-f0-9]+\.js$/,r=>r.abort());
   const fallback=await failed.newPage();await fallback.goto(base+'/briefing.html?lang=en');
   await fallback.waitForFunction(()=>getComputedStyle(document.querySelector('#main'),'::before').visibility==='hidden',{},{timeout:7000});
   assert.ok(await fallback.locator('#main').isVisible());
   await fallback.goto(base+'/briefing.html?lang=en#main');
   assert.equal(await fallback.locator('#main').evaluate(el=>getComputedStyle(el,'::before').content),'none');
   await failed.close();
   const noJS=await firstPaintBrowser.newContext({javaScriptEnabled:false});
   const staticPage=await noJS.newPage();await staticPage.goto(base+'/briefing.html?lang=en');
   assert.equal(await staticPage.locator('#main').evaluate(el=>getComputedStyle(el,'::before').content),'none');
   assert.ok(await staticPage.locator('#main').isVisible());
   await noJS.close();
   console.log('PASS briefing initial render and fallback invariants');
  }finally{await firstPaintBrowser.close()}
  // Desktop invariants: same sticky full-screen cinematic sequence, play control and 4 chapter layout.
  const browser=await chromium.launch({headless:true});
  try{const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());const page=await ctx.newPage();await page.goto(base+'/briefing.html?lang=en');await page.locator('#bc-journey').waitFor({state:'visible'});
   assert.equal(await page.locator('.bc-screen').evaluate(el=>getComputedStyle(el).position),'sticky');
   // V5 keeps the 90% desktop body scale but removes double-zoom from editorial text.
   await checkScale(page,['body','.bc-copy']);
   await checkScale(page,['main.sb-wrap','.sb-footer'],1);
   assert.equal(await page.locator('.bc-copy').evaluate(el=>getComputedStyle(el).position),'absolute');
   assert.ok(await page.locator('.bc-play').isVisible());
   assert.equal(await page.locator('.bc-mobile-list').isVisible(),false);
   assert.ok(await page.locator('#bc-journey').evaluate(el=>el.offsetHeight>innerHeight*3));
   await page.locator('.bc-chapter[data-scene="2"]').click();await page.waitForFunction(()=>document.querySelector('.bc-chapter[data-scene="2"]').getAttribute('aria-current')==='step');
   console.log('PASS desktop cinematic invariants');await ctx.close();
  }finally{await browser.close()}
  await require("./theme-v5.smoke.cjs")(base);
 }finally{server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
