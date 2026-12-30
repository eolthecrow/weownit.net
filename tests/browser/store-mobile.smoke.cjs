'use strict';
// Real browser engines with touch-enabled Android and iPhone device profiles.
// No real network purchases, downloads or scans are initiated.
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
  try{
    const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+path.sep))throw Error('outside root');
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
    res.end(await fs.readFile(file));
  }catch(_){if(!res.headersSent)res.writeHead(404);res.end('Not found')}
});
async function main(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  let journeys=0;
  try{
    for(const [engine,profile] of [[chromium,'Pixel 7'],[webkit,'iPhone 13']]){
      assert.ok(devices[profile],profile+' device profile missing');
      const browser=await engine.launch({headless:true});
      try{
        for(const lang of ['en','ro','fr']){
          const context=await browser.newContext({...devices[profile],reducedMotion:'no-preference'});
          await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
          const page=await context.newPage(),errors=[];
          page.on('pageerror',err=>errors.push(err.message));
          await page.goto(base+'/store.html?lang='+lang);
          const index=page.locator('#engineering-index');
          await page.waitForSelector('#engineering-index[data-ei-ready="true"]');
          assert.equal(await page.locator('#ei-first-paint').isVisible(),false);
          assert.equal(await index.locator('[data-ei-row]').count(),11);
          assert.equal(await index.locator('.ei-stage').isVisible(),true);
          assert.equal(await index.locator('.ei-stage').evaluate(el=>getComputedStyle(el).position),'sticky');
          assert.equal(await index.locator('.ei-camera [data-ei-layer]').count(),13);
          assert.equal(await index.locator('.ei-mobile-scene').first().isVisible(),false);
          assert.equal(await index.locator('.ei-mobile-nav').isVisible(),true);
          assert.equal(await index.locator('.ei-mobile-scene svg path[d="M260 0V270"]').count(),22);
          assert.equal(await index.locator('.ei-mobile-connection svg').count(),2);
          assert.ok(await index.locator('.ei-mobile-play').evaluate(el=>el.getBoundingClientRect().height>=44));
          // With motion enabled, scroll the same container as a real phone and
          // wait for the cinematic camera to settle on the matching artwork.
          const camera=index.locator('.ei-camera');
          for(const id of [3,9,2]){
            await page.evaluate(id=>{const scroller=document.body,stage=document.querySelector('.ei-stage'),r=document.querySelector('[data-ei-row="'+id+'"]').getBoundingClientRect(),h=stage.getBoundingClientRect().height;scroller.scrollTop+=r.top+r.height/2-(scroller.getBoundingClientRect().top+h+(scroller.clientHeight-h)*.5)},id);
            await page.waitForFunction(id=>{const camera=document.querySelector('.ei-camera');return camera.querySelector('[data-ei-layer="'+id+'"]').classList.contains('active')&&Math.abs(Number(camera.getAttribute('transform').slice(12,-1))-(126-id*258))<2},id);
            assert.equal(await camera.locator('.ei-layer.active').getAttribute('data-ei-layer'),String(id));
          }
          // Check a true intermediate camera position, not just discrete product snaps.
          await page.evaluate(()=>{const scroller=document.body,stage=document.querySelector('.ei-stage'),a=document.querySelector('[data-ei-row="3"]').getBoundingClientRect(),b=document.querySelector('[data-ei-row="4"]').getBoundingClientRect(),h=stage.getBoundingClientRect().height,anchor=scroller.getBoundingClientRect().top+h+(scroller.clientHeight-h)*.5;scroller.scrollTop+=(a.top+a.height/2+b.top+b.height/2)/2-anchor});
          await page.waitForFunction(()=>Math.abs(Number(document.querySelector('.ei-camera').getAttribute('transform').slice(12,-1))-(126-3.5*258))<3);
          assert.equal(await camera.locator('.ei-layer.active').count(),1);
          await page.evaluate(()=>{document.body.scrollTop=0});
          await page.waitForFunction(()=>document.body.scrollTop<2);
          await index.locator('[data-ei-filter="firewall"]').tap();
          assert.equal(await index.locator('[data-ei-row]:visible').count(),4);
          await index.locator('[data-ei-currency="EUR"]').tap();
          assert.equal(await index.locator('[data-ei-row="2"] .ei-price').innerText(),'€35');
          await index.locator('[data-ei-filter="all"]').tap();
          const item=index.locator('[data-ei-row="0"]');
          await item.locator('.ei-details > summary').tap();
          assert.ok(await item.locator('.ei-purchase').isVisible());
          assert.equal(await item.locator('.ei-purchase').getAttribute('href'),'contact.html?lang='+lang);
          await item.locator('.ei-details > summary').tap();
          await index.locator('.ei-mobile-play').tap();
          await page.waitForFunction(()=>document.querySelector('.ei-mobile-play').getAttribute('aria-pressed')==='true');
          const start=await page.evaluate(()=>document.body.scrollTop);
          await page.waitForFunction(y=>document.body.scrollTop>y+8,start);
          // Pause stays reachable after scrolling away from the toolbar.
          assert.equal(await index.locator('.ei-mobile-play').evaluate(el=>getComputedStyle(el).position),'fixed');
          await index.locator('.ei-mobile-play').tap();
          assert.equal(await index.locator('.ei-mobile-play').getAttribute('aria-pressed'),'false');
          await index.locator('.ei-mobile-sw').tap();
          await page.waitForFunction(()=>{const r=document.getElementById('servicewatch-product').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});
          assert.ok(await index.locator('#servicewatch-product .sw-how').isVisible());
          await index.locator('.ei-faq summary').first().tap();
          assert.ok(await index.locator('.ei-faq details').first().evaluate(el=>el.open));
          assert.ok(await index.locator('[data-sample-download]').getAttribute('href').then(x=>x.includes('_'+lang.toUpperCase()+'_2026.pdf')));
          assert.equal(await page.locator('#planned-catalog').isVisible(),false);
          const dims=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));
          assert.ok(dims.s<=dims.w+1,JSON.stringify({profile,lang,dims}));
          await page.emulateMedia({reducedMotion:'reduce'});
          await page.waitForFunction(()=>document.querySelector('.ei-mobile-play').disabled&&document.querySelector('.ei-play').disabled);
          assert.equal(await index.locator('.ei-hero-pulse').evaluate(el=>getComputedStyle(el).animationName),'none');
          assert.deepEqual(errors,[]);
          console.log('PASS '+profile+' / '+engine.name()+' / '+lang);
          journeys++;
          await context.close();
        }
      }finally{await browser.close()}
    }
  }finally{server.close()}
  console.log('Mobile journeys: '+journeys);
}
main().catch(e=>{console.error(e);process.exitCode=1});
