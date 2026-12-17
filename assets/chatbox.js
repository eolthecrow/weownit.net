(() => {
  const API_ENDPOINT = window.NETWORK_SECURITY_CHAT_ENDPOINT || "";
  const isLive = Boolean(API_ENDPOINT);

  const copy = {
    en:{
      open:'Open Network & Security Assistant', close:'Close chat', send:'Send message', input:'Your question',
      title:"Network & Security Assistant",
      backToTop:"Back to top",
      status:isLive?"AI assistant":"",
      greetingReply:"Hello! How can I help you today?",
      placeholder:"Enter your question...",
      quickLabel:"Quick links",
      quickActions:["Services","Tools","Products","About","Contact"],
      quickHint:"Or ask any technical question below.",
      privacyHint:"Do not share passwords, API keys, private keys, or sensitive customer data.",
      thinking:"Thinking…",
      unavailable:"The AI assistant is temporarily unavailable. You can still use Contact above.",
      error:"I couldn't reach the assistant right now. Please try again."
    },
    ro:{
      open:'Deschide asistentul de rețele și securitate', close:'Închide conversația', send:'Trimite mesajul', input:'Întrebarea ta',
      title:"Asistent Rețele & Securitate",
      backToTop:"Înapoi sus",
      status:isLive?"Asistent AI":"",
      greetingReply:"Salut! Cu ce te pot ajuta astăzi?",
      placeholder:"Scrie întrebarea...",
      quickLabel:"Acces rapid",
      quickActions:["Servicii","Instrumente","Produse","Despre","Contact"],
      quickHint:"Sau scrie mai jos orice întrebare tehnică.",
      privacyHint:"Nu trimite parole, chei API, chei private sau date sensibile ale clienților.",
      thinking:"Analizez…",
      unavailable:"Asistentul AI este temporar indisponibil. Poți folosi în continuare Contact.",
      error:"Nu pot contacta asistentul momentan. Încearcă din nou."
    },
    fr:{
      open:'Ouvrir l’assistant réseaux et sécurité', close:'Fermer la conversation', send:'Envoyer le message', input:'Votre question',
      title:"Assistant Réseaux & Sécurité",
      backToTop:"Retour en haut",
      status:isLive?"Assistant IA":"",
      greetingReply:"Bonjour ! Comment puis-je vous aider aujourd’hui ?",
      placeholder:"Votre question...",
      quickLabel:"Accès rapide",
      quickActions:["Services","Outils","Produits","À propos","Contact"],
      quickHint:"Ou posez ci-dessous toute question technique.",
      privacyHint:"Ne partagez pas de mots de passe, clés API, clés privées ou données client sensibles.",
      thinking:"Analyse…",
      unavailable:"L’assistant IA est temporairement indisponible. Vous pouvez toujours utiliser Contact.",
      error:"Impossible de joindre l’assistant pour le moment. Réessayez."
    }
  };

  const voiceCopy={
    en:{mic:"Dictate question",stopMic:"Stop dictation",voice:"Spoken replies",hint:"Dictation may send audio to your browser's speech service. Review the text before sending.",listening:"Listening… speak now.",ready:"Review the dictated text before sending.",failed:"Dictation unavailable or permission denied. You can still type.",speechFailed:"Audio playback unavailable. Read the reply instead."},
    ro:{mic:"Dictează întrebarea",stopMic:"Oprește dictarea",voice:"Răspunsuri vocale",hint:"Dictarea poate trimite audio către serviciul vocal al browserului. Verifică textul înainte de trimitere.",listening:"Ascult… vorbește acum.",ready:"Verifică textul dictat înainte de trimitere.",failed:"Dictarea nu este disponibilă sau permisiunea a fost refuzată. Poți scrie în continuare.",speechFailed:"Redarea audio nu este disponibilă. Citește răspunsul."},
    fr:{mic:"Dicter la question",stopMic:"Arrêter la dictée",voice:"Réponses vocales",hint:"La dictée peut transmettre l’audio au service vocal du navigateur. Vérifiez le texte avant l’envoi.",listening:"Écoute… parlez maintenant.",ready:"Vérifiez le texte dicté avant l’envoi.",failed:"Dictée indisponible ou autorisation refusée. Vous pouvez toujours écrire.",speechFailed:"Lecture audio indisponible. Lisez la réponse."}
  };
  const voiceLocales={en:"en-US",ro:"ro-RO",fr:"fr-FR"};

  const demoAnswer = (q,lang) => {
    const s=q.toLowerCase();
    const answers={
      en:{
        firewall:"For a firewall review, start with management exposure, administrator access and MFA, policy hygiene, unused or overly broad rules, NAT, logging, firmware lifecycle, backups, and recovery readiness. Then prioritize findings by business impact and validate each remediation.",
        incident:"For incident response, begin by confirming scope, severity, ownership, evidence preservation, and decision authority. Contain only after you understand what evidence could be lost, then validate recovery and document lessons learned.",
        assessment:"A network security assessment should cover assets and exposed services, management planes, trust boundaries, privileged access, segmentation, logging, resilience, backups, and remediation priorities.",
        segment:"Start by mapping users, workloads, management systems, third parties, and critical services. Define trust boundaries, then review north-south and east-west paths and enforce least-privilege connectivity.",
        automat:"Use automation where work is repeatable and verifiable: configuration backup, pre/post checks, compliance validation, drift detection, reporting, and controlled changes.",
        troubleshoot:"Capture the last known-good state first. Then work from symptoms to evidence, form a hypothesis, test one variable at a time, and verify the outcome before closing the incident.",
        default:"This demo is currently limited to the site's core topics. Try asking about a firewall review, incident response, network security assessment, segmentation, troubleshooting, or automation."
      },
      ro:{
        firewall:"Pentru un review de firewall, începe cu expunerea managementului, accesul administratorilor și MFA, igiena politicilor, regulile neutilizate sau prea permisive, NAT, logging, lifecycle-ul firmware-ului, backup-urile și recovery readiness. Apoi prioritizează constatările după impact și validează remedierea.",
        incident:"Pentru incident response, confirmă mai întâi scopul, severitatea, ownership-ul, păstrarea dovezilor și autoritatea de decizie. Aplică containment după ce înțelegi ce dovezi pot fi pierdute, apoi validează recovery-ul și documentează lecțiile învățate.",
        assessment:"O evaluare de securitate a rețelei ar trebui să acopere activele și serviciile expuse, planele de management, trust boundaries, accesul privilegiat, segmentarea, logarea, reziliența, backup-urile și prioritățile de remediere.",
        segment:"Începe prin a mapa utilizatorii, workload-urile, sistemele de management, terții și serviciile critice. Definește trust boundaries, apoi verifică fluxurile north-south și east-west și aplică least privilege.",
        automat:"Folosește automatizarea acolo unde activitatea este repetabilă și verificabilă: backup de configurație, pre/post checks, compliance validation, drift detection, raportare și schimbări controlate.",
        troubleshoot:"Capturează mai întâi ultima stare cunoscută ca fiind bună. Apoi pornește de la simptome și dovezi, formulează o ipoteză, testează câte o variabilă și validează rezultatul înainte de închiderea incidentului.",
        default:"Acest demo este limitat momentan la ariile principale ale site-ului. Încearcă o întrebare despre firewall review, incident response, network security assessment, segmentare, troubleshooting sau automatizare."
      },
      fr:{
        firewall:"Pour une revue de firewall, commencez par l’exposition du plan de gestion, les accès administrateurs et le MFA, l’hygiène des politiques, les règles inutilisées ou trop larges, le NAT, la journalisation, le cycle de vie du firmware, les sauvegardes et la capacité de récupération. Priorisez ensuite les constats selon l’impact et validez chaque remédiation.",
        incident:"Pour la réponse aux incidents, confirmez d’abord le périmètre, la sévérité, les responsabilités, la préservation des preuves et l’autorité de décision. Contenez ensuite l’incident sans compromettre les preuves, puis validez la récupération et documentez les enseignements.",
        assessment:"Une évaluation de sécurité réseau doit couvrir les actifs et services exposés, les plans de gestion, les frontières de confiance, les accès privilégiés, la segmentation, la journalisation, la résilience, les sauvegardes et les priorités de remédiation.",
        segment:"Commencez par cartographier les utilisateurs, workloads, systèmes de gestion, tiers et services critiques. Définissez les frontières de confiance, puis examinez les flux nord-sud et est-ouest et appliquez le moindre privilège.",
        automat:"Automatisez les tâches répétables et vérifiables : sauvegarde de configuration, contrôles avant/après changement, validation de conformité, détection de dérive, reporting et changements contrôlés.",
        troubleshoot:"Capturez d’abord le dernier état connu comme fonctionnel. Passez ensuite des symptômes aux preuves, formulez une hypothèse, testez une variable à la fois et validez le résultat avant de clôturer l’incident.",
        default:"Cette démo est actuellement limitée aux principaux sujets du site. Essayez une question sur les firewalls, la réponse aux incidents, l’évaluation réseau, la segmentation, le dépannage ou l’automatisation."
      }
    };
    const a=answers[lang]||answers.en;
    if(/firewall|fortigate|palo alto|panorama/.test(s)) return a.firewall;
    if(/incident|ransom|breach|contain|response/.test(s)) return a.incident;
    if(/assess|audit|review|evalu|évalu/.test(s)) return a.assessment;
    if(/segment|vlan|vrf|zero trust|trust bound/.test(s)) return a.segment;
    if(/automat|ansible|compliance|drift|ci\/cd/.test(s)) return a.automat;
    if(/troubleshoot|diagnos|vpn|routing|sd-wan|outage/.test(s)) return a.troubleshoot;
    return a.default;
  };

  const greetingReply=(value,language)=>{
    const q=value.trim().toLowerCase().replace(/[!.?]+$/,"").trim();
    const greetings=/^(hello|hi|hey|salut|buna|bună|bonjour)$/i;
    if(!greetings.test(q)) return null;
    const t=copy[language]||copy.en;
    return t.greetingReply;
  };

  const routeWithLanguage=(path,language=lang())=>{
    const [base,hash=""]=path.split("#");
    const separator=base.includes("?")?"&":"?";
    return (base.startsWith("/")?base:"/"+base)+separator+"lang="+encodeURIComponent(language)+(hash?"#"+hash:"");
  };

  const quickTargets=["index.html#services","tools.html","store.html","about.html","contact.html"];

  // Explicit site navigation is handled locally, before commercial facts or AI.
  // Match whole destinations, never arbitrary URLs or technical keyword fragments.
  const explicitNavigationTarget=(value,language)=>{
    let q=value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
      .replace(/[’']/g," ").replace(/[-–—]/g," ").replace(/[.!?]+$/,"").replace(/\s+/g," ").trim();
    q=q.replace(/^(?:(?:please|can you|could you|would you|poti sa|puteti sa|te rog|va rog|pouvez vous|peux tu|s il vous plait)\s+)+/,"");
    const command=/^(?:show me|show|open|go to|take me to|navigate to|bring me to|display|where is|where can i find|i want to see|arata mi|arata|deschide mi|deschide|du ma la|mergi la|unde este|unde gasesc|vreau sa vad|montre moi|montrez moi|affiche|affichez|ouvre|ouvrez|aller a|emmene moi a|ou est|ou trouver|je veux voir)\s+/;
    const explicit=command.test(q);
    if(explicit)q=q.replace(command,"").replace(/^(?:the|your|our|la|le|les|l|votre|vos|pagina de|pagina|sectiunea de|sectiunea|page de|page des|page|rubrique)\s+/,"")
      .replace(/^(?:the|your|la|le|les|l|votre|vos|de|des|du|page de|page|pagina de|pagina)\s+/,"")
      .replace(/\s+(?:page|section|tab|pagina|sectiune|please|te rog|s il vous plait)$/,"").trim();
    const routes=[
      [/^(?:contact|contact us|contact page|contacte|contactez nous)$/, "contact.html"],
      [/^(?:booking|booking page|book a call|book a consultation|schedule a call|programare|programari|rezervare|rendez vous|prise de rendez vous)$/, "contact.html#book"],
      [/^(?:home|homepage|home page|acasa|pagina principala|accueil)$/, "index.html#top"],
      [/^(?:briefing|security briefing|news|latest news|stiri|noutati|actualites|veille securite)$/, "briefing.html"],
      [/^(?:services|servicii|serviciile|consulting|consultanta|conseil|prestations)$/, "index.html#services"],
      [/^(?:tools|security tools|instrumente|instrumentele|unelte|outils|outils de securite)$/, "tools.html"],
      [/^(?:products|products page|store|shop|resources|guides|toolkits|produse|produsele|magazin|resurse|produits|boutique|ressources)$/, "store.html"],
      [/^(?:about|about us|about vladimir|despre|despre noi|despre vladimir|a propos|a propos de vladimir)$/, "about.html"],
      [/^(?:privacy|privacy notice|privacy policy|confidentialitate|politica de confidentialitate|confidentialite|politique de confidentialite)$/, "privacy.html"],
      [/^servicewatch$/, "servicewatch-how.html"],
      [/^web check$/, "tools.html#web-check"],
      [/^cve risk lens$/, "tools.html#cve-risk-lens"],
      [/^firewall change review$/, "tools-existing.html#firewall-change-review"],
      [/^incident evidence triage$/, "tools-existing.html#incident-evidence-triage"],
      [/^(?:free sample|sample report|raport exemplu|rapport exemple)$/, "store.html#network-security-assessment-sample"]
    ];
    // Bare Home/Briefing are unambiguous. Other legacy shortcuts keep existing behavior.
    if(!explicit&&!/^(?:home|homepage|home page|acasa|accueil|briefing|security briefing)$/.test(q))return null;
    const match=routes.find(([pattern])=>pattern.test(q));
    return match?routeWithLanguage(match[1],language):null;
  };

  const localIntentTarget=(value,language)=>{
    const q=value.trim().toLowerCase();
    const patterns={
      contact:/^(contact|contact me|get in touch|how can i contact you|i want to contact you|vreau sa te contactez|vreau să te contactez|cum te contactez|contacteaza-ma|contactează-mă|je veux vous contacter|comment vous contacter|prendre contact)$/i,
      schedule:/^(schedule|book|book a call|schedule a call|book a discussion|schedule discussion|programare|programeaza|programează|vreau o programare|programeaza o discutie|programează o discuție|rendez-vous|prendre rendez-vous|planifier un appel)$/i,
      store:/^(toolkits|toolkit|pachete|pachet|kits|kit|resources|resurse|ressources|store|shop|products|buy|buy a product|magazin|produse|cumpar|cumpăr|vreau sa cumpar|vreau să cumpăr|boutique|produits|acheter)$/i,
      services:/^(services|your services|what services do you offer|servicii|ce servicii oferi|ce servicii oferiti|ce servicii oferiți|vos services|quels services proposez-vous)$/i,
      about:/^(about|about you|about vladimir|who are you|despre|despre tine|despre vladimir|qui êtes-vous|a propos|à propos)$/i,
      tools:/^(tools|your tools|instrumente|unelte|outils|vos outils)$/i
    };
    if(patterns.contact.test(q)) return routeWithLanguage("contact.html",language);
    if(patterns.schedule.test(q)) return routeWithLanguage("contact.html#book",language);
    if(patterns.store.test(q)) return routeWithLanguage("store.html",language);
    if(patterns.services.test(q)) return routeWithLanguage("index.html#services",language);
    if(patterns.about.test(q)) return routeWithLanguage("about.html",language);
    if(patterns.tools.test(q)) return routeWithLanguage("tools.html",language);
    return null;
  };

  const dockCopy={
    en:{ask:"Ask Me Anything",book:"Book",bookLabel:"Book a consultation",question:"Ask a question...",name:"weownit AI Assistant",idle:"Ready to help",speaking:"Speaking…",voiceHint:"Voice uses your browser’s speech service. Review before sending.",unsupported:"Voice input is unavailable in this browser. You can still type."},
    ro:{ask:"Întreabă-mă",book:"Programare",bookLabel:"Programează o consultație",question:"Pune o întrebare...",name:"Asistent AI weownit",idle:"Gata să te ajut",speaking:"Vorbesc…",voiceHint:"Vocea folosește serviciul vocal al browserului. Verifică textul înainte de trimitere.",unsupported:"Dictarea nu este disponibilă în acest browser. Poți scrie în continuare."},
    fr:{ask:"Posez vos questions",book:"Réserver",bookLabel:"Réserver une consultation",question:"Posez une question...",name:"Assistant IA weownit",idle:"Prêt à vous aider",speaking:"Je parle…",voiceHint:"La voix utilise le service vocal du navigateur. Vérifiez le texte avant l’envoi.",unsupported:"La dictée est indisponible dans ce navigateur. Vous pouvez écrire."}
  };
  const dock=document.createElement("aside");
  dock.className="va-assistant-dock";
  dock.innerHTML=`
    <div class="va-dock-top">
      <button class="va-chat-launcher" type="button" aria-expanded="false">
        <span class="va-dock-orb" aria-hidden="true"><span class="va-wave"><i></i><i></i><i></i><i></i><i></i></span></span><span class="va-dock-dot" aria-hidden="true"></span><span class="va-dock-label"></span>
      </button>

    </div>

  `;
  const launcher=dock.querySelector(".va-chat-launcher");
  /* Opening from the launcher starts voice mode when dictation is supported. */
  const panel=document.createElement("section");
  panel.className="va-chat";
  panel.id="va-chat-panel";
  launcher.setAttribute("aria-controls",panel.id);
  launcher.setAttribute("aria-expanded","false");
  panel.setAttribute("aria-label","Network & Security Assistant");
  panel.innerHTML=`
    <div class="va-chat-head">
      <div class="va-chat-avatar" aria-hidden="true"><img src="/assets/va-symbol.svg?v=2" alt=""></div>
      <div class="va-chat-title"><strong></strong><span></span></div>
      <button class="va-chat-voice" type="button" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <a class="va-dock-book" href="/contact.html#book"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="6" width="16" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 3v6m8-6v6M4 11h16m-12 4h2m4 0h2m-8 3h2m4 0h2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span></span></a>
      <button class="va-chat-close" type="button" aria-label="Close chat">×</button>
    </div>
    <div class="va-voice-stage" hidden>
      <div class="va-stage-orb" aria-hidden="true"><span class="va-wave"><i></i><i></i><i></i><i></i><i></i></span></div>
      <strong class="va-stage-label"></strong><small class="va-stage-hint"></small>
    </div>
    <div class="va-chat-messages" aria-live="polite"></div>
    <form class="va-chat-form">
      <textarea rows="1" maxlength="1200"></textarea>
      <button class="va-chat-mic" type="button" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>
      <button class="va-chat-send" type="submit" aria-label="Send message">↑</button>
      <div class="va-chat-voice-status" role="status" hidden></div>
    </form>`;

  document.body.append(panel,dock);
  document.documentElement.classList.add("va-mobile-dock");
  const book=panel.querySelector(".va-dock-book");

  const backToTop=document.createElement("button");
  backToTop.className="site-back-to-top";
  backToTop.type="button";
  backToTop.setAttribute("aria-label",copy.en.backToTop);
  backToTop.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 14.5 5.5-5 5.5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(backToTop);
  const updateBackToTop=()=>backToTop.classList.toggle("is-visible",Math.max(window.scrollY,document.body.scrollTop||0)>480);
  window.addEventListener("scroll",updateBackToTop,{passive:true});
  document.body.addEventListener("scroll",updateBackToTop,{passive:true});
  updateBackToTop();
  backToTop.addEventListener("click",()=>{
    const page=document.body.scrollTop>0?document.body:window;
    page.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  });

  const messages=panel.querySelector(".va-chat-messages");
  const input=panel.querySelector("textarea");
  const send=panel.querySelector(".va-chat-send");
  const history=[];

  const lang=()=>["en","ro","fr"].includes(document.documentElement.lang)?document.documentElement.lang:"en";
  const form=panel.querySelector("form");
  const mic=panel.querySelector(".va-chat-mic");
  const voice=panel.querySelector(".va-chat-voice");
  const voiceStatus=panel.querySelector(".va-chat-voice-status");
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const synthesis=window.speechSynthesis;
  const canSpeak=Boolean(synthesis&&window.SpeechSynthesisUtterance);
  const policy=document.permissionsPolicy||document.featurePolicy;
  const canDictate=Boolean(Recognition&&window.isSecureContext&&(!policy?.allowsFeature||policy.allowsFeature("microphone")));
  const stage=panel.querySelector(".va-voice-stage");
  let voiceMode=false;
  const dc=()=>dockCopy[lang()]||dockCopy.en;
  const refreshStage=()=>{
    stage.hidden=!voiceMode;
    panel.classList.toggle("is-voice-mode",voiceMode);
    const state=recognition?"listening":utterance?"speaking":send.disabled?"thinking":"idle";
    stage.setAttribute("data-state",state);
    stage.querySelector(".va-stage-label").textContent=state==="listening"?vc().listening:state==="speaking"?dc().speaking:state==="thinking"?copy[lang()].thinking:dc().idle;
    stage.querySelector(".va-stage-hint").textContent=canDictate?dc().voiceHint:dc().unsupported;
  };
  let recognition=null, voiceEnabled=false, lastReply=null, utterance=null;
  const vc=()=>voiceCopy[lang()]||voiceCopy.en;
  const status=(key)=>{voiceStatus.hidden=!key;voiceStatus.textContent=key?vc()[key]:"";};
  const refreshVoice=()=>{
    mic.hidden=!canDictate;
    voice.hidden=!canSpeak;
    form.classList.toggle("has-mic",canDictate);
    mic.setAttribute("aria-label",recognition?vc().stopMic:vc().mic);
    mic.title=recognition?vc().stopMic:vc().mic;
    mic.setAttribute("aria-pressed",String(Boolean(recognition)));
    voice.setAttribute("aria-label",vc().voice);
    voice.title=vc().voice;
    voice.setAttribute("aria-pressed",String(voiceEnabled));
    refreshStage();
  };
  const stopSpeech=()=>{
    const active=utterance;utterance=null;
    if(active&&canSpeak)synthesis.cancel();
    refreshStage();
  };
  const abortDictation=()=>{
    const active=recognition;recognition=null;
    if(active){try{active.abort();}catch(_){}}
    refreshVoice();status(canDictate?"hint":null);
  };
  const speak=(reply)=>{
    if(!canSpeak||!voiceEnabled||recognition||!panel.classList.contains("is-open")||!reply?.text)return;
    stopSpeech();
    try{
      const message=new window.SpeechSynthesisUtterance(reply.text);
      message.lang=voiceLocales[reply.language]||voiceLocales.en;
      const voices=synthesis.getVoices();
      const matching=voices.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===message.lang.toLowerCase().split("-")[0]);
      const selected=matching.find(v=>v.localService&&v.lang.toLowerCase()===message.lang.toLowerCase())||matching.find(v=>v.localService)||matching.find(v=>v.lang.toLowerCase()===message.lang.toLowerCase())||matching[0];
      if(selected)message.voice=selected;
      utterance=message;
      message.onend=()=>{if(utterance===message){utterance=null;refreshStage();resumeListening();}};
      message.onerror=()=>{if(utterance===message){utterance=null;status("speechFailed");refreshStage();resumeListening();}};
      synthesis.speak(message);refreshStage();
    }catch(_){utterance=null;status("speechFailed");}
  };
  const completedReply=(text,language)=>{
    if(typeof text!=="string")return;
    lastReply={text,language};
    if(language===lang())speak(lastReply);
    resumeListening();
  };
  voice.addEventListener("click",()=>{
    if(!canSpeak)return;
    voiceEnabled=!voiceEnabled;
    refreshVoice();
    if(voiceEnabled&&lastReply?.language===lang()){abortDictation();speak(lastReply);}
    if(!voiceEnabled){stopSpeech();resumeListening();}
  });
  let keepListening=false, restartTimer;
  const resumeListening=()=>{
    clearTimeout(restartTimer);
    if(keepListening&&!document.hidden&&panel.classList.contains("is-open")){
      restartTimer=setTimeout(()=>{if(!recognition&&!utterance&&!send.disabled)startDictation();},250);
    }
  };
  const startDictation=()=>{
    if(!canDictate||send.disabled)return;
    if(recognition)return;
    stopSpeech();
    const heard=new Set();
    let active;
    try{
      active=new Recognition();
      active.lang=voiceLocales[lang()];
      active.continuous=true;
      active.interimResults=false;
      active.maxAlternatives=1;
      recognition=active;
      let outcome="hint";
      active.onresult=event=>{
        if(recognition!==active)return;
        const words=Array.from(event.results).map((result,index)=>{
          if(!result.isFinal||heard.has(index))return "";
          heard.add(index);
          return result[0].transcript;
        }).filter(Boolean).join(" ").trim();
        if(words)input.value=[input.value.trim(),words].filter(Boolean).join(" ").slice(0,input.maxLength);
      };
      active.onerror=event=>{
        if(recognition!==active)return;
        if(event.error==="no-speech")return;
        keepListening=false;recognition=null;refreshVoice();status("failed");
      };
      active.onend=()=>{
        if(recognition!==active)return;
        recognition=null;refreshVoice();status(outcome);resumeListening();
      };
      active.start();refreshVoice();status("listening");
    }catch(_){keepListening=false;recognition=null;refreshVoice();status("failed");}
  };
  mic.addEventListener("click",()=>{
    if(keepListening||recognition){keepListening=false;clearTimeout(restartTimer);abortDictation();return;}
    keepListening=true;startDictation();
  });
  const stopVoice=()=>{keepListening=false;clearTimeout(restartTimer);abortDictation();stopSpeech();voiceEnabled=false;refreshVoice();};
  window.addEventListener("pagehide",stopVoice);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopVoice();});

  const add=(text,role,note)=>{
    const el=document.createElement("div");
    el.className=`va-msg ${role}`;
    el.textContent=text;
    el.lang=lang();
    messages.appendChild(el);
    if(note){
      const n=document.createElement("div");
      n.className="va-msg-note";n.textContent=note;messages.appendChild(n);
    }
    messages.scrollTop=messages.scrollHeight;
    return el;
  };
  // Render only known, first-party actions using the existing assistant styling.
  const appendActions=(reply,language)=>{
    const facts=window.WeownitSiteFacts;
    const actions=(reply.actions||[]).map(id=>facts?.action?.(id,language)).filter(Boolean);
    const articles=(reply.articles||[]).filter(a=>/^briefing\/[a-z0-9-]+\.html$/.test(a.path));
    if(!actions.length&&!articles.length)return;
    const group=document.createElement("div");group.className="va-chat-suggestions";
    for(const action of [...articles,...actions]){
      const button=document.createElement("button");button.type="button";button.textContent=action.label;
      button.onclick=()=>{window.location.href=routeWithLanguage(action.path,language);};
      group.appendChild(button);
    }
    messages.appendChild(group);messages.scrollTop=messages.scrollHeight;
  };
  // Guided scope is private to the current page and never enters model history.
  let guidedState=null, guidedRevision=0;
  const appendGuidedControls=(reply,language)=>{
    if(!reply.choices?.length&&!reply.summary)return;
    const group=document.createElement("div");group.className="va-chat-suggestions";
    const revision=guidedRevision;
    for(const choice of reply.choices||[]){
      const button=document.createElement("button");button.type="button";button.textContent=choice;
      button.onclick=()=>{
        if(revision!==guidedRevision||send.disabled)return;
        input.value=choice;form.requestSubmit();
      };
      group.appendChild(button);
    }
    if(reply.summary){
      const button=document.createElement("button");button.type="button";button.textContent=reply.copyLabel;
      const status=document.createElement("div");status.className="va-msg-note";status.setAttribute("role","status");status.lang=language;
      button.onclick=async()=>{
        try{await window.navigator.clipboard.writeText(reply.summary);status.textContent=reply.copied;}
        catch(_){status.textContent=reply.copyFail;}
      };
      group.appendChild(button);messages.appendChild(group);messages.appendChild(status);
    }else messages.appendChild(group);
    messages.scrollTop=messages.scrollHeight;
  };
  const remember=(q,a)=>{
    history.push({role:"user",content:q},{role:"assistant",content:a});
    if(history.length>6)history.splice(0,history.length-6);
  };
  const latestBriefing=async language=>{
    const facts=window.WeownitSiteFacts;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),5000);
    try{
      const response=await fetch("/briefing/feed-"+language+".xml",{cache:"no-cache",signal:controller.signal,redirect:"error",credentials:"same-origin"});
      if(!response.ok)throw Error("Briefing unavailable");
      const source=await response.text();
      if(source.length>512000||/<!DOCTYPE|<!ENTITY/i.test(source))throw Error("Invalid briefing feed");
      const xml=new DOMParser().parseFromString(source,"application/xml");
      if(xml.querySelector("parsererror")||!xml.querySelector("rss > channel"))throw Error("Invalid briefing feed");
      const records=Array.from(xml.querySelectorAll("rss > channel > item")).slice(0,80).map(item=>{
        const date=new Date(item.querySelector("pubDate")?.textContent||"");
        return {title:item.querySelector("title")?.textContent,link:item.querySelector("link")?.textContent,date:Number.isFinite(date.getTime())?date.toISOString().slice(0,10):""};
      });
      return facts.feedReply(records,language);
    }catch(_){return facts.feedReply([],language);}
    finally{clearTimeout(timeout);}
  };
  let openingGreeting;
  let suggestions;
  let quickLabel;
  let consultationButton;
  let quickHint;
  let privacyHint;
  const refresh=()=>{
    const t=copy[lang()]||copy.en;
    backToTop.setAttribute("aria-label",t.backToTop);
    panel.setAttribute("aria-label",dc().name);
    const launcherLabel={en:"Ask weownit",ro:"Întreabă weownit",fr:"Demander à weownit"}[lang()];
    launcher.setAttribute("aria-label",launcherLabel);
    dock.querySelector(".va-dock-label").textContent=launcherLabel;
    book.querySelector("span").textContent=dc().book;
    book.setAttribute("aria-label",dc().bookLabel);
    book.setAttribute("href",routeWithLanguage("/contact.html#book"));
    panel.querySelector(".va-chat-close").setAttribute("aria-label",t.close);
    send.setAttribute("aria-label",t.send);
    input.setAttribute("aria-label",t.input);
    panel.querySelector(".va-chat-title strong").textContent=dc().name;
    panel.querySelector(".va-chat-title span").textContent=t.status;
    input.placeholder=t.placeholder;
    refreshVoice();
    if(!recognition)status(canDictate?"hint":null);
    if(!suggestions){
      openingGreeting=add(t.greetingReply,"bot");
      quickLabel=document.createElement("div");
      quickLabel.className="va-chat-quick-label";
      suggestions=document.createElement("div");suggestions.className="va-chat-suggestions";
      quickTargets.forEach((target,index)=>{
        const b=document.createElement("button");b.type="button";
        b.onclick=()=>{window.location.href=routeWithLanguage(target);};
        suggestions.appendChild(b);
      });
      consultationButton=document.createElement("button");consultationButton.type="button";
      consultationButton.onclick=()=>{if(send.disabled)return;input.value=({en:"Start guided consultation",ro:"Consultație ghidată",fr:"Consultation guidée"}[lang()]);form.requestSubmit();};
      suggestions.appendChild(consultationButton);
      quickHint=document.createElement("div");
      quickHint.className="va-chat-quick-hint";
      privacyHint=document.createElement("div");
      privacyHint.className="va-chat-privacy-hint";
      messages.append(quickLabel,suggestions,quickHint,privacyHint);
    }
    openingGreeting.textContent=t.greetingReply;
    openingGreeting.lang=lang();
    quickLabel.textContent=t.quickLabel;
    quickHint.textContent=t.quickHint;
    privacyHint.textContent=t.privacyHint;
    [...suggestions.children].forEach((button,index)=>button.textContent=t.quickActions[index]||({en:"Guided consultation",ro:"Consultație ghidată",fr:"Consultation guidée"}[lang()]));
  };
  const close=()=>{
    stopVoice();voiceMode=false;panel.classList.remove("is-open");dock.hidden=false;
    launcher.setAttribute("aria-expanded","false");refreshStage();launcher.focus();
  };
  const openChat=(mode)=>{
    voiceMode=mode;panel.classList.add("is-open");dock.hidden=true;
    launcher.setAttribute("aria-expanded","true");refresh();
    if(mode){
      if(canDictate){keepListening=true;startDictation();}else input.focus();
    }else input.focus();
  };
  launcher.addEventListener("click",()=>openChat(true));
  panel.querySelector(".va-chat-close").onclick=close;
  panel.addEventListener("keydown",event=>{if(event.key==="Escape"){event.preventDefault();close();}});
  document.addEventListener("site:languagechange",()=>{stopVoice();lastReply=null;guidedState=null;guidedRevision++;refresh();});

  panel.querySelector("form").addEventListener("submit",async e=>{
    e.preventDefault();
    const q=input.value.trim();if(!q || send.disabled)return;
    abortDictation();stopSpeech();
    const language=lang();
    const greeting=greetingReply(q,language);
    if(greeting){
      input.value="";
      add(q,"user");
      add(greeting,"bot");completedReply(greeting,language);
      return;
    }
    const explicitTarget=explicitNavigationTarget(q,language);
    if(explicitTarget){guidedState=null;guidedRevision++;window.location.href=explicitTarget;return;}
    const facts=window.WeownitSiteFacts;
    const wasGuided=Boolean(guidedState);
    const guided=facts?.guided?.(q,language,guidedState);
    guidedRevision++;
    if(guided){
      guidedState=guided.state;input.value="";
      // Do not echo a rejected sensitive entry or include guided details in AI history.
      if(!guided.redacted)add(q,"user");
      add(guided.text,"bot");appendActions(guided,language);appendGuidedControls(guided,language);
      completedReply(guided.text,language);return;
    }
    if(wasGuided)guidedState=null;
    const siteReply=facts?.reply?.(q,language);
    if(siteReply){
      input.value="";add(q,"user");
      if(siteReply.feed){
        send.disabled=true;mic.disabled=true;refreshStage();
        const pending=add((copy[language]||copy.en).thinking,"bot");
        try{
          const reply=await latestBriefing(language);
          pending.textContent=reply.text;pending.lang=language;
          appendActions(reply,language);remember(q,reply.text);completedReply(reply.text,language);
        }finally{
          send.disabled=false;mic.disabled=false;resumeListening();refreshStage();
          if(panel.classList.contains("is-open"))input.focus();
        }
      }else{
        add(siteReply.text,"bot");appendActions(siteReply,language);
        remember(q,siteReply.text);completedReply(siteReply.text,language);
      }
      return;
    }
    // Backward-compatible with cached copies of the previous knowledge script.
    const siteAnswer=facts?.answer(q,language);
    if(siteAnswer){input.value="";add(q,"user");add(siteAnswer,"bot");remember(q,siteAnswer);completedReply(siteAnswer,language);return;}
    const localTarget=localIntentTarget(q,language);
    if(localTarget){
      window.location.href=localTarget;
      return;
    }
    input.value="";add(q,"user");send.disabled=true;mic.disabled=true;refreshStage();
    const t=copy[language]||copy.en;
    const pending=add(t.thinking,"bot");
    try{
      let answer;
      if(isLive){
        const res=await fetch(API_ENDPOINT,{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({message:q,language,history:history.slice(-6)})
        });
        let data={};
        try{data=await res.json();}catch(_){}
        if(!res.ok){
          const requestError=new Error(data.error||("HTTP "+res.status));
          requestError.status=res.status;
          throw requestError;
        }
        answer=data.answer||data.response||t.error;
      }else{
        await new Promise(r=>setTimeout(r,300));
        answer=demoAnswer(q,language);
      }
      pending.textContent=answer;pending.lang=language;completedReply(answer,language);
      remember(q,answer);
    }catch(error){
      console.error("Network & Security Assistant request failed",{
        endpoint:API_ENDPOINT,
        message:error?.message||String(error),
        error
      });
      pending.textContent=(error?.status===429||error?.status===503)?t.unavailable:t.error;
    }finally{
      send.disabled=false;mic.disabled=false;resumeListening();refreshStage();messages.scrollTop=messages.scrollHeight;if(panel.classList.contains("is-open"))input.focus();
    }
  });

  input.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();panel.querySelector("form").requestSubmit();}
  });

  refresh();
})();

