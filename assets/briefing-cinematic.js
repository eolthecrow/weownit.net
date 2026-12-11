/* Listing enhancement only. No replacement of published records, translation state or filters. */
(() => {
  'use strict';
  const main=document.querySelector('body[data-sb-view="listing"] main#main');
  const header=document.querySelector('.global-header');
  if(!main||!header||!window.SiteI18n||!document.querySelector('#sb-results')||document.getElementById('bc-journey'))return;
  // Article readers should not have to repeat the introduction within this browser tab.
  const seenKey='weownit-briefing-journey-dismissed-v2';
  const stored=()=>{try{return sessionStorage.getItem(seenKey)==='1'}catch(_){return false}};
  const remember=value=>{try{if(value)sessionStorage.setItem(seenKey,'1');else sessionStorage.removeItem(seenKey)}catch(_){}};
  const direct=Boolean(location.hash && location.hash!=='#bc-journey');
  let wanted=!direct&&!stored(),replayRequested=false;
  const replayCopy={en:'Replay visual journey',ro:'Redă parcursul vizual',fr:'Revoir le parcours visuel'};
  const copy={
    en:{label:'Security Briefing',four:'Four perspectives',skip:'Skip to articles',hint:'Scroll to explore the editorial coverage',play:'Play journey',pause:'Pause journey',credit:'AI-generated editorial imagery',scenes:[
      ['Vulnerabilities','Know where',"you’re exposed.",'Understand emerging vulnerabilities, affected products and what to prioritize before exposure becomes an incident.','Next-generation firewall','Read vulnerability briefs'],
      ['Threat intel','Find the','signal.','Look beyond the headlines. Understand threat actors, emerging techniques and the context behind security advisories.','Intelligence operations','Read threat intelligence briefs'],
      ['Ransomware','Prepare for','disruption.','Explore real-world incident patterns, access risks and practical recovery priorities.','Ransomware & recovery','Read ransomware briefs'],
      ['Hacking','Follow the','evidence.','Understand how intrusions unfold, where controls fail and which evidence can support a response.','Digital forensics','Read hacking briefs']]},
    ro:{label:'Briefing de securitate',four:'Patru perspective',skip:'Mergi la articole',hint:'Derulează pentru a explora temele editoriale',play:'Redă parcursul',pause:'Pauză',credit:'Imagini editoriale generate cu AI',scenes:[
      ['Vulnerabilități','Află unde','ești expus.','Înțelege vulnerabilitățile noi, produsele afectate și ce trebuie prioritizat înainte ca expunerea să devină un incident.','Firewall de ultimă generație','Citește despre vulnerabilități'],
      ['Informații despre amenințări','Identifică','semnalul.','Dincolo de titluri: actori de amenințare, tehnici emergente și contextul alertelor de securitate.','Analiza amenințărilor','Citește despre amenințări'],
      ['Ransomware','Pregătește-te','pentru întreruperi.','Explorează tipare de incidente, riscuri de acces și priorități practice de recuperare.','Ransomware și recuperare','Citește despre ransomware'],
      ['Hacking','Urmărește','dovezile.','Înțelege cum se desfășoară intruziunile, unde eșuează controalele și ce dovezi susțin răspunsul.','Investigații digitale','Citește despre hacking']]},
    fr:{label:'Briefing de sécurité',four:'Quatre perspectives',skip:'Accéder aux articles',hint:'Faites défiler pour découvrir les thèmes',play:'Lancer le parcours',pause:'Mettre en pause',credit:'Illustrations éditoriales générées par IA',scenes:[
      ['Vulnérabilités','Identifiez','vos expositions.','Comprenez les nouvelles vulnérabilités, les produits concernés et les priorités avant qu’une exposition ne devienne un incident.','Pare-feu nouvelle génération','Lire les articles sur les vulnérabilités'],
      ['Renseignement sur les menaces','Repérez','le signal.','Au-delà des titres : acteurs de menace, techniques émergentes et contexte des alertes de sécurité.','Opérations de renseignement','Lire les articles sur les menaces'],
      ['Ransomware','Préparez-vous','aux interruptions.','Explorez les scénarios d’incident, les risques liés aux accès et les priorités de reprise.','Ransomware et reprise','Lire les articles sur les ransomwares'],
      ['Piratage','Suivez','les preuves.','Comprenez le déroulement des intrusions, les défaillances des contrôles et les preuves utiles à la réponse.','Investigation numérique','Lire les articles sur le piratage']]}
  };
  const names=['ngfw','intelligence','ransomware','forensics'];
  const stage=document.createElement('section');stage.id='bc-journey';stage.className='bc-journey';stage.hidden=true;
  stage.setAttribute('aria-labelledby','bc-title');
  stage.innerHTML='<div class="bc-screen"><div class="bc-photos" aria-hidden="true"></div><div class="bc-veil" aria-hidden="true"></div><div class="bc-topline"><span id="bc-label"></span><a class="bc-skip" href="#main"></a></div><div class="bc-copy"><p class="bc-kicker" id="bc-kicker"></p><h2 id="bc-title"></h2><p id="bc-desc"></p><button type="button" class="bc-btn bc-explore"></button><p class="bc-hint"></p></div><div class="bc-index" aria-hidden="true"></div><div class="bc-caption" aria-hidden="true"></div><div class="bc-credit"></div><div class="bc-progress" aria-hidden="true"><span></span></div><div class="bc-timeline"><div class="bc-chapters" role="group"></div><button type="button" class="bc-btn bc-play"></button></div></div>';
  const $=s=>stage.querySelector(s),screen=$('.bc-screen'),chapters=$('.bc-chapters');
  const replay=document.createElement('button');replay.type='button';replay.className='bc-btn bc-replay';replay.setAttribute('aria-controls','bc-journey');replay.setAttribute('aria-expanded','false');
  main.querySelector('.sb-heading').append(replay);
  const images=names.map((name,i)=>{const img=document.createElement('img');img.className='bc-photo';img.alt='';img.decoding='async';img.width=1648;img.height=928;img.fetchPriority=i===0?'high':'low';img.dataset.src='assets/briefing-cinematic/'+name+'.webp';$('.bc-photos').append(img);return img;});
  const buttons=names.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='bc-chapter';b.dataset.scene=String(i);chapters.append(b);return b;});
  let lang=SiteI18n.getInitialLanguage(),active=0,p=0,target=0,frame=0,playing=false,started=0,from=0,manual=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),num=i=>'0'+(i+1),t=()=>copy[lang]||copy.en;
  function text(selector,value){$(selector).textContent=value}
  function labels(){
    const c=t(),s=c.scenes[active];
    text('#bc-label','weownit.net / '+c.label);text('.bc-skip',c.skip);
    text('#bc-kicker',num(active)+' / '+s[0]);
    const title=$('#bc-title'),accent=document.createElement('span');accent.textContent=s[2];title.replaceChildren(document.createTextNode(s[1]+' '),accent);
    text('#bc-desc',s[3]);text('.bc-explore',s[5]+' ↗');text('.bc-hint',c.hint);text('.bc-index',num(active));text('.bc-caption',num(active)+' / '+s[4]);text('.bc-credit',c.credit);
    text('.bc-play',playing?c.pause+' ‖':c.play+' ▷');$('.bc-play').setAttribute('aria-pressed',String(playing));
    replay.textContent=(replayCopy[lang]||replayCopy.en)+' ↗';replay.setAttribute('aria-expanded',String(!stage.hidden));
    chapters.setAttribute('aria-label',c.four);
    buttons.forEach((b,i)=>{const n=document.createElement('span');n.textContent=num(i);b.replaceChildren(n,document.createTextNode(c.scenes[i][0]));b.setAttribute('aria-label',c.scenes[i][5]);if(i===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  }
  function offset(){return getComputedStyle(header).position==='sticky'?header.getBoundingClientRect().height:0}
  function top(){return window.scrollY+stage.getBoundingClientRect().top-offset()}
  function span(){return Math.max(1,stage.offsetHeight-screen.offsetHeight)}
  function paint(){const q=p*3,n=Math.round(q);images.forEach((img,i)=>{const a=Math.floor(q),b=Math.ceil(q);img.style.opacity=String(motion.matches?(i===n?1:0):i===a?1:i===b?q-a:0);img.style.transform=motion.matches?'none':'scale('+(1.03+.13*clamp(q-i+.5))+') translateX('+((i-q)*1.5)+'%)';});if(n!==active){active=n;labels()}$('.bc-progress span').style.width=(p*100)+'%'}
  function stop(){if(playing){playing=false;labels()}}
  function move(tick){frame=0;if(playing){target=clamp(from+(tick-started)/17000);window.scrollTo({top:top()+span()*target,behavior:'instant'});if(target>=1){p=1;paint();goArticles();return;}}
    p=motion.matches?target:p+(target-p)*.18;if(Math.abs(target-p)<.001)p=target;paint();if(playing||Math.abs(p-target)>.001)schedule();}
  function schedule(){if(!frame)frame=requestAnimationFrame(move)}
  function measure(){if(stage.hidden)return;if(!motion.matches&&!manual&&!playing)target=clamp((scrollY-top())/span());schedule()}
  function layout(){stage.style.setProperty('--bc-top',offset()+'px');main.style.scrollMarginTop=(offset()+12)+'px';measure()}
  function seek(i){stop();target=i/3;p=target;paint();if(motion.matches)return;manual=true;window.scrollTo({top:top()+span()*target,behavior:'instant'});manual=false;}
  function dismiss(){
    wanted=false;replayRequested=false;stop();if(frame){cancelAnimationFrame(frame);frame=0;}
    stage.hidden=true;remember(true);labels();
  }
  function goArticles(category=null){
    dismiss();
    if(category!==null){
      const search=document.getElementById('sb-search');
      if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
      const filter=document.querySelector('[data-sb-cat="'+category+'"]');if(filter)filter.click();
    }
    // A direct selection never scrolls through the four-screen cinematic area.
    main.focus({preventScroll:true});main.scrollIntoView({behavior:'instant',block:'start'});
  }
  const toolbar=main.querySelector('.sb-toolbar');
  function chooseEditorial(){
    const wasOpen=!stage.hidden;dismiss();
    if(wasOpen&&toolbar){toolbar.style.scrollMarginTop=(offset()+12)+'px';toolbar.scrollIntoView({behavior:'instant',block:'start'});}
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>goArticles(i+1)));
  $('.bc-skip').addEventListener('click',event=>{event.preventDefault();goArticles()});
  $('.bc-explore').addEventListener('click',()=>goArticles(active+1));
  document.querySelectorAll('[data-sb-cat]').forEach(b=>b.addEventListener('click',chooseEditorial));
  document.getElementById('sb-search')?.addEventListener('input',chooseEditorial);
  document.querySelector('.site-skip')?.addEventListener('click',event=>{event.preventDefault();goArticles()});
  $('.bc-play').addEventListener('click',()=>{if(playing){stop();return;}if(motion.matches)return;if(target>.98)seek(0);playing=true;started=performance.now();from=target;labels();schedule()});
  for(const event of ['wheel','touchstart','keydown'])window.addEventListener(event,stop,{passive:true});
  window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',layout);
  motion.addEventListener('change',()=>{stop();layout();paint()});
  document.addEventListener('site:languagechange',e=>{lang=e.detail.language;labels()});
  // Skip repeat loads entirely for returning readers. Load the lead before
  // requesting the other three illustrations to prioritize the first view.
  function loadRest(){for(const img of images.slice(1))if(!img.hasAttribute('src'))img.src=img.dataset.src;}
  function enable(){
    if(!wanted||!images[0].naturalWidth)return;
    const jump=replayRequested;replayRequested=false;
    stage.hidden=false;layout();labels();paint();loadRest();
    if(jump){seek(0);stage.focus({preventScroll:true});}
  }
  function openJourney(){
    wanted=true;replayRequested=true;remember(false);stop();p=target=0;active=0;labels();
    if(images[0].naturalWidth)enable();
    else if(!images[0].hasAttribute('src'))images[0].src=images[0].dataset.src;
  }
  stage.tabIndex=-1;
  header.insertAdjacentElement('afterend',stage);labels();layout();
  replay.addEventListener('click',openJourney);
  images[0].addEventListener('load',enable);
  images[0].addEventListener('error',()=>{wanted=false;stage.hidden=true;replay.hidden=true;});
  if(wanted)images[0].src=images[0].dataset.src;
})();
