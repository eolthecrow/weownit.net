/* A single optical path through the homepage. Native scroll, with direct chapter selection. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), header=$('.rd-header'),original=$('#rd-top');
const copy={
 en:{chapters:['Overview','Consulting','Products','ServiceWatch','Briefing'],
 labels:['Network & security','Security consulting','Digital toolkits','ServiceWatch / Controlled pilot','Security Briefing'],
 hint:'Scroll to explore',skip:'Skip intro',play:'Play chapters',pause:'Pause',nav:'Explore weownit',
 panels:[null,
 ['Which paths','should be open?','Review firewall rules and traffic between network zones. Get a list of changes ranked by risk, with evidence for each finding.','Explore services','Sample report'],
 ['Run your own','security review.','Use checklists, test plans and report templates to review firewall rules, document your network and track fixes.','Explore Products','Assessment toolkit'],
 ['See what’s','exposed.','Review your public services, DNS and TLS settings. See the evidence behind each finding and decide what to fix first.','Watch the demo','Ask about the pilot'],
 ['Security news','you can use.','See which products are affected, how to check your exposure and what to do next in the weekly Security Briefing.','Read the Briefing','Subscribe']]},
 ro:{chapters:['Acasă','Consultanță','Produse','ServiceWatch','Briefing'],
 labels:['Rețele și securitate','Consultanță în securitate','Kituri digitale','ServiceWatch / Proiect pilot','Briefing de securitate'],
 hint:'Derulează pentru a explora',skip:'Mergi la ofertă',play:'Redă prezentarea',pause:'Pauză',nav:'Explorează weownit',
 panels:[null,
 ['Ce conexiuni','sunt necesare?','Verificăm regulile de firewall și traficul dintre zonele rețelei. Primești o listă de modificări prioritizate după risc, cu dovezi pentru fiecare constatare.','Vezi serviciile','Raport exemplu'],
 ['Evaluează','securitatea.','Folosește liste de verificare, planuri de testare și modele de raport pentru a analiza regulile de firewall și a urmări remedierile.','Explorează produsele','Kit de evaluare'],
 ['Ce este expus','pe internet?','Verifică serviciile publice și configurările DNS și TLS. Vezi dovezile pentru fiecare constatare și decide ce remediezi mai întâi.','Vezi demonstrația','Întreabă despre pilot'],
 ['Noutăți utile','în securitate.','Află din briefingul săptămânal ce produse sunt afectate, cum verifici expunerea și ce măsuri poți lua.','Citește briefingul','Abonează-te']]},
 fr:{chapters:['Accueil','Conseil','Produits','ServiceWatch','Briefing'],
 labels:['Réseaux et sécurité','Conseil en sécurité','Kits numériques','ServiceWatch / Projet pilote','Briefing de sécurité'],
 hint:'Défiler pour explorer',skip:'Voir les offres',play:'Lecture',pause:'Pause',nav:'Découvrir weownit',
 panels:[null,
 ['Quels flux','autoriser ?','Examinez les règles de pare-feu et les flux entre zones. Recevez un plan classé par risque, avec les preuves à l’appui de chaque constat.','Voir les services','Exemple de rapport'],
 ['Évaluez votre','sécurité.','Utilisez les listes de contrôle, plans de test et modèles de rapport pour vérifier vos règles de pare-feu et suivre les corrections.','Voir les produits','Kit d’évaluation'],
 ['Que voit-on','de l’extérieur ?','Vérifiez vos services publics et vos configurations DNS et TLS. Examinez les preuves et choisissez les corrections prioritaires.','Voir la démo','Découvrir le pilote'],
 ['L’actualité','en pratique.','Retrouvez chaque semaine les produits concernés, les vérifications à effectuer et les mesures à prendre dans le Briefing de sécurité.','Lire le Briefing','S’abonner']]}
};
const shortNames={en:['Home','Services','Products','Pilot','Briefing'],fr:['Accueil','Conseil','Produits','Pilote','Briefing'],ro:['Acasă','Servicii','Produse','Pilot','Briefing']};
const links=[null,['#services','REPORT'],['store.html','store.html#network-security-assessment-toolkit'],['servicewatch-how.html#demo','contact.html'],['briefing.html','#updates']];
const num=i=>'0'+(i+1), scenes=[0,1,2,3,4],section=document.createElement('section');
section.className='f-journey';
section.setAttribute('aria-labelledby','f-title');
const icon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="5" y="1" width="14" height="22" rx="7"/><path d="M12 6v5"/></svg>';
const paths=['M0 235C125 233 123 269 209 241','M0 150C85 147 89 236 191 199','M498 380Q560 453 768 465','M632 336Q665 372 768 379','M675 199Q719 175 768 137'];
function visual(i){
 const trace=i===0?'M0 235C125 233 123 269 209 241 M471 402Q546 456 768 451 M613 320Q686 358 768 375':paths.slice(1).join(' ');
 const extra=i===3?'<g transform="translate(425 181) scale(1 .60)"><path class="f-sweep" d="M0 0L114 -62A130 130 0 0 1 130 0Z" fill="url(#scanlight)"/></g>':i===1?'<path class="f-loop" d="M326 260Q420 329 519 260 M326 139Q290 148 282 191 M474 143Q540 150 554 191"/>':i===2?'<path class="f-loop" d="M268 96L403 28 564 105 395 180Z M260 169L392 233 555 166"/>':i===4?'<circle class="f-ring" cx="413" cy="266" r="62" transform="translate(0 165) scale(1 .38)"/>':'';
 return '<div class="f-image image'+i+'"><svg viewBox="0 0 768 512" aria-hidden="true" fill="none"><path class="f-filament" d="'+trace+'"/>'+extra+'</svg></div>'
}
section.innerHTML='<div class="f-pin"><div class="f-scene"><div class="f-model" aria-hidden="true"><svg width="0" height="0"><defs><linearGradient id="scanlight"><stop stop-color="#bff" stop-opacity="0"/><stop offset="1" stop-color="#77ffdf" stop-opacity=".85"/></linearGradient></defs></svg>'+scenes.map(visual).join('')+'</div><div class="f-copy"><div class="f-change"><div class="f-kicker"></div><h1 id="f-title"></h1><p class="f-description"></p><div class="f-actions"><a class="rd-primary"></a><a class="rd-ghost"></a></div></div><div class="f-meta"><span>'+icon+'<span class="f-hint"></span></span><a href="#solutions" class="f-skip"></a></div></div></div><div class="f-bar"><div class="f-track" role="group">'+scenes.map(i=>'<button type="button" class="f-seek"><span class="f-thumb image'+i+'" aria-hidden="true"></span><span class="f-number">'+num(i)+'</span><span class="f-name"></span></button>').join('')+'</div><button type="button" class="f-play"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4L20 12 7 20Z"/></svg></button></div></div>';
const el=s=>section.querySelector(s),all=s=>[...section.querySelectorAll(s)];
const buttons=all('.f-seek'),art=all('.f-image'),play=el('.f-play'),skip=el('.f-skip'),title=el('#f-title'),pin=el('.f-pin'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lang='en',active=0,mode=false,playing=false,queued=false,frame,clock=0,progress=0;
const read=key=>original.querySelector('[data-rd-text="'+key+'"]').textContent;
function url(path){
 if(path==='REPORT')return 'downloads/WeOwnIT_Network_Security_Assessment_Sample_'+lang.toUpperCase()+'_2026.pdf';
 if(path.startsWith('#'))return path;
 let u=new URL(path,location.href);u.searchParams.set('lang',lang);return u.pathname+u.search+u.hash;
}
function write(i){
 const c=copy[lang],p=c.panels[i];
 el('.f-kicker').textContent=c.labels[i];
 title.replaceChildren();
 const lines=p?p.slice(0,2):['headline','headlineAccent','headlineThird'].map(read);
 lines.forEach(line=>{const span=document.createElement('span');span.textContent=line;title.append(span,document.createTextNode(' '))});
 el('.f-description').textContent=p?p[2]:read('lead');
 all('.f-actions a').forEach((a,j)=>{
   a.textContent=p?p[j+3]:read(j?'explore':'assessment');
   a.href=url(p?links[i][j]:j?'store.html':'contact.html#book');
 });
 section.dataset.step=i;
 buttons.forEach((b,j)=>{
  if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  art[j].classList.toggle('on',j===i);
 });
}
function language(){
 lang=copy[document.documentElement.lang]?document.documentElement.lang:'en';
 const c=copy[lang];
 el('.f-hint').textContent=c.hint;skip.textContent=c.skip;
 el('.f-track').setAttribute('aria-label',c.nav);
 buttons.forEach((b,i)=>{b.lastElementChild.textContent=c.chapters[i];b.dataset.caption=shortNames[lang][i];b.setAttribute('aria-label',num(i)+' '+c.chapters[i]);b.title=c.chapters[i]});
 play.title=playing?c.pause:c.play;play.setAttribute('aria-label',play.title);
 write(active);
}
function show(i){
 if(active===i)return;
 active=i;write(i);
 if(!reduce.matches&&el('.f-change').animate)el('.f-change').animate([{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
}
const scrollRoot=()=>document.body.scrollHeight>document.body.clientHeight+1&&getComputedStyle(document.body).overflowY==='auto'?document.body:document.scrollingElement;
const clamp=n=>Math.min(1,Math.max(0,n));
let length=0,top=0;
function update(){
 queued=false;
 section.classList.toggle('in-frame',section.getBoundingClientRect().bottom>=window.innerHeight-110);
 if(mode){
   const rect=section.getBoundingClientRect();
   progress=clamp((top-rect.top)/length);
   show(Math.round(progress*4));
   if(playing&&rect.bottom<top+pin.getBoundingClientRect().height-5)stop();
 }
 if(mode&&!reduce.matches)el('.f-model').style.setProperty('--lift',(-Math.sin(progress*8*Math.PI)*9).toFixed(2)+'px');
 section.style.setProperty('--along',(progress*100)+'%');
}
function request(){if(!queued){queued=true;requestAnimationFrame(update)}}
function seek(i){
 progress=i/4;
 if(mode){
  const root=scrollRoot();
  const shift=section.getBoundingClientRect().top-top+length*progress;
  root.scrollBy({top:shift,behavior:'instant'});
 }
 show(i);request();
}
function stop(){
 playing=false;cancelAnimationFrame(frame);
 play.setAttribute('aria-pressed','false');
 play.title=copy[lang].play;play.setAttribute('aria-label',play.title);
 play.querySelector('path').setAttribute('d','M7 4L20 12 7 20Z');
 section.style.removeProperty('--elapsed');
}
function tick(){
 if(!playing)return;
 const elapsed=Math.min(1,(performance.now()-clock)/5200);
 section.style.setProperty('--elapsed',elapsed*100+'%');
 if(elapsed<1){frame=requestAnimationFrame(tick);return}
 if(active===4){stop();return}
 seek(active+1);clock=performance.now();frame=requestAnimationFrame(tick);
}
function fit(){
 const root=scrollRoot(),r=header.getBoundingClientRect(),zoom=r.width/header.offsetWidth;
 const screen=root===document.body?root.clientHeight:window.innerHeight;
 top=r.height;
 const available=Math.floor((screen-top)/zoom);
 section.style.setProperty('--room',available+'px');
 document.documentElement.style.setProperty('--mast',header.offsetHeight+'px');
 section.classList.toggle('short',available<660);
 section.classList.toggle('tight',available<555);
 const mobile=matchMedia('(max-width:760px)').matches;
 const natural=el('.f-copy').scrollHeight+el('.f-bar').offsetHeight+(mobile?(available<555?114:145):34);
 mode=!reduce.matches&&available>=Math.max(mobile?490:415,natural);
 section.classList.toggle('pinned',mode);
 section.style.setProperty('--range',Math.round(available*2.7)+'px');
 length=Math.max(1,section.getBoundingClientRect().height-pin.getBoundingClientRect().height);
 request();
}
function resize(){stop();fit()}
buttons.forEach((btn,i)=>{
 btn.onclick=()=>{
  stop();seek(i);
  if(!mode&&section.getBoundingClientRect().top<top-12)scrollRoot().scrollBy({top:section.getBoundingClientRect().top-top,behavior:'instant'});
 };
 btn.onkeydown=e=>{
  const n={ArrowRight:(i+1)%5,ArrowLeft:(i+4)%5,Home:0,End:4}[e.key];
  if(n!==undefined){e.preventDefault();buttons[n].focus({preventScroll:true});buttons[n].click()}
 };
});
play.onclick=()=>{
 if(playing){stop();return}
 if(active===4)seek(0);
 playing=true;play.title=copy[lang].pause;play.setAttribute('aria-label',play.title);play.setAttribute('aria-pressed','true');
 play.querySelector('path').setAttribute('d','M6 4h4v16H6zM14 4h4v16h-4z');
 clock=performance.now();tick();
};
language();
original.before(section);
original.querySelector('.check-band').id='solutions';
$('#solutions').tabIndex=-1;
header.removeAttribute('id');$('.shell').id='top';
document.documentElement.classList.add('f-ready');
original.querySelector('.copy-stack').setAttribute('inert','');
original.removeAttribute('aria-labelledby');
function skipToContent(e){
 e.preventDefault();stop();
 const target=$('#solutions');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start',behavior:'instant'});
}
skip.addEventListener('click',skipToContent);
document.querySelector('.skip').addEventListener('click',skipToContent);
document.querySelectorAll('a[href="#top"]').forEach(a=>a.addEventListener('click',()=>{stop();seek(0)}));
document.addEventListener('site:languagechange',()=>{language();fit()});
window.addEventListener('scroll',request,{passive:true,capture:true});
for(const evt of ['wheel','touchstart','keydown','pointerdown'])window.addEventListener(evt,e=>{if(playing&&!play.contains(e.target))stop()},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('resize',resize);
reduce.addEventListener('change',resize);
window.addEventListener('load',fit);
fit();
})();
