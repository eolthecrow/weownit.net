/* Enhance the homepage served in index.html. */
(function(){
'use strict';
const root = document.getElementById('rd-root');
if (!root) return;
const txt={
  "en": {
    "home": "Home",
    "products": "Products",
    "services": "Services",
    "briefing": "Briefing",
    "contact": "Contact",
    "eyebrow": "NETWORK & SECURITY CONSULTING / DIGITAL PRODUCTS / PRACTICAL TOOLS",
    "headline": "Network expertise.",
    "headlineAccent": "Security insights.",
    "headlineThird": "Practical tools.",
    "lead": "My focus is technical security: networks, firewalls, data-center infrastructure, monitoring, automation, and incident response. Weownit.net brings together consulting, practical tools, and guides to help teams make and verify better decisions.",
    "assessment": "Book a 30-minute assessment call",
    "explore": "Explore Products",
    "briefingFocus": "Cybersecurity updates with actionable guidance"
  },
  "ro": {
    "home": "Acasă",
    "products": "Produse",
    "services": "Servicii",
    "briefing": "Briefing",
    "contact": "Contact",
    "eyebrow": "CONSULTANȚĂ REȚELE ȘI SECURITATE / PRODUSE DIGITALE / INSTRUMENTE",
    "headline": "Expertiză în rețele.",
    "headlineAccent": "Perspective de securitate.",
    "headlineThird": "Instrumente practice.",
    "lead": "Mă concentrez pe securitatea tehnică: rețele, firewalluri, infrastructură de data center, monitorizare, automatizare și răspuns la incidente. Weownit.net reunește consultanța, instrumentele practice și ghidurile care ajută echipele să ia decizii mai bune și să verifice rezultatele.",
    "assessment": "Programează o discuție de 30 de minute",
    "explore": "Explorează produsele",
    "briefingFocus": "Noutăți cybersecurity cu recomandări aplicabile"
  },
  "fr": {
    "home": "Accueil",
    "products": "Produits",
    "services": "Services",
    "briefing": "Briefing",
    "contact": "Contact",
    "eyebrow": "CONSEIL RÉSEAU ET SÉCURITÉ / PRODUITS NUMÉRIQUES / OUTILS",
    "headline": "Expertise réseau.",
    "headlineAccent": "Analyses de sécurité.",
    "headlineThird": "Outils pratiques.",
    "lead": "Mon domaine est la sécurité technique : réseaux, pare-feu, infrastructures de data center, supervision, automatisation et réponse aux incidents. Weownit.net réunit conseil, outils pratiques et guides pour aider les équipes à prendre de meilleures décisions et à en vérifier les résultats.",
    "assessment": "Réserver un échange de 30 minutes",
    "explore": "Explorer les produits",
    "briefingFocus": "Actualités cybersécurité et conseils concrets"
  }
};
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
  root.querySelectorAll('[data-rd-lang]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.rdLang===lang));
  });
  updateEdition(lang);
  if(window.SiteI18n)window.SiteI18n.syncInternalLanguageLinks(lang);
}
document.addEventListener('site:languagechange',function(e){localize(e.detail&&e.detail.language||current())});
localize(current());
})();
