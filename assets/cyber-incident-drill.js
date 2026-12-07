(() => {
  "use strict";
  const copy = {
    en: {
      intro: "Rehearse a VPN incident together. Make three decisions on one screen and take away a remediation plan.",
      brief: "Two sessions, one account", setup: "At 09:10, the service desk reports that one contractor account has simultaneous VPN sessions from two regions. The contractor is supporting a customer rollout. Your team has to decide what to verify and who can act.",
      start: "Start the exercise", decision: "Decision", next: "Next decision", retry: "Retry AI feedback", export: "Download report", restart: "Start again", done: "Team remediation plan", busy: "The AI facilitator is reviewing your decision…",
      failed: "The facilitator could not respond. Your decisions are still here. Retry to continue.", record: "Decisions recorded", proposals: "Proposed follow-up actions (AI)", coach: "AI facilitator", contact: "Discuss a tailored team exercise", privacy: "Only the fictional scenario and selected options are sent to the AI. Download the report before closing or reloading this page.",
      stages: [
        ["Who takes the first action?", "The VPN logs agree on the account name. The owner has yet to confirm either session.", ["Nominate an incident lead, preserve session records and verify with the contractor by phone.", "Pause contractor VPN access and check which customer tasks are affected.", "Keep both sessions active while the service desk gathers more evidence."]],
        ["How will the team coordinate?", "The customer wants an update. The service desk needs an owner and a clear time for the next update.", ["Assign a liaison, share confirmed facts and set a time for the next update.", "Tell the customer the account was compromised before the investigation is complete.", "Wait for a complete timeline before contacting the customer."]],
        ["When can normal access resume?", "The contractor has confirmed one session. Your IAM team can review the other session and issue fresh access.", ["Require identity verification, a session review and monitoring before handover.", "Resume access after a password reset and review the logs later.", "Keep access paused and agree an alternative for the rollout with the customer."]]
      ]
    },
    ro: {
      intro: "Exersați împreună răspunsul la un incident VPN. Luați trei decizii pe același ecran și descărcați un plan de remediere.",
      brief: "Două sesiuni, un singur cont", setup: "La 09:10, echipa de suport observă două sesiuni VPN simultane din regiuni diferite pe contul unui colaborator. Acesta participă la implementarea unui serviciu pentru un client. Echipa trebuie să decidă ce verifică și cine poate interveni.",
      start: "Începe exercițiul", decision: "Decizia", next: "Decizia următoare", retry: "Reîncearcă răspunsul AI", export: "Descarcă raportul", restart: "Reia exercițiul", done: "Planul de remediere al echipei", busy: "Facilitatorul AI analizează decizia…",
      failed: "Facilitatorul nu a răspuns. Deciziile sunt păstrate pe această pagină. Reîncearcă pentru a continua.", record: "Decizii înregistrate", proposals: "Acțiuni propuse de AI", coach: "Facilitator AI", contact: "Discută un exercițiu personalizat pentru echipă", privacy: "Doar scenariul fictiv și opțiunile alese sunt trimise către AI. Descarcă raportul înainte să închizi sau să reîncarci pagina.",
      stages: [
        ["Cine intervine primul?", "Jurnalele VPN indică același cont. Titularul nu a confirmat încă niciuna dintre sesiuni.", ["Desemnăm un coordonator, păstrăm jurnalele și verificăm telefonic cu titularul.", "Suspendăm accesul VPN al colaboratorului și verificăm impactul asupra clientului.", "Lăsăm sesiunile active cât timp echipa de suport strânge dovezi."]],
        ["Cum coordonați răspunsul?", "Clientul cere informații. Echipa de suport are nevoie de un responsabil și de o oră pentru următoarea actualizare.", ["Desemnăm un responsabil, comunicăm faptele confirmate și stabilim ora următoarei informări.", "Anunțăm clientul că a fost compromis contul înainte de finalizarea verificărilor.", "Așteptăm cronologia completă înainte de a contacta clientul."]],
        ["Când poate fi reluat accesul?", "Colaboratorul a confirmat o sesiune. Echipa de identitate poate verifica cealaltă sesiune și poate acorda din nou acces.", ["Cerem verificarea identității, analiza sesiunilor și monitorizare înainte de predare.", "Reluăm accesul după resetarea parolei și verificăm jurnalele ulterior.", "Menținem accesul suspendat și stabilim cu clientul o alternativă pentru implementare."]]
      ]
    },
    fr: {
      intro: "Entraînez votre équipe à gérer un incident VPN. Prenez trois décisions sur un même écran et téléchargez un plan de remédiation.",
      brief: "Deux sessions pour un même compte", setup: "À 09 h 10, le support signale deux sessions VPN simultanées depuis deux régions sur le compte d’un prestataire. Il participe à un déploiement chez un client. Votre équipe doit décider quoi vérifier et qui peut intervenir.",
      start: "Commencer l’exercice", decision: "Décision", next: "Décision suivante", retry: "Réessayer avec l’IA", export: "Télécharger le rapport", restart: "Recommencer", done: "Plan de remédiation de l’équipe", busy: "Le facilitateur IA examine votre décision…",
      failed: "Le facilitateur n’a pas répondu. Vos décisions sont conservées sur cette page. Réessayez pour continuer.", record: "Décisions enregistrées", proposals: "Actions proposées par l’IA", coach: "Facilitateur IA", contact: "Discuter d’un exercice adapté à votre équipe", privacy: "Seuls le scénario fictif et les options choisies sont transmis à l’IA. Téléchargez le rapport avant de fermer ou de recharger cette page.",
      stages: [
        ["Qui intervient en premier ?", "Les journaux VPN indiquent le même compte. Son titulaire n’a encore confirmé aucune des deux sessions.", ["Désigner un responsable, préserver les journaux et appeler le prestataire pour vérifier.", "Suspendre son accès VPN et vérifier les conséquences pour le client.", "Maintenir les sessions pendant que le support collecte les éléments."]],
        ["Comment coordonner la réponse ?", "Le client demande des nouvelles. Le support doit savoir qui le tiendra informé et à quelle heure.", ["Désigner un interlocuteur, partager les faits confirmés et fixer le prochain point.", "Annoncer au client que le compte est compromis avant la fin des vérifications.", "Attendre la chronologie complète avant de contacter le client."]],
        ["Quand rétablir les accès ?", "Le prestataire a confirmé une session. L’équipe chargée des identités peut examiner la seconde et réattribuer les accès.", ["Exiger une vérification d’identité, une revue des sessions et une surveillance avant la reprise.", "Rétablir l’accès après le changement de mot de passe et revoir les journaux plus tard.", "Maintenir la suspension et convenir avec le client d’une autre solution pour le déploiement."]]
      ]
    }
  };

  const el = id => document.getElementById(id);
  let lang = window.SiteI18n.getInitialLanguage();
  let step = -1;
  let decisions = [];
  let feedback = [];
  let pending = false;
  let error = false;
  function button(label, handler) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    node.addEventListener("click", handler);
    return node;
  }
  function decisionLog() {
    const t = copy[lang];
    return decisions.map((choice, i) => (i + 1) + ". " + t.stages[i][2][choice]).join("\n");
  }
  function report() {
    const t = copy[lang];
    return ["Cyber Incident Drill", t.setup, t.record + "\n" + decisionLog(),
      ...feedback.slice(0, -1).map((comment, i) => t.coach + " · " + t.decision + " " + (i + 1) + "\n" + comment),
      t.proposals + "\n" + feedback[feedback.length - 1]].join("\n\n");
  }
  function download() {
    const url = URL.createObjectURL(new Blob([report()], {type: "text/plain;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = "cyber-incident-drill-" + lang + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function advance() {
    step++;
    render();
    el("heading").focus();
  }
  async function facilitate() {
    if (pending) return;
    pending = true;
    error = false;
    render();
    const t = copy[lang];
    const record = decisions.map((choice, i) =>
      [t.stages[i][0], t.stages[i][1], t.stages[i][2][choice]].join("\n")).join("\n\n");
    const final = step === t.stages.length - 1;
    const task = final
      ? "Return exactly three corrective actions in future tense, one for each selected choice, with a proposed owner role, suggested deadline and observable evidence for completion. The interface already shows the exact decisions. Omit any retelling or evaluation of past events. Never claim that a proposed action already happened. Use plain text without Markdown."
      : "Respond to the latest choice as an exercise facilitator. In up to 75 words, give one plausible simulated consequence and one question for the team to discuss before moving on. Ground both in their specific choice.";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch("https://network-security-assistant.vlad-network-security.workers.dev/chat", {
        method: "POST", headers: {"Content-Type": "application/json"}, signal: controller.signal,
        body: JSON.stringify({language: lang, message: ["Defensive tabletop exercise. All events are fictional. Respond in " + ({en:"English",ro:"Romanian",fr:"French"})[lang] + " in plain text. Use only supplied facts. No attack instructions or commands.", t.setup, record, task].join("\n\n")})
      });
      if (!response.ok) throw new Error("unavailable");
      const data = await response.json();
      if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("empty");
      feedback[step] = data.answer.trim();
    } catch {
      error = true;
    } finally {
      clearTimeout(timer);
      pending = false;
      render();
    }
  }
  function render() {
    const t = copy[lang];
    const started = step >= 0;
    const final = step === t.stages.length - 1 && Boolean(feedback[step]);
    el("intro").textContent = t.intro;
    el("privacy").textContent = t.privacy;
    el("contact").textContent = t.contact;
    document.querySelectorAll("[data-lang]").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
      b.disabled = started;
    });
    el("progress").textContent = started ? t.decision + " " + (step + 1) + " / " + t.stages.length : "";
    el("heading").textContent = final ? t.done : started ? t.stages[step][0] : t.brief;
    el("situation").textContent = started ? t.stages[step][1] : t.setup;
    const choices = el("choices"), actions = el("actions");
    choices.replaceChildren();
    actions.replaceChildren();
    el("status").textContent = pending ? t.busy : error ? t.failed : "";
    el("feedback").textContent = final
      ? t.record + "\n" + decisionLog() + "\n\n" + t.proposals + "\n" + feedback[step]
      : started && feedback[step] ? t.coach + "\n" + feedback[step] : "";
    if (!started) { actions.append(button(t.start, advance)); return; }
    t.stages[step][2].forEach((label, index) => {
      const item = button(label, () => { decisions[step] = index; facilitate(); });
      item.disabled = pending || decisions[step] !== undefined;
      item.setAttribute("aria-pressed", String(decisions[step] === index));
      choices.append(item);
    });
    if (error) actions.append(button(t.retry, facilitate));
    if (final) {
      actions.append(button(t.export, download), button(t.restart, () => {
        step = -1; decisions = []; feedback = []; render(); el("heading").focus();
      }));
    } else if (feedback[step]) actions.append(button(t.next, advance));
  }
  function language(value) {
    lang = value;
    window.SiteI18n.setLanguage(value);
    document.querySelector('link[rel="canonical"]').href = "https://weownit.net/cyber-incident-drill.html?lang=" + value;
    document.querySelector('meta[name="description"]').content = copy[value].intro;
    render();
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => language(b.dataset.lang)));
  language(lang);
})();
