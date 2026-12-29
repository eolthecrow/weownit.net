// Immutable releases. A purchase keeps its original object_key even after sales are disabled.
const keyPattern=/^products\/editions\/rc2\/([a-f0-9]{64})\/([a-z0-9-]+-(essential|professional|business)-rc2\.zip)$/;
const order=['essential','professional','business'];
export async function activeEditions(env,parent) {
  if(env.EDITION_CATALOG_VERSION!=='rc2')return [];
  const {results}=await env.LIVE_CATALOG_DB.prepare(
    "SELECT e.* FROM edition_rc2_offers e JOIN edition_rc2_switch s ON s.id=1 AND s.enabled=1 WHERE e.parent=?"
  ).bind(parent.id).all();
  if(!results.length)return [];
  const rows=order.map(name=>results.find(r=>r.edition===name));
  if(results.length!==3||rows.some(r=>!r||keyPattern.exec(r.object_key)?.[3]!==r.edition||
    !/^price_[A-Za-z0-9]+$/.test(r.price_id)||!/^[A-Za-z0-9_-]{1,255}$/.test(r.stripe_product_id)||
    !['ron','eur','usd'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=200)))throw Error('Invalid edition inventory');
  const base=rows[0], prices=JSON.parse(parent.currency_prices);
  if(parent.price_id!==base.price_id||parent.stripe_product_id!==base.stripe_product_id||
    base.ron!==parent.unit_amount||base.eur!==prices.eur||base.usd!==prices.usd)throw Error('Essential price changed');
  return rows;
}
export function displayEditions(rows){
  return rows.map(({edition,title,ron,eur,usd})=>({edition,title,prices:[{currency:'ron',unit_amount:ron},{currency:'eur',unit_amount:eur},{currency:'usd',unit_amount:usd}]}));
}
export function forCheckout(parent,r){
  return {...parent,price_id:r.price_id,stripe_product_id:r.stripe_product_id,object_key:r.object_key,
    title:r.title,object_size_bytes:r.size_bytes,unit_amount:r.ron,currency_prices:JSON.stringify({eur:r.eur,usd:r.usd})};
}
export async function availableZip(bucket,key) {
  const match=keyPattern.exec(key);
  if(!match&&key.startsWith('products/editions/'))return null;
  const obj=await bucket.get(key);
  if(!obj||!Number.isSafeInteger(obj.size)||obj.size<1)return null;
  if(!match)return obj.body?{body:obj.body,size:obj.size,filename:'weownit-toolkit.zip'}:null;
  if(obj.size>16000000){await obj.body.cancel();return null}
  const body=await obj.arrayBuffer();
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),n=>n.toString(16).padStart(2,'0')).join('');
  return sha===match[1]?{body,size:obj.size,filename:match[2]}:null;
}
