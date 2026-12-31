'use strict';
// Render the site's existing translators locally. No external network or forms.
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'seo/.generated'),languages=['en','ro','fr'];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.avif':'image/avif','.webp':'image/webp','.xml':'application/xml','.mp4':'video/mp4','.vtt':'text/vtt'};
async function discoverPages(directory=root){
  const sitemap=await fs.readFile(path.join(directory,'sitemap.xml'),'utf8');
  const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const pages=new Set(urls.map(url=>new URL(url).pathname));
  for(const name of await fs.readdir(directory))if(name.endsWith('.html')){
    const source=await fs.readFile(path.join(directory,name),'utf8');
    if(/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(source)||/http-equiv=["']refresh/i.test(source))continue;
    pages.add(name==='index.html'?'/':'/'+name);
  }
  return {urls,pages:[...pages].sort()};
}
function prepareSource(source){
  let index=0;
  return source.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(_,attrs,body)=>{
    const inert=/location\.replace\("contact\.html/.test(body);
    return '<script'+attrs+' data-seo-source-script="'+index+++'"'+(inert?' type="application/x-seo-inert"':'')+'>'+body+'</script>';
  });
}
async function sourceServer(directory=root){
  const server=http.createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://localhost'),name=decodeURIComponent(url.pathname)==='/'?'/index.html':decodeURIComponent(url.pathname);
      const file=path.resolve(directory,'.'+name);
      if(!file.startsWith(directory+path.sep)||req.method!=='GET')throw Error('path');
      let bytes=await fs.readFile(file);
      if(name.endsWith('.html'))bytes=Buffer.from(prepareSource(bytes.toString()));
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);
    }catch{res.writeHead(404);res.end('Not found');}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return {server,base:'http://127.0.0.1:'+server.address().port};
}
async function files(directory){
  const result=[];
  for(const entry of await fs.readdir(directory,{withFileTypes:true})){
    const file=path.join(directory,entry.name);
    if(entry.isDirectory())result.push(...await files(file));else if(entry.isFile())result.push(file);
  }
  return result;
}
async function build(){
  const {chromium}=require(process.env.WIT_PLAYWRIGHT_MODULE||'playwright');
  const inventory=await discoverPages(),{server,base}=await sourceServer();
  const browser=await chromium.launch({headless:true,...(process.env.WIT_CHROMIUM_PATH?{executablePath:process.env.WIT_CHROMIUM_PATH}:{})});
  const artifacts=path.join(out,'assets');await fs.mkdir(artifacts,{recursive:true});
  const revision=crypto.createHash('sha256');
  const evidence=[];
  try{
    for(const pathname of inventory.pages){
      const file=pathname==='/'?'index.html':pathname.slice(1),source=await fs.readFile(path.join(root,file),'utf8');
      for(const lang of languages){
        const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
        const blocked=[],errors=[];
        await context.route('**/*',route=>{
          const req=route.request(),url=new URL(req.url());
          // Keep the translated semantic fallback for SEO. Runtime-only widgets
          // and cinematic components must initialize once in the visitor's
          // browser, rather than serialize generated DOM and initialize twice.
          if(!req.url().startsWith(base+'/')||req.method()!=='GET'||/\/(theme|chatbox|fibre|booking|store-catalog-checkout|store-first-paint|store-engineering-index|briefing-cinematic(?:\.[a-f0-9]+)?)\.js$/.test(url.pathname)){
            blocked.push(url.origin+url.pathname);return route.abort();
          }
          return route.continue();
        });
        const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
        await page.goto(base+pathname+'?lang='+lang,{waitUntil:'load'});
        await page.waitForFunction(language=>document.documentElement.lang===language,lang);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const result=await page.evaluate(({source,lang,pathname,buildOrigin})=>{
          const originals=[...new DOMParser().parseFromString(source,'text/html').scripts];
          // Restore original executable scripts exactly. Do not serialize widgets,
          // injected loaders or accidental runtime state into the static release.
          document.querySelectorAll('script').forEach(script=>{
            const index=script.getAttribute('data-seo-source-script');
            if(index===null){script.remove();return;}
            const original=originals[Number(index)];
            if(original.type==='application/ld+json'){
              script.removeAttribute('data-seo-source-script');return;
            }
            script.replaceWith(document.importNode(original,true));
          });
          document.documentElement.lang=lang;
          const publicURL='https://weownit.net'+pathname+'?lang='+lang;
          const main=document.querySelector('main')||document.body;
          const mainHeading=main.querySelector('h1')||document.querySelector('h1');
          const heading=(mainHeading?.innerText||'').replace(/\s+/g,' ').trim();
          let description=document.querySelector('meta[name="description"]')?.content||'';
          if(pathname==='/tools-existing.html')description={en:'Technical tools and platforms used across network and security engineering by Vladimir Arjoca.',ro:'Instrumente și platforme tehnice folosite de Vladimir Arjoca în ingineria rețelelor și securității.',fr:'Outils et plateformes techniques utilisés par Vladimir Arjoca en ingénierie réseau et sécurité.'}[lang];
          if(pathname==='/servicewatch-how.html'||!description)description=(main.querySelector('p')?.innerText||heading).replace(/\s+/g,' ').trim().slice(0,250);
          const setMeta=(kind,key,value)=>{
            document.querySelectorAll(`meta[${kind}="${key}"]`).forEach(e=>e.remove());
            const el=document.createElement('meta');el.setAttribute(kind,key);el.content=value;document.head.append(el);
          };
          const link=(rel,href,language)=>{const el=document.createElement('link');el.rel=rel;el.href=href;if(language)el.hreflang=language;document.head.append(el);};
          document.querySelectorAll('link[rel="canonical"],link[hreflang]').forEach(e=>e.remove());
          link('canonical',publicURL);
          for(const language of ['en','ro','fr'])link('alternate','https://weownit.net'+pathname+'?lang='+language,language);
          link('alternate','https://weownit.net'+pathname+'?lang=en','x-default');
          setMeta('name','description',description);setMeta('property','og:url',publicURL);
          setMeta('property','og:locale',{en:'en_GB',ro:'ro_RO',fr:'fr_FR'}[lang]);
          setMeta('property','og:title',document.title);setMeta('property','og:description',description);
          setMeta('property','og:type',pathname.startsWith('/briefing/')?'article':'website');
          setMeta('name','twitter:title',document.title);setMeta('name','twitter:description',description);
          document.querySelectorAll('script[type="application/ld+json"]').forEach(script=>{
            const data=JSON.parse(script.textContent);
            if(['Article','CollectionPage','WebPage'].includes(data['@type'])){data.url=publicURL;data.inLanguage=lang;}
            script.textContent=JSON.stringify(data).replace(/</g,'\\u003c');
          });
          // A blocked Turnstile loader is a build condition, not customer copy.
          document.querySelectorAll('.newsletter-status').forEach(e=>{e.textContent='';e.removeAttribute('data-state');});
          // DOM URL setters (for example anchor.hash) can turn a relative URL
          // into the local build server's absolute URL. Keep public navigation
          // on the eventual delivery host rather than the build machine.
          document.querySelectorAll('[href],[src],[action],[poster],[formaction]').forEach(element=>{
            for(const attribute of ['href','src','action','poster','formaction']){
              const value=element.getAttribute(attribute);
              if(value?.startsWith(buildOrigin+'/')){
                const url=new URL(value);element.setAttribute(attribute,url.pathname+url.search+url.hash);
              }
            }
          });
          const html='<!doctype html>\n'+document.documentElement.outerHTML;
          return {html,heading,title:document.title,description};
        },{source,lang,pathname,buildOrigin:base});
        if(errors.length)throw Error(file+' '+lang+' page errors: '+errors.join('; '));
        if(!result.heading)throw Error(file+' '+lang+' missing rendered heading');
        const target=path.join(artifacts,'__localized',lang,file);
        await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,result.html);
        revision.update(result.html);evidence.push({path:pathname,language:lang,title:result.title,h1:result.heading,description:result.description,blockedRequests:blocked.length});
        await context.close();
      }
      process.stdout.write('Generated '+pathname+' EN/RO/FR\n');
    }
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
  // Reuse the site's existing CSP implementation after browser serialization.
  const apply=cp.spawnSync('python3',['-c',`import sys;from pathlib import Path;sys.path.insert(0,'tools');import csp_meta\nfor p in Path(sys.argv[1]).rglob('*.html'):p.write_text(csp_meta.apply(p.read_text()))`,path.join(artifacts,'__localized')],{cwd:root,encoding:'utf8'});
  if(apply.status!==0)throw Error(apply.stderr);
  const assets=[];
  for(const folder of ['assets','downloads'])for(const file of await files(path.join(root,folder))){
    const name=path.relative(root,file).split(path.sep).join('/');
    await fs.mkdir(path.dirname(path.join(artifacts,name)),{recursive:true});await fs.copyFile(file,path.join(artifacts,name));assets.push('/'+name);revision.update(await fs.readFile(file));
  }
  for(const file of ['sitemap.xml','robots.txt',...(await fs.readdir(path.join(root,'briefing'))).filter(f=>f.endsWith('.xml')).map(f=>'briefing/'+f)]){
    await fs.mkdir(path.dirname(path.join(artifacts,file)),{recursive:true});await fs.copyFile(path.join(root,file),path.join(artifacts,file));assets.push('/'+file);revision.update(await fs.readFile(path.join(root,file)));
  }
  const manifest={revision:revision.digest('hex').slice(0,20),sourceCommit:cp.execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),pages:inventory.pages,assets,urls:inventory.urls};
  await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  await fs.writeFile(path.join(out,'render-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
  await fs.writeFile(path.join(out,'entry.mjs'),`import app from '../worker.mjs';\nconst manifest=${JSON.stringify({revision:manifest.revision,sourceCommit:manifest.sourceCommit,pages:manifest.pages,assets:manifest.assets})};\nexport default {fetch(request,env){return app.fetch(request,{...env,MANIFEST:manifest});}};\n`);
  for(const mode of ['staging','production']){
    const config={name:mode==='staging'?'weownit-seo-staging':'weownit-seo',main:'./entry.mjs',compatibility_date:'2026-12-09',workers_dev:mode==='staging',preview_urls:false,
      assets:{directory:'./assets',binding:'ASSETS',run_worker_first:true,html_handling:'none',not_found_handling:'none'},
      vars:{MODE:mode,PUBLIC_HOST:'weownit.net',STAGING_HOST:'weownit-seo-staging.vlad-network-security.workers.dev'},observability:{enabled:false}};
    // No production route is created by generation or a default deployment.
    await fs.writeFile(path.join(out,'wrangler-'+mode+'.json'),JSON.stringify(config,null,2)+'\n');
  }
  console.log(JSON.stringify({sitemapURLs:inventory.urls.length,pages:inventory.pages.length,variants:evidence.length,revision:manifest.revision}));
}
module.exports={discoverPages,sourceServer,prepareSource};
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1;});
