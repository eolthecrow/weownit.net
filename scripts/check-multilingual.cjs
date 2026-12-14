'use strict';
// Offline release acceptance: real browser, with JavaScript disabled on output.
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),generated=path.join(root,'seo/.generated');
async function main(){
  const {chromium}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
  const manifest=JSON.parse(await fs.readFile(path.join(generated,'manifest.json'))),evidence=JSON.parse(await fs.readFile(path.join(generated,'render-evidence.json')));
  for(const entry of evidence){
    const file=entry.path==='/'?'index.html':entry.path.slice(1);
    const html=await fs.readFile(path.join(generated,'assets/__localized',entry.language,file),'utf8');
    assert.doesNotMatch(html,/(?:href|src|action|poster|formaction)="https?:\/\/(?:127\.0\.0\.1|localhost):\d+/i,entry.path+' leaks the local build origin');
  }
  const raw=cp.spawnSync('python3',['-c',`import sys,json;from pathlib import Path;from urllib.parse import urlsplit,parse_qs;sys.path.insert(0,'tools');from multilingual_seo import validate_html\nm=json.loads(Path('seo/.generated/manifest.json').read_text());bad=[]\nfor url in m['urls']:\n u=urlsplit(url);language=parse_qs(u.query)['lang'][0];file=u.path.lstrip('/') or 'index.html';r=validate_html(Path('seo/.generated/assets/__localized',language,file).read_text(),url)\n if not all(r['checks'].values()):bad.append({'url':url,'failed':[k for k,v in r['checks'].items() if not v]})\nprint(json.dumps({'urls':len(m['urls']),'failures':bad}));sys.exit(bool(bad))`],{cwd:root,encoding:'utf8'});
  assert.equal(raw.status,0,raw.stdout+raw.stderr);
  const server=http.createServer(async(req,res)=>{
    try{
      const u=new URL(req.url,'http://localhost'),lang=['en','ro','fr'].includes(u.searchParams.get('lang'))?u.searchParams.get('lang'):'en';
      let file=manifest.pages.includes(u.pathname)?'__localized/'+lang+(u.pathname==='/'?'/index.html':u.pathname):u.pathname.slice(1);
      const target=path.resolve(generated,'assets',file);if(!target.startsWith(path.join(generated,'assets')+path.sep))throw Error('path');
      const body=await fs.readFile(target),extension=path.extname(file);
      res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.avif':'image/avif','.webp':'image/webp'})[extension]||'application/octet-stream'});res.end(body);
    }catch{res.writeHead(404);res.end('Not found');}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,...(process.env.WIT_CHROMIUM_PATH?{executablePath:process.env.WIT_CHROMIUM_PATH}:{})});
  let checked=0;
  try{
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:1000}});
    await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    const page=await context.newPage();
    for(const entry of evidence){
      await page.goto(base+entry.path+'?lang='+entry.language,{waitUntil:'load'});
      assert.equal(await page.title(),entry.title,entry.path+' '+entry.language+' title');
      const heading=await page.locator('h1').first().innerText();
      assert.equal(heading.replace(/\s+/g,' ').trim(),entry.h1,entry.path+' '+entry.language+' initial content');
      assert.equal(await page.locator('html').getAttribute('lang'),entry.language);
      checked++;
    }
    for(const pathname of manifest.pages){
      const translations=evidence.filter(e=>e.path===pathname);
      // Proper names (Vladimir Arjoca, Web-Check) correctly stay unchanged.
      assert.equal(new Set(translations.map(e=>e.h1+' '+e.description)).size,3,pathname+' must have three translated content variants');
    }
    await context.close();
    // Rehydrate representative pages and change language; source scripts and
    // exact CSP hashes must remain functional after browser serialization.
    const dynamic=await browser.newContext({viewport:{width:390,height:844}});
    await dynamic.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await dynamic.addInitScript(()=>{window.__seoCSP=[];document.addEventListener('securitypolicyviolation',e=>window.__seoCSP.push(e.violatedDirective+' '+e.blockedURI));});
    const live=await dynamic.newPage(),errors=[];live.on('pageerror',e=>errors.push(e.message));
    for(const pathname of ['/','/store.html','/tools.html','/contact.html','/briefing.html','/briefing/20261206-teamcity-cve-2026-136858.html']){
      await live.goto(base+pathname+'?lang=ro',{waitUntil:'load'});
      if(pathname==='/store.html')assert.equal(await live.locator('#engineering-index').count(),1,'Products enhancement must hydrate once');
      await live.locator('[data-rd-lang="fr"], [data-lang="fr"]').filter({visible:true}).first().click();
      await live.waitForFunction(()=>document.documentElement.lang==='fr');
      const canonical=await live.locator('link[rel="canonical"]').getAttribute('href');
      assert.equal(canonical,'https://weownit.net'+pathname+'?lang=fr');
      assert.deepEqual(await live.evaluate(()=>window.__seoCSP),[],pathname+' CSP');
    }
    assert.deepEqual(errors,[]);await dynamic.close();
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
  const result={sitemapURLs:manifest.urls.length,noJavaScriptVariants:checked,rawHTML:'pass',translatedHeadings:'pass',mobileRehydration:'pass',csp:'pass',revision:manifest.revision};
  await fs.writeFile(path.join(generated,'acceptance.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
