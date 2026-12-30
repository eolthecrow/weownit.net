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
  q(".ei-items").innerHTML=entries.map(e=>'<article class="ei-row" id="ei-product-'+e.i+'" data-ei-row="'+e.i+'"><div class="ei-entry"><span class="ei-num">'+pad(e.i)+'</span><div><div class="ei-title"><h2></h2><span class="ei-price"></span></div><p class="ei-description"></p><p class="ei-audience"></p><p class="ei-format ei-caption"></p><details class="ei-details"><summary></summary><div class="ei-details-body"><p class="ei-checkout-note"></p><a class="ei-link ei-purchase"></a><p class="ei-price-note"></p></div></details></div></div><div class="ei-mobile-scene"></div></article>').join("");

  // Owner-approved one-time price previews; this cannot create or authorize checkout.
  const editionPrices = [[{"eur":29,"ron":149,"usd":33},{"ron":536,"usd":119,"eur":107},{"ron":1571,"usd":349,"eur":314}],[{"eur":35,"ron":179,"usd":39},{"ron":536,"usd":119,"eur":107},{"ron":1571,"usd":349,"eur":314}],[{"eur":35,"ron":179,"usd":39},{"ron":536,"usd":119,"eur":107},{"ron":1571,"usd":349,"eur":314}],[{"eur":25,"ron":129,"usd":29},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":25,"ron":129,"usd":29},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":25,"ron":129,"usd":29},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":39,"ron":199,"usd":45},{"ron":671,"usd":149,"eur":134},{"ron":1796,"usd":399,"eur":359}],[{"eur":35,"ron":179,"usd":39},{"ron":581,"usd":129,"eur":116},{"ron":1706,"usd":379,"eur":341}],[{"eur":29,"ron":149,"usd":33},{"ron":446,"usd":99,"eur":89},{"ron":1346,"usd":299,"eur":269}],[{"eur":25,"ron":129,"usd":29},{"ron":401,"usd":89,"eur":80},{"ron":1256,"usd":279,"eur":251}],[{"eur":17,"ron":89,"usd":19},{"ron":356,"usd":79,"eur":71},{"ron":1121,"usd":249,"eur":224}]];
  const editionWords = {
    en:{heading:"Compare editions",note:"One-time price previews · English-language packages · Romania / EU business customers. Upgraded edition launch pending; tax and invoicing subject to confirmation.",essential:"PDF guides + editable workbooks",professional:"Essential + interactive app, evidence validation, reports, project save/resume and Git bundle",business:"Professional + multiple client workspaces and custom-branded reports",ask:"Ask about editions"},
    ro:{heading:"Compară edițiile",note:"Prețuri unice orientative · Pachete în limba engleză · Clienți business din România / UE. Lansarea edițiilor extinse este în așteptare; TVA și facturarea trebuie confirmate.",essential:"Ghiduri PDF și registre editabile",professional:"Essential + aplicație interactivă, validarea dovezilor, rapoarte, salvarea proiectelor și arhivă Git",business:"Professional + spații pentru mai mulți clienți și rapoarte personalizate",ask:"Întreabă despre ediții"},
    fr:{heading:"Comparer les éditions",note:"Prix indicatifs uniques · Contenu en anglais · Clients professionnels Roumanie / UE. Lancement des éditions avancées en attente ; fiscalité et facturation à confirmer.",essential:"Guides PDF et classeurs modifiables",professional:"Essential + application interactive, validation des preuves, rapports, sauvegarde des projets et archive Git",business:"Professional + espaces multiclients et rapports personnalisés",ask:"Se renseigner sur les éditions"}
  };
  const editionLabels=["Essential","Professional","Business"];
  const selectedEditions=Array(11).fill(0);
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
    editions.setAttribute("role","group");
    editions.innerHTML=editionLabels.map((label,i)=>'<button type="button" class="ei-edition ei-edition-select" data-edition="'+label.toLowerCase()+'" data-edition-index="'+i+'" aria-pressed="false" aria-controls="edition-scope-'+e.i+'"><span>'+label+'</span><strong></strong><small class="ei-edition-hint"></small></button>').join("");
    const details=r.querySelector(".ei-details");
    details.id="edition-scope-"+e.i;
    const body=details.querySelector(".ei-details-body");
    const panel=document.createElement("section");panel.className="ei-edition-specific";
    panel.innerHTML='<div class="ei-edition-includes"><p class="ei-edition-plan"></p><h3 class="ei-edition-included-title"></h3><ul class="ei-edition-included-list"></ul><div class="ei-edition-output"><h3></h3><p></p></div><div class="ei-edition-limits"><h3></h3><p class="ei-edition-level-limit"></p><p class="ei-edition-domain-limit"></p></div><details class="ei-coverage-detail"><summary></summary><p class="ei-coverage-summary"></p><ul class="ei-coverage-list"></ul><p class="ei-coverage-framework"></p></details></div>';
    body.prepend(panel);
    const choiceLabel=document.createElement("p");choiceLabel.className="ei-edition-choice-label";
    r.querySelector(".ei-format").after(choiceLabel);
    editions.querySelectorAll("button").forEach(button=>button.addEventListener("click",event=>{
      stop();
      selectedEditions[e.i]=Number(button.dataset.editionIndex);
      renderEdition(e);
      details.open=true;
      if(event.isTrusted&&compact.matches)requestAnimationFrame(()=>{
        const view=mobileViewport(),stage=q(".ei-stage").getBoundingClientRect(),card=editions.getBoundingClientRect(),summary=details.querySelector("summary").getBoundingClientRect();
        const top=Math.max(view.top,Math.min(view.bottom-96,stage.bottom));
        if(card.top<top||summary.bottom>view.bottom-90)scrollMobileTo(view.scroller.scrollTop+card.top-top-10);
      });
    }));
    const ask=document.createElement("a"); ask.className="ei-edition-enquire"; ask.href="contact.html";
    r.querySelector(".ei-edition-choice-label").after(editions);
    details.after(ask);
    function prepareEnquiry(ev){
      if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.defaultPrevented)return;
      const code=document.documentElement.lang;
      const ui=editionUI[code]||editionUI.en;
      window.ReviewHandoff?.prepare(ui.enquire+" "+r.querySelector("h2").textContent+" ("+editionLabels[selectedEditions[e.i]]+").",code);
    }
    ask.addEventListener("click",prepareEnquiry);
    r.querySelector(".ei-purchase").addEventListener("click",ev=>{
      if(!purchase(e).live)prepareEnquiry(ev);
    });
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
      r.querySelector(".ei-edition-enquire").href="contact.html?lang="+encodeURIComponent(code);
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
  // Order follows entries and the approved edition price table.
  const productCopy = {
    en: [
      ["Turn a network security review into a structured, evidence-based assessment. Evaluate controls, prioritize risks and produce a remediation roadmap with clear retest criteria.", "Security auditors, network engineers and consultants"],
      ["Build repeatable network automation workflows with configuration checks, pre- and post-change validation, drift review and compliance evidence. Plan controlled changes before applying them to infrastructure.", "NetDevOps engineers, automation specialists and operations teams"],
      ["Review firewall policies, access controls, NAT, VPNs and administrative security using a vendor-neutral hardening methodology. Record weaknesses, prioritize remediation and define repeatable validation checks.", "Firewall engineers, security consultants and infrastructure teams"],
      ["Assess FortiGate firewall policies, management access, logging, firmware lifecycle and operational hardening. Combine a common firewall baseline with Fortinet-specific procedures and evidence requirements.", "Fortinet administrators and network security engineers"],
      ["Evaluate PAN-OS security policies, management-plane controls, logging and targeted Panorama governance. Document gaps and build an actionable remediation plan for Palo Alto firewall environments.", "Palo Alto administrators, network security engineers and architects"],
      ["Review Check Point Security Gateway, Management and Gaia configuration through structured checks of access policies, administrative controls, logging and operational security. Record findings and plan verification.", "Check Point engineers and security consultants"],
      ["Translate network architecture into clear current- and target-state designs. Evaluate trust boundaries, security zones, segmentation and traffic flows, then document migration and validation decisions.", "Network architects and infrastructure design teams"],
      ["Structure cybersecurity incident response from triage and evidence collection through containment planning, recovery and lessons learned. Keep decisions, actions and notification timelines organized.", "SOC teams, incident responders and security managers"],
      ["Investigate complex infrastructure and connectivity issues using a repeatable diagnostic workflow. Track evidence, timelines and hypotheses, identify likely root causes and document corrective-action validation.", "NOC teams, network engineers and technical support specialists"],
      ["Prepare evidence for a Romanian NIS2 self-assessment. Work through applicable measures, distinguish documented from implemented controls and prioritize gaps in a remediation register.", "IT managers, compliance officers and security leaders"],
      ["Keep a practical reference for security architecture and engineering decisions. Use design review tables, read-only diagnostic guidance, change checklists and worked examples in day-to-day infrastructure work.", "Security architects, senior engineers and technical consultants"]
    ],
    ro: [
      ["Transformă revizuirea securității rețelei într-o evaluare structurată, bazată pe dovezi. Evaluează controalele, prioritizează riscurile și construiește un plan de remediere cu criterii de retestare.", "Auditori de securitate, ingineri de rețea și consultanți"],
      ["Construiește fluxuri repetabile de automatizare cu verificări de configurație, validare înainte și după schimbări, analiza abaterilor și dovezi de conformitate. Planifică schimbările controlate înainte de aplicare.", "Ingineri NetDevOps, specialiști în automatizare și echipe operaționale"],
      ["Revizuiește politicile de firewall, controalele de acces, NAT, VPN și securitatea administrativă printr-o metodologie independentă de furnizor. Documentează punctele slabe, prioritizează remedierea și definește verificări repetabile.", "Ingineri firewall, consultanți de securitate și echipe de infrastructură"],
      ["Evaluează politicile FortiGate, accesul de administrare, jurnalele, ciclul de viață firmware și măsurile operaționale de securizare. Combină controalele generale de firewall cu proceduri și dovezi specifice Fortinet.", "Administratori Fortinet și ingineri de securitate a rețelei"],
      ["Evaluează politicile de securitate PAN-OS, controalele planului de administrare, jurnalele și guvernanța Panorama cu domeniu definit. Documentează lacunele și construiește un plan de remediere pentru infrastructura Palo Alto.", "Administratori Palo Alto, ingineri de securitate și arhitecți"],
      ["Revizuiește configurația Check Point Security Gateway, Management și Gaia prin verificări structurate ale politicilor de acces, controalelor administrative, jurnalelor și securității operaționale. Documentează constatările și planifică verificarea.", "Ingineri Check Point și consultanți de securitate"],
      ["Transformă arhitectura rețelei în proiecte clare de stare curentă și țintă. Evaluează limitele de încredere, zonele de securitate, segmentarea și fluxurile, apoi documentează deciziile de migrare și validare.", "Arhitecți de rețea și echipe de proiectare a infrastructurii"],
      ["Structurează răspunsul la incidente de la triaj și colectarea dovezilor până la planificarea izolării, recuperare și lecții învățate. Organizează deciziile, acțiunile și termenele de notificare.", "Echipe SOC, specialiști în răspuns la incidente și manageri de securitate"],
      ["Investighează probleme complexe de infrastructură și conectivitate printr-un flux de diagnostic repetabil. Urmărește dovezile, cronologia și ipotezele, identifică posibilele cauze și documentează validarea măsurilor corective.", "Echipe NOC, ingineri de rețea și specialiști de suport tehnic"],
      ["Pregătește dovezile pentru autoevaluarea NIS2 în România. Parcurge măsurile aplicabile, diferențiază controalele documentate de cele implementate și prioritizează lacunele într-un registru de remediere.", "Manageri IT, responsabili de conformitate și lideri de securitate"],
      ["Păstrează o referință practică pentru deciziile de arhitectură și inginerie de securitate. Utilizează tabele de revizuire, ghiduri de diagnostic read-only, liste de verificare a schimbărilor și exemple în activitatea curentă.", "Arhitecți de securitate, ingineri seniori și consultanți tehnici"]
    ],
    fr: [
      ["Transformez une revue de sécurité réseau en évaluation structurée, fondée sur des preuves. Évaluez les contrôles, priorisez les risques et établissez un plan de remédiation avec des critères de retest.", "Auditeurs sécurité, ingénieurs réseau et consultants"],
      ["Construisez des workflows d’automatisation reproductibles avec vérification des configurations, validation avant et après changement, analyse des écarts et preuves de conformité. Planifiez les changements avant leur exécution.", "Ingénieurs NetDevOps, spécialistes de l’automatisation et équipes d’exploitation"],
      ["Examinez politiques de pare-feu, contrôles d’accès, NAT, VPN et sécurité administrative avec une méthode indépendante du fournisseur. Documentez les faiblesses, priorisez les corrections et définissez des vérifications reproductibles.", "Ingénieurs pare-feu, consultants sécurité et équipes infrastructure"],
      ["Évaluez les politiques FortiGate, les accès d’administration, les journaux, le cycle de vie du firmware et le durcissement opérationnel. Associez une base de contrôles commune aux procédures et preuves spécifiques à Fortinet.", "Administrateurs Fortinet et ingénieurs sécurité réseau"],
      ["Évaluez les politiques PAN-OS, les contrôles du plan de gestion, les journaux et la gouvernance ciblée de Panorama. Documentez les écarts et préparez un plan de remédiation pour les environnements Palo Alto.", "Administrateurs Palo Alto, ingénieurs sécurité et architectes"],
      ["Examinez les configurations Check Point Security Gateway, Management et Gaia via des contrôles structurés des politiques d’accès, de l’administration, des journaux et de la sécurité opérationnelle. Documentez les constats et planifiez les vérifications.", "Ingénieurs Check Point et consultants sécurité"],
      ["Traduisez l’architecture réseau en conceptions claires de l’état actuel et cible. Évaluez les frontières de confiance, les zones de sécurité, la segmentation et les flux, puis documentez les décisions de migration et de validation.", "Architectes réseau et équipes de conception infrastructure"],
      ["Structurez la réponse aux incidents, du triage et de la collecte des preuves à la planification du confinement, à la reprise et au retour d’expérience. Organisez décisions, actions et délais de notification.", "Équipes SOC, intervenants et responsables de la sécurité"],
      ["Analysez les problèmes complexes d’infrastructure et de connectivité avec une méthode de diagnostic reproductible. Suivez preuves, chronologies et hypothèses, identifiez les causes probables et documentez la validation des corrections.", "Équipes NOC, ingénieurs réseau et spécialistes du support"],
      ["Préparez les preuves pour une autoévaluation NIS2 en Roumanie. Parcourez les mesures applicables, distinguez les contrôles documentés de ceux mis en œuvre et priorisez les écarts dans un registre de remédiation.", "Responsables IT, conformité et sécurité"],
      ["Gardez une référence pratique pour les décisions d’architecture et d’ingénierie de sécurité. Utilisez des tableaux de revue, guides de diagnostic en lecture seule, checklists de changement et exemples dans vos activités quotidiennes.", "Architectes sécurité, ingénieurs seniors et consultants techniques"]
    ]
  };
  const editionContent = {
    en: [
      [["68 checks across ten assessment domains, with PDF workflow and evidence-collection guides.", "Editable assessment, evidence and risk registers; blank report and synthetic completed example."], "Structured evidence checks, reviewer confirmation, likelihood × impact scoring and separate remediation status.", "An assessment report with confirmed findings, pending evidence, risk priorities and remediation actions.", "Review multiple client assessments and produce consistent, separately branded engagement reports.", "An assessment workbook with reviewed controls, evidence references, risk priorities and a remediation register."],
      [["66 checks across 11 automation and compliance domains.", "Editable compliance workbook, blueprint, CI/CD examples and synthetic drift fixtures."], "Compare approved and observed snapshot keys, job outcomes and revisions; flag missing or conflicting evidence.", "A drift and compliance review documenting confirmed matches, reviewed differences and unresolved gaps.", "Manage repeat compliance reviews across client environments and export each client's results.", "A manually completed compliance review showing approved baselines, observed differences and remediation tasks."],
      [["78 control questions covering firewall policy, NAT, VPN, administration and hardening.", "Editable policy, evidence, findings and remediation registers; fictional change-review example."], "Review retired and retained traffic paths separately, match evidence to the change ticket and flag incomplete handoff.", "A firewall review with evidence gaps, findings, remediation and a change-ticket handoff status for human approval.", "Maintain firewall review workspaces for different clients and produce client-branded change and hardening reports.", "A firewall control and policy review, with evidence references, findings and a manual change-review decision."],
      [["108 FortiGate checks with a vendor-specific hardening and evidence guide.", "Editable review and remediation workbook; synthetic HA member comparison cases."], "Compare primary and peer HA records against the same approved cluster, VDOM and revision; detect mismatched or stale evidence.", "A FortiGate review and HA comparison status identifying issues that need reviewer follow-up.", "Organize FortiGate reviews by client and prepare branded reports for separate engagements.", "A FortiGate hardening register, independent HA evidence records and a list of follow-up actions."],
      [["108 checks covering PAN-OS and targeted Panorama review, with hardening and evidence guidance.", "Editable control and evidence workbook plus synthetic deployment comparison cases."], "Link separate commit, push and running-state evidence to the intended deployment scope and flag mismatches.", "A PAN-OS/Panorama review with evidence gaps and deployment comparison status for human review.", "Manage PAN-OS and Panorama review projects by client, with consistent branded deliverables.", "A PAN-OS/Panorama review register with evidence of commit, push and running-state comparisons."],
      [["108 checks for Check Point Gateway and Management with vendor-specific evidence guidance.", "Editable hardening workbook, review register and synthetic policy installation cases."], "Compare publication, installation and observed gateway-policy records against the same approved revision.", "A gateway and management review with policy-installation status and outstanding evidence gaps.", "Keep Check Point security reviews organized per client and export branded engagement reports.", "A Check Point hardening workbook with policy-installation evidence and open remediation actions."],
      [["Design workbook, architecture report templates, eight indexed review topics and a worked example.", "Migration, implementation and validation guides for zones, directional flows and enforcement points."], "Check intended and observed allow/deny paths against separate evidence; export a directional zone matrix.", "A segmentation review with a directional matrix, confirmed outcomes and paths requiring further testing.", "Maintain separate client architecture and segmentation workspaces for repeat design reviews.", "A documented zone and flow design, evidence register and implementation and validation plan."],
      [["40 indexed review items, an incident response plan, quick response guide and tabletop exercise pack.", "Editable operations workbook, evidence review and readiness validation guidance."], "Match incident evidence to scope, UTC time and phase; retain reviewed gaps and recovery acceptance checks.", "An incident review summary documenting evidence, open actions and recovery review status.", "Organize incident preparedness and post-incident reviews by client and produce branded handover reports.", "An incident plan and operating workbook with decisions, evidence and recovery follow-up actions."],
      [["55 indexed diagnostic review items, quick diagnostic playbooks and packet-capture guidance.", "Editable diagnostic workbook, RCA/CAPA guidance, report template and fictional VPN incident example."], "Match diagnostic observations to distinct evidence, check retest records and flag unsupported restoration claims.", "A diagnostic report showing supported findings, conflicting evidence and retests still required.", "Maintain separate client incident-diagnostic workspaces and issue consistent RCA and follow-up reports.", "A diagnostic workbook documenting symptoms, hypotheses, test evidence, RCA and corrective actions."],
      [["English self-assessment guide and editable register for 29 selected Romanian NIS2 measures.", "Manual documentation and implementation scoring, evidence references and remediation records."], "Check separate documentation and implementation references and scores for completeness; retain gaps for human review.", "A readiness review summarizing the selected measures, evidence gaps and actions—not an official compliance score.", "Organize readiness reviews for multiple clients and produce branded reports for management follow-up.", "A completed 29-measure self-assessment register and evidence-based remediation plan for internal review."],
      [["PDF field guide with 34 indexed review topics, practical decision records and a worked example.", "Editable review register for alternatives, trade-offs, verification tests and review triggers."], "Check that design decisions have distinct evidence, alternatives, trade-offs and verification records.", "A design review summary with supported records, pending evidence and next review actions.", "Maintain architecture decision reviews by client and generate consistent branded review summaries.", "A design decision record documenting alternatives, trade-offs, verification tests and review actions."]
    ],
    ro: [
      [["68 de verificări în zece domenii, cu ghiduri PDF pentru evaluare și colectarea dovezilor.", "Registre editabile de evaluare, dovezi și riscuri, model de raport și exemplu fictiv."], "Verificări structurate ale dovezilor, confirmare de către evaluator, scor probabilitate × impact și stare separată a remedierii.", "Raport de evaluare cu constatări confirmate, dovezi restante, priorități de risc și acțiuni de remediere.", "Gestionează evaluări pentru mai mulți clienți și generează rapoarte personalizate pentru fiecare.", "Registru de evaluare cu controale verificate, referințe de dovezi, priorități de risc și acțiuni de remediere."],
      [["66 de verificări în 11 domenii de automatizare și conformitate.", "Registru editabil, arhitectură de automatizare, exemple CI/CD și scenarii fictive de abatere."], "Compară cheile configurațiilor aprobate și observate, rezultatele execuțiilor și reviziile; semnalează dovezile lipsă sau contradictorii.", "Raport de conformitate și abateri, cu potriviri confirmate, diferențe evaluate și lacune nerezolvate.", "Gestionează evaluări periodice de conformitate pentru mai mulți clienți și exportă rezultatele separat.", "Evaluare manuală a conformității cu configurații aprobate, diferențe observate și sarcini de remediere."],
      [["78 de întrebări de control privind politicile firewall, NAT, VPN, administrarea și hardening-ul.", "Registre editabile pentru politici, dovezi, constatări și remediere; exemplu fictiv de schimbare."], "Verifică separat fluxurile eliminate și păstrate, corelează dovezile cu tichetul și semnalează predarea incompletă.", "Raport firewall cu lacune de dovezi, constatări, remediere și stare de predare a tichetului pentru aprobare umană.", "Organizează evaluările firewall pe clienți și generează rapoarte de hardening și schimbare cu identitate vizuală proprie.", "Evaluare a controalelor și politicilor firewall, cu dovezi, constatări și decizie manuală privind schimbarea."],
      [["108 verificări FortiGate, cu ghid specific de hardening și dovezi.", "Registru editabil de evaluare și remediere; scenarii fictive de comparație HA."], "Compară dovezile nodurilor principal și secundar HA cu clusterul, VDOM-ul și revizia aprobate; semnalează dovezile vechi sau necorelate.", "Raport FortiGate și stare a comparației HA, cu elemente ce necesită verificarea evaluatorului.", "Organizează evaluările FortiGate pe clienți și pregătește rapoarte personalizate pentru fiecare contract.", "Registru de hardening FortiGate, dovezi HA independente și acțiuni ulterioare."],
      [["108 verificări pentru PAN-OS și evaluare țintită Panorama, cu ghid de hardening și dovezi.", "Registru editabil de controale și dovezi, plus scenarii fictive de deploy."], "Corelează dovezi distincte de commit, push și configurație activă cu implementarea planificată și semnalează diferențele.", "Raport PAN-OS/Panorama cu lacune de dovezi și stare a implementării pentru evaluare umană.", "Gestionează proiectele PAN-OS și Panorama pe clienți, cu livrabile personalizate consecvente.", "Registru PAN-OS/Panorama cu dovezi ale comparațiilor între commit, push și configurația activă."],
      [["108 verificări pentru Check Point Gateway și Management, cu ghid specific de dovezi.", "Registru editabil de hardening și evaluare, cu scenarii fictive de instalare a politicilor."], "Compară publicarea, instalarea și politica observată pe gateway cu aceeași revizie aprobată.", "Raport gateway și management cu starea instalării politicilor și dovezile lipsă.", "Organizează evaluările Check Point pe clienți și exportă rapoarte personalizate.", "Registru Check Point de hardening, dovezi de instalare a politicilor și acțiuni de remediere deschise."],
      [["Registru de proiectare, modele de raport, opt teme de evaluare și exemplu completat.", "Ghiduri de migrare, implementare și validare pentru zone, fluxuri direcționale și puncte de control."], "Verifică fluxurile allow/deny intenționate și observate pe baza dovezilor distincte; exportă o matrice direcțională.", "Raport de segmentare cu matrice direcțională, rezultate confirmate și fluxuri ce necesită teste suplimentare.", "Păstrează spații de lucru separate pentru proiectele de arhitectură și segmentare ale clienților.", "Proiect documentat al zonelor și fluxurilor, registru de dovezi și plan de implementare și validare."],
      [["40 de elemente de evaluare, plan de răspuns, ghid de intervenție rapidă și exerciții tabletop.", "Registru operațional editabil, evaluarea dovezilor și ghid de validare a pregătirii."], "Corelează dovezile incidentului cu domeniul, ora UTC și faza; menține lacunele și verificările de acceptare a recuperării.", "Raport de incident cu dovezi, acțiuni deschise și starea evaluării recuperării.", "Organizează evaluările de pregătire și post-incident pe clienți și generează rapoarte personalizate.", "Plan de răspuns și registru operațional cu decizii, dovezi și acțiuni de recuperare."],
      [["55 de elemente de diagnostic, playbook-uri și ghid de captură a pachetelor.", "Registru editabil, ghid RCA/CAPA, model de raport și exemplu fictiv de incident VPN."], "Corelează observațiile cu dovezi distincte, verifică retestările și semnalează afirmațiile de restaurare nesusținute.", "Raport de diagnostic cu constatări susținute, dovezi contradictorii și retestări necesare.", "Păstrează proiecte de diagnostic separate pe clienți și livrează rapoarte RCA și de urmărire consecvente.", "Registru de diagnostic cu simptome, ipoteze, dovezi de testare, RCA și acțiuni corective."],
      [["Ghid în engleză și registru editabil pentru 29 de măsuri NIS2 selectate din România.", "Scoruri manuale pentru documentație și implementare, referințe de dovezi și acțiuni de remediere."], "Verifică completitudinea referințelor și scorurilor separate pentru documentație și implementare; păstrează lacunele pentru evaluarea umană.", "Raport de pregătire privind măsurile selectate, lacunele și acțiunile — nu un scor oficial de conformitate.", "Organizează autoevaluările mai multor clienți și generează rapoarte personalizate pentru conducere.", "Registru completat pentru 29 de măsuri și plan de remediere bazat pe dovezi, pentru evaluare internă."],
      [["Ghid PDF cu 34 de teme, înregistrări ale deciziilor și un exemplu completat.", "Registru editabil pentru alternative, compromisuri, teste de verificare și declanșatori de reevaluare."], "Verifică dacă deciziile de proiectare au dovezi, alternative, compromisuri și teste distincte.", "Raport de proiectare cu înregistrări susținute, dovezi restante și acțiuni de reevaluare.", "Organizează evaluările de arhitectură pe clienți și generează rapoarte personalizate consecvente.", "Înregistrare a deciziei de proiectare cu alternative, compromisuri, teste de verificare și acțiuni de reevaluare."]
    ],
    fr: [
      [["68 vérifications réparties en dix domaines, avec guides PDF de procédure et de collecte des preuves.", "Registres modifiables d’évaluation, de preuves et de risques, modèle de rapport et exemple fictif."], "Contrôles structurés des preuves, confirmation humaine, notation probabilité × impact et suivi distinct des corrections.", "Rapport d’évaluation avec constats confirmés, preuves manquantes, priorités et mesures correctives.", "Gérez les évaluations de plusieurs clients et produisez des rapports distincts à votre image.", "Classeur d’évaluation avec contrôles examinés, références de preuves, priorités de risque et registre des corrections."],
      [["66 vérifications réparties en 11 domaines d’automatisation et de conformité.", "Classeur modifiable, schéma d’architecture, exemples CI/CD et cas fictifs de dérive."], "Comparez les clés des configurations approuvées et observées, les résultats des tâches et les révisions ; signalez les preuves manquantes ou contradictoires.", "Rapport de conformité et de dérive avec correspondances confirmées, écarts examinés et lacunes non résolues.", "Gérez les revues périodiques de conformité par client et exportez les résultats séparément.", "Revue manuelle de conformité avec configurations approuvées, écarts observés et tâches correctives."],
      [["78 questions de contrôle sur les politiques de pare-feu, NAT, VPN, administration et durcissement.", "Registres modifiables de politiques, preuves, constats et corrections ; exemple fictif de changement."], "Examinez séparément les flux supprimés et conservés, rapprochez les preuves du ticket et signalez les clôtures incomplètes.", "Rapport de pare-feu avec lacunes, constats, corrections et état du ticket pour approbation humaine.", "Organisez les revues de pare-feu par client et produisez des rapports de changement et de durcissement à votre image.", "Revue des contrôles et politiques de pare-feu, preuves, constats et décision manuelle de changement."],
      [["108 vérifications FortiGate avec guide de durcissement et de preuves propre au constructeur.", "Classeur modifiable de revue et de correction ; cas fictifs de comparaison des membres HA."], "Comparez les preuves des membres HA principal et pair au cluster, VDOM et à la révision approuvés ; signalez les écarts et preuves obsolètes.", "Rapport FortiGate et état de comparaison HA avec points à examiner par un évaluateur.", "Organisez les revues FortiGate par client et préparez des rapports personnalisés pour chaque mission.", "Registre de durcissement FortiGate, preuves HA indépendantes et liste des actions de suivi."],
      [["108 vérifications PAN-OS et revue ciblée Panorama, avec guide de durcissement et de preuves.", "Classeur modifiable de contrôles et preuves, avec cas fictifs de déploiement."], "Rapprochez les preuves distinctes de commit, push et configuration active du périmètre prévu et signalez les écarts.", "Rapport PAN-OS/Panorama avec lacunes et état de comparaison du déploiement pour revue humaine.", "Gérez les projets PAN-OS et Panorama par client avec des livrables personnalisés cohérents.", "Registre PAN-OS/Panorama avec preuves de comparaison du commit, push et de la configuration active."],
      [["108 vérifications Check Point Gateway et Management, avec guide de preuves propre au constructeur.", "Classeur de durcissement modifiable, registre de revue et cas fictifs d’installation des politiques."], "Comparez publication, installation et politique observée sur la passerelle à la même révision approuvée.", "Rapport de passerelle et de management avec état de l’installation et lacunes de preuves.", "Organisez les revues Check Point par client et exportez des rapports personnalisés.", "Classeur de durcissement Check Point avec preuves d’installation des politiques et actions correctives ouvertes."],
      [["Classeur de conception, modèles de rapport, huit thèmes de revue indexés et exemple complété.", "Guides de migration, mise en œuvre et validation des zones, flux directionnels et points de contrôle."], "Comparez les flux autorisés ou refusés prévus et observés à des preuves distinctes ; exportez une matrice directionnelle.", "Rapport de segmentation avec matrice directionnelle, résultats confirmés et flux à retester.", "Conservez des espaces distincts pour les revues d’architecture et de segmentation de vos clients.", "Conception documentée des zones et flux, registre de preuves et plan de mise en œuvre et de validation."],
      [["40 éléments de revue, plan de réponse aux incidents, guide d’intervention rapide et exercices sur table.", "Classeur opérationnel modifiable, revue des preuves et guide de validation de la préparation."], "Rapprochez les preuves de l’incident du périmètre, de l’heure UTC et de la phase ; conservez les lacunes et les vérifications de reprise.", "Rapport d’incident avec preuves, actions ouvertes et état de revue de la reprise.", "Organisez les revues de préparation et de retour d’expérience par client et produisez des rapports personnalisés.", "Plan d’intervention et classeur opérationnel avec décisions, preuves et actions de suivi de la reprise."],
      [["55 éléments de diagnostic, procédures rapides et guide de capture de paquets.", "Classeur de diagnostic modifiable, guide RCA/CAPA, modèle de rapport et incident VPN fictif."], "Rapprochez les observations de preuves distinctes, vérifiez les retests et signalez les restaurations non étayées.", "Rapport de diagnostic avec constats étayés, preuves contradictoires et retests nécessaires.", "Gérez des espaces de diagnostic distincts par client et produisez des rapports RCA et de suivi cohérents.", "Classeur de diagnostic avec symptômes, hypothèses, preuves des tests, RCA et actions correctives."],
      [["Guide en anglais et registre modifiable pour 29 mesures NIS2 sélectionnées en Roumanie.", "Notation manuelle de la documentation et de la mise en œuvre, références de preuves et corrections."], "Vérifiez la complétude des références et notes distinctes de documentation et de mise en œuvre ; conservez les lacunes pour revue humaine.", "Rapport de préparation sur les mesures sélectionnées, les lacunes et les actions, sans score officiel de conformité.", "Organisez les autoévaluations de plusieurs clients et produisez des rapports personnalisés pour la direction.", "Registre complété des 29 mesures et plan de correction fondé sur les preuves, pour revue interne."],
      [["Guide PDF avec 34 thèmes, fiches de décision pratiques et exemple complété.", "Registre modifiable des alternatives, compromis, tests de vérification et déclencheurs de revue."], "Vérifiez que les décisions de conception disposent de preuves, alternatives, compromis et tests distincts.", "Rapport de conception avec fiches étayées, preuves manquantes et prochaines actions de revue.", "Gérez les revues de décisions d’architecture par client et générez des rapports personnalisés cohérents.", "Fiche de décision de conception documentant alternatives, compromis, tests de vérification et actions de revue."]
    ]
  };
  const editionUI={
    en:{
      select:"Choose an edition",hints:["Manual toolkit","Interactive app","Client workspaces"],
      details:"What's included & scope",included:"What you receive",out:"What you can produce",limits:"Scope & limitations",coverage:"Full technical coverage",
      plans:["Work through the review with the documentation and editable files, at your own pace.","A local review application for structured evidence work and repeatable reporting.","A multi-client local workspace for repeat engagements and branded deliverables."],
      manual:"Manual evidence review form and source register; fictional practice material.",
      existing:"Everything in Essential.",
      proCore:"Interactive browser application with rule-based evidence checks and human reviewer confirmation.",
      proFiles:"HTML reports / print to PDF, JSON project save and resume, CSV register import/export and versioned Git bundle.",
      businessExisting:"Everything in Professional, including the original documentation and workbooks.",
      clients:"Separate client workspaces with individual or combined JSON exports.",
      branding:"Customize report wordmark, accent color and footer.",
      audience:"Designed for",enquire:"I would like to know more about",view:"View buying options for",
      levelLimits:["Manual assessment only. No interactive app, automatic report generator or Git bundle.","One project open at a time. Checks work on supplied records; a human must inspect original evidence. No live device testing or automatic approval.","Workspaces share one local session; separation is not an access-control boundary. Exports are plain text. Human review remains required."],
      ask:"Ask about"
    },
    ro:{
      select:"Alege o ediție",hints:["Kit manual","Aplicație","Spații pe clienți"],
      details:"Conținut și domeniu",included:"Ce primești",out:"Ce poți produce",limits:"Domeniu și limitări",coverage:"Acoperire tehnică completă",
      plans:["Parcurge evaluarea în ritmul tău, cu documentația și fișierele editabile.","Aplicație locală pentru evaluarea structurată a dovezilor și raportare repetabilă.","Spațiu local pentru mai mulți clienți, contracte recurente și livrabile personalizate."],
      manual:"Formular manual de evaluare a dovezilor și registru de surse; materiale fictive de exercițiu.",
      existing:"Tot ce include Essential.",
      proCore:"Aplicație interactivă în browser, cu verificări ale dovezilor bazate pe reguli și confirmare umană.",
      proFiles:"Rapoarte HTML / imprimare PDF, salvare și reluare JSON, import/export CSV și arhivă Git versionată.",
      businessExisting:"Tot ce include Professional, inclusiv documentația și registrele originale.",
      clients:"Spații separate pe clienți, cu export JSON individual sau combinat.",
      branding:"Personalizează sigla textuală, culoarea de accent și subsolul raportului.",
      audience:"Pentru",enquire:"Aș dori mai multe informații despre",view:"Vezi opțiunile de cumpărare pentru",
      levelLimits:["Evaluare manuală. Fără aplicație interactivă, generator automat de rapoarte sau arhivă Git.","Un singur proiect deschis simultan. Verificările folosesc datele furnizate; un evaluator verifică dovezile originale. Fără testare live sau aprobare automată.","Spațiile folosesc aceeași sesiune locală; separarea nu este o barieră de acces. Exporturile sunt în text simplu. Evaluarea umană rămâne obligatorie."],
      ask:"Întreabă despre"
    },
    fr:{
      select:"Choisir une édition",hints:["Kit manuel","Application","Espaces clients"],
      details:"Contenu et périmètre",included:"Ce que vous recevez",out:"Ce que vous pouvez produire",limits:"Périmètre et limites",coverage:"Périmètre technique complet",
      plans:["Effectuez la revue à votre rythme avec la documentation et les fichiers modifiables.","Application locale pour structurer les preuves et produire des rapports reproductibles.","Espace local multiclient pour les missions récurrentes et les livrables personnalisés."],
      manual:"Formulaire manuel de revue des preuves et registre des sources ; cas pratiques fictifs.",
      existing:"Tout le contenu d’Essential.",
      proCore:"Application interactive dans le navigateur, contrôles des preuves fondés sur des règles et confirmation humaine.",
      proFiles:"Rapports HTML / impression PDF, sauvegarde et reprise JSON, import/export CSV et archive Git versionnée.",
      businessExisting:"Tout le contenu de Professional, y compris les documents et classeurs d’origine.",
      clients:"Espaces distincts par client, avec exports JSON individuels ou combinés.",
      branding:"Personnalisez le nom affiché, la couleur d’accent et le pied de page du rapport.",
      audience:"Conçu pour",enquire:"Je souhaite en savoir plus sur",view:"Voir les options d’achat pour",
      levelLimits:["Revue manuelle. Sans application interactive, générateur automatique de rapports ni archive Git.","Un projet ouvert à la fois. Les contrôles utilisent les données fournies ; une personne examine les preuves originales. Sans test en direct ni approbation automatique.","Les espaces partagent une session locale ; leur séparation ne constitue pas un contrôle d’accès. Les exports sont en texte brut. La revue humaine reste nécessaire."],
      ask:"Se renseigner sur"
    }
  };
  // Each product retains its own selection when filtering or switching languages.
  function renderEdition(e){
    const r=row(e),s=e.source,code=document.documentElement.lang,u=editionUI[code]||editionUI.en,content=(editionContent[code]||editionContent.en)[e.i];
    const i=selectedEditions[e.i], name=editionLabels[i];
    const d=r.querySelector(".ei-details"),panel=r.querySelector(".ei-edition-specific"),grid=r.querySelector(".ei-edition-grid"),ask=r.querySelector(".ei-edition-enquire");
    grid.setAttribute("aria-label",u.select+" · "+r.querySelector("h2").textContent);
    r.querySelector(".ei-edition-choice-label").textContent=u.select;
    grid.querySelectorAll("button").forEach((b,j)=>{
      b.setAttribute("aria-pressed",String(j===i));
      b.querySelector("small").textContent=u.hints[j];
    });
    d.querySelector("summary").textContent=u.details+" · "+name;
    ask.textContent=u.ask+" "+name+" ↗";
    panel.dataset.edition=name.toLowerCase();
    panel.setAttribute("aria-label",name+" — "+u.details);
    panel.querySelector(".ei-edition-plan").textContent=u.plans[i];
    panel.querySelector(".ei-edition-included-title").textContent=u.included;
    const bullets=i===0?[...content[0],u.manual]:i===1?[u.existing,u.proCore,content[1],u.proFiles]:[u.businessExisting,content[3],u.clients,u.branding];
    panel.querySelector(".ei-edition-included-list").replaceChildren(...bullets.map(v=>{const el=document.createElement("li");el.textContent=v;return el}));
    panel.querySelector(".ei-edition-output h3").textContent=u.out;
    panel.querySelector(".ei-edition-output p").textContent=i===0?content[4]:content[2];
    panel.querySelector(".ei-edition-limits h3").textContent=u.limits;
    panel.querySelector(".ei-edition-level-limit").textContent=u.levelLimits[i];
    panel.querySelector(".ei-edition-domain-limit").textContent=journeyLang().scope[e.i];
    panel.querySelector(".ei-coverage-detail summary").textContent=u.coverage;
    panel.querySelector(".ei-coverage-summary").textContent=s.querySelector(".desc").textContent;
    panel.querySelector(".ei-coverage-list").replaceChildren(...Array.from(s.querySelectorAll(".features li"),x=>{const li=document.createElement("li");li.textContent=x.textContent;return li}));
    const notice=s.querySelector(".notice");
    const chips=notice?Array.from(notice.querySelectorAll(".framework-chip"),x=>x.textContent):[];
    panel.querySelector(".ei-coverage-framework").textContent=chips.length?journeyLang().framework+": "+chips.join(" · "):notice?.textContent||"";
    updatePurchase(e);
  }

  // The existing catalog remains the only source of approved buyer URLs.
  function updatePurchase(e){
    const r=row(e),p=purchase(e),link=r.querySelector(".ei-link");
    const ui=editionUI[document.documentElement.lang]||editionUI.en;
    const label=editionLabels[selectedEditions[e.i]];
    link.classList.toggle("ei-contact",!p.live);
    if(p.live){
      const url=new URL(p.href);
      url.searchParams.set("edition",label.toLowerCase());
      const currency=r.querySelector(".ei-edition strong").dataset.currency;
      if(["USD","EUR","RON"].includes(currency))url.searchParams.set("currency",currency.toLowerCase());
      link.href=url.href;
      link.textContent=ui.view+" "+label+" ↗";
    }else{
      link.href=p.href;
      link.textContent=ui.ask+" "+label+" ↗";
    }
    r.querySelector(".ei-checkout-note").textContent=e.source.querySelector(".checkout-note")?.textContent||"";
    r.querySelector(".ei-price-note").textContent=p.live?journeyLang().priceNote:"";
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
      const content=(productCopy[code]||productCopy.en)[e.i], ui=editionUI[code]||editionUI.en;
      r.querySelector(".ei-description").textContent=content[0];
      const label=document.createElement("strong");
      label.textContent=ui.audience+": ";
      r.querySelector(".ei-audience").replaceChildren(label,document.createTextNode(content[1]));
      r.querySelector(".ei-format").textContent=s.querySelector(".status")?.textContent||j.format;
      renderEdition(e);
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
  entries.forEach(e=>row(e).querySelector(".ei-link").addEventListener("click",()=>{
    stop();
    updatePurchase(e);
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
