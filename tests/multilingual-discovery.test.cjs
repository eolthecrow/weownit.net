const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {discoverPages}=require('../scripts/build-multilingual.cjs');
test('a newly generated Briefing sitemap URL and public explainer are discovered without editing a router',async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'seo-discovery-'));
  try{
    await fs.writeFile(path.join(root,'sitemap.xml'),'<urlset><url><loc>https://weownit.net/briefing/not-yet-published.html?lang=fr</loc></url></urlset>');
    await fs.writeFile(path.join(root,'servicewatch-how.html'),'<html><head><link rel="canonical" href="https://weownit.net/servicewatch-how.html?lang=en"></head></html>');
    await fs.writeFile(path.join(root,'404.html'),'<meta name="robots" content="noindex">');
    await fs.writeFile(path.join(root,'redirect.html'),'<meta http-equiv="refresh" content="0;url=elsewhere">');
    const result=await discoverPages(root);
    assert.deepEqual(result.pages,['/briefing/not-yet-published.html','/servicewatch-how.html']);
  }finally{await fs.rm(root,{recursive:true,force:true});}
});
