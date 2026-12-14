/* Each path gives the visitor one example. No input is stored or sent. */
(()=>{
'use strict';
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const tabs=many('.path-picker [role=tab]'),panels=many('.sample [role=tabpanel]');
const words={en:{},ro:{
question:'De ce ai nevoie?',need0:'Vreau o evaluare de specialitate',type0:'Consultanță',need1:'Fac singur evaluarea',type1:'Kituri digitale',need2:'Verific ce este expus',type2:'Proiect pilot ServiceWatch',
report:'Exemplu din raport',before:'Înainte',after:'După',access:'Cine are acces la pagina de administrare?',laptop:'Laptop de serviciu',firewall:'Administrare firewall',observation:'De pe orice laptop de serviciu se poate accesa pagina de administrare a firewallului.',consult:'Discută despre evaluare',pdf:'Exemplu de raport (PDF)',
list:'Exemplu de listă',task:'Verifică o regulă de firewall',check1:'Confirmă cine răspunde de regulă.',check2:'Verifică ce sisteme conectează.',check3:'Stabilește data următoarei verificări.',kit:'Vezi kitul pentru firewall',allKits:'Toate produsele',
pilot:'Exemplu ServiceWatch',watch:'Ce necesită atenție?',finding:'Certificatul expiră în 7 zile',follow:'Reînnoiește-l înainte ca vizitatorii să vadă o alertă în browser.',demo:'Vezi demonstrația',enquire:'Întreabă despre pilot',
briefing:'Briefing săptămânal de securitate',note:'Ce s-a schimbat, cine este afectat și ce să verifici prima dată.',subscribe:'Abonează-te',read:'Citește briefingul',profile:'Despre mine și contact',guides:'Resurse',privacy:'Confidențialitate'
},fr:{
question:'De quoi avez-vous besoin ?',need0:'Demander un avis expert',type0:'Conseil',need1:'Faire ma propre évaluation',type1:'Kits numériques',need2:'Vérifier mon exposition',type2:'Projet pilote ServiceWatch',
report:'Extrait du rapport',before:'Avant',after:'Après',access:'Qui peut accéder à la page d’administration ?',laptop:'Poste de travail',firewall:'Gestion du pare-feu',observation:'Chaque poste de travail peut accéder à la page d’administration du pare-feu.',consult:'Discuter du projet',pdf:'Exemple de rapport (PDF)',
list:'Exemple de liste',task:'Vérifiez une règle de pare-feu',check1:'Identifiez le responsable de la règle.',check2:'Vérifiez les systèmes reliés.',check3:'Planifiez le prochain contrôle.',kit:'Voir le kit pare-feu',allKits:'Tous les produits',
pilot:'Exemple ServiceWatch',watch:'Que faut-il vérifier ?',finding:'Le certificat expire dans 7 jours',follow:'Renouvelez-le avant que le navigateur n’affiche une alerte.',demo:'Voir la démo',enquire:'Découvrir le pilote',
briefing:'Briefing sécurité hebdomadaire',note:'Les nouveautés, les personnes concernées et les premières vérifications.',subscribe:'S’abonner',read:'Lire le briefing',profile:'À propos et contact',guides:'Ressources',privacy:'Confidentialité'
}};
const variants={
 en:['Only the management network can reach the admin page. Staff laptops are blocked.','Old DNS record still published','Confirm the service is retired before removing its record.','Access allowed','Access blocked'],
 ro:['Doar rețeaua de administrare are acces. Laptopurile angajaților sunt blocate.','O înregistrare DNS veche este încă publică','Confirmă că serviciul a fost retras înainte de a șterge înregistrarea.','Acces permis','Acces blocat'],
 fr:['Seul le réseau de gestion peut y accéder. Les postes de travail sont bloqués.','Un ancien enregistrement DNS reste publié','Vérifiez que le service est désactivé avant de supprimer l’enregistrement.','Accès autorisé','Accès bloqué']
};
const labels=many('.easy [data-word]');
labels.forEach(n=>words.en[n.dataset.word]=n.textContent);
let fixed=false,dns=false;
function refresh(){
 const lang=words[document.documentElement.lang]?document.documentElement.lang:'en';
 const t=words[lang],v=variants[lang];
 const display={...t};
 if(fixed)display.observation=v[0];
 if(dns){display.finding=v[1];display.follow=v[2]}
 labels.forEach(n=>{const current=display[n.dataset.word];if(n.textContent!==current)n.textContent=current});
 one('.diagram').classList.toggle('resolved',fixed);
 one('.wire span').textContent=v[fixed?4:3];
 one('.domain').textContent=dns?'old.example.org':'portal.example.org';
 one('.report-link').href='downloads/WeOwnIT_Network_Security_Assessment_Sample_'+lang.toUpperCase()+'_2026.pdf';
 one('.rd-nav [data-join]').textContent=t.subscribe;
 one('.endnote nav').setAttribute('aria-label',({en:'Footer',ro:'Subsol',fr:'Pied de page'})[lang]);
 document.title={en:'Network Security Services, Tools & Toolkits',ro:'Servicii și instrumente de securitate a rețelelor',fr:'Services et outils de sécurité réseau'}[lang]+' | weownit.net';
 one('.close-signup').setAttribute('aria-label',({en:'Close',ro:'Închide',fr:'Fermer'})[lang]);
 SiteI18n.syncInternalLanguageLinks(lang);
}
function choose(index){
 tabs.forEach((tab,i)=>{
   const selected=index===i;
   tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
   panels[i].hidden=!selected;
 });
}
// On short phones reveal the result while keeping the selected row on screen.
function reveal(index){
 if(!matchMedia('(max-width:840px)').matches)return;
 const body=document.body;
 const root=body.scrollHeight>body.clientHeight+1&&getComputedStyle(body).overflowY==='auto'?body:document.scrollingElement;
 const top=one('.rd-header').getBoundingClientRect().bottom+8;
 const available=Math.min(innerHeight,root.getBoundingClientRect().bottom);
 const row=tabs[index].getBoundingClientRect();
 const delta=Math.min(row.top-top,one('.sample').getBoundingClientRect().top+240-available);
 if(delta>1||row.top<top)root.scrollBy({top:row.top<top?row.top-top:delta,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>{choose(i);reveal(i)});
 tab.addEventListener('keydown',e=>{
   const move={ArrowDown:(i+1)%3,ArrowUp:(i+2)%3,Home:0,End:2}[e.key];
   if(move===undefined)return;
   e.preventDefault();choose(move);tabs[move].focus({preventScroll:true});reveal(move);
 });
});
many('.toggle').forEach((group,i)=>{
 const buttons=Array.from(group.children);
 buttons.forEach((button,j)=>button.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  if(i===0)fixed=j===1;else dns=j===1;
  refresh();
 }));
});
function progress(){
 const done=many('.tick-list input:checked').length;
 one('#complete').value=done+' / 3';
 one('.tick-list').style.setProperty('--done',done/3*100+'%');
}
many('.tick-list input').forEach(input=>input.addEventListener('change',progress));
many('a[href="#services"]').forEach(a=>a.addEventListener('click',()=>choose(0)));
many('[data-rd-lang]').forEach(button=>button.addEventListener('click',()=>SiteI18n.setLanguage(button.dataset.rdLang)));
document.addEventListener('site:languagechange',refresh);
SiteI18n.installLanguageNavigation();
SiteI18n.setLanguage(SiteI18n.getInitialLanguage());
// Old bookmarks and the three Subscribe links land on the same form.
function revealTarget(){
 if(location.hash==='#security-briefing')one('.weekly-stories').open=true;
 if(location.hash==='#updates'||location.hash==='#security-briefing'){
   const target=one(location.hash);
   target.scrollIntoView({block:'start',behavior:'instant'});
   if(location.hash==='#updates')target.focus({preventScroll:true});
 }
}
window.addEventListener('hashchange',revealTarget);
window.addEventListener('load',()=>requestAnimationFrame(revealTarget));
progress();refresh();
})();
