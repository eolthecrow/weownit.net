/* Two views of the same workspace. Related documents open without leaving the example. */
(()=>{
'use strict';
const copy={
 en:{
 headings:['How I can help.','Resources that support the work.'], tabs:['Services','Resources'],
 contact:'Discuss this service', matching:'Related resource', product:'View toolkit',example:'Example', try:'Try this',
 proof:[['10+ years','Hands-on experience'],['Enterprise & service provider','Environments'],['Network · Security · Automation','Focus'],['Fortinet · Palo Alto · Cisco','Platforms']],
 services:[
 ['Review','Firewall Review & Hardening','See which firewall rules to change first and why.','A finding shows who can reach the firewall’s admin page, the evidence and how to verify the fix.'],
 ['Assess','Network Security Assessment','Get a list of risks ranked by impact across your network.','A network map shows how a guest device could reach an internal service and where to restrict access.'],
 ['Design','Network Architecture & Segmentation','Get a diagram of your network zones and a phased migration plan.','A traffic flow diagram shows which applications need database access and which connections you can remove.'],
 ['Prepare','Incident Response Readiness','Give your team clear roles and a plan for the first hour.','A response checklist names the person who can isolate a device and the person who will preserve the evidence.']
 ],
 resources:[
 ['Respond','Incident response','Who can declare an incident?','Pick a recent alert. Name the person who could authorize containment and their backup.'],
 ['Assess','Network security assessment','Where does a critical service cross network boundaries?','Trace one request from a user to an application. Mark each network zone along the way.'],
 ['Harden','Firewall security & hardening','Does every rule still have an owner?','Choose a rule and record its owner, business purpose and next review date.'],
 ['Segment','Network architecture & segmentation','Which systems need to communicate?','Draw one path between two zones. Label the application, direction and required port.'],
 ['Diagnose','Troubleshooting & diagnostics','What changed since the last successful connection?','Compare the last successful request with the first failed one. Note the time and any configuration changes.'],
 ['Automate','Network automation & compliance','Has a device drifted from its approved configuration?','Compare one device with its approved baseline. Record the differences and any authorized exceptions.']
 ]},
 ro:{
 headings:['Cum te pot ajuta.','Resurse pentru echipa ta.'],tabs:['Servicii','Resurse'],
 contact:'Discută cu mine',matching:'Resursa asociată',product:'Vezi kitul',example:'Exemplu',try:'Încearcă',
 proof:[['Peste 10 ani','Experiență practică'],['Companii și furnizori de servicii','Medii de lucru'],['Rețele · Securitate · Automatizare','Domenii'],['Fortinet · Palo Alto · Cisco','Platforme']],
 services:[
 ['Revizuire','Revizuire și securizare firewall','Află ce reguli trebuie schimbate mai întâi și de ce.','Raportul arată cine poate accesa interfața de administrare a firewallului, ce dovezi există și cum verifici remedierea.'],
 ['Evaluare','Evaluarea securității rețelei','Primești o listă de riscuri ordonate după impact.','O hartă arată cum poate un dispozitiv din rețeaua de oaspeți să ajungă la un serviciu intern și unde poți limita accesul.'],
 ['Proiectare','Arhitectură și segmentare de rețea','Primești o diagramă a zonelor și un plan de migrare în etape.','Diagrama de trafic arată ce aplicații au nevoie de acces la baza de date și ce conexiuni poți elimina.'],
 ['Pregătire','Pregătirea pentru incidente','Stabilești rolurile echipei și pașii din prima oră.','O listă de verificare arată cine poate izola un dispozitiv și cine păstrează dovezile.']
 ],
 resources:[
 ['Răspuns','Răspuns la incidente','Cine poate declara un incident?','Alege o alertă recentă. Notează cine poate autoriza izolarea și cine îi ține locul.'],
 ['Evaluare','Securitatea rețelei','Prin ce zone trece traficul unui serviciu critic?','Urmărește o cerere de la utilizator la aplicație. Notează fiecare zonă traversată.'],
 ['Securizare','Securizarea firewallului','Mai există un responsabil pentru fiecare regulă?','Alege o regulă și notează responsabilul, scopul și data următoarei revizuiri.'],
 ['Segmentare','Arhitectură și segmentare','Ce sisteme trebuie să comunice între ele?','Desenează un flux între două zone. Notează aplicația, sensul și portul necesar.'],
 ['Diagnostic','Depanare și diagnostic','Ce s-a schimbat de la ultima conexiune reușită?','Compară ultima cerere reușită cu prima cerere eșuată. Notează ora și modificările de configurație.'],
 ['Automatizare','Automatizare și conformitate','Ce diferă față de configurația aprobată?','Compară un dispozitiv cu configurația de referință. Notează diferențele și excepțiile aprobate.']
 ]},
 fr:{
 headings:['Comment je peux vous aider.','Ressources pour votre équipe.'],tabs:['Services','Ressources'],
 contact:'Parler de ce service',matching:'Ressource associée',product:'Voir le kit',example:'Exemple',try:'À essayer',
 proof:[['Plus de 10 ans','Expérience pratique'],['Entreprises et opérateurs','Environnements'],['Réseaux · Sécurité · Automatisation','Domaines'],['Fortinet · Palo Alto · Cisco','Plateformes']],
 services:[
 ['Révision','Audit et sécurisation du pare-feu','Identifiez les règles à modifier en priorité et pour quelles raisons.','Une fiche indique qui peut accéder à la console du pare-feu, avec les preuves et les étapes de vérification du correctif.'],
 ['Évaluation','Évaluation de la sécurité réseau','Obtenez une liste des risques classés par impact.','Une carte montre comment un appareil du réseau invité peut accéder à un service interne et où limiter cet accès.'],
 ['Conception','Architecture et segmentation réseau','Obtenez un schéma des zones et un plan de migration par étapes.','Un schéma indique quelles applications ont besoin de la base de données et quelles connexions vous pouvez supprimer.'],
 ['Préparation','Préparation aux incidents','Définissez les rôles et les actions de la première heure.','Une fiche précise qui peut isoler un appareil et qui doit préserver les preuves.']
 ],
 resources:[
 ['Réponse','Réponse aux incidents','Qui peut déclarer un incident ?','Choisissez une alerte récente. Identifiez la personne qui peut autoriser le confinement et son remplaçant.'],
 ['Évaluation','Sécurité du réseau','Quelles zones un service critique traverse-t-il ?','Suivez une requête depuis le poste utilisateur jusqu’à l’application. Relevez chaque zone traversée.'],
 ['Protection','Sécurisation du pare-feu','Chaque règle a-t-elle encore un responsable ?','Choisissez une règle et notez son responsable, sa justification et la date du prochain contrôle.'],
 ['Segmentation','Architecture et segmentation','Quels systèmes doivent communiquer ?','Tracez un flux entre deux zones. Indiquez l’application, le sens et le port nécessaire.'],
 ['Diagnostic','Dépannage et diagnostic','Qu’est-ce qui a changé depuis la dernière connexion réussie ?','Comparez la dernière requête réussie et le premier échec. Notez l’heure et les changements de configuration.'],
 ['Automatisation','Automatisation et conformité','La configuration est-elle toujours conforme ?','Comparez un appareil à la configuration de référence. Notez les écarts et les exceptions approuvées.']
 ]}
};
const kits=['incident-response','network-security-assessment','firewall-security-hardening','network-architecture-segmentation','troubleshooting-diagnostics','network-automation-compliance'];
const refs=[
 ['NIST SP 800-61','https://csrc.nist.gov/pubs/sp/800/61/r3/final'],
 ['NIST CSF 2.0','https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20'],
 ['Fortinet','https://docs.fortinet.com/document/fortigate/7.6.0/best-practices/555436'],
 ['NIST SP 800-207','https://csrc.nist.gov/pubs/sp/800/207/final'],
 ['RFC 9293','https://www.rfc-editor.org/info/rfc9293'],
 ['Ansible','https://docs.ansible.com/projects/ansible/latest/network/getting_started/']
];
const related=[2,1,3,0];
const marks=[
 '<path d="M5 8h30v24H5zM5 16h30M5 24h30M14 8v8m12 0v8m-12 0v8"/><path d="M1 20h9m20 0h9" stroke-width="2.5"/>',
 '<circle cx="17" cy="17" r="13"/><path d="m26 26 10 10M8 17h5l3-6 4 12 3-6h4"/>',
 '<path d="m20 3 17 9-17 9-17-9ZM3 20l17 9 17-9M3 28l17 9 17-9"/>',
 '<path d="M20 3C14 7 11 8 6 8v10c0 9 6 15 14 19 8-4 14-10 14-19V8C29 8 26 7 20 3Z"/><path d="m13 19 5 5 9-10"/>'
];
const work=document.querySelector('.work'),title=work.querySelector('h2');
const tabs=[...work.querySelectorAll('[role=tab]')],panels=[...work.querySelectorAll('[role=tabpanel]')];
const language=()=>document.documentElement.lang;
let mode=location.hash==='#resources'?1:0;
const opened=[-1,-1];
const libraryCopy={
  "en": {
    "kinds": [
      "Response framework",
      "Assessment framework",
      "Security checklist",
      "Architecture guidance",
      "Diagnostic playbooks",
      "Automation & compliance"
    ],
    "names": [
      "Cybersecurity incident response",
      "Network security assessment",
      "Firewall security & hardening",
      "Network architecture & segmentation",
      "Troubleshooting & incident diagnostics",
      "Network automation & compliance"
    ],
    "lists": [
      [
        "Who makes decisions and when to escalate",
        "How to preserve evidence and build a timeline",
        "How to contain the incident and restore service"
      ],
      [
        "Assets, exposed services, and management planes",
        "Segmentation, privileged access, and trust boundaries",
        "Logging, backups, resilience, and remediation priorities"
      ],
      [
        "Management exposure, accounts, MFA, and trusted access",
        "Policy review, object hygiene, and least privilege",
        "Firmware, logging, backups, and recovery controls"
      ],
      [
        "Security zones, VLANs, VRFs, and trust boundaries",
        "North-south and east-west traffic paths",
        "Management, user, server, and third-party segmentation"
      ],
      [
        "VPN, routing, SD-WAN, and connectivity failures",
        "Missing logs, unreachable devices, and control-plane issues",
        "Known-good baselines, packet evidence, and validation"
      ],
      [
        "Inventory, reusable roles, and configuration backup",
        "Pre-change and post-change validation",
        "Compliance checks, reporting, and drift detection"
      ]
    ],
    "intro": "Start with this question",
    "question": "When an alert becomes an incident, who has the authority to act?",
    "button": "View Incident Response Toolkit"
  },
  "fr": {
    "kinds": [
      "Cadre de réponse",
      "Cadre d’évaluation",
      "Checklist de sécurité",
      "Guide d’architecture",
      "Playbooks de diagnostic",
      "Automatisation & conformité"
    ],
    "names": [
      "Réponse aux incidents de cybersécurité",
      "Évaluation de la sécurité réseau",
      "Sécurité & durcissement des firewalls",
      "Architecture réseau & segmentation",
      "Dépannage & diagnostic d’incidents",
      "Automatisation réseau & conformité"
    ],
    "lists": [
      [
        "Rôles, escalade et autorité de décision",
        "Préservation des preuves et chronologie de l’incident",
        "Confinement, récupération et revue post-incident"
      ],
      [
        "Actifs, services exposés et plans de gestion",
        "Segmentation, accès privilégiés et frontières de confiance",
        "Journalisation, sauvegardes, résilience et priorités de remédiation"
      ],
      [
        "Exposition de la gestion, comptes, MFA et accès de confiance",
        "Revue des politiques, hygiène des objets et moindre privilège",
        "Firmware, journalisation, sauvegardes et contrôles de récupération"
      ],
      [
        "Zones de sécurité, VLAN, VRF et frontières de confiance",
        "Flux nord-sud et est-ouest",
        "Segmentation de la gestion, des utilisateurs, des serveurs et des tiers"
      ],
      [
        "VPN, routage, SD-WAN et problèmes de connectivité",
        "Journaux manquants, équipements inaccessibles et problèmes de plan de contrôle",
        "État de référence, captures de trafic et validation"
      ],
      [
        "Inventaire, rôles réutilisables et sauvegarde des configurations",
        "Validation avant et après les changements",
        "Contrôles de conformité, reporting et détection de dérive"
      ]
    ],
    "intro": "Commencez par cette question",
    "question": "Lorsqu’une alerte devient un incident, qui a l’autorité pour agir ?",
    "button": "Voir le kit de réponse aux incidents"
  },
  "ro": {
    "kinds": [
      "Cadru de răspuns",
      "Cadru de evaluare",
      "Checklist de securitate",
      "Ghid de arhitectură",
      "Playbook-uri de diagnostic",
      "Automatizare & conformitate"
    ],
    "names": [
      "Răspuns la incidente de securitate",
      "Evaluarea securității rețelei",
      "Securitate & hardening pentru firewall",
      "Arhitectură de rețea & segmentare",
      "Troubleshooting & diagnosticarea incidentelor",
      "Automatizare de rețea & conformitate"
    ],
    "lists": [
      [
        "Roluri și responsabilități în luarea deciziilor",
        "Păstrarea dovezilor și cronologia incidentului",
        "Izolarea, recuperarea și analiza ulterioară"
      ],
      [
        "Active, servicii expuse și plane de management",
        "Segmentare, acces privilegiat și zone de încredere",
        "Logare, backup, reziliență și priorități de remediere"
      ],
      [
        "Acces administrativ, conturi și autentificare multifactor",
        "Reguli de acces și permisiuni minime",
        "Actualizări, jurnale și copii de siguranță"
      ],
      [
        "Zone de securitate, VLAN-uri și VRF-uri",
        "Trafic între zone și către exterior",
        "Separarea utilizatorilor, serverelor și furnizorilor"
      ],
      [
        "Probleme de conectivitate, rutare, VPN și SD-WAN",
        "Jurnale lipsă și echipamente inaccesibile",
        "Comparații cu starea funcțională și capturi de trafic"
      ],
      [
        "Inventar, roluri reutilizabile și backup de configurație",
        "Validare înainte și după schimbări",
        "Verificări de conformitate, raportare și detectarea drift-ului"
      ]
    ],
    "intro": "Începe cu această întrebare",
    "question": "Când o alertă devine incident, cine are autoritatea de a acționa?",
    "button": "Vezi kitul de răspuns la incidente"
  }
};
const sources=[
 [['NIST SP 800-61 Rev. 3',refs[0][1]],['MITRE ATT&CK','https://attack.mitre.org/']],
 [refs[1],['CIS Controls v8.1','https://www.cisecurity.org/controls/v8-1'],['ENISA NIS2','https://www.enisa.europa.eu/publications/nis2-technical-implementation-guidance']],
 [refs[2],['Palo Alto Networks','https://docs.paloaltonetworks.com/best-practices/security-policy-best-practices/security-policy-best-practices'],['Check Point','https://sc1.checkpoint.com/documents/Check_Point_Gateway_and_Management_Hardening/index.html']],
 [refs[3],['CISA','https://www.cisa.gov/topics/cybersecurity-best-practices/executive-order-improving-nations-cybersecurity']],
 [refs[4],['Cisco Support','https://www.cisco.com/c/en/us/support/index.html']],
 [refs[5],['NIST SP 800-128','https://csrc.nist.gov/pubs/sp/800/128/upd1/final']]
];
function renderLibrary(t){
 const book=libraryCopy[language()]||libraryCopy.en;
 const panel=panels[1];
 panel.className='reading-room';
 const points=i=>'<ul>'+book.lists[i].map(line=>'<li>'+line+'</li>').join('')+'</ul>';
 const references=i=>'<div class="book-refs">'+sources[i].map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' <span aria-hidden="true">↗</span></a>').join('')+'</div>';
 const product=i=>'<a class="book-link" href="store.html#'+kits[i]+'-toolkit" target="_blank" rel="noopener">'+(i?t.product:book.button)+' <span aria-hidden="true">→</span></a>';
 const label=i=>'<span class="book-label">0'+(i+1)+' / '+t.resources[i][0]+'</span>';
 panel.innerHTML='<article class="book-lead" tabindex="-1" aria-labelledby="book-name-0"><div class="book-main">'+
   '<div class="book-top">'+label(0)+'<span>'+book.kinds[0]+'</span></div>'+
   '<h3 id="book-name-0">'+book.names[0]+'</h3>'+points(0)+references(0)+'</div>'+
   '<div class="book-aside"><div class="book-label">'+book.intro+'</div><blockquote>'+book.question+'</blockquote>'+
   '<p>'+t.resources[0][3]+'</p>'+product(0)+'</div></article>'+
   t.resources.slice(1).map(([verb,name,question,action],n)=>{
     const i=n+1,openedHere=opened[1]===i;
     return '<h3 class="book-tile" id="book-name-'+i+'"><button class="book-open" type="button" aria-controls="work-1-'+i+'" aria-expanded="'+openedHere+'" data-book="'+i+'">'+
      label(i)+'<span class="book-name">'+book.names[i]+'</span><span class="book-question">'+question+'</span><span aria-hidden="true" class="plus"></span></button></h3>'+
      '<div class="book-details" id="work-1-'+i+'"'+(openedHere?'':' hidden')+'><div><span class="book-label">'+book.kinds[i]+'</span>'+points(i)+references(i)+'</div>'+
      '<div class="book-action"><div class="book-label">'+t.try+'</div><p>'+action+'</p>'+product(i)+'</div></div>';
   }).join('');
}
function openBook(i,viaLink=false){
 const panel=panels[1];
 const target=panel.querySelector(i?'[data-book="'+i+'"]':'.book-lead');
 const open=viaLink||i!==opened[1];
 opened[1]=open?i:-1;
 panel.querySelectorAll('.book-open').forEach(button=>{
   const selected=Number(button.dataset.book)===opened[1];
   button.setAttribute('aria-expanded',String(selected));
   document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
 });
 if(viaLink)target.focus({preventScroll:true});
 const group=target.closest('.book-tile')||target;
 const end=i&&open?document.getElementById('work-1-'+i):group;
 const head=document.querySelector('.rd-header').getBoundingClientRect().bottom;
 const switcher=work.querySelector('.work-switch');
 const extra=getComputedStyle(switcher).position==='sticky'?switcher.offsetHeight+8:0;
 const bounds=group.getBoundingClientRect(),bottom=end.getBoundingClientRect().bottom;
 if(viaLink||bounds.top<head+extra||bottom>innerHeight-65){
   const dest=viaLink&&bottom-work.getBoundingClientRect().top<innerHeight-head-70?work:group;
   dest.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
}
function show(view){
 mode=view;
 title.textContent=(copy[language()]||copy.en).headings[view];
 tabs.forEach((tab,i)=>{
   tab.setAttribute('aria-selected',String(view===i));tab.tabIndex=view===i?0:-1;
   panels[i].hidden=view!==i;
 });
}
function render(){
 const t=copy[language()]||copy.en;
 tabs.forEach((tab,i)=>tab.textContent=t.tabs[i]);
 [t.services,t.resources].forEach((items,v)=>{
   if(v){renderLibrary(t);return}
   panels[v].innerHTML=items.map(([verb,name,summary,detail],i)=>{
     const id='work-'+v+'-'+i,expanded=opened[v]===i;
     const actions='<a href="contact.html#book">'+t.contact+' ↗</a><button type="button" class="related" data-resource="'+related[i]+'">'+t.matching+' →</button>';
     return '<article class="entry"><h3><button type="button" class="entry-button" aria-expanded="'+expanded+'" aria-controls="'+id+'" data-entry="'+i+'">'+
      '<span class="entry-meta">'+('<svg width="26" height="26" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+marks[i]+'</svg>')+'0'+(i+1)+' / '+verb+'</span>'+
      '<span class="entry-name">'+name+'</span><span class="entry-summary">'+summary+'</span><span aria-hidden="true" class="plus"></span></button></h3>'+
      '<div class="entry-extra" id="'+id+'"'+(expanded?'':' hidden')+'><span class="entry-label">'+t.example+'</span><p>'+detail+'</p><div>'+actions+'</div></div></article>';
   }).join('');
 });
 work.querySelector('.work-proof').innerHTML=t.proof.map(([fact,label])=>'<div><strong>'+fact+'</strong><span>'+label+'</span></div>').join('');
 show(mode);
 SiteI18n.syncInternalLanguageLinks(language());
}
function toggle(index,viaLink=false){
 const panel=panels[mode],selected=panel.querySelectorAll('.entry-button')[index];
 const expanded=viaLink||opened[mode]!==index;
 opened[mode]=expanded?index:-1;
 panel.querySelectorAll('.entry-button').forEach((btn,i)=>{
   const open=opened[mode]===i;
   btn.setAttribute('aria-expanded',String(open));
   document.getElementById(btn.getAttribute('aria-controls')).hidden=!open;
 });
 const entry=selected.closest(matchMedia('(min-width:741px)').matches?'h3':'.entry');
 if(viaLink)selected.focus({preventScroll:true});
 const box=entry.getBoundingClientRect();
 const bottom=expanded?document.getElementById(selected.getAttribute('aria-controls')).getBoundingClientRect().bottom:box.bottom;
 const header=document.querySelector('.rd-header').getBoundingClientRect().bottom;
 const strip=work.querySelector('.work-switch');
 const margin=getComputedStyle(strip).position==='sticky'?strip.offsetHeight+6:0;
 if(box.top<header+margin||bottom>innerHeight-65||viaLink){
    const target=viaLink&&bottom-work.getBoundingClientRect().top<innerHeight-header-70?work:entry;
    target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
}
function select(index){
 show(index);
 if(['#services','#resources'].includes(location.hash))history.replaceState(null,'',index?'#resources':'#services');
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>{
   if(i===mode)return;
   const scrolled=work.getBoundingClientRect().top<0;
   select(i);
   if(scrolled)work.scrollIntoView({block:'start',behavior:'instant'});
 });
 tab.addEventListener('keydown',e=>{
   const index=({ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1})[e.key];
   if(index===undefined)return;
   e.preventDefault();select(index);tabs[index].focus({preventScroll:true});
 });
});
work.addEventListener('click',e=>{
 const book=e.target.closest('.book-open');
 if(book){openBook(Number(book.dataset.book));return}
 const item=e.target.closest('.entry-button'),linked=e.target.closest('.related');
 if(item)toggle(Number(item.dataset.entry));
 if(linked){select(1);openBook(Number(linked.dataset.resource),true)}
});
function onHash(){
 if(!['#services','#resources'].includes(location.hash))return;
 show(location.hash==='#resources'?1:0);
 work.scrollIntoView({block:'start',behavior:'instant'});
}
window.addEventListener('hashchange',onHash);
window.addEventListener('load',()=>requestAnimationFrame(onHash));
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href="#services"],a[href="#resources"]');
 if(!a)return;
 e.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 onHash();tabs[mode].focus({preventScroll:true});
});
document.querySelector('.path-picker').addEventListener('click',e=>{
 if(e.target.closest('[role=tab]'))show(e.target.closest('#choice-1')?1:0);
});
document.querySelector('.path-picker').addEventListener('keydown',e=>{
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key))queueMicrotask(()=>show(document.querySelector('#choice-1').getAttribute('aria-selected')==='true'?1:0));
});
document.addEventListener('site:languagechange',render);
render();
})();
