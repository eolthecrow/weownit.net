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


  // Guided consulting is a deterministic, browser-local state machine.
  // Keep only structured, non-sensitive fields; never accept configurations or credentials.
  const guideCopy={
    en:{intro:'A firewall security and hardening assessment may be suitable. Suggested review: management exposure and admin access, policies and NAT, software lifecycle, logging, backups, HA resilience and recovery. No assessment has been performed.',vendor:'Which firewall platform are you using?',version:'Which software version are you currently running? A version number is enough, or choose Unknown.',topology:'Is the firewall standalone, an HA pair, or part of a larger deployment?',goal:'What is your main objective?',finish:'Proposed consultation scope (editable; no assessment performed or price agreed):',fields:['Platform','Software version','Deployment','Objective'],unknown:'Unknown',cancel:'Cancel guided review',cancelled:'Guided review cancelled. You can ask another question.',sensitive:'Please do not share passwords, keys, private addresses or full configurations. Provide only the requested non-sensitive field, or cancel the guided review.',copy:'Copy consultation summary',copied:'Summary copied. Paste and edit it on Contact before sending.',copyFail:'Copy unavailable. Select the summary text and copy it manually.',notSent:'Nothing has been submitted. Confirm scope, access, availability and deliverables with Vladimir.',choices:['Standalone','HA pair','Multiple devices/sites','Unknown','Hardening review','Change validation','Compliance evidence','Troubleshooting','Other']},
    ro:{intro:'O evaluare de securitate și hardening firewall poate fi potrivită. Propunere: management și administratori, politici și NAT, versiuni, logare, backup, reziliență HA și recuperare. Nu a fost efectuată nicio evaluare.',vendor:'Ce platformă firewall utilizezi?',version:'Ce versiune software rulează? Este suficient numărul versiunii sau alege Necunoscut.',topology:'Firewall-ul este standalone, într-o pereche HA sau într-un mediu mai mare?',goal:'Care este obiectivul principal?',finish:'Arie propusă pentru consultație (editabilă; fără evaluare efectuată sau preț agreat):',fields:['Platformă','Versiune software','Implementare','Obiectiv'],unknown:'Necunoscut',cancel:'Anulează evaluarea ghidată',cancelled:'Evaluarea ghidată a fost anulată. Poți pune altă întrebare.',sensitive:'Nu trimite parole, chei, adrese private sau configurații complete. Oferă doar informația nesensibilă cerută sau anulează evaluarea.',copy:'Copiază sumarul consultației',copied:'Sumar copiat. Lipește-l și editează-l în Contact înainte de trimitere.',copyFail:'Copiere indisponibilă. Selectează și copiază manual sumarul.',notSent:'Nu a fost trimis nimic. Confirmă aria, accesul, disponibilitatea și livrabilele cu Vladimir.',choices:['Standalone','Pereche HA','Mai multe dispozitive/sedii','Necunoscut','Review hardening','Validare schimbare','Dovezi de conformitate','Troubleshooting','Altul']},
    fr:{intro:'Une revue de sécurité et de durcissement des pare-feu peut convenir. Périmètre proposé : administration, politiques et NAT, versions, journaux, sauvegardes, résilience HA et récupération. Aucune évaluation n’a été effectuée.',vendor:'Quelle plateforme de pare-feu utilisez-vous ?',version:'Quelle version logicielle utilisez-vous ? Un numéro suffit, ou choisissez Inconnue.',topology:'Le pare-feu est-il autonome, en paire HA ou dans un déploiement plus large ?',goal:'Quel est votre objectif principal ?',finish:'Périmètre de consultation proposé (modifiable ; aucune évaluation ni aucun prix convenu) :',fields:['Plateforme','Version logicielle','Déploiement','Objectif'],unknown:'Inconnue',cancel:'Annuler la revue guidée',cancelled:'Revue guidée annulée. Vous pouvez poser une autre question.',sensitive:'Ne partagez pas de mots de passe, clés, adresses privées ou configurations complètes. Indiquez uniquement le champ demandé ou annulez la revue.',copy:'Copier le résumé de consultation',copied:'Résumé copié. Collez-le et modifiez-le dans Contact avant envoi.',copyFail:'Copie indisponible. Sélectionnez et copiez le résumé manuellement.',notSent:'Rien n’a été envoyé. Confirmez le périmètre, les accès, la disponibilité et les livrables avec Vladimir.',choices:['Autonome','Paire HA','Plusieurs équipements/sites','Inconnue','Revue de durcissement','Validation de changement','Preuves de conformité','Dépannage','Autre']}
  };
  const platforms=['Fortinet / FortiGate','Palo Alto Networks','Check Point','Cisco','Other / Unknown'];
  const norm=s=>typeof s==='string'?s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ').replace(/[-–—]/g,' ').replace(/[?.!]+$/,'').replace(/\s+/g,' ').trim():'';
  function platform(q){
    const hits=[/\b(?:fortinet|fortigate|fortios)\b/,/\b(?:palo alto|pan os|panorama)\b/,/\b(?:check point|checkpoint|gaia)\b/,/\b(?:cisco|asa|ftd|firepower)\b/].map((p,i)=>p.test(q)?i:-1).filter(i=>i>=0);
    return hits.length===1?platforms[hits[0]]:null;
  }
  const unknown=q=>/^(?:unknown|not sure|i don t know|skip|necunoscut|nu stiu|inconnu|inconnue|je ne sais pas|passer|other|altul|autre)$/.test(q);
  const unsafe=q=>/[\r\n]|\b(?:passwords?|passwd|secrets?|api[ _-]?key|private[ _-]?key|parola|parole|mot de passe|cle privee|tokens?|bearer|set password|config system|show running-config)\b|-----begin|(?:\d{1,3}\.){3}\d{1,3}(?![\d.])|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(q);
  const optionIndex=(q,indices)=>indices.find(i=>Object.values(guideCopy).some(c=>norm(c.choices[i])===q));
  function firewallGuided(question,language,previous){
    if(typeof question!=='string')return null;
    const q=norm(question),c=guideCopy[language]||guideCopy.en;
    const start=/\b(?:firewall|firewalls|pare feu|pare feux|fortigate|fortinet|fortios|palo alto|pan os|panorama|check point|checkpoint|gaia|cisco asa|ftd|firepower)\b/.test(q)&&/\b(?:review|assessment|audit|hardening|evaluare|auditare|revizuire|durcissement|revue|evaluation)\b/.test(q)&&/\b(?:i need|we need|i want|we want|looking for|i have|we have|need|vreau|am nevoie|avem nevoie|doresc|je souhaite|je veux|j ai besoin|nous avons besoin|nous souhaitons|nous avons)\b/.test(q)&&!/^(?:how|what|why|cum|ce|comment|pourquoi)\b/.test(q);
    const active=previous?.step&&previous.step!=='done';
    if(active&&/^(?:cancel|stop|exit|annule|annuler|anuleaza|opreste|renunta|cancel guided review|anuleaza evaluarea ghidata|annuler la revue guidee)$/.test(q))return {text:c.cancelled,actions:[],state:null};
    if(!active&&!start)return null;
    if(unsafe(question))return {text:c.sensitive,actions:[],state:active?previous:null,choices:active?[c.cancel]:[],redacted:true};
    const knownVersion=/\b(?:fortios|pan os|gaia|version|versiunea)\s+(\d{1,3}(?:\.\d{1,3}){1,2})\b/i.exec(q)?.[1]||null;
    const s=start?{step:'vendor',vendor:platform(q),version:knownVersion,topology:/\b(?:ha|high availability|ha pair|pereche ha|paire ha)\b/.test(q)?1:/\b(?:standalone|autonome)\b/.test(q)?0:null,goal:null}:{...previous};
    const intro=start?c.intro+'\n\n':'';
    const unmatched=()=>/^(?:how (?:do|does|can|is|to)|what (?:is|are|does)|why|explain|cum|ce este|comment|pourquoi|explique)\b/.test(q)?null:{text:c[s.step],state:s,choices:[c.cancel],actions:[],redacted:true};
    if(!start){
      if(s.step==='vendor'){
        const v=platform(q);
        if(v&&q.length<=70)s.vendor=v;else if(unknown(q)||q===norm(platforms[4]))s.vendor=platforms[4];else return unmatched();
      }else if(s.step==='version'){
        const v=/^(?:(?:fortios|pan os|gaia|version|versiunea|r)\s*)?(\d{1,3}(?:\.\d{1,3}){1,2}(?:-h\d{1,3})?)$/i.exec(question.trim().replace(/^(?:PAN-OS)\s+/i,'PAN OS '));
        if(v)s.version=v[1];else if(unknown(q))s.version='?';else return unmatched();
      }else if(s.step==='topology'){
        const i=optionIndex(q,[0,1,2,3]);
        if(i!==undefined)s.topology=i;else if(/^(?:ha|high availability|active passive|active active|2 firewalls in ha)$/.test(q))s.topology=1;else if(unknown(q))s.topology=3;else return unmatched();
      }else if(s.step==='goal'){
        const i=optionIndex(q,[4,5,6,7,8]);
        if(i!==undefined)s.goal=i;else if(unknown(q))s.goal=8;else return unmatched();
      }
    }
    const next=!s.vendor?'vendor':!s.version?'version':s.topology===null?'topology':s.goal===null?'goal':'done';
    s.step=next;
    const choices=next==='vendor'?platforms:next==='version'?[c.unknown]:next==='topology'?c.choices.slice(0,4):next==='goal'?c.choices.slice(4):[];
    if(next!=='done')return {text:intro+c[next],state:s,choices:[...choices,c.cancel],actions:['services','contact']};
    const summary=c.finish+'\n'+c.fields.map((field,i)=>field+': '+[s.vendor,s.version==='?'?c.unknown:s.version,c.choices[s.topology],c.choices[s.goal]][i]).join('\n')+'\n'+c.notSent;
    return {text:summary,state:null,summary,copyLabel:c.copy,copied:c.copied,copyFail:c.copyFail,actions:['services','contact','book']};
  }


  // Each journey uses approved choices, not arbitrary configuration input.
  // Localized fields are indexed by stable IDs and never sent to the model.
  const domains={
    network:{match:/\b(?:network security|network assessment|network audit|security assessment|securitatea retelei|securitate retea|audit retea|evaluare retea|securite reseau|audit reseau|evaluation reseau)\b/,actions:['services','sample','contact'],en:['Network security assessment','Review exposure, segmentation, access controls, management and monitoring evidence.','Environment?','Enterprise network|Service-provider network|Hybrid / cloud|Unknown','Primary objective?','Security baseline|Segmentation review|Compliance evidence|Remediation validation|Unknown'],ro:['Evaluare securitate rețea','Verificarea expunerii, segmentării, accesului, managementului și monitorizării.','Ce mediu?','Rețea enterprise|Rețea service-provider|Hibrid / cloud|Necunoscut','Obiectiv principal?','Baseline de securitate|Review segmentare|Dovezi conformitate|Validare remediere|Necunoscut'],fr:['Évaluation sécurité réseau','Revue de l’exposition, segmentation, accès, administration et supervision.','Quel environnement ?','Réseau entreprise|Réseau opérateur|Hybride / cloud|Inconnu','Objectif principal ?','Référentiel de sécurité|Revue segmentation|Preuves conformité|Validation remédiation|Inconnu']},
    routing:{match:/\b(?:bgp|ospf|isis|is is|mpls|routing|switching|juniper|cisco routers?|routage|commutation|rutare|switchuri)\b/,actions:['services','contact'],en:['Routing and switching','Review topology, routing adjacencies, policy, reachability and convergence.','Platform?','Cisco|Juniper|Mixed / other|Unknown','Main issue or objective?','BGP / route policy|OSPF / IS-IS|VLAN / switching|MPLS / VRF|Resilience / convergence|Unknown'],ro:['Rutare și switching','Verificarea topologiei, vecinătăților, politicilor, conectivității și convergenței.','Ce platformă?','Cisco|Juniper|Mixt / altul|Necunoscut','Problemă sau obiectiv?','BGP / politici rutare|OSPF / IS-IS|VLAN / switching|MPLS / VRF|Reziliență / convergență|Necunoscut'],fr:['Routage et commutation','Revue de la topologie, adjacences, politiques, connectivité et convergence.','Quelle plateforme ?','Cisco|Juniper|Mixte / autre|Inconnu','Problème ou objectif ?','BGP / politique de routage|OSPF / IS-IS|VLAN / commutation|MPLS / VRF|Résilience / convergence|Inconnu']},
    fabric:{match:/\b(?:data cent(?:er|re)|datacenter|centre de donnees|ip fabric|evpn|vxlan|leaf spine|spine leaf|segmentation|segmentare)\b/,actions:['services','sample','contact'],en:['Data center architecture and segmentation','Review underlay and overlay, routing, tenant boundaries, redundancy and migration validation.','Architecture?','EVPN-VXLAN / IP Fabric|Traditional VLAN / VRF|Mixed / migration|Unknown','Main objective?','Architecture review|Segmentation|Migration planning|Connectivity / resilience|Unknown'],ro:['Arhitectură data center și segmentare','Verificarea underlay, overlay, rutării, separării, redundanței și migrării.','Ce arhitectură?','EVPN-VXLAN / IP Fabric|VLAN / VRF tradițional|Mixt / migrare|Necunoscut','Obiectiv principal?','Review arhitectură|Segmentare|Planificare migrare|Conectivitate / reziliență|Necunoscut'],fr:['Architecture data center et segmentation','Revue underlay, overlay, routage, cloisonnement, redondance et migration.','Quelle architecture ?','EVPN-VXLAN / IP Fabric|VLAN / VRF traditionnel|Mixte / migration|Inconnu','Objectif principal ?','Revue architecture|Segmentation|Planification migration|Connectivité / résilience|Inconnu']},
    vpn:{match:/\b(?:vpn|ipsec|ikev[12]|remote access|acces distant|acces la distanta|tunnel)\b/,actions:['services','contact'],en:['VPN and secure connectivity','Review negotiation, routing, selectors, authentication, reachability and logging.','Connectivity type?','Site-to-site IPsec|Remote access|Multiple tunnels / hub-spoke|Unknown','Main issue or objective?','Tunnel establishment|Intermittent connectivity|Access / routing|Design / hardening|Unknown'],ro:['VPN și conectivitate securizată','Verificarea negocierii, rutării, selectorilor, autentificării și logării.','Tip conectivitate?','IPsec site-to-site|Acces la distanță|Mai multe tuneluri / hub-spoke|Necunoscut','Problemă sau obiectiv?','Stabilire tunel|Conectivitate intermitentă|Acces / rutare|Design / hardening|Necunoscut'],fr:['VPN et connectivité sécurisée','Revue de la négociation, routage, sélecteurs, authentification et journaux.','Type de connectivité ?','IPsec site-à-site|Accès distant|Plusieurs tunnels / hub-spoke|Inconnu','Problème ou objectif ?','Établissement tunnel|Connectivité intermittente|Accès / routage|Design / durcissement|Inconnu']},
    incident:{match:/\b(?:incident response|security incident|incident de securite|incident de securitate|incident triage|incident readiness|suspected breach|compromise|compromission|ransomware|incident diagnostics|raspuns la incidente|pregatire incidente)\b/,actions:['incident','services','contact'],en:['Incident readiness and scoped response','Preserve evidence and coordinate with your incident response team. For an active incident, follow your emergency escalation procedure now; this chat is not a 24/7 response channel.','Current situation?','Readiness exercise|Suspected active incident|Post-incident review|Unknown','Support required?','Evidence triage|Timeline / root-cause review|Containment planning|Recovery validation|Unknown'],ro:['Pregătire și răspuns delimitat la incidente','Păstrează dovezile și coordonează echipa de răspuns. Pentru incidente active urmează acum procedura de escaladare; chatul nu este un canal de urgență 24/7.','Situația actuală?','Exercițiu de pregătire|Incident activ suspectat|Review post-incident|Necunoscut','Sprijin necesar?','Triere dovezi|Cronologie / cauză|Planificare izolare|Validare recuperare|Necunoscut'],fr:['Préparation et réponse aux incidents','Préservez les preuves et coordonnez votre équipe de réponse. Pour un incident actif, appliquez immédiatement votre procédure d’escalade ; ce chat n’est pas un canal d’urgence 24/7.','Situation actuelle ?','Exercice de préparation|Incident actif suspecté|Revue post-incident|Inconnu','Assistance requise ?','Tri des preuves|Chronologie / cause|Plan de confinement|Validation reprise|Inconnu']},
    automation:{match:/\b(?:ansible|automation|automatisation|automatizare|configuration validation|config validation|validation de configuration|validare configuratii|ci cd|molecule|testinfra)\b/,actions:['services','firewall','contact'],en:['Network automation and control validation','Review inventory boundaries, repeatable checks, change approval, secrets handling and rollback.','Automation environment?','Ansible / Python|CI/CD validation|Manual workflow|Mixed / other|Unknown','Main objective?','Baseline validation|Configuration change review|Automated regression tests|Workflow design|Unknown'],ro:['Automatizare rețea și validare controale','Verificarea inventarului, testelor repetabile, aprobărilor, secretelor și rollback-ului.','Mediu de automatizare?','Ansible / Python|Validare CI/CD|Proces manual|Mixt / altul|Necunoscut','Obiectiv principal?','Validare baseline|Review schimbări|Teste regresie automate|Design proces|Necunoscut'],fr:['Automatisation réseau et validation','Revue de l’inventaire, tests reproductibles, approbation, secrets et retour arrière.','Environnement ?','Ansible / Python|Validation CI/CD|Processus manuel|Mixte / autre|Inconnu','Objectif principal ?','Validation baseline|Revue changements|Tests de régression|Design processus|Inconnu']},
    exposure:{match:/\b(?:servicewatch|external exposure|attack surface|internet exposure|exposition externe|surface d attaque|expunere externa|suprafata de atac)\b/,actions:['servicewatch','web','contact'],en:['External exposure review — ServiceWatch pilot','Scope must be authorized and agreed. Review public-facing services, DNS/TLS evidence and remediation priorities. No scan is launched by this chat.','Asset scope?','Public websites / domains|Internet-facing gateways|Multiple public assets|Unknown','Main objective?','Initial exposure review|Remediation verification|Discuss monitoring pilot|Unknown'],ro:['Expunere externă — pilot ServiceWatch','Aria trebuie autorizată și agreată. Verificarea serviciilor publice, DNS/TLS și priorităților de remediere. Chatul nu pornește scanări.','Aria activelor?','Site-uri / domenii publice|Gateway-uri expuse|Mai multe active publice|Necunoscut','Obiectiv principal?','Evaluare expunere|Verificare remediere|Discuție pilot monitorizare|Necunoscut'],fr:['Exposition externe — pilote ServiceWatch','Le périmètre doit être autorisé et convenu. Revue des services publics, DNS/TLS et priorités de remédiation. Aucun scan lancé par ce chat.','Périmètre ?','Sites / domaines publics|Passerelles exposées|Plusieurs actifs publics|Inconnu','Objectif principal ?','Revue exposition|Vérification remédiation|Discussion pilote supervision|Inconnu']},
    cve:{match:/\b(?:cve(?: \d{4} \d+)?|vulnerability management|vulnerability assessment|vulnerability remediation|gestion des vulnerabilites|gestionarea vulnerabilitatilor|remediere vulnerabilitati|remediation des vulnerabilites)\b/,actions:['cve','briefing','contact'],en:['Vulnerability applicability and remediation','A CVE or risk score alone does not establish exposure. Confirm affected product, deployed version, prerequisites and vendor guidance.','Product family?','Fortinet|Palo Alto Networks|Check Point|Cisco|Other / unknown','Main objective?','Applicability review|Patch prioritization|Mitigation / validation|Unknown'],ro:['Aplicabilitate CVE și remediere','Un CVE sau scor nu confirmă expunerea. Verifică produsul, versiunea, precondițiile și recomandările vendorului.','Familie de produse?','Fortinet|Palo Alto Networks|Check Point|Cisco|Altul / necunoscut','Obiectiv principal?','Review aplicabilitate|Prioritizare patch|Mitigare / validare|Necunoscut'],fr:['Applicabilité CVE et remédiation','Un CVE ou score ne prouve pas l’exposition. Vérifiez produit, version, prérequis et avis fournisseur.','Famille de produits ?','Fortinet|Palo Alto Networks|Check Point|Cisco|Autre / inconnu','Objectif principal ?','Revue applicabilité|Priorisation correctifs|Mitigation / validation|Inconnu']}
  };
  const domainOrder=['incident','cve','vpn','automation','exposure','fabric','routing','network'];
  const domainIntent=/\b(?:i need|we need|i want|we want|looking for|i have|we have|need|help me|help us|vreau|am nevoie|avem nevoie|doresc|ajuta ma|je souhaite|je veux|j ai besoin|nous avons besoin|nous souhaitons|nous avons|aidez moi)\b/;
  const educational=/^(?:how (?:do|does|can|is|to)|what (?:is|are|does)|why|explain|cum|ce este|comment|pourquoi|explique)\b/;
  const cancelGuide=/^(?:cancel|stop|exit|annule|annuler|anuleaza|opreste|renunta|cancel guided review|anuleaza evaluarea ghidata|annuler la revue guidee)$/;
  const domainCopy=(id,l)=>domains[id][l]||domains[id].en;
  const menuNames={en:'Choose a technical consultation area:',ro:'Alege aria consultației tehnice:',fr:'Choisissez le domaine de consultation technique :'};
  const firewallNames={en:'Firewall security review',ro:'Review securitate firewall',fr:'Revue sécurité pare-feu'};
  const domainLabels={en:['Environment / platform','Objective'],ro:['Mediu / platformă','Obiectiv'],fr:['Environnement / plateforme','Objectif']};
  function guideMenu(l,c){
    return {text:menuNames[l]||menuNames.en,state:{domain:'menu',step:'menu'},choices:[firewallNames[l],...domainOrder.map(id=>domainCopy(id,l)[0]),c.cancel],actions:[]};
  }
  function domainStep(id,l,c,s,intro){
    const d=domains[id], t=domainCopy(id,l);
    if(s.step==='environment'||s.step==='objective'){
      const i=s.step==='environment'?2:4;
      return {text:(intro?t[0]+'\n'+t[1]+'\n\n':'')+t[i],state:s,choices:[...t[i+1].split('|'),c.cancel],actions:d.actions};
    }
    const fields=domainLabels[l]||domainLabels.en;
    const cveLine=s.cve?'\nCVE: '+s.cve:'';
    const summary=c.finish+'\n'+t[0]+cveLine+'\n'+fields[0]+': '+t[3].split('|')[s.environment]+'\n'+fields[1]+': '+t[5].split('|')[s.objective]+'\n'+c.notSent;
    return {text:summary,state:null,summary,copyLabel:c.copy,copied:c.copied,copyFail:c.copyFail,actions:[...new Set([...d.actions,'book'])]};
  }
  function guided(question,language,previous){
    if(typeof question!=='string')return null;
    const l=guideCopy[language]?language:'en', c=guideCopy[l], q=norm(question);
    if(previous&&cancelGuide.test(q))return {text:c.cancelled,actions:[],state:null};
    const menu=/^(?:start (?:a )?(?:guided )?(?:technical )?consultation|guided consultation|technical consultation|consultatie ghidata|incepe consultatia|consultation guidee|demarrer une consultation)$/.test(q);
    if(menu)return guideMenu(l,c);
    if(previous?.domain==='menu'){
      if(unsafe(question))return {...guideMenu(l,c),text:c.sensitive,redacted:true};
      if(Object.values(firewallNames).some(v=>norm(v)===q))return firewallGuided(l==='ro'?'Am nevoie de un audit firewall':l==='fr'?'Je souhaite une revue de pare-feu':'I need a firewall assessment',l,null);
      const id=domainOrder.find(id=>['en','ro','fr'].some(loc=>norm(domainCopy(id,loc)[0])===q));
      if(id)return domainStep(id,l,c,{domain:id,step:'environment',environment:null,objective:null},true);
      return educational.test(q)?null:{...guideMenu(l,c),redacted:true};
    }
    if(previous?.domain&&domains[previous.domain]){
      const id=previous.domain,s={...previous}, t=domainCopy(id,l);
      if(unsafe(question))return {...domainStep(id,l,c,s,false),text:c.sensitive,redacted:true};
      const index=s.step==='environment'?3:5;
      const i=t[index].split('|').findIndex(v=>norm(v)===q);
      if(i<0){if(educational.test(q))return null;return {...domainStep(id,l,c,s,false),redacted:true};}
      if(s.step==='environment'){s.environment=i;s.step='objective';}
      else{s.objective=i;s.step='done';}
      return domainStep(id,l,c,s,false);
    }
    // Preserve the established firewall journey and avoid stealing its follow-ups.
    if(previous?.step)return firewallGuided(question,l,previous);
    if(domainIntent.test(q)&&!educational.test(q)){
      // Prefer explicit operational problem categories over generic firewall assessment.
      const id=domainOrder.find(id=>domains[id].match.test(q));
      if(id){
        if(unsafe(question))return {text:c.sensitive,actions:[],state:null,redacted:true};
        const cv=id==='cve'&&/\bCVE-\d{4}-\d{4,8}\b/i.exec(question)?.[0].toUpperCase();
        return domainStep(id,l,c,{domain:id,step:'environment',environment:null,objective:null,cve:cv||null},true);
      }
    }
    return firewallGuided(question,l,previous);
  }

  return Object.freeze({answer,reply,action,feedReply,guided});
});
