const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {Document}=require('./security-canvas-dom.cjs');
function setup(language,voiceMocks={},policy){
 const document=new Document('<html><head></head><body></body></html>');document.body=document.querySelector('body');document.documentElement.lang=language;if(policy)document.featurePolicy=policy;let requests=[];
 const context=vm.createContext({document,console,URL,NETWORK_SECURITY_CHAT_ENDPOINT:'https://assistant.example.test/chat',scrollY:0,addEventListener(){},matchMedia:()=>({matches:true}),AbortController,setTimeout,clearTimeout,fetch:async(url,options)=>{requests.push(JSON.parse(options.body));return {ok:true,json:async()=>({answer:'Synthetic technical answer'})};}});Object.assign(context,voiceMocks);context.window=context;
 for(const file of ['site-assistant-facts.js','chatbox.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets',file),'utf8'),context);
 return {document,requests,context,async ask(question){document.querySelector('.va-chat-form textarea').value=question;await document.querySelector('.va-chat-form').dispatch('submit');return document.querySelectorAll('.va-msg.bot').at(-1).textContent;}};
}
for(const [lang,q,expected] of [['en','What services does weownit.net offer?','firewall'],['ro','Ce servicii de consultanță oferi?','firewall'],['fr','Quels services de conseil propose weownit.net ?','pare-feu']])test('commercial '+lang+' answer uses published facts without an AI request',async()=>{const h=setup(lang),a=await h.ask(q);assert(a.includes(expected));assert.equal(h.requests.length,0);assert(!/forensic|forensique|gestion des risques/i.test(a));});
test('technical questions still use the AI backend',async()=>{const h=setup('en');assert.equal(await h.ask('How do you configure a Fortinet service object?'),'Synthetic technical answer');assert.equal(h.requests.length,1);assert.equal(h.requests[0].language,'en');});

test('unsupported speech APIs preserve text-only chat',async()=>{
 const h=setup('en');
 assert.equal(h.document.querySelector('.va-chat-mic').hidden,true);
 assert.equal(h.document.querySelector('.va-chat-voice').hidden,true);
 assert.equal(await h.ask('How does BGP work?'),'Synthetic technical answer');
});
test('dictation uses page locale and leaves text unsent until confirmed',async()=>{
 let active;
 class Recognition{constructor(){active=this;}start(){}stop(){this.onend();}abort(){this.onend();}}
 const h=setup('ro',{SpeechRecognition:Recognition,isSecureContext:true});
 const mic=h.document.querySelector('.va-chat-mic');
 const input=h.document.querySelector('textarea');input.maxLength=1200;
 await mic.click();
 assert.equal(active.lang,'ro-RO');assert.equal(mic.getAttribute('aria-pressed'),'true');
 active.onresult({results:[Object.assign([{transcript:'Cum funcționează BGP?'}],{isFinal:true})]});active.onend();
 assert.equal(input.value,'Cum funcționează BGP?');assert.equal(h.requests.length,0);
 assert.equal(mic.getAttribute('aria-pressed'),'false');
 await h.document.querySelector('form').dispatch('submit');
 assert.equal(h.requests[0].message,'Cum funcționează BGP?');
});
test('spoken replies require opt-in and stop when chat closes',async()=>{
 const spoken=[];let cancels=0;
 const h=setup('fr',{SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},speechSynthesis:{getVoices:()=>[],speak:u=>spoken.push(u),cancel:()=>cancels++}});
 const panel=h.document.querySelector('.va-chat');panel.classList.add('is-open');
 await h.ask('bonjour');assert.equal(spoken.length,0);
 const voice=h.document.querySelector('.va-chat-voice');await voice.click();
 assert.equal(spoken[0].lang,'fr-FR');assert.equal(spoken[0].text,'Bonjour ! Comment puis-je vous aider aujourd’hui ?');
 await h.ask('How does BGP work?');assert.equal(spoken.at(-1).text,'Synthetic technical answer');
 h.document.querySelector('.va-chat-close').onclick();
 assert.equal(voice.getAttribute('aria-pressed'),'false');assert(cancels>=1);
});
test('permission denial leaves keyboard input usable',async()=>{
 let active;class Recognition{constructor(){active=this;}start(){}abort(){}}
 const h=setup('en',{SpeechRecognition:Recognition,isSecureContext:true});
 const mic=h.document.querySelector('.va-chat-mic');await mic.click();active.onerror({error:'not-allowed'});
 assert.equal(mic.getAttribute('aria-pressed'),'false');
 assert.match(h.document.querySelector('.va-chat-voice-status').textContent,/permission denied/);
 assert.equal(await h.ask('How does BGP work?'),'Synthetic technical answer');
});

test('compact launcher keeps booking and typing inside the panel',async()=>{
 const h=setup('en');const d=h.document;
 const dock=d.querySelector('.va-assistant-dock');
 assert.equal(dock.querySelector('input'),null);
 assert.equal(dock.querySelector('.va-dock-book'),null);
 await d.querySelector('.va-chat-launcher').click();
 assert.equal(dock.hidden,true);
 assert.equal(await h.ask('How does BGP work?'),'Synthetic technical answer');
 d.querySelector('.va-chat-close').onclick();
 assert.equal(dock.hidden,false);
});
test('dictation resumes after the browser ends an open listening session',async()=>{
 const sessions=[];
 class Recognition{constructor(){sessions.push(this);}start(){}abort(){}}
 const h=setup('en',{SpeechRecognition:Recognition,isSecureContext:true});
 await h.document.querySelector('.va-chat-launcher').click();
 assert.equal(sessions[0].continuous,true);
 sessions[0].onend();
 await new Promise(resolve=>setTimeout(resolve,300));
 assert.equal(sessions.length,2);
 sessions[1].onend();
 h.document.querySelector('.va-chat-close').onclick();
 await new Promise(resolve=>setTimeout(resolve,300));
 assert.equal(sessions.length,2);
});

