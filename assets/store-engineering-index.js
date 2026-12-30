/* Progressive enhancement of the existing store. No independent prices, payment actions or availability gates. */
(() => {
  "use strict";
  const archive=document.getElementById("planned-catalog"), hero=document.querySelector("main > .hero"), store=document.querySelector("main > .store");
  if(!archive||!hero||!store)return;
  const entries=[
    ["network-security-assessment-toolkit","assessment"],["network-automation-compliance-toolkit","compliance"],
    ["firewall-security-hardening-toolkit","firewall"],["fortinet-hardening-toolkit","firewall"],
    ["palo-alto-hardening-toolkit","firewall"],["check-point-hardening-toolkit","firewall"],
    ["network-architecture-segmentation-toolkit","architecture"],["incident-response-toolkit","incident"],
    ["troubleshooting-diagnostics-toolkit","incident"],["nis2-ro","compliance"],
    ["security-architecture-engineering-field-guide","guide"]
  ].map(([id,category],i)=>({id,category,i,source:document.getElementById(id)}));
  if(entries.some(e=>!e.source||!e.source.querySelector(".product-title")||!e.source.querySelector(".price")))return;
  const words={
    en:{heading:["Security work.","Made practical."],intro:"Technical resources for network security, architecture, hardening, compliance and incident response.",explore:"Explore all 11 products",more:"Free checks & ServiceWatch",tag:"Products / Engineering Index",categories:["All 11","Assessment","Firewall","Architecture","Response","Compliance","Field guide"],stage:"Connected engineering system",play:"Play journey",pause:"Pause journey",hint:"Scroll to move through the system. Select a step to jump.",view:"View product & availability",ask:"Ask about availability",scope:"Scope & limitations",deliver:"Deliverables",listed:"resources · Listed prices",currency:"Price currency",filter:"Product category",scene:["Evidence & assessment","Automation pipeline","Firewall boundary","FortiGate review","PAN-OS governance","Gateway & management","Network segmentation","Incident workflow","Diagnostic timeline","NIS2 assurance","Engineering reference"],nodes:[["ASSETS","EVIDENCE","RISK","RETEST"],["INVENTORY","PRE-CHECK","CHANGE","POST-CHECK"],["ACCESS","POLICY","NAT / VPN","VERIFY"],["ADMIN","FORTIGATE","POLICY","LOGS"],["PANORAMA","PAN-OS","POLICY / LOGS"],["MANAGEMENT","GATEWAY","GAIA / RULES"],["CORE","DMZ","APP","DATA"],["TRIAGE","CONTAIN","RECOVER","REVIEW"],["TRACE","CAPTURE","HYPOTHESIS","RETEST"],["BASIC","IMPORTANT","ESSENTIAL"],["DESIGN","DNS / TLS","CHANGE","EVIDENCE"]]},
    ro:{heading:["Securitate.","Aplicată în practică."],intro:"Resurse tehnice pentru securitatea rețelelor, arhitectură, hardening, conformitate și răspuns la incidente.",explore:"Explorează toate cele 11 produse",more:"Verificări gratuite & ServiceWatch",tag:"Produse / Engineering Index",categories:["Toate 11","Evaluare","Firewall","Arhitectură","Incidente","Conformitate","Ghid"],stage:"Sistem de inginerie interconectat",play:"Pornește turul",pause:"Pauză",hint:"Derulează pentru a explora sistemul. Alege o etapă pentru navigare.",view:"Vezi produsul și disponibilitatea",ask:"Întreabă despre disponibilitate",scope:"Domeniu și limite",deliver:"Livrabile",listed:"resurse · Prețuri afișate",currency:"Moneda prețului",filter:"Categoria produsului",scene:["Dovezi și evaluare","Flux de automatizare","Perimetru firewall","Revizuire FortiGate","Guvernanță PAN-OS","Gateway și management","Segmentarea rețelei","Flux de incidente","Cronologie diagnostic","Evaluare NIS2","Ghid de inginerie"],nodes:[["ACTIVE","DOVEZI","RISC","RETEST"],["INVENTAR","PRE-TEST","SCHIMBARE","POST-TEST"],["ACCES","POLITICI","NAT / VPN","VERIFICĂ"],["ADMIN","FORTIGATE","POLITICI","JURNALE"],["PANORAMA","PAN-OS","POLITICI / LOG"],["MANAGEMENT","GATEWAY","GAIA / REGULI"],["CORE","DMZ","APP","DATE"],["TRIAJ","IZOLARE","RECUPERARE","REVIZUIRE"],["TRASĂ","CAPTURĂ","IPOTEZĂ","RETEST"],["BAZĂ","IMPORTANT","ESENȚIAL"],["DESIGN","DNS / TLS","SCHIMBARE","DOVEZI"]]},
    fr:{heading:["La sécurité.","En pratique."],intro:"Ressources techniques pour la sécurité réseau, l’architecture, le durcissement, la conformité et la réponse aux incidents.",explore:"Explorer les 11 produits",more:"Contrôles gratuits & ServiceWatch",tag:"Produits / Engineering Index",categories:["Les 11","Évaluation","Firewall","Architecture","Incidents","Conformité","Guide"],stage:"Système d’ingénierie connecté",play:"Lancer le parcours",pause:"Pause",hint:"Faites défiler pour explorer le système. Sélectionnez une étape pour naviguer.",view:"Voir le produit et sa disponibilité",ask:"Vérifier la disponibilité",scope:"Périmètre et limites",deliver:"Livrables",listed:"ressources · Prix affichés",currency:"Devise du prix",filter:"Catégorie de produit",scene:["Preuves et évaluation","Flux d’automatisation","Périmètre firewall","Revue FortiGate","Gouvernance PAN-OS","Gateway et gestion","Segmentation réseau","Gestion des incidents","Chronologie diagnostic","Évaluation NIS2","Guide d’ingénierie"],nodes:[["ACTIFS","PREUVES","RISQUE","RETEST"],["INVENTAIRE","PRÉ-TEST","CHANGEMENT","POST-TEST"],["ACCÈS","POLITIQUE","NAT / VPN","VÉRIFIER"],["ADMIN","FORTIGATE","POLITIQUE","JOURNAUX"],["PANORAMA","PAN-OS","POLITIQUE / LOG"],["GESTION","GATEWAY","GAIA / RÈGLES"],["CORE","DMZ","APP","DONNÉES"],["TRIAGE","ISOLER","REPRISE","REVUE"],["TRACE","CAPTURE","HYPOTHÈSE","RETEST"],["BASIQUE","IMPORTANT","ESSENTIEL"],["DESIGN","DNS / TLS","CHANGEMENT","PREUVES"]]}
  };
  const keys=["all","assessment","firewall","architecture","incident","compliance","guide"];
  const journey={
    en:{details:"What's included & scope",format:"Digital resource",framework:"Frameworks & guidance",buy:"Buy securely with Stripe",ask:"Ask about availability",priceNote:"Choose currency in secure checkout. Taxes and final total are shown before payment.",scope:["Requires environment-specific evidence; not an automated scanner.","Offline synthetic lab; no production device execution or hosted runner validation.","Vendor-neutral review; separate vendor procedures are not included.","No standalone FortiManager/FortiAnalyzer assessment or live HA validation.","Targeted Panorama governance only; no live commit/push or failover tests.","No installation, hotfix deployment or live ClusterXL tests.","No automatic discovery, configuration generation or proof of live isolation.","Owner review required for notification decisions; no staffed response or monitoring.","Commands and captures require an authorized operator.","Use the official DNSC instrument for full assessment and submission.","Reference guide; does not execute changes or certify compliance."]},
    ro:{details:"Conținut și domeniu",format:"Resursă digitală",framework:"Standarde și recomandări",buy:"Cumpără securizat prin Stripe",ask:"Întreabă despre disponibilitate",priceNote:"Alege moneda în checkout. Taxele și totalul final sunt afișate înainte de plată.",scope:["Necesită dovezi specifice mediului; nu este un scanner automat.","Laborator sintetic offline; fără execuție pe echipamente de producție sau validare a runnerelor găzduite.","Revizuire neutră față de furnizor; nu include proceduri separate pe furnizori.","Fără evaluare autonomă FortiManager/FortiAnalyzer sau validare HA live.","Verificări Panorama punctuale; fără teste live de commit/push sau failover.","Fără instalare, hotfix sau teste ClusterXL live.","Fără descoperire automată, generare de configurații sau dovada izolării live.","Deciziile de notificare necesită revizuire; fără monitorizare sau echipă de intervenție.","Comenzile și capturile necesită un operator autorizat.","Utilizează instrumentul oficial DNSC pentru evaluarea completă și transmitere.","Ghid de referință; nu execută schimbări și nu certifică conformitatea."]},
    fr:{details:"Contenu et périmètre",format:"Ressource numérique",framework:"Référentiels et recommandations",buy:"Acheter avec Stripe",ask:"Vérifier la disponibilité",priceNote:"Choisissez la devise au paiement sécurisé. Taxes et total sont affichés avant de payer.",scope:["Preuves propres à l’environnement requises ; pas de scanner automatisé.","Laboratoire synthétique hors ligne ; aucune exécution en production ni validation des runners hébergés.","Revue indépendante du fournisseur ; procédures spécifiques non incluses.","Pas d’évaluation autonome FortiManager/FortiAnalyzer ni de validation HA réelle.","Vérifications Panorama ciblées ; pas de tests réels de commit/push ou bascule.","Pas d’installation, de correctifs ni de tests ClusterXL réels.","Pas de découverte automatique, de génération de configurations ni de preuve d’isolation réelle.","Décisions de notification à valider ; pas de surveillance ni de service d’intervention.","Commandes et captures réservées à un opérateur autorisé.","Utilisez l’outil officiel DNSC pour l’évaluation complète et la soumission.","Guide de référence ; n’exécute pas de changements et ne certifie pas la conformité."]}
  };
  const journeyLang=()=>journey[document.documentElement.lang]||journey.en;
  // Only the existing fail-closed checkout module may authorize a purchase URL.
  function purchase(e){
    const original=e.source.querySelector("[data-buy-key],[data-nis2-buy],[data-field-guide-buy]");
    const code=document.documentElement.lang;
    const fallback={href:"contact.html?lang="+encodeURIComponent(code),live:false};
    if(!original||original.classList.contains("is-contact")||e.source.closest("[data-product-family]")?.hidden)return fallback;
    try{
      const url=new URL(original.href);
      if(url.origin==="https://checkout.weownit.net"&&/^\/buy\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(url.pathname)&&url.searchParams.get("lang")===code&&!url.username&&!url.password&&!url.hash)
        return {href:url.href,live:true};
    }catch(_){}
    return fallback;
  }
  const lang=()=>words[document.documentElement.lang]||words.en;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  // Shared axonometric projection, matching the approved Motion Edition.
  const project=(x,y,z=0)=>[260+(x-y)*.90,126+(x+y)*.43-z];
  const P=(...a)=>project(...a).map(n=>n.toFixed(1)).join(",");
  const poly=(p,f,s="#426c6a")=>'<polygon points="'+p.map(a=>P(...a)).join(" ")+'" fill="'+f+'" stroke="'+s+'" stroke-width=".8" stroke-linejoin="round"/>';
  function box(x,y,z,w,d,h,a="#6ce2c7",dark=false){
    const t=[x,y,z+h],b=[x+w,y,z+h],c=[x+w,y+d,z+h],e=[x,y+d,z+h];
    return poly([b,c,[x+w,y+d,z],[x+w,y,z]],dark?"#12282d":"#1a3e45",a)+poly([c,e,[x,y+d,z],[x+w,y+d,z]],dark?"#0c2027":"#102b33",a)+poly([t,b,c,e],dark?"#1a343b":"#23464b",a);
  }
  const line=(a,b,color="#6ce2c7",w=1)=>'<path d="M'+P(...a)+' L'+P(...b)+'" stroke="'+color+'" stroke-width="'+w+'" fill="none"/>';
  function label(x,y,z,t){const [u,v]=project(x,y,z);return '<text x="'+u+'" y="'+v+'" text-anchor="middle">'+esc(t)+'</text>'}
  function rack(x,y,z,w=42,d=34,h=45){let s=box(x,y,z,w,d,h,"#6ce2c7",true);for(let n=8;n<h;n+=9){s+=line([x+4,y+d+.3,z+n],[x+w-4,y+d+.3,z+n],"#3e7777",1.2)+line([x+w-9,y+d+.5,z+n+2],[x+w-5,y+d+.5,z+n+2],"#6ce2c7",2)}return s}
  function board(x,y,z,w=60,d=30,h=3){let s=box(x,y,z,w,d,h);for(let j=7;j<w-5;j+=10)s+=line([x+j,y+5,z+h+.1],[x+j,y+d-5,z+h+.1],"#7ab5a8",.8);return s}
  function screen(x,y,z,w=65,h=45){let s=box(x,y,z,w,4,h,"#76b7ad",true),v=[10,18,14,30,24,36];for(let j=0;j<5;j++)s+=line([x+8+j*(w-17)/5,y+4.3,z+v[j]],[x+8+(j+1)*(w-17)/5,y+4.3,z+v[j+1]],"#6ce2c7",1.5);return s}
  function cable(a,b){return line(a,b,"#437e78",2)+'<path class="ei-packet" d="M'+P(...a)+' L'+P(...b)+'" fill="none" stroke="#6ce2c7" stroke-width="2"/>'}
  function plinth(){let s=box(-122,-84,-12,244,168,12,"#457b77",true);for(let x=-100;x<=100;x+=25)s+=line([x,-81,.2],[x,81,.2],"#355d60",.6);for(let y=-75;y<=75;y+=25)s+=line([-119,y,.2],[119,y,.2],"#355d60",.6);return s}
  function objects(i){let s="",n=lang().nodes[i];
    if(i===0){s=screen(-90,-45,0,65,56)+board(-90,19,0,65,42)+board(17,-45,0,65,42)+board(17,19,0,65,42)+label(-57,-45,62,n[0])+label(-57,67,0,n[1])+label(49,-50,0,n[2])+label(49,67,0,n[3])}
    else if(i===1){for(let j=0;j<4;j++){let x=-105+j*55;s+=rack(x,-18,0,38,38,24+j*5)+label(x+19,27,0,n[j]);if(j<3)s+=cable([x+38,0,2],[x+55,0,2])}}
    else if(i===2){for(let j=0;j<3;j++)for(let k=0;k<5;k++)s+=box(-68+k*27,-8,j*13,26,12,12,"#b88369",true);s+=rack(-103,-67,0,35,34,26)+rack(62,34,0,35,34,28)+label(0,-10,47,n[1]+" / "+n[2])+label(-85,-28,0,n[0])+label(80,76,0,n[3])}
    else if(i===3){s=rack(-65,-22,0,130,45,38)+label(0,3,47,n[1])+board(-100,-65,0,42,30)+board(60,40,0,42,30)+label(-79,-70,0,n[0])+label(81,78,0,n[3])+cable([-79,-35,1],[-32,-22,1])+cable([32,23,1],[81,40,1])}
    else if(i===4||i===5){s=rack(-38,-60,0,76,33,49)+label(0,-43,58,n[0])+rack(-84,22,0,66,34,28)+rack(22,22,0,66,34,28)+label(-51,59,0,n[1])+label(55,59,0,n[2])+cable([0,-27,1],[0,9,1])+cable([0,9,1],[-51,22,1])+cable([0,9,1],[55,22,1])}
    else if(i===6){s=rack(-25,-56,0,50,35,30)+label(0,-39,40,n[0]);for(let j=0;j<3;j++){let x=-105+j*70;s+=box(x,20,0,55,50,5,"#65a99e")+rack(x+11,29,5,32,28,21)+label(x+27,75,0,n[j+1])+cable([0,-21,1],[x+27,20,1])}}
    else if(i===7){for(let j=0;j<4;j++){let x=j%2*104-76,y=Math.floor(j/2)*67-55;s+=box(x,y,0,55,39,12,j===1?"#e4ad85":"#6ce2c7",true)+label(x+28,y+20,19,n[j]);if(j%2===0)s+=cable([x+55,y+20,2],[x+104,y+20,2])}s+=cable([55,-16,2],[55,12,2])}
    else if(i===8){s=screen(-65,-40,0,130,58)+label(0,-40,67,n[0]);for(let j=0;j<3;j++){let x=-90+j*66;s+=board(x,32,0,47,30)+label(x+23,68,0,n[j+1])}}
    else if(i===9){for(let j=0;j<3;j++){let x=-100+j*70;s+=box(x,-20,0,52,55,15+j*16,"#70b3a5",true)+label(x+26,7,23+j*16,[13,22,29][j])+label(x+26,42,0,n[j])}}
    else{for(let j=0;j<3;j++)s+=box(-76,-45,j*12,150,90,9,"#65a99e",true);s+=board(-54,-30,36,105,60)+label(0,0,48,n[0]) +label(0,52,1,n.slice(1).join(" / "))}
    return s;
  }
  const outcomeWords={
    en:{terminal:"Engineering complete",swScene:"ServiceWatch / Exposure review",index:"Engineering Index / 11 resources",from:"From knowledge",to:"to action.",intro:"You've reached the end of the Engineering Index. Choose how you want to explore your exposure, examine evidence or plan the next step.",explore:"Explore ServiceWatch",free:"Run a free check",connected:"01 / The connected outcome",swSub:"Understand your external exposure.",method:["DISCOVER","REVIEW EVIDENCE","PRIORITIZE"],illustrative:"Illustrative engineering scene · No live scans",freeTag:"02 / Public information",freeTitle:"Start with what is visible.",sampleTag:"03 / Evidence · Free sample",sampleTitle:"See the standard of the work.",assessmentTag:"04 / Advanced Validation · Scoped enquiry",assessmentTitle:"Need an assessment of your environment?",buyerTag:"05 / Before you buy",buyerTitle:"Clear expectations.",faq:[["Digital resources & delivery","Review each product’s format and delivery information in its catalogue entry. The live checkout confirms the final order terms."],["Licence & permitted use","Review the licence supplied with the selected resource and the applicable purchase terms. Contact weownit.net for questions about usage rights."],["Purchase & availability","Listed prices are shown in the catalogue. Checkout or an availability enquiry is offered as appropriate; taxes and the final total are confirmed before payment."]],endTag:"Connection complete / Your next step",endTitle:"Security work should end with",endEm:"a clear next step.",endCopy:"Choose the resource, public check or scoped engagement that fits your environment.",browse:"Browse the 11 products",discuss:"Discuss an assessment",end:"INDEX / END",pilot:"PILOT / 01",art:["ENGINEERING COMPLETE","EVIDENCE REVIEW","ASSESSMENT / SAMPLE","AGREED SCOPE","DELIVERY / LICENCE / PURCHASE","NEXT STEP"]},
    ro:{terminal:"Parcurs de inginerie complet",swScene:"ServiceWatch / Evaluarea expunerii",index:"Engineering Index / 11 resurse",from:"De la cunoștințe",to:"la acțiune.",intro:"Ai ajuns la finalul Engineering Index. Alege cum dorești să explorezi expunerea, să examinezi dovezile sau să planifici următorul pas.",explore:"Explorează ServiceWatch",free:"Rulează o verificare gratuită",connected:"01 / Rezultatul conectat",swSub:"Înțelege expunerea externă.",method:["DESCOPERĂ","REVIZUIEȘTE DOVEZILE","PRIORITIZEAZĂ"],illustrative:"Scenă ilustrativă · Fără scanări live",freeTag:"02 / Informații publice",freeTitle:"Începe cu ceea ce este vizibil.",sampleTag:"03 / Dovezi · Exemplu gratuit",sampleTitle:"Vezi standardul lucrării.",assessmentTag:"04 / Validare avansată · Solicitare cu domeniu definit",assessmentTitle:"Ai nevoie de o evaluare a mediului tău?",buyerTag:"05 / Înainte de achiziție",buyerTitle:"Așteptări clare.",faq:[["Resurse digitale și livrare","Verifică formatul și informațiile de livrare în fișa produsului. Checkout-ul confirmă condițiile finale ale comenzii."],["Licență și utilizare permisă","Consultă licența resursei și condițiile de cumpărare aplicabile. Contactează weownit.net pentru întrebări privind drepturile de utilizare."],["Achiziție și disponibilitate","Prețurile sunt afișate în catalog. Checkout-ul sau solicitarea de disponibilitate este oferită după caz; taxele și totalul final sunt confirmate înainte de plată."]],endTag:"Conexiune completă / Următorul pas",endTitle:"Securitatea trebuie să conducă la",endEm:"un pas următor clar.",endCopy:"Alege resursa, verificarea publică sau evaluarea cu domeniu definit care se potrivește mediului tău.",browse:"Explorează cele 11 produse",discuss:"Discută o evaluare",end:"INDEX / FINAL",pilot:"PILOT / 01",art:["INGINERIE COMPLETĂ","REVIZUIREA DOVEZILOR","EVALUARE / EXEMPLU","DOMENIU AGREAT","LIVRARE / LICENȚĂ / ACHIZIȚIE","URMĂTORUL PAS"]},
    fr:{terminal:"Parcours d'ingénierie terminé",swScene:"ServiceWatch / Revue de l'exposition",index:"Engineering Index / 11 ressources",from:"De la connaissance",to:"à l'action.",intro:"Vous avez atteint la fin de l’Engineering Index. Choisissez comment explorer votre exposition, examiner les preuves ou planifier la prochaine étape.",explore:"Explorer ServiceWatch",free:"Lancer une vérification gratuite",connected:"01 / Le résultat connecté",swSub:"Comprenez votre exposition externe.",method:["DÉCOUVRIR","EXAMINER LES PREUVES","PRIORISER"],illustrative:"Scène illustrative · Aucun scan réel",freeTag:"02 / Informations publiques",freeTitle:"Commencez par ce qui est visible.",sampleTag:"03 / Preuves · Exemple gratuit",sampleTitle:"Découvrez notre standard de travail.",assessmentTag:"04 / Validation avancée · Demande ciblée",assessmentTitle:"Besoin d'une évaluation de votre environnement ?",buyerTag:"05 / Avant l'achat",buyerTitle:"Des attentes claires.",faq:[["Ressources numériques et livraison","Consultez le format et les informations de livraison dans la fiche de chaque produit. Le paiement confirme les conditions finales de commande."],["Licence et utilisation autorisée","Consultez la licence de la ressource et les conditions d’achat applicables. Contactez weownit.net pour les questions de droits d’utilisation."],["Achat et disponibilité","Les prix sont affichés au catalogue. Le paiement ou une demande de disponibilité est proposé selon le cas ; taxes et total final sont confirmés avant paiement."]],endTag:"Connexion terminée / Votre prochaine étape",endTitle:"La sécurité doit aboutir à",endEm:"une prochaine étape claire.",endCopy:"Choisissez la ressource, la vérification publique ou l’évaluation ciblée adaptée à votre environnement.",browse:"Parcourir les 11 produits",discuss:"Discuter d'une évaluation",end:"INDEX / FIN",pilot:"PILOTE / 01",art:["INGÉNIERIE TERMINÉE","REVUE DES PREUVES","ÉVALUATION / EXEMPLE","PÉRIMÈTRE CONVENU","LIVRAISON / LICENCE / ACHAT","PROCHAINE ÉTAPE"]}
  };
  const outcomeLang=()=>outcomeWords[document.documentElement.lang]||outcomeWords.en;
  const endings=[{i:11},{i:12}];
  const sceneFor=i=>i<11?lang().scene[i]:i===11?outcomeLang().terminal:outcomeLang().swScene;
  const stepFor=i=>i<11?pad(i):i===11?"END":"SW";
  function nextArt(i){
    const t=outcomeLang();let s="";
    if(i===11){s=box(-76,-48,0,152,96,12,"#65a99e",true)+box(-48,-31,12,96,62,18,"#6ce2c7",true)+box(-19,-18,30,38,36,22,"#6ce2c7",true)+label(0,0,61,t.art[0]);for(const j of [-1,1])s+=cable([j*50,0,13],[j*103,0,2])+box(j===-1?-112:84,-8,0,28,18,8,"#6ce2c7",true)}
    else if(i===12){s=box(-93,-66,0,186,132,5,"#5ea69e",true)+poly([[-69,-45,6],[69,-45,6],[69,45,6],[-69,45,6]],"#153b40","#6ce2c7");for(let n=0;n<3;n++)s+=rack(-44+n*31,-15,6,25,30,35+n*4);s+=label(0,0,58,"SERVICEWATCH");for(const [x,y,n] of [[-100,-64,"DNS"],[84,-64,"TLS"],[-100,45,"WEB"],[84,45,"EXPOSURE"]])s+=box(x,y,0,20,20,9,"#6ce2c7",true)+cable([x+10,y+10,9],[0,0,8])+label(x+10,y+10,19,n);s+=label(0,64,0,t.art[1])}
    else if(i===13){for(let j=0;j<3;j++){let x=-95+j*70;s+=box(x,-14,0,54,45,16,"#6ce2c7",true)+board(x+7,-7,16,40,30)+label(x+27,36,0,["WEB","CVE","COMPARE"][j])+cable([0,-58,2],[x+27,-14,2])}s+=box(-11,-68,0,22,18,7,"#6ce2c7",true)}
    else if(i===14){for(let j=0;j<3;j++)s+=box(-74,-49,j*8,148,98,5,"#6ce2c7",true);s+=board(-59,-39,21,114,74)+screen(-35,-29,25,70,37)+label(0,48,1,t.art[2])}
    else if(i===15){s=box(-63,-40,0,126,80,7,"#6ce2c7",true)+rack(-44,-19,7,32,31,34)+rack(12,-19,7,32,31,34)+cable([-12,-3,14],[12,-3,14])+label(0,52,0,t.art[3])}
    else if(i===16){for(let j=0;j<3;j++)s+=board(-90+j*66,-18,0,51,42,4);s+=label(0,43,0,t.art[4])}
    else{s=box(-62,-42,0,124,84,7,"#457b77",true)+box(-32,-22,7,64,44,12,"#6ce2c7",true)+box(-10,-10,19,20,20,12,"#6ce2c7",true)+label(0,0,43,t.art[5])}
    return s;
  }
  function continuationSVG(i){const d=i===17?"M260 0V126":"M260 0V270";return '<svg viewBox="0 0 520 270" aria-hidden="true" focusable="false"><path d="'+d+'" stroke="#457b77" fill="none"/><path class="ei-packet" d="'+d+'" stroke="#6ce2c7" stroke-width="2" fill="none"/>'+plinth()+nextArt(i)+'</svg>'}
  function sceneLayer(i){return '<g class="ei-surface">'+plinth()+(i<11?objects(i):nextArt(i))+'</g><path class="ei-ring" d="M260 32 464 129 260 226 56 129Z" stroke="#6ce2c7" stroke-dasharray="3 7" fill="none"/><text x="260" y="245" text-anchor="middle">'+stepFor(i)+' / '+esc(sceneFor(i).toUpperCase())+'</text>'}
  function mobileScene(i){return '<svg viewBox="0 0 520 270" aria-hidden="true" focusable="false"><path d="M260 0V270" stroke="#315c5c" stroke-width="4" fill="none"/><path class="ei-packet" d="M260 0V270" stroke="#6ce2c7" stroke-width="2" fill="none"/><g class="ei-layer active" data-ei-mobile-layer="'+i+'">'+sceneLayer(i)+'</g></svg>'}
  const root=document.createElement("section");root.id="engineering-index";root.className="wrap";
  root.innerHTML='<div class="ei-heading"><div><div class="ei-tag ei-tagline"></div><h1></h1><p class="ei-intro"></p><a class="ei-action ei-explore" href="#engineering-products"></a><a class="ei-action secondary ei-more" href="#exposure-snapshot"></a></div><div class="ei-hero-art"></div></div><div id="engineering-products" class="ei-toolbar"><div class="ei-filters" role="group"></div><div class="ei-currency" role="group"></div></div><div class="ei-mobile-nav"><p class="ei-mobile-active" aria-hidden="true"></p><button type="button" class="ei-mobile-play" aria-pressed="false"></button><a class="ei-mobile-sw" href="#servicewatch-product"></a></div><p class="ei-count" role="status"></p><div class="ei-layout"><div class="ei-items"></div><aside class="ei-stage"><div class="ei-stage-top"><div><div class="ei-tag ei-stage-label"></div><h3></h3></div><button type="button" class="ei-play" aria-pressed="false"></button></div><div class="ei-screen"><svg viewBox="0 0 520 520" aria-hidden="true" focusable="false"><defs><linearGradient id="eiFade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="black"/><stop offset=".13" stop-color="white"/><stop offset=".87" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="eiMask"><rect width="520" height="520" fill="url(#eiFade)"/></mask></defs><g mask="url(#eiMask)"><g class="ei-camera"></g></g><path d="M16 40V18H38M482 18H504V40M16 480V502H38M482 480V502H504" fill="none" stroke="#48716f"/></svg></div><div class="ei-stage-foot"><div class="ei-steps"></div><span class="ei-tag ei-stage-count"></span></div><p class="ei-caption"></p></aside></div>';
  const q=s=>root.querySelector(s),qa=s=>Array.from(root.querySelectorAll(s));
  const pad=i=>String(i+1).padStart(2,"0");
  // Preserve the approved Motion Edition's vertical connection and reference outline.
  const heroConnection = "M260 0V47M260 209V270";
  const heroDrawing = box(-95,-62,0,190,124,20,"#5ea69e",true)+box(-70,-46,20,140,92,18,"#6ce2c7",true)+box(-44,-32,38,88,64,35,"#6ce2c7",true)+label(0,0,84,"ENGINEERING INDEX")+label(0,34,39,"11 RESOURCES");
  q(".ei-hero-art").innerHTML='<svg viewBox="0 0 520 270" aria-hidden="true" focusable="false"><path class="ei-hero-connection" d="'+heroConnection+'" stroke="#457b77" fill="none"/><path class="ei-packet ei-hero-pulse" d="'+heroConnection+'" stroke="#6ce2c7" stroke-width="2" fill="none"/>'+plinth()+heroDrawing+'<path class="ei-hero-outline" d="M260 32 464 129 260 226 56 129Z" stroke="#6ce2c7" stroke-width="1" stroke-dasharray="3 6" fill="none" opacity=".7"/></svg>';
  q(".ei-filters").innerHTML=keys.map(k=>'<button type="button" data-ei-filter="'+k+'"></button>').join("");
  q(".ei-currency").innerHTML=["USD","EUR","RON"].map(k=>'<button type="button" data-ei-currency="'+k+'">'+k+'</button>').join("");
  q(".ei-items").innerHTML=entries.map(e=>'<article class="ei-row" id="ei-product-'+e.i+'" data-ei-row="'+e.i+'"><div class="ei-entry"><span class="ei-num">'+pad(e.i)+'</span><div><div class="ei-title"><h2></h2><span class="ei-price"></span></div><p class="ei-description"></p><p class="ei-format ei-caption"></p><details class="ei-details"><summary></summary><div class="ei-details-body"><h3 class="ei-delivery-title"></h3><ul class="ei-deliverables"></ul><h3 class="ei-scope-title"></h3><p class="ei-scope"></p><div class="ei-framework"></div><p class="ei-checkout-note"></p><a class="ei-link ei-purchase"></a><p class="ei-price-note"></p></div></details></div></div><div class="ei-mobile-scene"></div></article>').join("");

  // Owner-approved one-time price previews; this cannot create or authorize checkout.
  const editionPrices = [[{"eur":29,"ron":149,"usd":33},{"ron":536,"usd":119,"eur":107},{"ron":1571,"usd":349,"eur":314}],[{"eur":35,"ron":179,"usd":39},{"ron":536,"usd":119,"eur":107},{"ron":1571,"usd":349,"eur":314}],[{"eur":35,"ron":179,"usd":39},{"ron":536,"usd":119,"eur":107},{"ron":1571,"usd":349,"eur":314}],[{"eur":25,"ron":129,"usd":29},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":25,"ron":129,"usd":29},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":25,"ron":129,"usd":29},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":39,"ron":199,"usd":45},{"ron":671,"usd":149,"eur":134},{"ron":1796,"usd":399,"eur":359}],[{"eur":35,"ron":179,"usd":39},{"ron":581,"usd":129,"eur":116},{"ron":1706,"usd":379,"eur":341}],[{"eur":29,"ron":149,"usd":33},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":25,"ron":129,"usd":29},{"ron":401,"usd":89,"eur":80},{"ron":1256,"usd":279,"eur":251}],[{"eur":17,"ron":89,"usd":19},{"ron":356,"usd":79,"eur":71},{"ron":1121,"usd":249,"eur":224}]];
  const editionWords = {
    en:{heading:"Compare editions",note:"One-time price previews · English-language packages · Romania / EU business customers. Upgraded edition launch pending; tax and invoicing subject to confirmation.",essential:"PDF guides + editable workbooks",professional:"Essential + interactive app, evidence validation, reports, project save/resume and Git bundle",business:"Professional + multiple client workspaces and custom-branded reports",ask:"Ask about editions"},
    ro:{heading:"Compară edițiile",note:"Prețuri unice orientative · Pachete în limba engleză · Clienți business din România / UE. Lansarea edițiilor extinse este în așteptare; TVA și facturarea trebuie confirmate.",essential:"Ghiduri PDF și registre editabile",professional:"Essential + aplicație interactivă, validarea dovezilor, rapoarte, salvarea proiectelor și arhivă Git",business:"Professional + spații pentru mai mulți clienți și rapoarte personalizate",ask:"Întreabă despre ediții"},
    fr:{heading:"Comparer les éditions",note:"Prix indicatifs uniques · Contenu en anglais · Clients professionnels Roumanie / UE. Lancement des éditions avancées en attente ; fiscalité et facturation à confirmer.",essential:"Guides PDF et classeurs modifiables",professional:"Essential + application interactive, validation des preuves, rapports, sauvegarde des projets et archive Git",business:"Professional + espaces multiclients et rapports personnalisés",ask:"Se renseigner sur les éditions"}
  };
  const editionLabels=["Essential","Professional","Business"];
  const editionCompare=document.createElement("details");
  editionCompare.className="ei-edition-compare";
  editionCompare.innerHTML='<summary></summary><dl></dl>';
  const editionNotice=document.createElement("p");editionNotice.className="ei-edition-notice";
  q(".ei-toolbar").after(editionNotice,editionCompare);
  entries.forEach(e=>{
    const r=q('[data-ei-row="'+e.i+'"]'), price=r.querySelector(".ei-price");
    price.hidden=true;
    const editions=document.createElement("div");
    editions.className="ei-edition-grid";
    editions.innerHTML=editionLabels.map((label,i)=>'<div class="ei-edition" data-edition="'+label.toLowerCase()+'"><span>'+label+'</span><strong></strong></div>').join("");
    const ask=document.createElement("a"); ask.className="ei-edition-enquire"; ask.href="contact.html";
    r.querySelector(".ei-format").after(editions,ask);
  });
  function syncEditions(code, currency) {
    const w=editionWords[code]||editionWords.en;
    const c=["USD","EUR","RON"].includes(currency)?currency:"USD";
    const format=v=>c==="EUR"?"€"+v:c==="RON"?v+" RON":"$"+v;
    editionCompare.querySelector("summary").textContent=w.heading;
    editionCompare.querySelector("dl").replaceChildren(...editionLabels.flatMap(label=>{
      const dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=label;dd.textContent=w[label.toLowerCase()];return [dt,dd];
    }));
    editionNotice.textContent=w.note;
    entries.forEach(e=>{
      const r=q('[data-ei-row="'+e.i+'"]');
      r.querySelectorAll(".ei-edition strong").forEach((el,i)=>{el.textContent=format(editionPrices[e.i][i][c.toLowerCase()]);el.setAttribute("data-currency",c);});
      const a=r.querySelector(".ei-edition-enquire");a.textContent=w.ask+" ↗";a.href="contact.html?lang="+encodeURIComponent(code);
    });
  }

  q(".ei-items").insertAdjacentHTML("beforeend",'<section class="ei-continuation" id="terminal-scene" data-ei-ending="11"><div class="ei-cont-copy"><div class="ei-tag" data-ei-copy="index"></div><h2 class="ei-out-title" data-ei-pair="terminal"></h2><p data-ei-copy="intro"></p><div class="ei-actions"><a class="ei-action" href="#servicewatch-product" data-ei-copy="explore"></a><a class="ei-action secondary" href="#exposure-snapshot" data-ei-copy="free"></a></div></div><div class="ei-mobile-connection" data-ei-art="11"></div></section><section class="ei-continuation ei-sw-feature" id="servicewatch" data-ei-ending="12"><div class="ei-cont-copy"><div class="ei-tag" data-ei-copy="connected"></div><div class="ei-sw-slot"></div><p class="ei-caption" data-ei-copy="illustrative"></p></div><div class="ei-mobile-connection" data-ei-art="12"></div></section>');
  root.insertAdjacentHTML("beforeend",'<div class="ei-outcome"><section class="ei-outcome-row" id="free-checks"><div class="ei-outcome-copy"><div class="ei-tag" data-ei-copy="freeTag"></div><h2 class="ei-out-title" data-ei-copy="freeTitle"></h2><div class="ei-free-slot"></div></div><div class="ei-outcome-art" data-ei-art="13"></div></section><section class="ei-outcome-row" id="sample-evidence"><div class="ei-outcome-copy"><div class="ei-tag" data-ei-copy="sampleTag"></div><h2 class="ei-out-title" data-ei-copy="sampleTitle"></h2><div class="ei-sample-slot"></div></div><div class="ei-outcome-art" data-ei-art="14"></div></section><section class="ei-outcome-row ei-assessment" id="scoped-assessment"><div class="ei-outcome-copy"><div class="ei-tag" data-ei-copy="assessmentTag"></div><h2 class="ei-out-title" data-ei-copy="assessmentTitle"></h2><div class="ei-assessment-slot"></div></div><div class="ei-outcome-art" data-ei-art="15"></div></section><section class="ei-outcome-row" id="buyer-information"><div class="ei-outcome-copy"><div class="ei-tag" data-ei-copy="buyerTag"></div><h2 class="ei-out-title" data-ei-copy="buyerTitle"></h2><div class="ei-faq"></div></div><div class="ei-outcome-art" data-ei-art="16"></div></section><section class="ei-outcome-row ei-closing" id="final-node"><div class="ei-outcome-copy"><div class="ei-tag" data-ei-copy="endTag"></div><h2 class="ei-out-title" data-ei-pair="end"></h2><p data-ei-copy="endCopy"></p><div class="ei-actions"><a class="ei-action" href="#servicewatch-product" data-ei-copy="explore"></a><a class="ei-action secondary" href="#engineering-products" data-ei-copy="browse"></a></div><p><a href="#exposure-snapshot" data-ei-copy="free"></a> · <a class="ei-discuss" href="contact.html" data-ei-copy="discuss"></a></p><div class="ei-resources-slot"></div></div><div class="ei-outcome-art" data-ei-art="17"></div></section></div>');
  store.before(root);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)"),compact=matchMedia("(max-width:850px)");
  const playButtons=()=>qa(".ei-play,.ei-mobile-play");
  let lastActive=-1;
  const motionObserver=typeof IntersectionObserver==="function"?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("ei-in-view",e.isIntersecting)),{rootMargin:"100px 0px"}):null;
  function observeMotion(){qa(".ei-hero-art,.ei-stage,.ei-mobile-scene,.ei-mobile-connection,.ei-outcome-art").forEach(el=>{if(motionObserver)motionObserver.observe(el);else el.classList.add("ei-in-view")})}
  let filter="all",shown=[],cameraY=126,targetY=126,frame=0,playFrame=0,running=false,lastTime=0,playPosition=0,previousLanguage="",queued=false;
  const spacing=258, row=e=>q(e.i<11?'[data-ei-row="'+e.i+'"]':'[data-ei-ending="'+e.i+'"]');
  function stop(){running=false;document.documentElement.classList.remove("ei-autoplay");cancelAnimationFrame(playFrame);playButtons().forEach(b=>{b.textContent=lang().play+" ▷";b.setAttribute("aria-pressed","false")})}
  // The assistant dock deliberately scrolls the body on phones; the document
  // has zero scroll range there. Resolve the actual scroll root every time.
  function mobileScroller(){
    const doc=document.scrollingElement||document.documentElement;
    for(let el=root.parentElement;el;el=el.parentElement){
      if(el===doc)break;
      if(/^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+1)return el;
    }
    return doc;
  }
  function mobileViewport(){
    const scroller=mobileScroller(),doc=document.scrollingElement||document.documentElement,visual=window.visualViewport;
    const rect=scroller===doc?null:scroller.getBoundingClientRect(),top=Math.max(visual?.offsetTop||0,rect?.top||0);
    const bottom=Math.max(top+1,Math.min((visual?.offsetTop||0)+(visual?.height||innerHeight),rect?rect.top+scroller.clientHeight:innerHeight));
    return {scroller,top,bottom,height:bottom-top};
  }
  function scrollMobileTo(top){
    const scroller=mobileScroller(),max=Math.max(0,scroller.scrollHeight-scroller.clientHeight);
    scroller.scrollTop=Math.max(0,Math.min(max,top));queueFocus();
  }
  function jump(e){stop();if(compact.matches){
    const view=mobileViewport(),stage=q(".ei-stage").getBoundingClientRect(),r=row(e).getBoundingClientRect();
    const available=Math.max(64,view.height-stage.height),anchor=view.top+Math.min(stage.height,view.height-64)+available/2;
    scrollMobileTo(view.scroller.scrollTop+r.top+Math.min(r.height/2,available/2)-anchor);
  }else row(e).scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"center"})}
  function world(){
    shown=entries.filter(e=>!row(e).hidden).concat(endings);const end=(shown.length-1)*spacing+335,d="M260 -65 V"+end;
    q(".ei-camera").innerHTML='<path d="'+d+'" stroke="#315c5c" stroke-width="4" fill="none"/><path class="ei-packet" d="'+d+'" stroke="#6ce2c7" stroke-width="2" fill="none"/>'+shown.map((e,j)=>'<g transform="translate(0 '+j*spacing+')"><g class="ei-layer" data-ei-layer="'+e.i+'">'+sceneLayer(e.i)+'</g></g>').join("");
    q(".ei-steps").innerHTML=shown.map(e=>'<button type="button" data-ei-jump="'+e.i+'" aria-label="'+esc(e.i<11?e.source.querySelector(".product-title").textContent:sceneFor(e.i))+'">'+stepFor(e.i)+'</button>').join("");
    qa("[data-ei-jump]").forEach(b=>b.addEventListener("click",()=>jump([...entries,...endings][+b.dataset.eiJump])));
    focus();if(frame)cancelAnimationFrame(frame);frame=0;cameraY=targetY;draw();
  }
  function draw(){frame=0;cameraY=reduced.matches?targetY:cameraY+(targetY-cameraY)*.18;if(Math.abs(cameraY-targetY)<.12)cameraY=targetY;q(".ei-camera").setAttribute("transform","translate(0 "+cameraY.toFixed(2)+")");if(cameraY!==targetY)frame=requestAnimationFrame(draw)}
  // One continuous cinematic timeline on both layouts. The mobile anchor
  // is the readable area below the sticky SVG stage in the actual scroll root.
  function mobileAnchor(){
    const view=mobileViewport(),stage=q(".ei-stage").getBoundingClientRect();
    const start=stage.top<=view.top+2?Math.min(view.bottom-48,Math.max(view.top,stage.bottom)):view.top;
    return start+(view.bottom-start)*.5;
  }
  function timelineIndex(anchor,centers){
    if(centers.length<2||anchor<=centers[0])return 0;
    let p=0;while(p<centers.length-1&&centers[p+1]<anchor)p++;
    return p+(p<centers.length-1?Math.max(0,Math.min(1,(anchor-centers[p])/Math.max(1,centers[p+1]-centers[p]))):0);
  }
  function focus(){
    if(!shown.length||!root.getClientRects().length)return;
    const rects=shown.map(e=>row(e).getBoundingClientRect());
    if(!rects.some(r=>r.height>0))return;
    const centers=rects.map(r=>r.top+r.height/2);
    let idx=timelineIndex(compact.matches?mobileAnchor():Math.max(230,innerHeight*.53),centers);
    // Reduced motion removes continuous movement on phones but retains scene identity.
    if(compact.matches&&reduced.matches)idx=Math.round(idx);
    const active=shown[Math.min(shown.length-1,Math.round(idx))];
    targetY=126-idx*spacing;
    const hp=reduced.matches?0:Math.min(1,Math.max(0,(compact.matches?mobileScroller().scrollTop:scrollY)/600));
    q(".ei-hero-art").style.setProperty("--ei-hero-y",hp*24+"px");
    q(".ei-hero-art").style.setProperty("--ei-hero-scale",1+hp*.09);
    const sceneChanged=lastActive!==active.i;
    if(sceneChanged){lastActive=active.i;[...entries,...endings].forEach(e=>row(e).classList.toggle("active",e===active));q(".ei-mobile-active").textContent=stepFor(active.i)+" / "+sceneFor(active.i)}
    qa("[data-ei-layer]").forEach(e=>e.classList.toggle("active",+e.dataset.eiLayer===active.i));
    qa("[data-ei-jump]").forEach(b=>b.setAttribute("aria-current",String(+b.dataset.eiJump===active.i)));
    if(compact.matches&&sceneChanged){const rail=q(".ei-steps"),step=rail.querySelector('[aria-current="true"]');if(step){const a=rail.getBoundingClientRect(),b=step.getBoundingClientRect();if(b.left<a.left)rail.scrollLeft-=a.left-b.left;else if(b.right>a.right)rail.scrollLeft+=b.right-a.right}}
    const title=sceneFor(active.i),count=active.i<11?pad(active.i)+" / 11":active.i===11?outcomeLang().end:outcomeLang().pilot;
    if(q(".ei-stage h3").textContent!==title)q(".ei-stage h3").textContent=title;
    if(q(".ei-stage-count").textContent!==count)q(".ei-stage-count").textContent=count;
    if(!frame&&cameraY!==targetY)frame=requestAnimationFrame(draw);
  }
  function syncOutcome(){
    const t=outcomeLang(),code=document.documentElement.lang;
    qa("[data-ei-copy]").forEach(el=>el.textContent=t[el.dataset.eiCopy]);
    q('[data-ei-pair="terminal"]').innerHTML=esc(t.from)+"<br><em>"+esc(t.to)+"</em>";
    q('[data-ei-pair="end"]').innerHTML=esc(t.endTitle)+" <em>"+esc(t.endEm)+"</em>";
    qa("[data-ei-art]").forEach(el=>{const i=+el.dataset.eiArt;el.innerHTML=i===11||i===12?mobileScene(i):continuationSVG(i)});
    const faq=q(".ei-faq"),old=Array.from(faq.querySelectorAll("details"),x=>x.open);
    faq.replaceChildren(...t.faq.map(([title,body],i)=>{const d=document.createElement("details"),s=document.createElement("summary"),p=document.createElement("p");s.textContent=title;p.textContent=body;d.open=!!old[i];d.append(s,p);return d}));
    q(".ei-discuss").href="contact.html?lang="+encodeURIComponent(code);
    const sub=q(".ei-sw-sub"),method=q(".ei-sw-method");
    if(sub)sub.textContent=t.swSub;
    if(method)method.replaceChildren(...t.method.map(x=>{const el=document.createElement("span");el.textContent=x;return el}));
  }
  function sync(){
    const t=lang(),j=journeyLang(),code=document.documentElement.lang,changed=code!==previousLanguage;previousLanguage=code;
    if(changed){stop();q(".ei-tagline").textContent=t.tag;q(".ei-heading h1").innerHTML=esc(t.heading[0])+"<br><em>"+esc(t.heading[1])+"</em>";q(".ei-intro").textContent=t.intro;q(".ei-explore").textContent=t.explore+" ↓";q(".ei-more").textContent=t.more+" ↓";q(".ei-stage-label").textContent=t.stage;q(".ei-caption").textContent=t.hint;q(".ei-filters").setAttribute("aria-label",t.filter);q(".ei-currency").setAttribute("aria-label",t.currency);qa("[data-ei-filter]").forEach((b,i)=>b.textContent=t.categories[i])}
    const pricing=archive.querySelector('#store-currency-picker button[aria-pressed="true"]');
    syncEditions(code,pricing?.textContent);
    qa("[data-ei-currency]").forEach(b=>{b.disabled=!pricing;b.setAttribute("aria-pressed",String(!!pricing&&b.textContent===pricing.textContent))});
    entries.forEach(e=>{
      const r=row(e),s=e.source;
      r.querySelector("h2").textContent=s.querySelector(".product-title").textContent;
      r.querySelector(".ei-price").textContent=s.querySelector(".price").textContent;
      r.querySelector(".ei-description").textContent=s.querySelector(".desc").textContent;
      r.querySelector(".ei-format").textContent=s.querySelector(".status")?.textContent||j.format;
      r.querySelector(".ei-details summary").textContent=j.details;
      r.querySelector(".ei-delivery-title").textContent=t.deliver;
      r.querySelector(".ei-scope-title").textContent=t.scope;
      const list=r.querySelector(".ei-deliverables");list.setAttribute("aria-label",t.deliver);list.replaceChildren(...Array.from(s.querySelectorAll(".features li")).map(x=>{const li=document.createElement("li");li.textContent=x.textContent;return li}));
      r.querySelector(".ei-scope").textContent=j.scope[e.i];
      const framework=r.querySelector(".ei-framework"),notice=s.querySelector(".notice");
      const chips=notice?Array.from(notice.querySelectorAll(".framework-chip"),x=>x.textContent):[];
      framework.textContent=chips.length?j.framework+": "+chips.join(" · "):notice?.textContent||"";
      const note=s.querySelector(".checkout-note");
      r.querySelector(".ei-checkout-note").textContent=note?.textContent||"";
      const link=r.querySelector(".ei-link"),p=purchase(e);
      link.href=p.href;link.textContent=(p.live?j.buy:j.ask)+" ↗";
      link.classList.toggle("ei-contact",!p.live);
      r.querySelector(".ei-price-note").textContent=p.live?j.priceNote:"";
      if(changed)r.querySelector(".ei-mobile-scene").innerHTML=mobileScene(e.i);
    });
    if(changed){lastActive=-1;q(".ei-mobile-sw").textContent=outcomeLang().explore+" ↓";syncOutcome();world();observeMotion()}
  }
  function applyFilter(){stop();entries.forEach(e=>row(e).hidden=filter!=="all"&&e.category!==filter);qa("[data-ei-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.eiFilter===filter)));q(".ei-count").textContent=entries.filter(e=>!row(e).hidden).length+" / 11 "+lang().listed;world()}
  qa("[data-ei-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.eiFilter;applyFilter()}));
  qa("[data-ei-currency]").forEach(b=>b.addEventListener("click",()=>{Array.from(archive.querySelectorAll("#store-currency-picker button")).find(x=>x.textContent===b.textContent)?.click();sync()}));
  function playbackBounds(){
    if(compact.matches){const view=mobileViewport();return {scroller:view.scroller,bottom:view.bottom,top:view.top,height:view.height}}
    const scroller=document.scrollingElement||document.documentElement;
    return {scroller,bottom:innerHeight,top:0,height:innerHeight};
  }
  function play(t){
    if(!running)return;
    const dt=lastTime?Math.min(50,Math.max(1,t-lastTime)):16;lastTime=t;
    const view=playbackBounds(),scroller=view.scroller,y=scroller.scrollTop;
    const end=Math.min(scroller.scrollHeight-scroller.clientHeight,row(shown.at(-1)).getBoundingClientRect().bottom+y-(view.top+view.height*.56));
    if(y>=end-2){stop();return}
    playPosition=Math.max(y,playPosition)+dt*.19;
    const next=Math.min(end,Math.max(y+1,Math.round(playPosition)));
    scroller.scrollTop=next;if(compact.matches)queueFocus();
    playFrame=requestAnimationFrame(play);
  }
  playButtons().forEach(button=>button.addEventListener("click",()=>{
    if(running){stop();return}
    if(reduced.matches||!shown.length)return;
    const view=playbackBounds(),scroller=view.scroller,y=scroller.scrollTop;
    const end=row(shown.at(-1)).getBoundingClientRect().bottom+y-(view.top+view.height*.56);
    if(y>=end-3){const top=row(shown[0]).getBoundingClientRect().top+y-160;if(compact.matches)scrollMobileTo(top);else window.scrollTo({top,behavior:"auto"})}
    running=true;document.documentElement.classList.add("ei-autoplay");lastTime=0;playPosition=scroller.scrollTop;
    playButtons().forEach(b=>{b.textContent=lang().pause+" Ⅱ";b.setAttribute("aria-pressed","true")});playFrame=requestAnimationFrame(play)
  }));
  ["wheel","touchstart","keydown"].forEach(event=>addEventListener(event,ev=>{if(ev.target instanceof Element&&ev.target.closest(".ei-play,.ei-mobile-play"))return;stop()},{passive:true}));
  reduced.addEventListener("change",()=>{stop();playButtons().forEach(b=>b.disabled=reduced.matches);focus();if(reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;cameraY=targetY;draw()}});
  playButtons().forEach(b=>b.disabled=reduced.matches);
  // The desktop viewport is the source of truth. Responsive CSS scales the
  // entire 520×520 composition; no mobile crop, replacement or distortion.
  function stageViewport(){q(".ei-screen svg").setAttribute("viewBox","0 0 520 520")}
  compact.addEventListener("change",()=>{stop();lastActive=-1;stageViewport();world();focus()});
  let scrollQueued=false;
  function queueFocus(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(()=>{scrollQueued=false;focus()})}}
  // Capturing element scroll events handles the body dock, document and
  // orientation-dependent scroll roots without polling or scroll hijacking.
  window.addEventListener("scroll",queueFocus,{passive:true});
  document.addEventListener("scroll",queueFocus,{passive:true,capture:true});
  document.body.addEventListener("scroll",queueFocus,{passive:true});
  window.addEventListener("resize",queueFocus);
  window.addEventListener("pageshow",queueFocus);
  if(window.visualViewport){visualViewport.addEventListener("scroll",queueFocus,{passive:true});visualViewport.addEventListener("resize",queueFocus,{passive:true})}
  if(typeof ResizeObserver==="function"){const observer=new ResizeObserver(queueFocus);[document.body,q(".ei-items"),q(".ei-stage")].forEach(el=>observer.observe(el))}
  if(typeof IntersectionObserver==="function"){const observer=new IntersectionObserver(()=>{if(compact.matches)queueFocus()},{threshold:[0,.25,.5,.75,1]});[...entries,...endings].forEach(e=>observer.observe(row(e)))}
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;const old=previousLanguage;sync();if(old!==previousLanguage)applyFilter()})}};
  const observer=new MutationObserver(schedule);observer.observe(archive,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden","href","aria-pressed"]});observer.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  // Preserve old deep links without requiring a second visible catalogue.
  function openLegacyProduct(){
    let id;try{id=decodeURIComponent(location.hash.slice(1))}catch(_){return}
    if(id===archive.id){
      requestAnimationFrame(()=>q("#engineering-products").scrollIntoView({block:"start",behavior:"auto"}));return;
    }
    const e=entries.find(x=>x.id===id||"ei-product-"+x.i===id);
    if(!e)return;
    if(row(e).hidden){filter="all";applyFilter()}
    row(e).querySelector(".ei-details").open=true;
    requestAnimationFrame(()=>{if(compact.matches)jump(e);else row(e).scrollIntoView({block:"start",behavior:"auto"});focus()});
  }
  qa(".ei-details").forEach(d=>d.addEventListener("toggle",()=>{
    if(d.open){stop();qa(".ei-details").forEach(other=>{if(other!==d)other.open=false})}
    focus();
  }));
  entries.forEach(e=>row(e).querySelector(".ei-link").addEventListener("click",ev=>{
    stop();const p=purchase(e),link=ev.currentTarget;link.href=p.href;
  }));
  sync();applyFilter();
  // Move the existing translated content and real links, not duplicates or simulated purchases.
  const movable=[["servicewatch-product",".ei-sw-slot"],["exposure-snapshot",".ei-free-slot"],["network-security-assessment-sample",".ei-sample-slot"],["advanced-validation-product",".ei-assessment-slot"]];
  if(movable.some(([id])=>!document.getElementById(id)))throw new Error("Missing connected outcome source");
  movable.forEach(([id,slot])=>q(slot).append(document.getElementById(id)));
  const sw=q("#servicewatch-product"),sub=document.createElement("div"),method=document.createElement("div");
  sub.className="ei-sw-sub";method.className="ei-sw-method";sw.querySelector("h3").after(sub);sw.querySelector(".offer-outcome").before(method);
  q("#free-tools").open=true;
  q("#network-security-assessment-sample").open=true;
  const resources=store.querySelector(".resource-guide-link");if(resources)q(".ei-resources-slot").append(resources);
  syncOutcome();observeMotion();
  // Keep the original localized data and pricing/checkout selectors intact, but
  // remove the duplicate catalogue from layout and accessibility navigation.
  archive.classList.add("ei-source");
  store.classList.add("ei-source-store");
  document.body.classList.add("ei-connected-outcome");
  hero.classList.add("ei-replaced");
  root.dataset.eiReady="true";
  document.documentElement.classList.remove("ei-loading");
  stageViewport();lastActive=-1;focus();if(frame)cancelAnimationFrame(frame);frame=0;cameraY=targetY;draw();queueFocus();
  addEventListener("hashchange",openLegacyProduct);
  openLegacyProduct();
})();
