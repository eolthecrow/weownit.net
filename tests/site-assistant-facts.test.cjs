const test=require('node:test'),assert=require('node:assert/strict');
const facts=require('../assets/site-assistant-facts.js');
for(const [language,question,expected] of [
 ['en','What consulting services does weownit.net offer?',['firewall','assessment','architecture','troubleshooting','automation']],
 ['ro','Ce servicii de consultanță oferi pe weownit.net?',['firewall','evaluarea','arhitectură','troubleshooting','automatizare']],
 ['fr','Quels services de conseil propose weownit.net ? Réponds en une phrase.',['pare-feu','évaluation','architecture','dépannage','automatisation']]
])test('published service scope is used for '+language,()=>{const a=facts.answer(question,language);for(const term of expected)assert(a.includes(term));assert(!/forensic|forensique|gestion des risques/i.test(a));});
test('questions about unadvertised services return the published scope',()=>{for(const q of ['Does weownit.net provide digital forensics?','Does weownit.net offer vCISO and 24/7 response?','Can you do penetration testing?']){const a=facts.answer(q,'en');assert(a.includes('published offer'));assert(a.includes('does not advertise'));}});
test('commercial prices are not invented',()=>{for(const q of ['What prices do you charge?','How much does your firewall review cost?']){const a=facts.answer(q,'en');assert(a.includes('quotation'));assert(!/\d|€|\$/.test(a));}});
test('catalogue availability does not promise active checkout',()=>{for(const language of ['en','ro','fr'])assert(facts.answer('Can I buy your products?',language));for(const q of ['Can I buy your products?','What do you sell?'])assert(facts.answer(q,'en').includes('checkout is not currently active'));});
test('basic site introduction stays within published consulting',()=>{assert(facts.answer('What does weownit.net do?','en').includes('firewall review'));});
test('technical questions still reach the technical assistant',()=>{for(const q of ['How do you configure a Fortinet service object?','What is a service object in Palo Alto?','How do you calculate OSPF cost?','Explain incident response and forensic evidence','What services does Cisco offer?'])assert.equal(facts.answer(q,'en'),null,q);});
test('missing question is ignored and unsupported language falls back to English',()=>{assert.equal(facts.answer(null,'en'),null);assert(facts.answer('What services do you offer?','de').startsWith('weownit.net'));});

for(const [q,lang,expected] of [
 ['What is ServiceWatch?','en','servicewatch'],
 ['Cum funcționează ServiceWatch?','ro','servicewatch'],
 ['Comment fonctionne ServiceWatch ?','fr','servicewatch'],
 ['What is CVE Risk Lens?','en','cve'],
 ['What tools do you offer?','en','tools'],
 ['Do you have a free sample?','en','sample'],
 ['What are the latest security news?','en','briefing'],
 ['What consulting services does weownit.net offer?','en','services'],
 ['How do you configure a Fortinet service object?','en',null],
 ['How do you calculate OSPF cost?','en',null],
 ['What services does Cisco offer?','en',null]
])test('contextual knowledge: '+q,()=>assert.equal(facts.reply(q,lang)?.actions[0]??null,expected));
test('actions are closed to unknown or external destinations',()=>{
 for(const id of ['__proto__','constructor','https://evil.example','../admin'])assert.equal(facts.action(id,'en'),null);
 assert.equal(facts.action('cve','ro').path,'tools.html#cve-risk-lens');
});
test('published feed actions reject foreign URLs, deduplicate and sort by date',()=>{
 const r=facts.feedReply([
  {link:'https://evil.example/briefing/fake.html',title:'Fake',date:'2026-12-15'},
  {link:'https://weownit.net/briefing/older.html?lang=en',title:'Older',date:'2026-12-12'},
  {link:'https://weownit.net/briefing/newer.html?lang=en',title:'Newer',date:'2026-12-14'},
  {link:'https://weownit.net/briefing/newer.html?lang=fr',title:'Duplicate',date:'2026-12-14'},
  {link:'https://weownit.net/briefing/../admin.html',title:'Invalid',date:'2026-12-15'}
 ],'en');
 assert.deepEqual(r.articles.map(a=>a.path),['briefing/newer.html','briefing/older.html']);
 assert(!r.text.includes('Fake'));assert.equal(facts.feedReply([],'en').articles.length,0);
});

