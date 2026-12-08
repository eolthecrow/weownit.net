'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const store=fs.readFileSync(path.join(__dirname,'../store.html'),'utf8');

test('Products opens the catalog first and links to each free tool',()=>{
  assert.match(store,/<details class="catalog-archive" id="planned-catalog" open>/);
  assert.match(store,/<details class="product-option featured-sample" id="network-security-assessment-sample">/);
  assert.ok(store.indexOf('id="planned-catalog"')<store.indexOf('id="free-tools"'));
  assert.ok(store.indexOf('id="free-tools"')<store.indexOf('id="servicewatch-product"'));
  for(const anchor of ['web-check','cve-risk-lens','exposure-compare']){
    assert.ok(store.includes('href="tools.html#'+anchor+'"'),anchor);
  }
  assert.match(store,/href="#free-tools" data-catalog-text="freeToolsJump"/);
  assert.match(store,/href="#network-security-assessment-toolkit" data-catalog-text="toolkitsJump"/);
  assert.ok(store.includes('@media(max-width:700px){.tool-directory{grid-template-columns:1fr}}'));
  const home=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  assert.doesNotMatch(home.match(/<nav[^>]+id="rd-links"[\s\S]*?<\/nav>/)[0],/href="tools.html"/);
});

test('static product links remain contact-only before catalog validation',()=>{
  assert.doesNotMatch(store,/lemonsqueezy|lemon\.js|LEMON_CHECKOUT_URLS/i);
  const contactLinks=[...store.matchAll(/<a class="buy is-contact" data-buy-key="([^"]+)" href="([^"]+)"[^>]*>/g)];
  assert.equal(contactLinks.length,9);
  assert.match(store, /data-field-guide-buy href="contact\.html"/);
  assert.ok(contactLinks.every(([,key,url])=>key&&url==='contact.html'));
  assert.match(store,/Online checkout is not active\. No payment is taken on this page\./);
  assert.match(store,/Checkout-ul online nu este activ\./);
  assert.match(store,/Le paiement en ligne n'est pas actif\./);
});

test('all Products and Free Tools entry labels are localized in EN, RO and FR',()=>{
  const keys=['toolkitsJump','freeToolsJump','freeToolsTitle','freeToolsIntro','webDescription','cveDescription','exposureTitle','exposureDescription','pilotStatus','pilotDescription','pilotDemo','pilotEnquiry','pilotAdvanced'];
  for(const key of keys){
    assert.equal((store.match(new RegExp('^      '+key+':"[^"]+",','gm'))||[]).length,3,key);
    assert.ok(store.includes('data-catalog-text="'+key+'"'),key);
  }
  assert.equal((store.match(/availabilityNote:/g)||[]).length,3);
  assert.equal((store.match(/plannedCatalogSummary:/g)||[]).length,3);
});

test('free sample download remains available for each language',()=>{
  for(const lang of ['EN','RO','FR']){
    const file='WeOwnIT_Network_Security_Assessment_Sample_'+lang+'_2026.pdf';
    assert.ok(fs.existsSync(path.join(__dirname,'../downloads',file)),file);
    assert.ok(store.includes('downloads/'+file));
  }
});

test('inline application script parses and catalog detail ancestry is revealed',()=>{
  const match=store.match(/<script>\s*(\(\(\) => \{[\s\S]*?\}\)\(\);)\s*<\/script>/);
  assert.ok(match,'store script found');
  assert.doesNotThrow(()=>new Function(match[1]));
  assert.match(match[1],/target\.closest\("details"\)/);
  assert.match(match[1],/while\(option\)\{option\.open=true;/);
});
