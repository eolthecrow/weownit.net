"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const script = fs.readFileSync(path.join(root, "assets/store-catalog-checkout.js"), "utf8");
const store = fs.readFileSync(path.join(root, "store.html"), "utf8");
const samples = [
  ["networkAssessment","Network Security Assessment Toolkit 2026",14900,2900,3300],
  ["networkAutomation","Network Automation & Compliance Toolkit 2026",17900,3500,3900],
  ["firewallHardening","Firewall Security & Hardening Toolkit 2026",17900,3500,3900],
  ["fortinetHardening","Fortinet FortiGate Security Hardening Toolkit 2026",12900,2500,2900],
  ["paloAltoHardening","Palo Alto NGFW & Panorama Security Hardening Toolkit 2026",12900,2500,2900],
  ["checkPointHardening","Check Point Gateway & Management Security Hardening Toolkit 2026",12900,2500,2900],
  ["networkArchitecture","Network Architecture & Segmentation Toolkit 2026",19900,3900,4500],
  ["incidentResponse","Cybersecurity Incident Response Toolkit 2026",17900,3500,3900],
  ["incidentDiagnostics","Troubleshooting & Incident Diagnostics Toolkit 2026",14900,2900,3300],
  ["fieldGuide","Security Architecture & Engineering Field Guide",8900,1700,1900]
];
const catalog = (includeGuide = false) => ({products:(includeGuide ? samples : samples.slice(0,-1)).map(([key,title,ron,eur,usd],index)=>({
  id:"00000000-0000-4000-8000-"+String(index+1).padStart(12,"0"),
  title,currency:"ron",unit_amount:ron,
  prices:[{currency:"ron",unit_amount:ron},{currency:"eur",unit_amount:eur},{currency:"usd",unit_amount:usd}]
}))});

