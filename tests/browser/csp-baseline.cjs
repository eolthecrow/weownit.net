'use strict';
// Test reporting only. Never changes the website's CSP or permits execution.
const crypto=require('node:crypto');
const templateHash='c0ad6ffc4df68dede6f2cbd63c1dceb4ea8934fede3eaca7ddb69f2abe9334ec';
module.exports=function classifyCSP({violations,consoleMessages,inlineScripts}){
  if(!violations.length)return {unexpected:[],baseline:[]};
  const known=new Set(inlineScripts.filter(body=>{
    const params=body.match(/window\.__CF\$cv\$params=\{r:'([a-f0-9]{16})',t:'([A-Za-z0-9+/]{1,128}={0,2})'\}/);
    if(!params)return false;
    const queryRay='?ray='+params[1]+"'";
    if(!body.includes(queryRay))return false;
    const normalized=body.replace(params[0],"window.__CF$cv$params={r:'RAY',t:'TIME'}").replace(queryRay,"?ray=RAY'");
    return crypto.createHash('sha256').update(normalized).digest('hex')===templateHash;
  }).map(body=>'sha256-'+crypto.createHash('sha256').update(body).digest('base64')));
  const denied=consoleMessages.map(message=>message.match(/a hash \('(sha256-[^']+)'\)/i)?.[1]).filter(Boolean);
  const matches=denied.length===violations.length&&denied.every(hash=>known.has(hash))&&violations.every(e=>
    e.directive==='script-src-elem'&&e.blockedURI==='inline'&&e.disposition==='enforce'&&e.sourceFile.startsWith('https://weownit.net/'));
  return matches?{unexpected:[],baseline:violations.map((e,i)=>({...e,blockedScriptHash:denied[i],templateHash}))}:{unexpected:violations,baseline:[]};
};
