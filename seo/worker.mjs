// Dedicated public HTML delivery. No bindings to payments, email, D1 or admin.
const languages = new Set(['en','ro','fr']);
const noStore = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function response(body,status,staging,headers={}) {
  return new Response(body,{status,headers:{...noStore,...(staging?{'X-Robots-Tag':'noindex, nofollow'}:{}),...headers}});
}
function authorized(request,secret) {
  if (!secret) return false;
  const expected='Basic '+btoa(secret),actual=request.headers.get('Authorization')||'';
  let difference=actual.length^expected.length;
  for(let i=0;i<expected.length;i++) difference|=expected.charCodeAt(i)^(actual.charCodeAt(i)||0);
  return difference===0;
}
export default {
  async fetch(request,env) {
    const url=new URL(request.url),staging=env.MODE==='staging';
    const origin=req=>(env.ORIGIN_FETCH||fetch)(req);
    if(!['staging','production'].includes(env.MODE))return response('Unavailable',503,true);
    if(staging && !authorized(request,env.STAGING_AUTH))
      return response('Authentication required',401,true,{'WWW-Authenticate':'Basic realm="weownit SEO staging", charset="UTF-8"'});
    if(staging && url.hostname!==env.STAGING_HOST)return response('Not found',404,true);
    if(!staging && url.hostname!==env.PUBLIC_HOST)return origin(request);
    if(url.pathname.startsWith('/__localized/')||url.pathname.startsWith('/__seo/'))return response('Not found',404,staging);
    if(!['GET','HEAD'].includes(request.method))return staging?response('Method not allowed',405,true):origin(request);
    const manifest=env.MANIFEST||{},pages=manifest.pages||[],assets=manifest.assets||[];
    const path=url.pathname==='/index.html'?'/':url.pathname;
    const isPage=pages.includes(path),isAsset=assets.includes(url.pathname);
    if(!isPage&&!isAsset)return staging?response('Not found',404,true):origin(request);
    const language=languages.has(url.searchParams.get('lang'))?url.searchParams.get('lang'):'en';
    const assetURL=new URL(url);
    assetURL.pathname=isPage?'/__localized/'+language+(path==='/'?'/index.html':path):url.pathname;
    // The binding's immutable deployment + language path is the cache identity.
    // Do not forward cookies, auth, conditionals, Range or arbitrary query keys.
    assetURL.search='';
    try {
      const asset=await env.ASSETS.fetch(new Request(assetURL,{method:'GET'}));
      if(asset.status!==200)throw Error('Asset unavailable');
      const headers=new Headers(asset.headers);
      for(const name of ['ETag','Last-Modified','Content-Length','Set-Cookie'])headers.delete(name);
      for(const [key,value] of Object.entries(noStore))headers.set(key,value);
      headers.set('X-SEO-Revision',manifest.revision||'unknown');
      if(isPage)headers.set('Content-Language',language);
      if(staging)headers.set('X-Robots-Tag','noindex, nofollow');
      headers.set('Referrer-Policy','strict-origin-when-cross-origin');
      headers.set('X-Frame-Options','SAMEORIGIN');
      return new Response(request.method==='HEAD'?null:asset.body,{status:200,headers});
    } catch {
      if(staging)return response('Staging artifact unavailable',503,true);
      // Degrade to existing GitHub Pages behavior; never substitute another language.
      try {
        const upstream=await origin(request),headers=new Headers(upstream.headers);
        headers.set('Cache-Control','no-store');headers.set('X-SEO-Fallback','origin');
        return new Response(upstream.body,{status:upstream.status,statusText:upstream.statusText,headers});
      } catch {return response('Temporarily unavailable',503,false,{'Retry-After':'60'});}
    }
  }
};
