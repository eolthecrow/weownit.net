'use strict';
// Authenticated remote staging plus read-only production comparison. All writes
// and third-party calls are intercepted; no email or payment is created.
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const playwright=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
const classifyCSP=require('./csp-baseline.cjs');
const base=process.env.SEO_BASE_URL||'https://weownit-seo-staging.vlad-network-security.workers.dev';
const production=base==='https://weownit.net';
const evidenceDir=path.resolve('seo/.generated/browser-evidence');
async function main(){
  let httpCredentials;
  if(!production){const credentials=(await fs.readFile(process.env.SEO_CREDENTIALS_FILE,'utf8')).trim(),colon=credentials.indexOf(':');httpCredentials={username:credentials.slice(0,colon),password:credentials.slice(colon+1)};}
  const browser=await playwright.chromium.launch({headless:true,...(process.env.WIT_CHROMIUM_PATH?{executablePath:process.env.WIT_CHROMIUM_PATH}:{})});
  await fs.mkdir(evidenceDir,{recursive:true});const checks=[],comparisons=[],knownCloudflareCSP=[];let simulatedContact=0,simulatedNewsletter=0;
  try{
    for(const width of [1440,390])for(const lang of ['en','ro','fr']){
      const context=await browser.newContext({httpCredentials,viewport:{width,height:900},reducedMotion:'reduce'});
      const errors=[],consoleMessages=[];const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',message=>{if(message.type()==='error')consoleMessages.push(message.text());});
      await context.route('**/*',async route=>{
        const request=route.request(),url=request.url();
        if(url.startsWith(base+'/')&&request.method()==='GET')return route.continue();
        if(url==='https://network-security-assistant.vlad-network-security.workers.dev/contact'&&request.method()==='POST'){
          simulatedContact++;
          return route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':base},body:JSON.stringify({ok:true,messageId:'synthetic-staging-receipt'})});
        }
        if(production&&url==='https://checkout.weownit.net/catalog'&&request.method()==='GET')return route.continue();
        if(url==='https://network-security-assistant.vlad-network-security.workers.dev/newsletter/subscribe'&&request.method()==='POST'){
          assert.equal(request.postDataJSON().language,lang);simulatedNewsletter++;
          return route.fulfill({status:202,contentType:'application/json',headers:{'Access-Control-Allow-Origin':base},body:'{"ok":true}'});
        }
        return route.abort();
      });
      await context.addInitScript(()=>{window.__seoCSP=[];document.addEventListener('securitypolicyviolation',e=>window.__seoCSP.push({directive:e.violatedDirective,blockedURI:e.blockedURI,sourceFile:e.sourceFile,lineNumber:e.lineNumber,disposition:e.disposition}));window.turnstile={render:(_element,options)=>{queueMicrotask(()=>options.callback('synthetic-seo-test'));return 'synthetic';},reset:()=>{}};});
      for(const pathname of ['/','/store.html','/tools.html','/contact.html','/briefing.html','/briefing/20261206-teamcity-cve-2026-136858.html','/servicewatch-how.html']){
        consoleMessages.length=0;
        await page.goto(base+pathname+'?lang='+lang,{waitUntil:'load'});
        await page.waitForFunction(l=>document.documentElement.lang===l,lang);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://weownit.net'+pathname+'?lang='+lang);
        assert.equal(await page.locator('meta[property="og:locale"]').getAttribute('content'),{en:'en_GB',ro:'ro_RO',fr:'fr_FR'}[lang]);
        const violations=await page.evaluate(()=>window.__seoCSP);
        if(production){
          const result=classifyCSP({violations,consoleMessages,inlineScripts:await page.locator('script:not([src])').evaluateAll(nodes=>nodes.map(node=>node.textContent))});
          assert.deepEqual(result.unexpected,[],pathname+' unexpected CSP');
          knownCloudflareCSP.push(...result.baseline.map(event=>({width,language:lang,path:pathname,...event})));
        }else assert.deepEqual(violations,[],pathname+' CSP');
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),pathname+' overflow '+width);
        const theme=page.locator('[data-theme-select]');
        assert.equal(await theme.count(),1,pathname+' theme chooser is unique');
        for(const mode of ['light','dark']){await theme.selectOption(mode);assert.equal(await page.locator('html').getAttribute('data-theme'),mode,pathname+' theme toggle');}
        const menu=page.locator('[data-nav-toggle]');
        if(await menu.count()&&await menu.isVisible()){
          await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');
        }
        if(pathname==='/tools.html'){
          await page.locator('#tab-exposure').click();await page.locator('#sample').click();await page.locator('#result').waitFor({state:'visible'});
          assert.equal(await page.locator('#download').isEnabled(),true);
          const downloaded=page.waitForEvent('download');await page.locator('#download').click();assert((await downloaded).suggestedFilename().endsWith('.json'));
        }
        if(pathname==='/'){
          if(await page.locator('.rd-header .join').isVisible())await page.locator('.rd-header .join').click();
          else await page.locator('#newsletter-form').scrollIntoViewIfNeeded();
          await page.locator('#newsletter-form').waitFor({state:'visible'});
          await page.locator('#newsletter-form input[name="email"]').fill('seo-validation@example.com');
          await page.locator('#newsletter-form input[name="consent"]').check();
          await page.locator('#newsletter-form button[type="submit"]').click();
          await page.waitForFunction(()=>document.querySelector('.newsletter-status').dataset.state==='success');
        }
        if(production&&pathname==='/store.html'){
          assert.equal(await page.locator('#engineering-index').count(),1);
          await page.waitForFunction(()=>[...document.querySelectorAll('[data-buy-key]')].some(a=>a.href.startsWith('https://checkout.weownit.net/buy/')));
          checks.push({width,language:lang,path:pathname,stripeIntegration:'public catalog and buy links; no Checkout Session created'});
        }
        if(pathname==='/contact.html'){
          await page.fill('#name','Synthetic Staging Reviewer');await page.fill('#email','reviewer@example.com');await page.fill('#message','Synthetic browser validation; no real delivery.');await page.check('#consent');
          await page.waitForTimeout(1600);await page.locator('#contact-form .submit').click();
          await page.waitForFunction(()=>document.querySelector('#message').value==='');
        }
        if(pathname==='/briefing.html'){
          assert.equal(await page.locator('#sb-edition-select').count(),1);
          assert.equal(await page.locator('#sb-clear-filters').count(),1);
          const edition=page.locator('#sb-edition-select');
          await edition.selectOption({index:1});
          assert.ok(await page.locator('#sb-results .sb-card:visible').count());
          await page.locator('#sb-clear-filters').click();
          assert.equal(await edition.inputValue(),'');
          await page.locator('#sb-search').fill('zzznomatch');assert.equal(await page.locator('#sb-results .sb-card').count(),0);
          await page.locator('#sb-search').fill('');assert((await page.locator('#sb-results .sb-card').count())>0);
        }
        if(pathname==='/servicewatch-how.html'){
          for(const href of await page.locator('[data-lang-link]').evaluateAll(nodes=>nodes.map(node=>node.href)))assert.equal(new URL(href).origin,base,'ServiceWatch language links stay on staging');
        }
        checks.push({width,language:lang,path:pathname,status:'pass'});
      }
      assert.deepEqual(errors,[]);await context.close();
    }
    // Compare the same live production and staging pages at each viewport. Block
    // exactly the same external calls and compare text, geometry and pixels.
    // Initial migration review only. Future releases legitimately differ from
    // the previous production release, so equality must never gate publishing.
    if(process.env.SEO_COMPARE_PRODUCTION==='true')for(const width of [1440,390])for(const pathname of ['/','/store.html','/tools.html','/contact.html','/briefing.html']){
      const samples=[];
      for(const [kind,origin] of [['production','https://weownit.net'],['staging',base]]){
        const context=await browser.newContext({httpCredentials:kind==='staging'?httpCredentials:undefined,viewport:{width,height:900},reducedMotion:'reduce'});
        await context.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort());
        const page=await context.newPage();await page.goto(origin+pathname+'?lang=en',{waitUntil:'load'});await page.waitForTimeout(300);
        const geometry=await page.locator('h1:visible').first().boundingBox();const heading=await page.locator('h1:visible').first().innerText();
        const file=path.join(evidenceDir,kind+'-'+width+'-'+(pathname==='/'?'home':pathname.slice(1).replace('.html',''))+'.png');
        await page.screenshot({path:file,animations:'disabled'});samples.push({kind,geometry,heading,file});await context.close();
      }
      assert.equal(samples[0].heading,samples[1].heading,pathname+' heading matches production');
      for(const key of ['x','y','width','height'])assert(Math.abs(samples[0].geometry[key]-samples[1].geometry[key])<=1,pathname+' geometry '+key);
      const {PNG}=require(path.join(path.dirname(require.resolve(process.env.WIT_PLAYWRIGHT_MODULE||'playwright')),'lib/utilsBundle.js'));
      const a=PNG.sync.read(await fs.readFile(samples[0].file)),b=PNG.sync.read(await fs.readFile(samples[1].file));
      assert.equal(a.width,b.width);assert.equal(a.height,b.height);let changed=0;
      for(let i=0;i<a.data.length;i+=4)if(Math.max(...[0,1,2].map(c=>Math.abs(a.data[i+c]-b.data[i+c])))>20)changed++;
      const changedPercent=100*changed/(a.width*a.height);
      comparisons.push({width,path:pathname,heading:'identical',headingGeometry:'within 1px',changedPixelPercent:changedPercent});
      assert(changedPercent<2,pathname+' visual change '+changedPercent+'%');
    }
  }finally{await browser.close();}
  const report={base,checks,comparisons,knownCloudflareCSP,simulatedContact,simulatedNewsletter,realEmailsSent:0,realPaymentsCreated:0};
  await fs.writeFile(process.env.SEO_BROWSER_REPORT||'docs/reports/multilingual-seo-browser.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({browserChecks:checks.length,visualComparisons:comparisons.length,simulatedContact,simulatedNewsletter,realEmailsSent:0,realPaymentsCreated:0}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
