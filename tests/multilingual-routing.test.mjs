import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../seo/worker.mjs';

const manifest={revision:'test-release',pages:['/','/store.html','/briefing.html','/briefing/future-story.html'],assets:['/assets/i18n.js','/sitemap.xml']};
function fixture(vars={}) {
  const reads=[],origin=[];
  return {reads,origin,env:{MODE:'production',PUBLIC_HOST:'weownit.net',STAGING_HOST:'seo-staging.example',
    MANIFEST:manifest,ASSETS:{async fetch(req){reads.push(req.url);return new Response('asset:'+new URL(req.url).pathname,{headers:{'Content-Type':'text/html','ETag':'"same"'}});}},
    ORIGIN_FETCH:async req=>{origin.push(req);return new Response('origin',{status:207});},...vars}};
}
test('EN RO FR and fallback languages use separate assets, ignoring cookies and Accept-Language',async()=>{
  const f=fixture();
  for(const [query,language,file] of [['?lang=fr','fr','fr'],['?lang=ro','ro','ro'],['?lang=en','en','en'],['','en','en'],['?lang=xx','en','en'],['?lang=fr&lang=ro','fr','fr']]){
    const r=await worker.fetch(new Request('https://weownit.net/store.html'+query,{headers:{Cookie:'siteLanguage=ro','Accept-Language':'ro'}}),f.env);
    assert.equal(r.status,200);assert.equal(r.headers.get('Content-Language'),language);
    assert.equal(await r.text(),'asset:/__localized/'+file+'/store.html');assert.equal(r.headers.get('Cache-Control'),'no-store');
  }
});
test('home and briefing reloads never reuse stale browser validators across deployments',async()=>{
  for(const path of ['/','/index.html','/briefing.html','/briefing/future-story.html']){
    for(const language of ['en','ro','fr']){
      const f=fixture({MANIFEST:{...manifest,revision:'new-release'}});
      const response=await worker.fetch(new Request('https://weownit.net'+path+'?lang='+language+'&reload=1',{headers:{'Cache-Control':'no-cache','If-None-Match':'"old"','If-Modified-Since':'Mon, 01 Jan 2024 00:00:00 GMT'}}),f.env);
      assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');
      assert.equal(response.headers.get('ETag'),null);assert.equal(response.headers.get('Last-Modified'),null);
      assert.equal(response.headers.get('X-SEO-Revision'),'new-release');
      assert.equal(response.headers.get('Content-Language'),language);
      assert.equal(response.headers.get('X-Robots-Tag'),null);
      assert.equal(new URL(f.reads[0]).search,'');
    }
  }
});
test('new sitemap article paths need no hand-maintained router entry',async()=>{
  const f=fixture();const r=await worker.fetch(new Request('https://weownit.net/briefing/future-story.html?lang=ro'),f.env);
  assert.equal(await r.text(),'asset:/__localized/ro/briefing/future-story.html');
});
test('HEAD matches GET headers without a body or origin conditional validator',async()=>{
  const f=fixture();const r=await worker.fetch(new Request('https://weownit.net/?lang=fr',{method:'HEAD',headers:{'If-None-Match':'"same"'}}),f.env);
  assert.equal(r.status,200);assert.equal(r.headers.get('Content-Language'),'fr');assert.equal(r.headers.get('ETag'),null);assert.equal(await r.text(),'');
});
test('operational URLs, methods, non-apex hosts and unknown pages pass through unchanged',async()=>{
  for(const [url,method] of [['https://weownit.net/newsletter/confirm?token=a&lang=fr','GET'],['https://weownit.net/store.html?lang=ro','POST'],['https://checkout.weownit.net/catalog','GET'],['https://admin.weownit.net/admin','GET'],['https://servicewatch-staging.weownit.net/','GET'],['https://www.weownit.net/store.html?lang=fr','GET'],['https://weownit.net/unknown.html','GET']]){
    const f=fixture();const req=new Request(url,{method,headers:{'X-Test':'preserved'}}),r=await worker.fetch(req,f.env);
    assert.equal(r.status,207);assert.equal(f.reads.length,0);assert.equal(f.origin[0],req);
  }
});
test('staging fails closed before any asset or origin read when credentials are absent or wrong',async()=>{
  for(const auth of [undefined,'Basic bad','Basic '+btoa('reviewer:wrong')]){
    const f=fixture({MODE:'staging',STAGING_AUTH:'reviewer:correct'});
    const r=await worker.fetch(new Request('https://seo-staging.example/?lang=ro',{headers:auth?{Authorization:auth}:{}}),f.env);
    assert.equal(r.status,401);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(f.reads.length+f.origin.length,0);
  }
  const f=fixture({MODE:'staging'});assert.equal((await worker.fetch(new Request('https://seo-staging.example/'),f.env)).status,401);
});
test('authenticated staging serves translated HTML but never forwards writes or operational URLs',async()=>{
  const f=fixture({MODE:'staging',STAGING_AUTH:'reviewer:correct'}),headers={Authorization:'Basic '+btoa('reviewer:correct')};
  const r=await worker.fetch(new Request('https://seo-staging.example/?lang=ro',{headers}),f.env);
  assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(await r.text(),'asset:/__localized/ro/index.html');
  assert.equal((await worker.fetch(new Request('https://seo-staging.example/contact.html',{method:'POST',headers}),f.env)).status,405);
  assert.equal((await worker.fetch(new Request('https://seo-staging.example/admin',{headers}),f.env)).status,404);assert.equal(f.origin.length,0);
});
test('private artifact paths cannot be fetched directly',async()=>{
  const f=fixture();const r=await worker.fetch(new Request('https://weownit.net/__localized/ro/store.html'),f.env);assert.equal(r.status,404);assert.equal(f.reads.length+f.origin.length,0);
});
test('asset failure falls back to original production request and stays closed on staging',async()=>{
  for(const mode of ['production','staging'])for(const failure of ['throw','missing']){
    const f=fixture({MODE:mode,STAGING_AUTH:'reviewer:correct',ASSETS:{async fetch(){if(failure==='throw')throw Error('offline');return new Response('missing',{status:404});}}});
    const url=mode==='production'?'https://weownit.net/?lang=fr':'https://seo-staging.example/?lang=fr';
    const req=new Request(url,{headers:{Authorization:'Basic '+btoa('reviewer:correct')}}),r=await worker.fetch(req,f.env);
    assert.equal(r.status,mode==='production'?207:503);assert.equal(r.headers.get('Cache-Control'),'no-store');
    assert.equal(f.origin.length,mode==='production'?1:0);
  }
});
