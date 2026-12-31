'use strict';
// Local fixture only; actual checkout, contact, and external requests are never sent.
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
module.exports=async function themeV5(base){
 let scenes=0, editions=0, routes=0;
 for(const [engine,profile,opts] of [[chromium,'desktop',{viewport:{width:1440,height:900}}],[chromium,'Android',devices['Pixel 7']],[webkit,'iPhone',devices['iPhone 13']]]){
  const browser=await engine.launch({headless:true});
  try{for(const lang of ['en','ro','fr'])for(const theme of ['light','dark']){
   const ctx=await browser.newContext({...opts,colorScheme:theme,reducedMotion:'no-preference'});
   await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const page=await ctx.newPage();page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const goto=async pathname=>{await page.goto(base+'/'+pathname+'?lang='+lang);await page.locator('[data-theme-select]').waitFor();await page.waitForFunction(([l,t])=>document.documentElement.lang===l&&document.documentElement.dataset.theme===t,[lang,theme]);};
   await goto('index.html');
   await page.locator('[data-theme-select]').selectOption(theme==='light'?'dark':'light');
   await page.waitForFunction(t=>document.documentElement.dataset.theme!==t,theme);
   await page.locator('[data-theme-select]').selectOption(theme);
   for(const route of ['about.html','contact.html','tools.html','privacy.html','schedule.html','servicewatch-how.html','tools-existing.html']){await goto(route);routes++;}
   await goto('briefing.html');
   await page.locator('.bc-chapter').first().waitFor();
   assert.equal(await page.locator('.bc-chapter').count(),4);
   assert.equal(await page.locator('#bc-journey').evaluate(e=>getComputedStyle(e).colorScheme),'dark');
   for(const i of [0,1,2,3,1,0]){
    const ch=page.locator('.bc-chapter[data-scene="'+i+'"]');
    await ch.click();
    await page.waitForFunction(n=>{const b=document.querySelector('.bc-chapter[data-scene="'+n+'"]'),p=document.querySelectorAll('.bc-photo')[n];return b.getAttribute('aria-current')==='step'&&p.complete&&p.naturalWidth>0&&Number(getComputedStyle(p).opacity)>.9},i);
    if(i===3)assert.ok(await page.locator('.bc-explore').isVisible());
    scenes++;
   }
   await goto('briefing/20261203-nsa-post-quantum.html');assert.ok(await page.locator('.sb-prose').isVisible());
   await goto('store.html');
   await page.waitForSelector('#engineering-index[data-ei-ready="true"]');
   const catalog=page.locator('#engineering-index');
   assert.equal(await catalog.locator('[data-ei-row]').count(),11);
   for(let i=0;i<11;i++){
    const row=catalog.locator('[data-ei-row="'+i+'"]');
    const details=row.locator('.ei-details');
    if(!await details.evaluate(e=>e.open))await details.locator('summary').click();
    for(const edition of ['essential','professional','business']){
     const button=row.locator('button[data-edition="'+edition+'"]');
     await button.click();
     assert.equal(await button.getAttribute('aria-pressed'),'true');
     const panel=row.locator('.ei-edition-specific');
     assert.equal(await panel.getAttribute('data-edition'),edition);
     assert.ok(await panel.locator('.ei-edition-included-list li').count()>=3);
     assert.ok((await panel.locator('.ei-edition-domain-limit').innerText()).trim());
     assert.ok((await button.locator('strong').innerText()).match(/\d/));
     const link=await row.locator('.ei-link').getAttribute('href');
     assert.ok(link);
     if(link.startsWith('https://checkout.weownit.net/'))assert.equal(new URL(link).searchParams.get('edition'),edition);
     editions++;
    }
    await details.locator('summary').click();
   }
   assert.deepEqual(errors,[]);
   console.log('PASS V5 '+profile+' '+lang+' '+theme+' · 4 chapters, 33 editions');
   await ctx.close();
  }}finally{await browser.close()}
 }
 console.log('V5 matrix: '+scenes+' chapter selections; '+editions+' edition selections; '+routes+' additional route loads');
};