test('guided FortiGate HA consultation preserves known scope and asks only for missing fields',()=>{
 let r=facts.guided('I have two FortiGate firewalls running in HA and need a security review','en',null);
 assert.equal(r.state.step,'version');assert.equal(r.state.topology,1);assert.match(r.text,/software version/);
 r=facts.guided('7.4.8','en',r.state);assert.equal(r.state.step,'goal');
 r=facts.guided('Hardening review','en',r.state);assert.equal(r.state,null);
 assert.match(r.summary,/Fortinet \/ FortiGate/);assert.match(r.summary,/7\.4\.8/);assert.match(r.summary,/HA pair/);assert.match(r.summary,/Nothing has been submitted/);
});
for(const [lang,start,vendor,version,topology,goal] of [
 ['ro','Am nevoie de un audit firewall','Fortinet','Necunoscut','Pereche HA','Review hardening'],
 ['fr','Je souhaite une revue de pare-feu','Palo Alto Networks','Inconnue','Paire HA','Revue de durcissement']
])test('localized guided workflow '+lang,()=>{
 let r=facts.guided(start,lang,null);assert.equal(r.state.step,'vendor');
 for(const q of [vendor,version,topology,goal])r=facts.guided(q,lang,r.state);
 assert.equal(r.state,null);assert(r.summary.includes(vendor));assert(r.summary.includes(topology));
});
test('guided review rejects credentials and addresses, and supports cancellation',()=>{
 let r=facts.guided('I need a FortiGate security review','en',null);const before=r.state;
 for(const q of ['password is example','10.0.0.1','admin@example.test']){
  r=facts.guided(q,'en',before);assert.equal(r.redacted,true);assert.equal(r.state,before);assert(!r.text.includes(q));
 }
 assert.equal(facts.guided('Cancel guided review','en',before).state,null);
});
test('general technical questions do not start or hijack guided consulting',()=>{
 for(const q of ['How do I configure a FortiGate firewall?','How do I review firewall policies?','What services does Cisco offer?'])assert.equal(facts.guided(q,'en',null),null);
 const r=facts.guided('I need a firewall review','en',null);
 assert.equal(facts.guided('How does BGP work?','en',r.state),null);
});

test('already supplied version is reused and unexpected scope input stays local',()=>{
 const r=facts.guided('I have a FortiGate running FortiOS 7.4.8 in HA and need a security review','en',null);
 assert.equal(r.state.step,'goal');assert.equal(r.state.version,'7.4.8');
 for(const q of ['unrecognized string','config system interface\nedit port1'])assert.equal(facts.guided(q,'en',r.state).redacted,true);
});

for(const [q,id] of [
 ['I need a network security assessment','network'],['I need help with BGP','routing'],['We need an EVPN-VXLAN architecture review','fabric'],['I need IPsec VPN troubleshooting','vpn'],['We need incident response support','incident'],['I need Ansible automation','automation'],['We need external exposure review','exposure'],['I need to review CVE-2026-12345','cve']
])test('multidomain local consultation '+id,()=>{
 let r=facts.guided(q,'en',null);assert.equal(r.state.domain,id);
 r=facts.guided(r.choices[0],'en',r.state);assert.equal(r.state.step,'objective');
 r=facts.guided(r.choices[0],'en',r.state);assert.equal(r.state,null);assert(r.summary.includes('Nothing has been submitted'));assert(r.actions.includes('book'));
 if(id==='cve')assert(r.summary.includes('CVE-2026-12345'));
});
test('domain selector and localization',()=>{
 let r=facts.guided('start guided consultation','en',null);assert.equal(r.choices.length,10);
 r=facts.guided('Data center architecture and segmentation','en',r.state);assert.equal(r.state.domain,'fabric');
 for(const [q,l,id] of [['Am nevoie de un audit rețea','ro','network'],['Je souhaite une revue VPN','fr','vpn']]){
  let x=facts.guided(q,l,null);assert.equal(x.state.domain,id);x=facts.guided(x.choices[0],l,x.state);x=facts.guided(x.choices[0],l,x.state);assert(x.summary);
 }
});
test('multidomain privacy, cancellation and educational fallback',()=>{
 const r=facts.guided('I need BGP help','en',null);
 for(const q of ['10.0.0.1','unknown free form','password test'])assert(facts.guided(q,'en',r.state).redacted);
 assert.equal(facts.guided('How does BGP work?','en',r.state),null);
 assert.equal(facts.guided('cancel','en',r.state).state,null);
 assert.equal(facts.guided('How does BGP work?','en',null),null);
 assert.equal(facts.guided('I need a Cisco ASA review','en',null).state.vendor,'Cisco');
});