async function start(enabled, data) {
  const links = new Map(), buttons = [];
  const noticeUpdates = [];
  const intro = {textContent:"In preparation"};
  const language = {lang:"en"};
  const guideSection = { hidden: true, querySelector: () => null };
  const nisSection = { hidden: true, querySelector: () => null };
  let fetches=0;
  for(const [key] of [...samples, ["nis2"]]) {
    const state = new Set(["is-contact"]);
    const link = {
      href:"contact.html",textContent:"Request early access",
      classList:{contains:k=>state.has(k),remove:k=>state.delete(k)},
      closest:()=>({querySelector:selector=>selector===".checkout-note"?{textContent:""}:null})
    };
    links.set(key,link);
  }
  for(const lang of ["en","ro","fr"]) {
    const callbacks=[];
    buttons.push({lang,addEventListener:(_,fn)=>callbacks.push(fn),click:()=>{language.lang=lang;callbacks.forEach(fn=>fn());}});
  }
  const document = {
    documentElement:language,
    querySelectorAll:selector=>selector==="[data-buy-key]"?[...links.entries()].filter(([key])=>key!=="fieldGuide" && key!=="nis2").map(([,link])=>link):
      selector===".lang-switch button"?buttons:[],
    querySelector:selector=>{
      if(selector==="[data-nis2-buy]") return links.get("nis2");
      if(selector==='[data-product-family="nis2"]') return nisSection;
      if(selector==="[data-field-guide-buy]") return links.get("fieldGuide");
      if(selector.startsWith('[data-buy-key="')) return links.get(selector.match(/^\[data-buy-key="([^"]+)"\]$/)?.[1])||null;
      if(selector==='[data-product-family="field-guide"]') return guideSection;
      if(selector==="#planned-catalog .catalog-intro p")return intro;
      return null;
    }
  };
  const active = script.replace(/const LIVE_STORE_CATALOG_UI_ENABLED = (?:true|false);/, "const LIVE_STORE_CATALOG_UI_ENABLED = "+enabled+";");
  const window = { WeOwnITStorePricing: { setCheckoutAvailable: lang => noticeUpdates.push(lang) } };
  vm.runInNewContext(active,{document,window,fetch:async()=>{fetches++;return{ok:true,json:async()=>data};},encodeURIComponent});
  await new Promise(resolve=>setImmediate(resolve));
  return {links,buttons,noticeUpdates,intro,fetches,guideSection,nisSection};
}
test("Store preview retains safe fallback links with launch flag disabled",async()=>{
  assert.equal((store.match(/data-offer-card="\d"/g)||[]).length,4);
  assert.equal((store.match(/<a class="buy is-contact" data-buy-key="/g)||[]).length,9);
  assert.ok(store.includes("assets/store-catalog-pricing.js"));
  assert.match(store, /data-field-guide-buy/);
  assert.match(store,/assets\/store-catalog-checkout\.js/);
  assert.match(script,/const LIVE_STORE_CATALOG_UI_ENABLED = true;/);
  const f=await start(false,catalog());
  assert.equal(f.fetches,0);
  for(const link of f.links.values())assert.equal(link.href,"contact.html");
});
test("exactly nine correct published prices enable securely routed product links",async()=>{
  const f=await start(true,catalog());
  assert.equal(f.fetches,1);
  assert.equal(f.guideSection.hidden,true);
  assert.equal(f.links.get("fieldGuide").href,"contact.html");
  for(const [key, link] of f.links){
    if(key==="fieldGuide" || key==="nis2")continue;
    assert.match(link.href,/^https:\/\/checkout\.weownit\.net\/buy\/00000000-0000-4000-8000-\d{12}\?lang=en$/);
    assert.equal(link.classList.contains("is-contact"),false);
  }
  assert.deepEqual(f.noticeUpdates,["en"]);
  f.buttons[1].click();
  for(const [key,link] of f.links)if(key!=="fieldGuide" && key!=="nis2")assert.match(link.href,/\?lang=ro$/);
});
test("partial, duplicate or modified-price catalog remains contact-only",async()=>{
  const variations=[
    data=>data.products.pop(),
    data=>data.products[0].unit_amount++,
    data=>data.products[1].title=data.products[0].title,
    data=>data.products[2].prices[1].unit_amount++,
    data=>data.products[3].id=data.products[2].id,
    data=>data.products[4].prices.pop()
  ];
  for(const mutate of variations){
    const data=catalog();mutate(data);
    const f=await start(true,data);
    assert.equal(f.fetches,1);
    for(const link of f.links.values())assert.equal(link.href,"contact.html");
  }
});

test("the field guide activates only for its approved three-currency price", async () => {
  const valid = await start(true, catalog(true));
  assert.equal(valid.guideSection.hidden, false);
  assert.match(valid.links.get("fieldGuide").href, /000000000010\?lang=en$/);
  valid.buttons[2].click();
  assert.match(valid.links.get("fieldGuide").href, /000000000010\?lang=fr$/);

  for (const change of [
    guide => guide.prices[2].unit_amount = 2000,
    guide => guide.title = "An unapproved field guide",
  ]) {
    const data = catalog(true);
    change(data.products.at(-1));
    const rejected = await start(true, data);
    assert.equal(rejected.guideSection.hidden, true);
    for (const link of rejected.links.values()) assert.equal(link.href, "contact.html");
  }
});

test("Romanian NIS2 toolkit can launch independently of the field guide", async () => {
  for (const includeGuide of [false, true]) {
    const data = catalog(includeGuide);
    const item = {
      ...data.products[4],
      id: "00000000-0000-4000-8000-000000000011",
      title: "NIS2 Self-Assessment Toolkit Romania",
    };
    data.products.push(item);
    const valid = await start(true, data);
    assert.equal(valid.nisSection.hidden, false);
    assert.equal(valid.guideSection.hidden, !includeGuide);
    valid.buttons[1].click();
    assert.match(valid.links.get("nis2").href, /000000000011\?lang=ro$/);
    item.unit_amount++;
    const rejected = await start(true, data);
    assert.equal(rejected.nisSection.hidden, true);
    for (const link of rejected.links.values()) assert.equal(link.href, "contact.html");
  }
});