test('primary dock opens voice mode and localized booking uses the root route',async()=>{
 let active;class Recognition{constructor(){active=this;}start(){}abort(){}}
 const h=setup('ro',{SpeechRecognition:Recognition,isSecureContext:true});const d=h.document;
 assert.equal(d.querySelector('.va-dock-book').getAttribute('href'),'/contact.html?lang=ro#book');
 await d.querySelector('.va-chat-launcher').click();
 assert.equal(d.querySelector('.va-voice-stage').hidden,false);
 assert.equal(d.querySelector('.va-voice-stage').getAttribute('data-state'),'listening');
 assert.equal(active.lang,'ro-RO');assert.equal(h.requests.length,0);
});
test('blocked microphone policy falls back without requesting microphone',async()=>{
 let requested=0;class Recognition{constructor(){requested++;}}
 const blocked=setup('en',{SpeechRecognition:Recognition,isSecureContext:true},{allowsFeature:()=>false});
 await blocked.document.querySelector('.va-chat-launcher').click();
 assert.equal(requested,0);assert.equal(blocked.document.querySelector('.va-chat-mic').hidden,true);
 assert.match(blocked.document.querySelector('.va-stage-hint').textContent,/unavailable/);
});

// Natural-language navigation must not call the model or redirect technical requests.
for(const [question,language,expected] of [["show me the contact page","en","/contact.html?lang=en"],["Could you open your products page?","en","/store.html?lang=en"],["Arată-mi pagina de contact!","ro","/contact.html?lang=ro"],["Deschide pagina de servicii","ro","/index.html?lang=ro#services"],["Montrez-moi la page de contact","fr","/contact.html?lang=fr"],["Ouvrez les outils","fr","/tools.html?lang=fr"],["take me to booking","en","/contact.html?lang=en#book"],["open the security briefing","en","/briefing.html?lang=en"],["home","en","/index.html?lang=en#top"],["show me how to configure a firewall","en",null],["show me the contact details for Cisco","en",null],["show me https://evil.example","en",null],["what services do you offer?","en",null],["where is the BGP next hop","en",null],["do not open contact","en",null]])test('navigation intent: '+question,async()=>{
 const location={href:''};const h=setup(language,{location});await h.ask(question);
 assert.equal(location.href,expected||'');
 if(expected)assert.equal(h.requests.length,0);
 if(question==='show me how to configure a firewall'||question==='where is the BGP next hop')assert.equal(h.requests.length,1);
});

test('ServiceWatch answer provides contextual first-party action without AI',async()=>{
 const location={href:''};const h=setup('en',{location});const reply=await h.ask('What is ServiceWatch?');
 assert.match(reply,/controlled private pilot/);assert.equal(h.requests.length,0);
 const b=h.document.querySelectorAll('.va-chat-suggestions button').find(b=>b.textContent==='How ServiceWatch works');
 assert(b);b.onclick();assert.equal(location.href,'/servicewatch-how.html?lang=en');
});
test('local public knowledge is included in bounded follow-up AI context',async()=>{
 const h=setup('en');await h.ask('What is CVE Risk Lens?');await h.ask('How does BGP work?');
 assert.equal(h.requests.length,1);assert.equal(h.requests[0].history[0].content,'What is CVE Risk Lens?');
 assert.match(h.requests[0].history[1].content,/public vulnerability risk signals/);
});
test('explicit tool navigation preserves locale and avoids AI',async()=>{
 const location={href:''};const h=setup('fr',{location});await h.ask('Ouvrez CVE Risk Lens');
 assert.equal(location.href,'/tools.html?lang=fr#cve-risk-lens');assert.equal(h.requests.length,0);
});

test('guided consulting completes locally and does not send its context to the AI backend',async()=>{
 const h=setup('en');
 assert.match(await h.ask('I have two FortiGate firewalls running in HA and need a security review'),/software version/);
 assert.match(await h.ask('7.4.8'),/main objective/);
 const summary=await h.ask('Hardening review');assert.match(summary,/HA pair/);assert.match(summary,/Nothing has been submitted/);
 assert.equal(h.requests.length,0);
 assert(h.document.querySelectorAll('.va-chat-suggestions button').some(b=>b.textContent==='Copy consultation summary'));
 await h.ask('How does BGP work?');assert.equal(h.requests.length,1);assert.equal(h.requests[0].history.length,0);
});
test('guided workflow does not echo rejected credentials or send them to the model',async()=>{
 const h=setup('en');await h.ask('I need a firewall assessment');
 assert.match(await h.ask('password is example'),/do not share/);
 assert.equal(h.requests.length,0);assert(!h.document.querySelectorAll('.va-msg.user').some(n=>n.textContent.includes('password is example')));
 assert.match(await h.ask('Cancel guided review'),/cancelled/);
});

test('guided multidomain journeys stay local and offer contextual resource links',async()=>{
 const h=setup('en');
 assert.match(await h.ask('Start guided consultation'),/Choose a technical consultation area/);
 assert.match(await h.ask('Routing and switching'),/Platform/);
 assert.match(await h.ask('Juniper'),/Main issue or objective/);
 assert.match(await h.ask('BGP / route policy'),/Nothing has been submitted/);
 assert.equal(h.requests.length,0);
 assert(h.document.querySelectorAll('.va-chat-suggestions button').some(b=>b.textContent==='Copy consultation summary'));
});
