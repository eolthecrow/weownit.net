(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.WeownitSiteFacts=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const copy={
    en:{services:'weownit.net provides technical Network & Security consulting. The main engagements are firewall review and hardening, network security assessment, and network architecture and segmentation. The wider scope also includes incident readiness and scoped support, troubleshooting and incident diagnostics, and network automation and control validation. Scope, deliverables, timing, price, and any implementation or retest are agreed before work starts.',pricing:'Consulting is scoped before quotation. Share the issue, platforms, sites, devices or HA pairs, approximate rule volume, available access, and desired outcome. The proposal defines deliverables, timing, price, and whether implementation or a retest is included. Published services are firewall review, network assessment, architecture, incident readiness, troubleshooting, and automation.',products:'The Guides & Playbooks catalogue currently offers a free Network Security Assessment sample in EN/RO/FR. The nine listed paid products are in early access and their buttons lead to Contact; checkout is not currently active. Check the Products page for the current availability.',limits:'The published offer covers technical network and security consulting: firewall review and hardening, network assessment, architecture and segmentation, incident readiness and scoped support, troubleshooting, and automation. The site does not advertise standalone digital forensics, vCISO, certification, or a 24/7 emergency response service. Contact Vladimir to agree the specific requirement and availability.'},
    ro:{services:'weownit.net oferă consultanță tehnică Network & Security. Proiectele principale sunt review și hardening pentru firewall, evaluarea securității rețelei și arhitectură de rețea și segmentare. Oferta include și pregătire pentru incidente și sprijin cu arie agreată, troubleshooting și diagnosticarea incidentelor, automatizare de rețea și validarea controalelor. Aria, livrabilele, termenul, prețul și eventuala implementare sau reverificare se stabilesc înainte de începere.',pricing:'Consultanța se delimitează înainte de ofertare. Descrie problema, platformele, sediile, dispozitivele sau perechile HA, volumul aproximativ de reguli, accesul disponibil și rezultatul dorit. Propunerea precizează livrabilele, termenul, prețul și dacă include implementarea sau reverificarea. Serviciile publicate sunt review firewall, evaluare de rețea, arhitectură, pregătire pentru incidente, troubleshooting și automatizare.',products:'Catalogul Ghiduri și proceduri oferă un raport exemplu gratuit pentru evaluarea securității rețelei în EN/RO/FR. Cele nouă produse cu plată listate sunt în acces anticipat, iar butoanele lor duc la Contact; checkout-ul nu este activ momentan. Verifică pagina Produse pentru disponibilitatea actuală.',limits:'Oferta publicată acoperă consultanță tehnică pentru rețele și securitate: review și hardening firewall, evaluare de rețea, arhitectură și segmentare, pregătire pentru incidente și sprijin delimitat, troubleshooting și automatizare. Site-ul nu promovează servicii separate de criminalistică digitală, vCISO, certificare sau intervenție de urgență 24/7. Contactează-l pe Vladimir pentru a stabili cerința și disponibilitatea.'},
    fr:{services:'weownit.net propose du conseil technique Network & Security. Les missions principales sont la revue et le durcissement des pare-feu, l’évaluation de la sécurité réseau et l’architecture réseau et segmentation. L’offre comprend aussi la préparation aux incidents et une assistance au périmètre convenu, le dépannage et diagnostic des incidents, ainsi que l’automatisation réseau et la validation des contrôles. Périmètre, livrables, délais, prix et éventuelle implémentation ou contre-vérification sont convenus avant le démarrage.',pricing:'Le périmètre du conseil est défini avant devis. Précisez le problème, les plateformes, sites, équipements ou paires HA, le volume approximatif de règles, les accès disponibles et le résultat souhaité. La proposition précise livrables, délais, prix et inclusion éventuelle de l’implémentation ou d’une contre-vérification. Les services publiés couvrent pare-feu, évaluation réseau, architecture, préparation aux incidents, dépannage et automatisation.',products:'Le catalogue Guides & procédures propose un exemple gratuit de rapport d’évaluation de la sécurité réseau en EN/RO/FR. Les neuf produits payants présentés sont en accès anticipé et leurs boutons mènent à Contact ; le paiement n’est pas actif actuellement. Consultez la page Produits pour la disponibilité actuelle.',limits:'L’offre publiée couvre le conseil technique en réseaux et sécurité : revue et durcissement des pare-feu, évaluation réseau, architecture et segmentation, préparation aux incidents et assistance délimitée, dépannage et automatisation. Le site ne présente pas de service autonome de forensique numérique, de vCISO, de certification ou d’intervention d’urgence 24 h/24. Contactez Vladimir pour convenir du besoin et de la disponibilité.'}
  };
  function answer(question,language){
    if(typeof question!=='string')return null;
    const q=question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ').trim();
    const named=/\b(?:weownit|vladimir)\b/.test(q);
    const direct=/\b(?:you|your|vous|vos|votre|tu|voi|tale|voastre|oferi|oferiti|aveti|vindeti|proposez|vendez)\b/.test(q);
    const otherVendor=/\b(?:fortinet|cisco|palo alto|checkpoint|check point|microsoft|google|aws)\b/.test(q);
    if(!named&&/\b(?:how|cum|comment)\b.*\b(?:configur\w*|debug\w*|troubleshoot\w*|pars\w*|depan\w*)\b/.test(q))return null;
    const topic=/\b(?:services?|servicii|serviciile|consulting|consultanta|conseil|prestations?|oferta|offer|offers|offering)\b/.test(q);
    const short=/^(?:services?|servicii|serviciile|consultanta|vos services)[?.!\s]*$/.test(q);
    const serviceQuestion=topic&&(/^(?:what|which|ce|care|quels?|quelles?)\b/.test(q))&&!otherVendor;
    const siteScope=named||direct||short||serviceQuestion;
    if(!siteScope)return null;
    const t=copy[language]||copy.en;
    if(/\b(?:forensic\w*|forensique\w*|criminalistic\w*|vciso|grc|certificare|certification|24\s*[/x]\s*7|pentest\w*|penetration testing|risk management|gestion des risques|managementul riscurilor)\b/.test(q))return t.limits;
    if(/\b(?:products?|produse|produsele|produits?|toolkits?|playbooks?|checkout|cumpar|cumpara|acheter|purchase|buy|sell|selling|vindeti|vendeti|vendez|store|catalog\w*)\b/.test(q))return t.products;
    if(/\b(?:price\w*|pricing|cost|costs|pret\w*|tarif\w*|prix|combien|charge|charges|quote|devis)\b/.test(q)&&(named||topic||direct&&!/\b(?:ospf|bgp|metric|path cost)\b/.test(q)||/\b(?:review|assessment|evaluare|audit|firewall|pare-feu)\b/.test(q)))return t.pricing;
    if(topic||/\b(?:offer|offers|oferi|oferiti|proposez)\b/.test(q))return t.services;
    if(named&&(/\bwhat does weownit(?:\.net)? do\b/.test(q)||/\b(?:about|despre|propos de)\s+(?:weownit|vladimir)\b/.test(q)))return t.services;
    return null;
  }

  // First-party public catalogue; no model-generated destinations.
  const routes=Object.freeze({contact:'contact.html',book:'contact.html#book',services:'index.html#services',products:'store.html',sample:'store.html#network-security-assessment-sample',tools:'tools.html',web:'tools.html#web-check',cve:'tools.html#cve-risk-lens',firewall:'tools-existing.html#firewall-change-review',incident:'tools-existing.html#incident-evidence-triage',briefing:'briefing.html',servicewatch:'servicewatch-how.html',about:'about.html',privacy:'privacy.html'});
  const ids=Object.keys(routes);
  const words={
    en:['Contact Vladimir','Book a consultation','Explore services','View products','Free sample report','Explore tools','Web-Check','CVE Risk Lens','Firewall Change Review','Incident Evidence Triage','Security Briefing','How ServiceWatch works','About Vladimir','Privacy notice'],
    ro:['Contactează-l pe Vladimir','Programează o consultație','Vezi serviciile','Vezi produsele','Raport exemplu gratuit','Vezi instrumentele','Web-Check','CVE Risk Lens','Firewall Change Review','Incident Evidence Triage','Security Briefing','Cum funcționează ServiceWatch','Despre Vladimir','Confidențialitate'],
    fr:['Contacter Vladimir','Réserver une consultation','Voir les services','Voir les produits','Rapport exemple gratuit','Voir les outils','Web-Check','CVE Risk Lens','Firewall Change Review','Incident Evidence Triage','Security Briefing','Fonctionnement de ServiceWatch','À propos de Vladimir','Confidentialité']
  };
  const knowledge={
    en:{
      tools:'Web-Check reviews public domain information; CVE Risk Lens correlates public vulnerability signals; Firewall Change Review and Incident Evidence Triage analyze supported exports locally. Results require context and validation.',
      web:'Web-Check helps review public information about a domain you are authorized to assess. This chat does not run scans.',
      cve:'CVE Risk Lens correlates a CVE identifier with public vulnerability risk signals. Verify vendor applicability and deployed versions before acting.',
      firewall:'Firewall Change Review analyzes supported configuration exports locally in your browser. Review vendor and format limits, then independently validate changes before production.',
      incident:'Incident Evidence Triage analyzes supported Windows evidence locally. Findings are triage leads, not proof of compromise or a complete forensic investigation.',
      servicewatch:'ServiceWatch is a controlled private pilot for evidence-led external exposure review. The public guide explains approved scope, findings and remediation validation with illustrative examples. Monitoring and advanced validation depend on the pilot scope; this chat cannot start a scan.',
      sample:'A free Network Security Assessment sample is available in English, Romanian and French. It illustrates fictional technical findings, business risk, remediation and validation criteria. No checkout is required.',
      briefing:'The Security Briefing publishes reviewed cybersecurity stories, original-source references, practical checks and remediation guidance. It is not a live global news feed.',
      about:'Vladimir Arjoca is a network and security engineer with more than ten years of experience across enterprise and service-provider networks. See the About page for his background.',
      contact:'Use Contact to send an enquiry or open booking to discuss an agreed scope. Availability is not confirmed until arranged; this is not an emergency channel.',
      privacy:'The assistant uses page-memory conversation context and sends AI questions to Cloudflare Workers AI. Do not share passwords, API keys, private keys or confidential client data.',
      latest:'Latest published weownit.net Security Briefing articles (not live global news):',
      unavailable:'I could not retrieve the published articles. You can still open the Security Briefing.'
    },
    ro:{
      tools:'Web-Check consultă informații publice despre domenii, CVE Risk Lens corelează indicatori publici de risc, iar Firewall Change Review și Incident Evidence Triage analizează local exporturile acceptate. Rezultatele necesită validare.',
      web:'Web-Check consultă informații publice despre domenii autorizate. Chatul nu execută scanări.',
      cve:'CVE Risk Lens corelează un identificator CVE cu indicatori publici de risc. Verifică aplicabilitatea și versiunile instalate.',
      firewall:'Firewall Change Review analizează local exporturile acceptate. Verifică limitele de vendor și format și validează schimbările înainte de producție.',
      incident:'Incident Evidence Triage analizează local dovezi Windows acceptate. Rezultatele sunt indicii, nu dovezi definitive de compromitere.',
      servicewatch:'ServiceWatch este un pilot privat controlat pentru evaluarea expunerii externe pe baza dovezilor. Ghidul prezintă aria autorizată, constatările și validarea prin exemple ilustrative. Monitorizarea și validarea avansată depind de aria pilotului; chatul nu pornește scanări.',
      sample:'Raportul exemplu gratuit pentru evaluarea securității rețelei este disponibil în EN/RO/FR. Prezintă constatări fictive, riscuri și criterii de validare. Nu necesită plată.',
      briefing:'Security Briefing publică știri revizuite, surse originale și recomandări practice. Nu este un flux global în timp real.',
      about:'Vladimir Arjoca este inginer de rețele și securitate cu peste zece ani de experiență în rețele enterprise și service-provider.',
      contact:'Folosește Contact pentru o solicitare sau o programare. Disponibilitatea se confirmă prin stabilirea consultației; nu este un canal de urgență.',
      privacy:'Conversația este păstrată în memoria paginii, iar întrebările AI sunt trimise către Cloudflare Workers AI. Nu trimite parole, chei sau date confidențiale.',
      latest:'Cele mai recente articole publicate în Security Briefing (nu știri globale în timp real):',
      unavailable:'Nu am putut prelua articolele publicate. Poți deschide Security Briefing.'
    },
    fr:{
      tools:'Web-Check consulte les informations publiques sur les domaines, CVE Risk Lens les signaux de risque publics, et Firewall Change Review et Incident Evidence Triage analysent localement les exports pris en charge. Les résultats nécessitent une validation.',
      web:'Web-Check consulte les informations publiques sur un domaine autorisé. Cette conversation ne lance pas de scans.',
      cve:'CVE Risk Lens associe un CVE aux signaux de risque publics. Vérifiez les versions déployées et les avis du fournisseur.',
      firewall:'Firewall Change Review analyse localement les exports pris en charge. Vérifiez les limites et validez les changements avant la production.',
      incident:'Incident Evidence Triage analyse localement les éléments Windows pris en charge. Les résultats sont des pistes, pas des preuves définitives de compromission.',
      servicewatch:'ServiceWatch est un pilote privé contrôlé de revue de l’exposition externe fondée sur les preuves. Le guide présente le périmètre autorisé, les constats et la validation avec des exemples illustratifs. Le suivi et la validation avancée dépendent du périmètre du pilote; cette conversation ne lance pas de scans.',
      sample:'Un rapport exemple gratuit d’évaluation réseau est disponible en EN/RO/FR. Il illustre des constats fictifs, des risques et des critères de validation, sans paiement.',
      briefing:'Le Security Briefing publie des articles revus, des sources originales et des recommandations pratiques. Ce n’est pas un flux mondial en direct.',
      about:'Vladimir Arjoca est ingénieur réseaux et sécurité avec plus de dix ans d’expérience dans les réseaux d’entreprise et d’opérateurs.',
      contact:'Utilisez Contact pour une demande ou une réservation. La disponibilité doit être confirmée; ce n’est pas un canal d’urgence.',
      privacy:'La conversation reste en mémoire de la page et les questions IA sont envoyées à Cloudflare Workers AI. Ne partagez pas de mots de passe, de clés ou de données confidentielles.',
      latest:'Derniers articles publiés dans le Security Briefing (pas un flux mondial en direct) :',
      unavailable:'Impossible de récupérer les articles publiés. Vous pouvez ouvrir le Security Briefing.'
    }
  };
  function reply(question,language){
    if(typeof question!=='string')return null;
    const q=question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ').replace(/[-–—]/g,' ').trim().replace(/[?.!\s]*$/,'');
    const l=words[language]?language:'en', k=knowledge[l], t=copy[l];
    const make=(key,actions,feed=false)=>({text:k[key],actions,feed});
    const site=/\b(?:weownit|vladimir|your|vos|votre|tale|voastre|oferi|aveti|proposez)\b/.test(q);
    const info=/^(?:what is|what are|what does|how does|tell me about|explain|ce este|ce sunt|cum functioneaza|ce face|qu est ce que|c est quoi|comment fonctionne|parlez moi de)\b/.test(q);
    if(/^(?:latest (?:security |cybersecurity )?(?:news|briefing|articles|updates)|what(?: s| is| are) (?:new|the latest)(?: (?:security|cybersecurity|briefing|news|articles|updates))*|(?:show me|give me) the latest (?:security |cybersecurity )?(?:news|articles)|ultimele (?:stiri|noutati|articole)(?: de securitate)?|ce noutati sunt|dernieres (?:actualites|nouvelles|publications)(?: de securite)?|quelles sont les dernieres actualites)$/.test(q))return make('latest',['briefing'],true);
    if((info||site||q==='servicewatch')&&/\bservicewatch\b/.test(q)&&!/\b(?:configure|configur|install|deploy|exploit|compare|alternative|vs)\b/.test(q))return make('servicewatch',['servicewatch','contact']);
    if(/^(?:what tools (?:do you have|do you offer|are available)|what are your (?:security )?tools|ce instrumente (?:oferi|aveti)|quels outils proposez vous)$/.test(q))return make('tools',['tools','web','cve','firewall','incident']);
    if(info||/^(?:web check|cve risk lens|firewall change review|incident evidence triage)$/.test(q)){
      for(const [name,id] of [['cve risk lens','cve'],['web check','web'],['firewall change review','firewall'],['incident evidence triage','incident'],['security briefing','briefing']])if(q.includes(name))return make(id,[id]);
    }
    if(/^(?:free sample|sample report|free report|rapport exemple|rapport gratuit|raport exemplu|raport gratuit)$/.test(q)||((site||info||/^(?:do you have|is there|where can i|can i|aveti|avez vous)\b/.test(q))&&/\b(?:free sample|sample report|free report|rapport exemple|rapport gratuit|raport exemplu|raport gratuit)\b/.test(q)))return make('sample',['sample','products']);
    if(/^(?:who is vladimir(?: arjoca)?|who runs weownit(?:\.net)?|cine este vladimir(?: arjoca)?|qui est vladimir(?: arjoca)?)$/.test(q))return make('about',['about','contact']);
    if(/^(?:how (?:can|do) i (?:contact|reach) (?:you|vladimir)|how (?:can|do) i book (?:a call|a consultation)|cum (?:te contactez|pot sa te contactez|fac o programare)|comment (?:vous contacter|prendre rendez vous))$/.test(q))return make('contact',['contact','book']);
    if(/^(?:do you store (?:my )?(?:chat|messages|data)|how is my (?:chat|data) stored|stochezi conversatia|conservez vous mes messages)$/.test(q))return make('privacy',['privacy']);
    const text=answer(question,l);
    if(!text)return null;
    return {text,actions:text===t.products?['products','sample','contact']:['services','contact'],feed:false};
  }
  function action(id,language){
    const l=words[language]?language:'en';
    return typeof id==='string'&&Object.prototype.hasOwnProperty.call(routes,id)?{path:routes[id],label:words[l][ids.indexOf(id)]}:null;
  }
  function feedReply(records,language){
    const k=knowledge[words[language]?language:'en'],seen=new Set(),articles=[];
    for(const row of Array.isArray(records)?records.slice(0,80):[]){
      const m=typeof row?.link==='string'&&/^https:\/\/weownit\.net\/(briefing\/[a-z0-9-]+\.html)(?:\?lang=(?:en|ro|fr))?$/.exec(row.link);
      const label=typeof row?.title==='string'?row.title.trim().slice(0,200):'';
      if(!m||!label||seen.has(m[1]))continue;
      seen.add(m[1]);articles.push({path:m[1],label,date:typeof row.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(row.date)?row.date:''});
    }
    articles.sort((a,b)=>b.date.localeCompare(a.date));
    const selected=articles.slice(0,3);
    return {text:selected.length?k.latest+'\n'+selected.map(a=>'- '+a.label+(a.date?' ('+a.date+')':'')).join('\n'):k.unavailable,articles:selected,actions:['briefing']};
  }

  return Object.freeze({answer,reply,action,feedReply});
});
