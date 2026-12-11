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
  let mobileLayoutKey='',mobilePanelHeight=0;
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
  function offset(){return getComputedStyle(header).position==='sticky'?header.getBoundingClientRect().height:0}
  function top(){return window.scrollY+stage.getBoundingClientRect().top-offset()}
  function span(){return Math.max(1,stage.offsetHeight-screen.offsetHeight)}
  function paint(){const q=p*3,n=Math.round(q);images.forEach((img,i)=>{const a=Math.floor(q),b=Math.ceil(q);img.style.opacity=String(compact.matches||motion.matches?(i===n?1:0):i===a?1:i===b?q-a:0);img.style.transform=compact.matches||motion.matches?'none':'scale('+(1.03+.13*clamp(q-i+.5))+') translateX('+((i-q)*1.5)+'%)';});if(n!==active){active=n;labels()}$('.bc-progress span').style.width=(p*100)+'%'}
  function stop(){if(playing){playing=false;labels()}}
  function move(tick){frame=0;if(playing){target=clamp(from+(tick-started)/17000);window.scrollTo({top:top()+span()*target,behavior:'instant'});if(target>=1){stop();goMain(false);}}
    p=motion.matches?target:p+(target-p)*.18;if(Math.abs(target-p)<.001)p=target;paint();if(playing||Math.abs(p-target)>.001)schedule();}
  function schedule(){if(!frame)frame=requestAnimationFrame(move)}
  function mobileScroll(){return compact.matches&&stage.classList.contains('bc-mobile-scroll')}
  function measure(){
    if(stage.hidden)return;
    if(compact.matches){
      if(mobileScroll()&&!manual){p=target=clamp((scrollY-top())/span());paint()}
      return;
    }
    if(!motion.matches&&!manual&&!playing)target=clamp((scrollY-top())/span());schedule()
  }
  function layout(){
    stage.style.setProperty('--bc-top',offset()+'px');main.style.scrollMarginTop=(offset()+12)+'px';
    if(compact.matches){
      stop();
      // All four translated chapters share a stable panel height so changing
      // image/copy never changes the scroll-to-chapter mapping.
      const key=document.documentElement.clientWidth+'|'+lang;
      if(key!==mobileLayoutKey){
        mobileLayoutKey=key;stage.classList.remove('bc-mobile-scroll');stage.style.removeProperty('--bc-mobile-panel');
        const keep=active;
        mobilePanelHeight=0;
        for(let i=0;i<4;i++){active=i;labels();mobilePanelHeight=Math.max(mobilePanelHeight,screen.getBoundingClientRect().height)}
        active=keep;labels();
        stage.style.setProperty('--bc-mobile-panel',Math.ceil(mobilePanelHeight)+'px');
      }
      // Short landscape screens and reduced-motion users retain instant
      // tap/swipe navigation instead of trapping an oversized sticky panel.
      const fits=mobilePanelHeight+offset()<=innerHeight+8;
      stage.classList.toggle('bc-mobile-scroll',!motion.matches&&fits);
      if(mobileScroll())measure();else{p=target=active/3;paint()}
      return;
    }
    stage.classList.remove('bc-mobile-scroll');stage.style.removeProperty('--bc-mobile-panel');mobileLayoutKey='';measure()
  }
  function seek(i){
    stop();target=i/3;
    if(compact.matches){
      p=target;paint();
      if(mobileScroll()){manual=true;const position=i===0?.08:i===3?.92:i/3;window.scrollTo({top:top()+span()*position,behavior:'instant'});manual=false}
      return;
    }
    if(motion.matches){p=target;paint();return;}manual=true;window.scrollTo({top:top()+span()*target,behavior:'instant'});manual=false;schedule()
  }
  function goMain(focus=true){stop();main.scrollIntoView({behavior:compact.matches||motion.matches?'instant':'smooth',block:'start'});if(focus)main.focus({preventScroll:true});}
  buttons.forEach((b,i)=>b.addEventListener('click',()=>seek(i)));
  $('.bc-skip').addEventListener('click',event=>{event.preventDefault();goMain()});
  // Preserve the scene selected at the beginning of a mobile tap; browser
  // chrome/scroll anchoring may move the sticky panel before click dispatch.
  let tappedScene=null;
  $('.bc-explore').addEventListener('pointerdown',()=>{if(compact.matches)tappedScene=active});
  $('.bc-explore').addEventListener('pointercancel',()=>{tappedScene=null});
  $('.bc-explore').addEventListener('click',()=>{const scene=compact.matches&&tappedScene!==null?tappedScene:active;tappedScene=null;const search=document.getElementById('sb-search');if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}const filter=document.querySelector('[data-sb-cat="'+(scene+1)+'"]');if(filter)filter.click();goMain()});
  $('.bc-play').addEventListener('click',()=>{if(playing){stop();return;}if(compact.matches||motion.matches)return;if(target>.98){seek(0);p=0;}playing=true;started=performance.now();from=target;labels();schedule()});
  for(const event of ['wheel','touchstart','keydown'])window.addEventListener(event,stop,{passive:true});
  window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',layout);
  motion.addEventListener('change',()=>{stop();layout();paint()});
  compact.addEventListener('change',()=>{stop();cancelAnimationFrame(frame);frame=0;layout();paint()});
  document.addEventListener('site:languagechange',e=>{lang=e.detail.language;labels();if(compact.matches)layout()});
  // Horizontal swipe on the picture is an optional shortcut. Ordinary
  // vertical gestures remain native and drive the scroll-linked sequence.
  let touchStart=null;
  const photos=$('.bc-photos');
  photos.addEventListener('touchstart',e=>{if(compact.matches&&e.touches.length===1){const x=e.touches[0];touchStart=[x.clientX,x.clientY]}else touchStart=null},{passive:true});
  photos.addEventListener('touchend',e=>{if(!touchStart||!compact.matches)return;const x=e.changedTouches[0],dx=x.clientX-touchStart[0],dy=x.clientY-touchStart[1];touchStart=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.4*Math.abs(dy))seek(clamp(active+(dx<0?1:-1),0,3))},{passive:true});
  photos.addEventListener('touchcancel',()=>{touchStart=null},{passive:true});
  // Only enable the large visual journey when the approved lead image is available.
  function enable(){if(!stage.hidden)return;stage.hidden=false;layout();labels();paint();}
  header.insertAdjacentElement('afterend',stage);labels();
  if(images[0].complete&&images[0].naturalWidth)enable();else images[0].addEventListener('load',enable,{once:true});
})();
