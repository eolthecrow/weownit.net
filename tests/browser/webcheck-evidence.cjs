'use strict';
// Browser regression checks of the real Web-Check section with deterministic evidence.
// No external queries; the fixture is never published as a real observation.
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
async function verifyWebcheckEvidence(browser){
  const html=await fs.readFile(path.join(root,'tools.html'),'utf8');
  // Both entry points must load the same explicitly versioned Web-Check script.
  // A stale HTML entry point can otherwise keep the old assessment logic even with fresh evidence.
  const legacy=await fs.readFile(path.join(root,'tools-existing.html'),'utf8');
  const scriptVersion=markup=>markup.match(/<script\b[^>]*\bsrc="assets\/webcheck-preview\.js\?v=(\d+)"/)?.[1];
  const version=scriptVersion(html);
  assert.ok(version,'The Tools entry point must version the Web-Check script');
  assert.equal(scriptVersion(legacy),version,'Tools entry points must agree on the Web-Check cache version');
  const section=html.match(/<section class="wc-preview"[\s\S]*?<\/section>/)[0];
  const base=JSON.parse(await fs.readFile(path.join(root,'assets/webcheck-weownit-snapshot.json'),'utf8'));
  const check=(records)=>({state:'ok',records,checkedAt:base.generatedAt,source:'https://dns.google/resolve'});
  base.checks.records={state:'ok',data:{mx:check(['10 route1.mx.cloudflare.net.','20 route2.mx.cloudflare.net.','30 route3.mx.cloudflare.net.']),mtaSts:check(['v=STSv1; id=example01']), 'dkim:resend':check(['p=YWJjZA=='])}};
  base.checks.mtaPolicy={state:'ok',source:'https://mta-sts.weownit.net/.well-known/mta-sts.txt',data:{mode:'testing',maxAge:86400,mx:['*.mx.cloudflare.net']}};
  const cases=[
    ['testing',null,'testing','confirmed'],
    ['enforce',s=>{s.checks.mtaPolicy.data.mode='enforce';},'confirmed','confirmed'],
    ['wrong MX',s=>{s.checks.mtaPolicy.data.mx=['*.example.com'];},'attention','confirmed'],
    ['wildcard cannot span labels',s=>{s.checks.mtaPolicy.data.mx=['*.cloudflare.net'];},'attention','confirmed'],
    ['zero max age',s=>{s.checks.mtaPolicy.data.maxAge=0;},'attention','confirmed'],
    ['MX unavailable',s=>{s.checks.records.data.mx={state:'unavailable',records:[]};},'unassessed','confirmed'],
    ['policy absent',s=>{s.checks.mtaPolicy={state:'not-published',data:null};},'attention','confirmed'],
    ['policy unavailable',s=>{s.checks.mtaPolicy={state:'unavailable',data:null};},'unassessed','confirmed'],
    ['none policy',s=>{s.checks.mtaPolicy.data.mode='none';},'attention','confirmed'],
    ['old snapshot',s=>{delete s.checks.records.data['dkim:resend'];s.checks.records.data['dkim:default']=check([]);},'testing','unassessed'],
    ['revoked key',s=>{s.checks.records.data['dkim:resend']=check(['v=DKIM1; p=']);},'testing','unassessed'],
  ];
  const testingCopy={en:'Testing mode',ro:'Mod de testare',fr:'Mode test'};
  let count=0;
  for(const lang of ['en','ro','fr'])for(const width of [360,1440]){
    const context=await browser.newContext({viewport:{width,height:900}});
    try{
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await context.route('**/*',route=>route.abort());
      for(const [name,mutate,mtaState,dkimState] of cases){
        const fixture=structuredClone(base);if(mutate)mutate(fixture);
        await page.goto('about:blank');
        await page.setContent('<html lang="'+lang+'"><body>'+section+'</body></html>');
        await page.addStyleTag({path:path.join(root,'assets/webcheck-preview.css')});
        await page.evaluate(snapshot=>{window.fetch=async()=>({ok:true,text:async()=>JSON.stringify(snapshot)});},fixture);
        await page.addScriptTag({path:path.join(root,'assets/webcheck-preview.js')});
        const mta=page.locator('.wc-report-row').filter({has:page.locator('h3').filter({hasText:/^MTA-STS$/})});
        const dkim=page.locator('.wc-report-row').filter({has:page.locator('h3').filter({hasText:/^DKIM$/})});
        await page.locator('#wc-preview-report .wc-report-row').first().waitFor({state:'attached'});
        assert.equal(await mta.locator('.wc-state').getAttribute('data-state'),mtaState,name+' '+lang);
        assert.equal(await dkim.locator('.wc-state').getAttribute('data-state'),dkimState,name+' '+lang);
        assert.ok(!(await mta.textContent()).includes('undefined'));
        if(mtaState==='testing')assert.equal(await mta.locator('.wc-state').textContent(),testingCopy[lang]);
        if(dkimState==='confirmed')assert.ok((await dkim.textContent()).includes('resend: p='));
        if(name==='old snapshot')assert.ok(!(await dkim.locator('pre').textContent()).includes('resend'));
        assert.deepEqual(errors,[]);
        count++;
      }
    }finally{await context.close();}
  }
  console.log('Web-Check evidence: '+count+' browser cases passed (EN/RO/FR, 360/1440 px).');
}
module.exports={verifyWebcheckEvidence};
