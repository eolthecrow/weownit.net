'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error('outside root');const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch(_){res.writeHead(404);res.end('Not found')}});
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
     await page.locator('#bc-journey').waitFor({state:'visible'});
     await page.waitForFunction(()=>[...document.querySelectorAll('.bc-photo')].every(i=>i.complete&&i.naturalWidth>0));
     assert.equal(await page.locator('.bc-screen').evaluate(el=>getComputedStyle(el).position),'sticky');
     const dimensions=await page.evaluate(()=>({hero:document.querySelector('#bc-journey').offsetHeight,viewport:innerHeight,w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
     assert.ok(dimensions.hero<dimensions.viewport*2.7,JSON.stringify(dimensions));
     assert.ok(dimensions.scroll<=dimensions.w+1,JSON.stringify(dimensions));
     // Scroll alone must reveal every actual photograph, not just change a label.
     for(let i=0;i<4;i++){
      await page.evaluate(n=>{const stage=document.getElementById('bc-journey'),screen=stage.querySelector('.bc-screen');const start=scrollY+stage.getBoundingClientRect().top-parseFloat(getComputedStyle(screen).top);window.scrollTo({top:start+(stage.offsetHeight-screen.offsetHeight)*n/3,behavior:'instant'})},i);
      await page.waitForFunction(n=>{const photos=[...document.querySelectorAll('.bc-photo')];return photos[n].naturalWidth>0&&Number(getComputedStyle(photos[n]).opacity)>.98&&photos.every((p,j)=>j===n||Number(getComputedStyle(p).opacity)<.02)&&document.querySelector('.bc-chapter[data-scene="'+n+'"]').getAttribute('aria-current')==='step'},i);
      assert.ok(await page.locator('.bc-photos').evaluate(el=>el.getBoundingClientRect().height>100));
     }
     await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
     for(let i=0;i<4;i++){
      const button=page.locator('.bc-chapter[data-scene="'+i+'"]');
      await button.tap();
      await page.waitForFunction(n=>document.querySelector('.bc-chapter[data-scene="'+n+'"]').getAttribute('aria-current')==='step'&&Number(getComputedStyle(document.querySelectorAll('.bc-photo')[n]).opacity)>.98,i);
      const overlap=await page.evaluate(()=>{const a=document.querySelector('.bc-copy').getBoundingClientRect(),b=document.querySelector('.bc-caption').getBoundingClientRect(),c=document.querySelector('.bc-timeline').getBoundingClientRect();return a.bottom>b.top+.5||b.bottom>c.top+.5});
      assert.equal(overlap,false);
     }
     await page.locator('.bc-explore').tap();
     assert.equal(await page.locator('[data-sb-cat="4"]').getAttribute('aria-pressed'),'true');
     await page.locator('[data-sb-cat="0"]').tap();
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
     assert.ok(await page.locator('.sb-prose').isVisible());
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
     assert.deepEqual(errors,[]);
     console.log('PASS '+profile+' '+engine.name()+' '+lang);
     await ctx.close();
    }
   }finally{await browser.close()}
  }
  // Desktop invariants: same sticky full-screen cinematic sequence, play control and 4 chapter layout.
  const browser=await chromium.launch({headless:true});
  try{const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());const page=await ctx.newPage();await page.goto(base+'/briefing.html?lang=en');await page.locator('#bc-journey').waitFor({state:'visible'});
   assert.equal(await page.locator('.bc-screen').evaluate(el=>getComputedStyle(el).position),'sticky');
   assert.equal(await page.locator('.bc-copy').evaluate(el=>getComputedStyle(el).position),'absolute');
   assert.ok(await page.locator('.bc-play').isVisible());
   assert.ok(await page.locator('#bc-journey').evaluate(el=>el.offsetHeight>innerHeight*3));
   await page.locator('.bc-chapter[data-scene="2"]').click();await page.waitForFunction(()=>document.querySelector('.bc-chapter[data-scene="2"]').getAttribute('aria-current')==='step');
   console.log('PASS desktop cinematic invariants');await ctx.close();
  }finally{await browser.close()}
 }finally{server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
