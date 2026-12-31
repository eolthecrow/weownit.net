/* Listing enhancement only. No replacement of published records, translation state or filters. */
(() => {
  'use strict';
  const main=document.querySelector('body[data-sb-view="listing"] main#main');
  const header=document.querySelector('.global-header');
  if(!main||!header||!window.SiteI18n||!document.querySelector('#sb-results')||document.getElementById('bc-journey'))return;
  // Direct links to a specific article or the content should not require the cinematic intro.
  if(location.hash && location.hash!=='#bc-journey')return;
  const copy={
    en:{label:'Security Briefing',four:'Four perspectives',skip:'Skip to articles',hint:'Scroll to explore the editorial coverage',play:'Play journey',pause:'Pause journey',scenes:[
      ['Vulnerabilities','Know where',"you’re exposed.",'Understand emerging vulnerabilities, affected products and what to prioritize before exposure becomes an incident.','Next-generation firewall','Read vulnerability briefs'],
      ['Threat intel','Find the','signal.','Look beyond the headlines. Understand threat actors, emerging techniques and the context behind security advisories.','Intelligence operations','Read threat intelligence briefs'],
      ['Ransomware','Prepare for','disruption.','Explore real-world incident patterns, access risks and practical recovery priorities.','Ransomware & recovery','Read ransomware briefs'],
      ['Hacking','Follow the','evidence.','Understand how intrusions unfold, where controls fail and which evidence can support a response.','Digital forensics','Read hacking briefs']]},
    ro:{label:'Briefing de securitate',four:'Patru perspective',skip:'Mergi la articole',hint:'Derulează pentru a explora temele editoriale',play:'Redă parcursul',pause:'Pauză',scenes:[
      ['Vulnerabilități','Află unde','ești expus.','Înțelege vulnerabilitățile noi, produsele afectate și ce trebuie prioritizat înainte ca expunerea să devină un incident.','Firewall de ultimă generație','Citește despre vulnerabilități'],
      ['Informații despre amenințări','Identifică','semnalul.','Dincolo de titluri: actori de amenințare, tehnici emergente și contextul alertelor de securitate.','Analiza amenințărilor','Citește despre amenințări'],
      ['Ransomware','Pregătește-te','pentru întreruperi.','Explorează tipare de incidente, riscuri de acces și priorități practice de recuperare.','Ransomware și recuperare','Citește despre ransomware'],
      ['Hacking','Urmărește','dovezile.','Înțelege cum se desfășoară intruziunile, unde eșuează controalele și ce dovezi susțin răspunsul.','Investigații digitale','Citește despre hacking']]},
    fr:{label:'Briefing de sécurité',four:'Quatre perspectives',skip:'Accéder aux articles',hint:'Faites défiler pour découvrir les thèmes',play:'Lancer le parcours',pause:'Mettre en pause',scenes:[
      ['Vulnérabilités','Identifiez','vos expositions.','Comprenez les nouvelles vulnérabilités, les produits concernés et les priorités avant qu’une exposition ne devienne un incident.','Pare-feu nouvelle génération','Lire les articles sur les vulnérabilités'],
      ['Renseignement sur les menaces','Repérez','le signal.','Au-delà des titres : acteurs de menace, techniques émergentes et contexte des alertes de sécurité.','Opérations de renseignement','Lire les articles sur les menaces'],
      ['Ransomware','Préparez-vous','aux interruptions.','Explorez les scénarios d’incident, les risques liés aux accès et les priorités de reprise.','Ransomware et reprise','Lire les articles sur les ransomwares'],
      ['Piratage','Suivez','les preuves.','Comprenez le déroulement des intrusions, les défaillances des contrôles et les preuves utiles à la réponse.','Investigation numérique','Lire les articles sur le piratage']]}
  };
  const names=['ngfw','intelligence','ransomware','forensics'];
  const stage=document.createElement('section');stage.id='bc-journey';stage.className='bc-journey';stage.hidden=true;
  stage.setAttribute('aria-labelledby','bc-title');
  stage.innerHTML='<div class="bc-screen"><div class="bc-photos" aria-hidden="true"></div><div class="bc-veil" aria-hidden="true"></div><div class="bc-topline"><span id="bc-label"></span><a class="bc-skip" href="#main"></a></div><div class="bc-copy"><p class="bc-kicker" id="bc-kicker"></p><h2 id="bc-title"></h2><p id="bc-desc"></p><button type="button" class="bc-btn bc-explore"></button><p class="bc-hint"></p></div><div class="bc-index" aria-hidden="true"></div><div class="bc-caption" aria-hidden="true"></div><div class="bc-progress" aria-hidden="true"><span></span></div><div class="bc-timeline"><div class="bc-chapters" role="group"></div><button type="button" class="bc-btn bc-play"></button></div></div>';
  const $=s=>stage.querySelector(s),screen=$('.bc-screen'),chapters=$('.bc-chapters');
  const images=names.map((name,i)=>{const img=document.createElement('img');img.className='bc-photo';img.alt='';img.decoding='async';img.width=1648;img.height=928;if(i===0)img.fetchPriority='high';img.src='assets/briefing-cinematic/'+name+'.webp';$('.bc-photos').append(img);return img;});
  const buttons=names.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='bc-chapter';b.dataset.scene=String(i);chapters.append(b);return b;});
  let lang=SiteI18n.getInitialLanguage(),active=0,p=0,target=0,frame=0,playing=false,started=0,from=0,manual=false;
  const compact=matchMedia('(max-width:780px)');
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),num=i=>'0'+(i+1),t=()=>copy[lang]||copy.en;
  function text(selector,value){$(selector).textContent=value}
  function labels(){
    const c=t(),s=c.scenes[active];
    text('#bc-label','weownit.net / '+c.label);text('.bc-skip',c.skip);
    text('#bc-kicker',num(active)+' / '+s[0]);
    const title=$('#bc-title'),accent=document.createElement('span');accent.textContent=s[2];title.replaceChildren(document.createTextNode(s[1]+' '),accent);
    text('#bc-desc',s[3]);text('.bc-explore',s[5]+' ↗');text('.bc-hint',c.hint);text('.bc-index',num(active));text('.bc-caption',num(active)+' / '+s[4]);
    text('.bc-play',playing?c.pause+' ‖':c.play+' ▷');$('.bc-play').setAttribute('aria-pressed',String(playing));
    chapters.setAttribute('aria-label',c.four);
    buttons.forEach((b,i)=>{const n=document.createElement('span');n.textContent=num(i);b.replaceChildren(n,document.createTextNode(c.scenes[i][0]));if(i===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  }
  // The desktop cinematic stage is also the primary phone experience.
  // Retain four independent native scenes only as an accessibility/error fallback.
  const mobile=document.createElement('div');mobile.className='bc-mobile-list';
  const mobileHead=document.createElement('div');mobileHead.className='bc-mobile-head';
  const mobileLabel=document.createElement('p');mobileLabel.className='bc-mobile-label';
  const mobileSkip=document.createElement('a');mobileSkip.className='bc-mobile-skip';mobileSkip.href='#main';
  mobileHead.append(mobileLabel,mobileSkip);mobile.append(mobileHead);
  const mobileNav=document.createElement('nav');mobileNav.className='bc-mobile-chapters';mobile.append(mobileNav);
  const mobileHint=document.createElement('p');mobileHint.className='bc-mobile-hint';mobile.append(mobileHint);
  const mobileStack=document.createElement('div');mobileStack.className='bc-mobile-stack';mobile.append(mobileStack);
  const mobileProbe=document.createElement('div');mobileProbe.className='bc-mobile-probe';mobileProbe.setAttribute('aria-hidden','true');mobile.append(mobileProbe);
  const mobileScenes=names.map((name,i)=>{
    const article=document.createElement('article');article.className='bc-mobile-scene';article.id='bc-mobile-scene-'+i;
    const link=document.createElement('a');link.className='bc-mobile-chapter';link.href='#'+article.id;mobileNav.append(link);
    const figure=document.createElement('figure');figure.className='bc-mobile-figure';
    const img=document.createElement('img');img.className='bc-mobile-photo';img.width=1648;img.height=928;img.alt='';img.decoding='async';img.loading='eager';img.src='assets/briefing-cinematic/'+name+'.webp';if(i===0)img.fetchPriority='high';
    const caption=document.createElement('figcaption');figure.append(img,caption);
    const kicker=document.createElement('p');kicker.className='bc-mobile-kicker';
    const title=document.createElement('h2'),description=document.createElement('p');description.className='bc-mobile-description';
    const action=document.createElement('button');action.type='button';action.className='bc-btn bc-mobile-explore';action.dataset.scene=String(i);
    action.addEventListener('click',()=>openArticles(i));
    const content=document.createElement('div');content.className='bc-mobile-panel';content.append(kicker,figure,title,description,action);article.append(content);
    const marker=document.createElement('div');marker.className='bc-mobile-stop';marker.setAttribute('aria-hidden','true');marker.dataset.scene=String(i);
    article.style.setProperty('--bc-mobile-layer',String(i+1));
    mobileStack.append(marker,article);
    link.addEventListener('click',e=>{e.preventDefault();marker.scrollIntoView({block:'start',behavior:'instant'})});
    return {link,kicker,caption,title,description,action,article,content,marker};
  });
  stage.append(mobile);
  function mobileLabels(){
    const c=t();mobileLabel.textContent='weownit.net / '+c.label;mobileSkip.textContent=c.skip+' ↓';mobileNav.setAttribute('aria-label',c.four);mobileHint.textContent=c.hint;
    mobileScenes.forEach((els,i)=>{const s=c.scenes[i];els.link.textContent=num(i)+' / '+s[0];els.kicker.textContent=num(i)+' / '+s[0];els.caption.textContent=s[4];const accent=document.createElement('span');accent.textContent=s[2];els.title.replaceChildren(document.createTextNode(s[1]+' '),accent);els.description.textContent=s[3];els.action.textContent=s[5]+' ↗'});
  }
  function mobileCinema(){return compact.matches&&stage.classList.contains('bc-phone-cinema')}
  // The shared mobile voice dock makes BODY the scroll container at <=640px.
  // Desktop and wider tablets continue using the document/window.
  function phoneScrollRoot(){
    return compact.matches&&document.documentElement.classList.contains('va-mobile-dock')&&getComputedStyle(document.body).overflowY==='auto'
      ?document.body:null;
  }
  function phoneRootTop(){const root=phoneScrollRoot();return root?root.getBoundingClientRect().top+root.clientTop:0}
  function phoneScrollTo(el,adjust=0){
    const root=phoneScrollRoot();
    const delta=el.getBoundingClientRect().top-phoneRootTop()+adjust;
    if(root)root.scrollTo({top:root.scrollTop+delta,behavior:'instant'});
    else window.scrollTo({top:window.scrollY+delta,behavior:'instant'});
  }
  function fitMobile(){
    if(!compact.matches){stage.classList.remove('bc-phone-cinema');return}
    const root=phoneScrollRoot();
    const height=root?root.clientHeight:(window.visualViewport?window.visualViewport.height:innerHeight);
    const ready=images.every(img=>!(img.complete&&!img.naturalWidth));
    const supported=height>=420&&!motion.matches&&ready&&CSS.supports('position','sticky');
    const before=mobileCinema();
    stage.classList.toggle('bc-phone-cinema',supported);
    if(before&&!supported){stop();cancelAnimationFrame(frame);frame=0}
  }
  function openArticles(i){
    const edition=document.getElementById('sb-edition-select');
    if(edition&&edition.value){edition.value='';edition.dispatchEvent(new Event('change',{bubbles:true}))}
    const search=document.getElementById('sb-search');
    if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}))}
    const filter=document.querySelector('[data-sb-cat="'+(i+1)+'"]');if(filter)filter.click();
    goMain();
  }
  mobileSkip.addEventListener('click',e=>{e.preventDefault();goMain()});
  function offset(){return getComputedStyle(header).position==='sticky'?header.getBoundingClientRect().height:0}
  function top(){return window.scrollY+stage.getBoundingClientRect().top-offset()}
  // Scroll positions and rects are rendered CSS pixels; offsetHeight is unscaled
  // under the shared desktop body zoom. Use the same coordinate system throughout.
  function span(){return Math.max(1,stage.getBoundingClientRect().height-screen.getBoundingClientRect().height)}
  function sceneScale(){return stage.offsetWidth?stage.getBoundingClientRect().width/stage.offsetWidth:1}
  function paint(){const q=p*3,n=Math.round(q);images.forEach((img,i)=>{const a=Math.floor(q),b=Math.ceil(q);img.style.opacity=String(motion.matches?(i===n?1:0):i===a?1:i===b?q-a:0);img.style.transform=motion.matches?'none':'scale('+(1.03+.13*clamp(q-i+.5))+') translateX('+((i-q)*1.5)+'%)';});if(n!==active){active=n;labels()}$('.bc-progress span').style.width=(p*100)+'%'}
  function stop(){if(playing){playing=false;labels()}}
  let lastTick=0;
  function move(tick){frame=0;const elapsed=lastTick?Math.max(1,tick-lastTick):16.67;lastTick=tick;if(playing){target=clamp(from+(tick-started)/17000);window.scrollTo({top:top()+span()*target,behavior:'instant'});if(target>=1){stop();goMain(false);}}
    // Time-based easing retains the original .18 blend at 60 fps but settles
    // promptly when device or browser rendering runs at a lower frame rate.
    const blend=1-Math.pow(.82,Math.max(1,elapsed/16.67));
    p=motion.matches?target:p+(target-p)*blend;if(Math.abs(target-p)<.001)p=target;paint();if(playing||Math.abs(p-target)>.001)schedule();else lastTick=0;}
  function schedule(){if(!frame){if(!lastTick)lastTick=performance.now();frame=requestAnimationFrame(move)}}
  function measure(){if(stage.hidden||(compact.matches&&!mobileCinema()))return;
    if(mobileCinema()){
      if(manual||playing)return;
      // Use the real scroll position on every event. Do not retain desktop
      // interpolation state when jumping back from a filtered article list.
      const progress=clamp((phoneRootTop()+offset()-stage.getBoundingClientRect().top)/span());
      if(progress<.99&&document.activeElement===main)main.blur();
      p=target=progress;paint();return;
    }
    if(!motion.matches&&!manual&&!playing){target=clamp((scrollY-top())/span());if(target<.99&&document.activeElement===main)main.blur();}schedule()
  }
  function layout(){stage.style.setProperty('--bc-top',(offset()/Math.max(.01,sceneScale()))+'px');main.style.scrollMarginTop=(offset()+12)+'px';fitMobile();if(compact.matches&&!mobileCinema()){stop();cancelAnimationFrame(frame);frame=0;return;}measure()}
  function seek(i){stop();target=i/3;if(motion.matches){p=target;paint();return;}manual=true;const fraction=mobileCinema()?clamp(target,.02,.98):target;if(mobileCinema())phoneScrollTo(stage,span()*fraction-offset());else window.scrollTo({top:top()+span()*fraction,behavior:'instant'});manual=false;if(mobileCinema()){p=target=fraction;paint();return}schedule()}
  function goMain(focus=true){stop();if(focus)main.focus({preventScroll:true});if(compact.matches){cancelAnimationFrame(frame);frame=0;lastTick=0;phoneScrollTo(main,-offset()-12);return}
    // Category and skip controls are deliberate jumps, not animations. An
    // outstanding smooth scroll must not win over the next chapter selection.
    window.scrollTo({top:scrollY+main.getBoundingClientRect().top-offset()-12,behavior:'instant'});
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>seek(i)));
  $('.bc-skip').addEventListener('click',event=>{event.preventDefault();goMain()});
  let phoneTappedScene=null;
  $('.bc-explore').addEventListener('pointerdown',()=>{if(mobileCinema())phoneTappedScene=active});
  $('.bc-explore').addEventListener('pointercancel',()=>{phoneTappedScene=null});
  $('.bc-explore').addEventListener('click',()=>{const scene=mobileCinema()&&phoneTappedScene!==null?phoneTappedScene:active;phoneTappedScene=null;openArticles(scene)});
  $('.bc-play').addEventListener('click',()=>{if(playing){stop();return;}if(motion.matches)return;if(target>.98){seek(0);p=0;}playing=true;started=performance.now();from=target;labels();schedule()});
  for(const event of ['wheel','touchstart','keydown'])window.addEventListener(event,stop,{passive:true});
  window.addEventListener('scroll',measure,{passive:true});
  document.body.addEventListener('scroll',()=>{if(compact.matches)measure()},{passive:true});
  window.addEventListener('resize',layout);
  if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>{if(compact.matches)layout()});
  if(typeof MutationObserver==='function'){const dockObserver=new MutationObserver(()=>{if(compact.matches)layout()});dockObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']})}
  motion.addEventListener('change',()=>{stop();layout();paint()});
  compact.addEventListener('change',()=>{if(compact.matches)enable();layout();if(!compact.matches)paint()});
  document.addEventListener('site:languagechange',e=>{lang=e.detail.language;labels();mobileLabels();if(compact.matches)layout()});
  // Only enable the large visual journey when the approved lead image is available.
  function enable(){if(!stage.hidden)return;stage.hidden=false;layout();labels();paint();}
  header.insertAdjacentElement('afterend',stage);labels();mobileLabels();
  images.forEach(img=>img.addEventListener('error',()=>{if(compact.matches)layout()}));
  if(compact.matches||(images[0].complete&&images[0].naturalWidth))enable();else images[0].addEventListener('load',enable,{once:true});
})();
