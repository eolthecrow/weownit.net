/* Enhance the homepage served in index.html. */
(function(){
'use strict';
const root = document.getElementById('rd-root');
if (!root) return;
var txt={
en:{"rd-service0strong": "Incident Response", "rd-service0small": "Contain, investigate and recover.", "rd-service1strong": "Network Security Assessment", "rd-service1small": "Assess and prioritize risks.", "rd-service2strong": "Firewall Security & Hardening", "rd-service2small": "Review and validate controls.", "rd-service3strong": "Network Architecture & Segmentation", "rd-service3small": "Design and segment for security.", "rd-mini0strong": "Firewall Security & Hardening Toolkit", "rd-mini0small": "Assessment and hardening guidance.", "rd-mini1strong": "Network Architecture & Segmentation Toolkit", "rd-mini1small": "Design and segmentation templates.", "rd-mini2strong": "Incident Response Toolkit", "rd-mini2small": "Runbooks and evidence worksheets.", "rd-mini3strong": "Network Security Assessment Toolkit", "rd-mini3small": "Assessment controls and reporting.",overview:'Overview',monitorLabel:'Monitoring',home:'Home',tools:'Tools',products:'Products',services:'Services',briefing:'Briefing',about:'About',contact:'Contact',meeting:'Schedule a meeting',eyebrow:'NETWORK & SECURITY CONSULTING / DIGITAL PRODUCTS / PRACTICAL TOOLS',headline:'Network expertise.',headlineAccent:'Security insights.',headlineThird:'Practical tools.',lead:'I review firewall rules, check how traffic moves between network zones, and document what to fix first. If your team runs its own review, my toolkits include checklists and report templates.',bylineRole:'Network & Security Consultant',assessment:'Book a 30-minute assessment call',sampleAssessment:'View a sample assessment report',explore:'Explore Products',assess:'Assess',harden:'Harden',monitor:'Monitor',respond:'Respond',reduce:'Reduce Risk',toolkits:'Digital Toolkits',toolkitsCount:'toolkits',toolkitsIntro:'Practical digital resources for network and security teams.',allProducts:'View all products',pilot:'Controlled pilot',swIntro:'External exposure review and validation for your public assets.',essential:'Essential Exposure Review',essentialDesc:'Initial view of external exposure.',monitoring:'Continuous Monitoring',monitoringDesc:'Proposed recurring monitoring.',advanced:'Advanced Validation',advancedDesc:'Scoped engineer-led validation.',findings:'Findings',assets:'Assets',risk:'Risk',medium:'Medium',demo:'Illustrative figures — not live monitoring data',askPilot:'Ask about the pilot',howWorks:'Watch the demo',consultingTitle:'Consulting Services',consultingIntro:'Hands-on cybersecurity expertise, from assessment to design and implementation.',discussion:'Request a discussion',securityBriefing:'Security Briefing',briefingIntro:'Selected cybersecurity news, advisories and practical insights.',latest:'Latest edition',briefingFocus:'Cybersecurity updates with actionable guidance',briefingDesc:'Current articles and source dates are available in the live archive.',readBriefing:'Read the Briefing'},
ro:{"rd-service0strong": "Răspuns la incidente", "rd-service0small": "Limitare, investigare și recuperare.", "rd-service1strong": "Evaluarea securității rețelei", "rd-service1small": "Identificarea și prioritizarea riscurilor.", "rd-service2strong": "Securizarea firewallurilor", "rd-service2small": "Verificarea și întărirea controalelor.", "rd-service3strong": "Arhitectură și segmentare", "rd-service3small": "Proiectarea și izolarea zonelor de rețea.", "rd-mini0strong": "Kit pentru securizarea firewallurilor", "rd-mini0small": "Evaluare și configurare sigură.", "rd-mini1strong": "Kit de arhitectură și segmentare", "rd-mini1small": "Modele de proiectare și segmentare.", "rd-mini2strong": "Kit de răspuns la incidente", "rd-mini2small": "Proceduri și fișe pentru dovezi.", "rd-mini3strong": "Kit de evaluare a securității rețelei", "rd-mini3small": "Controale și modele de raport.",overview:'Sumar',monitorLabel:'Monitorizare',home:'Acasă',tools:'Instrumente',products:'Produse',services:'Servicii',briefing:'Briefing',about:'Despre',contact:'Contact',meeting:'Programează o discuție',eyebrow:'CONSULTANȚĂ REȚELE ȘI SECURITATE / PRODUSE DIGITALE / INSTRUMENTE',headline:'Expertiză în rețele.',headlineAccent:'Perspective de securitate.',headlineThird:'Instrumente practice.',lead:'Revizuiesc regulile firewallurilor, verific cum circulă traficul între zonele de rețea și documentez ce trebuie remediat mai întâi. Dacă echipa ta face propria evaluare, kiturile mele includ liste de verificare și modele de raport.',bylineRole:'Consultant în rețele și securitate',assessment:'Programează o discuție de 30 de minute',sampleAssessment:'Vezi un exemplu de raport de evaluare',explore:'Explorează produsele',assess:'Evaluează',harden:'Securizează',monitor:'Monitorizează',respond:'Răspunde',reduce:'Reduce riscul',toolkits:'Kituri digitale',toolkitsCount:'kituri',toolkitsIntro:'Resurse digitale pentru echipe de rețea și securitate.',allProducts:'Vezi toate produsele',pilot:'Pilot controlat',swIntro:'Evaluarea expunerii externe și validarea activelor publice.',essential:'Evaluare expunere',essentialDesc:'Imagine inițială a expunerii.',monitoring:'Monitorizare continuă',monitoringDesc:'Monitorizare periodică propusă.',advanced:'Validare avansată',advancedDesc:'Validare cu scop agreat.',findings:'Constatări',assets:'Active',risk:'Risc',medium:'Mediu',demo:'Date ilustrative — nu sunt rezultate live',askPilot:'Întreabă despre pilot',howWorks:'Vezi demonstrația',consultingTitle:'Servicii de consultanță',consultingIntro:'Expertiză practică, de la evaluare până la proiectare și implementare.',discussion:'Solicită o discuție',securityBriefing:'Security Briefing',briefingIntro:'Știri selectate și recomandări practice.',latest:'Ultima ediție',briefingFocus:'Noutăți cybersecurity cu recomandări aplicabile',briefingDesc:'Articolele și datele surselor sunt disponibile în arhivă.',readBriefing:'Citește briefingul'},
fr:{"rd-service0strong": "Réponse aux incidents", "rd-service0small": "Contenir, analyser et rétablir.", "rd-service1strong": "Évaluation de la sécurité réseau", "rd-service1small": "Identifier et prioriser les risques.", "rd-service2strong": "Durcissement des pare-feu", "rd-service2small": "Vérifier et renforcer les contrôles.", "rd-service3strong": "Architecture et segmentation", "rd-service3small": "Concevoir et isoler les zones réseau.", "rd-mini0strong": "Kit de durcissement des pare-feu", "rd-mini0small": "Évaluation et configuration sécurisée.", "rd-mini1strong": "Kit architecture et segmentation", "rd-mini1small": "Modèles de conception réseau.", "rd-mini2strong": "Kit de réponse aux incidents", "rd-mini2small": "Procédures et fiches de preuves.", "rd-mini3strong": "Kit d’évaluation de sécurité réseau", "rd-mini3small": "Contrôles et modèles de rapport.",overview:'Aperçu',monitorLabel:'Suivi',home:'Accueil',tools:'Outils',products:'Produits',services:'Services',briefing:'Briefing',about:'À propos',contact:'Contact',meeting:'Prendre rendez-vous',eyebrow:'CONSEIL RÉSEAU ET SÉCURITÉ / PRODUITS NUMÉRIQUES / OUTILS',headline:'Expertise réseau.',headlineAccent:'Analyses de sécurité.',headlineThird:'Outils pratiques.',lead:'J’examine les règles de pare-feu, je vérifie comment le trafic circule entre les zones du réseau et je documente les corrections prioritaires. Si votre équipe mène sa propre évaluation, mes kits incluent des listes de contrôle et des modèles de rapport.',bylineRole:'Consultant en réseaux et sécurité',assessment:'Réserver un échange de 30 minutes',sampleAssessment:'Voir un exemple de rapport d’évaluation',explore:'Explorer les produits',assess:'Évaluer',harden:'Renforcer',monitor:'Surveiller',respond:'Réagir',reduce:'Réduire les risques',toolkits:'Kits numériques',toolkitsCount:'kits',toolkitsIntro:'Ressources pratiques pour les équipes réseau et sécurité.',allProducts:'Voir tous les produits',pilot:'Pilote contrôlé',swIntro:'Examen de l’exposition externe des actifs publics.',essential:'Examen initial',essentialDesc:'Vue initiale de l’exposition.',monitoring:'Surveillance continue',monitoringDesc:'Surveillance récurrente proposée.',advanced:'Validation avancée',advancedDesc:'Validation à périmètre convenu.',findings:'Constats',assets:'Actifs',risk:'Risque',medium:'Moyen',demo:'Chiffres illustratifs — pas de données en direct',askPilot:'Se renseigner sur le pilote',howWorks:'Voir la démo',consultingTitle:'Services de conseil',consultingIntro:'Expertise pratique de l’évaluation à la mise en œuvre.',discussion:'Demander un échange',securityBriefing:'Security Briefing',briefingIntro:'Actualités et conseils pratiques sélectionnés.',latest:'Dernière édition',briefingFocus:'Actualités cybersécurité et conseils concrets',briefingDesc:'Les articles et les dates des sources sont dans les archives.',readBriefing:'Lire le briefing'}
};
// The inactive translations reserve the tallest copy at each viewport width.
const heroCopy = root.querySelector('.rd-hero-copy');
const copyStack = heroCopy.parentElement;
for (const [language, strings] of Object.entries(txt)) {
  const measure = heroCopy.cloneNode(true);
  measure.lang = language;
  measure.inert = true;
  measure.setAttribute('aria-hidden', 'true');
  measure.querySelector('[id]').removeAttribute('id');
  for (const node of measure.querySelectorAll('[data-rd-text]')) {
    node.textContent = strings[node.dataset.rdText];
    node.removeAttribute('data-rd-text');
  }
  copyStack.append(measure);
}
function current(){var lang=document.documentElement.lang;return txt[lang]?lang:'en'}
function updateEdition(lang){
  const edition=window.SecurityBriefingData && window.SecurityBriefingData.currentEdition;
  if(!edition)return;
  const day=new Date(edition+'T00:00:00Z');
  if(Number.isNaN(day.valueOf()))return;
  const labels={en:'This Week in Cybersecurity',ro:'Săptămâna în securitate cibernetică',fr:'La semaine en cybersécurité'};
  const date=new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(day);
  root.querySelector('[data-rd-text="briefingFocus"]').textContent=labels[lang]+' – '+date;
}
document.addEventListener('DOMContentLoaded',function(){updateEdition(current())},{once:true});
function localize(lang){
  const t=txt[lang]||txt.en;
  root.querySelectorAll('[data-rd-text]').forEach(node=>{
    const value=t[node.dataset.rdText];
    if(value!==undefined)node.textContent=value;
  });
  const report=root.querySelector('.rd-assessment-sample');
  if(report){
    const language=txt[lang]?lang:'en';
    report.href='downloads/WeOwnIT_Network_Security_Assessment_Sample_'+language.toUpperCase()+'_2026.pdf';
  }
  root.querySelectorAll('[data-rd-lang]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.rdLang===lang));
  });
  updateEdition(lang);
  if(window.SiteI18n)window.SiteI18n.syncInternalLanguageLinks(lang);
}
document.addEventListener('site:languagechange',function(e){localize(e.detail&&e.detail.language||current())});
localize(current());
const pathLabel = root.querySelector('#rd-sw-label');
const demoLink = root.querySelector('[data-sw-demo-link]');
for (const button of root.querySelectorAll('[data-rd-path]')) {
  button.addEventListener('click', function () {
    for (const choice of root.querySelectorAll('[data-rd-path]')) {
      choice.setAttribute('aria-pressed', String(choice === button));
    }
    demoLink.hash = button.dataset.rdPath === 'advanced' ? 'advanced-validation-demo' : 'demo';
    pathLabel.dataset.rdText = button.dataset.rdPath;
    pathLabel.textContent = txt[current()][button.dataset.rdPath];
  });
}
// Decorative particle waves are now a reusable external SVG; no 2,000-node runtime SVG.
})();
