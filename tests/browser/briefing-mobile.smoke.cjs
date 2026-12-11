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
     await page.locator('.bc-mobile-list').waitFor({state:'visible'});
     assert.equal(await page.locator('.bc-screen').isVisible(),false);
     assert.equal(await page.locator('.bc-mobile-scene').count(),4);
     await page.waitForFunction(()=>[...document.querySelectorAll('.bc-mobile-photo')].every(i=>i.complete&&i.naturalWidth>0));
     const geometry=await page.evaluate(()=>[...document.querySelectorAll('.bc-mobile-photo')].map(img=>{const r=img.getBoundingClientRect(),s=getComputedStyle(img);return {top:r.top+scrollY,bottom:r.bottom+scrollY,width:r.width,height:r.height,opacity:s.opacity,position:s.position,src:img.getAttribute('src')}}));
     assert.equal(new Set(geometry.map(x=>x.src)).size,4);
     for(let i=0;i<4;i++){const g=geometry[i];assert.ok(g.width>250&&g.height>100&&g.opacity==='1'&&g.position==='static',JSON.stringify(g));if(i)assert.ok(g.top>geometry[i-1].bottom)}
     // Every image must be independently visible after ordinary document scrolling.
     for(let i=0;i<4;i++){
       const photo=page.locator('.bc-mobile-photo').nth(i);
       await photo.scrollIntoViewIfNeeded();
       assert.ok(await photo.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el}));
     }
     await page.locator('.bc-mobile-chapter').nth(0).tap();
     await page.waitForFunction(()=>{const r=document.getElementById('bc-mobile-scene-0').getBoundingClientRect();return r.top>=0&&r.top<innerHeight});
     // Verify each scene's own fixed category, not a mutable active chapter.
     for(let i=0;i<4;i++){
       await page.locator('.bc-mobile-explore[data-scene="'+i+'"]').tap();
       await page.waitForFunction(n=>document.querySelector('[data-sb-cat="'+(n+1)+'"]').getAttribute('aria-pressed')==='true',i);
     }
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
   assert.equal(await page.locator('.bc-mobile-list').isVisible(),false);
   assert.ok(await page.locator('#bc-journey').evaluate(el=>el.offsetHeight>innerHeight*3));
   await page.locator('.bc-chapter[data-scene="2"]').click();await page.waitForFunction(()=>document.querySelector('.bc-chapter[data-scene="2"]').getAttribute('aria-current')==='step');
   console.log('PASS desktop cinematic invariants');await ctx.close();
  }finally{await browser.close()}
 }finally{server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
