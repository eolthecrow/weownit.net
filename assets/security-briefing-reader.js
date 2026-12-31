/* Render only trusted, generated editorial records; never ingest external feeds in the browser. */
(() => {
  'use strict';
  const data=window.SecurityBriefingData;
  if(!data||!window.SiteI18n)return; // Static HTML remains usable if an asset fails.
  const home=document.getElementById('sb-home-cards');
  const article=document.getElementById('sb-article');
  const results=document.getElementById('sb-results');
  if(!home&&!article&&!results)return;
  let language=SiteI18n.getInitialLanguage(),category=0,query='';
  const normalize=text=>String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase(language);
  const text=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
  const edition=value=>{const day=new Date(value+'T00:00:00Z');day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));return day.toISOString().slice(0,10);};
  const current=()=>data.ui[language]||data.ui.en;
  // The reader is scoped to the Briefing routes; home retains its original script.
  const extras={
    en:{singular:'result',editions:'Edition',allEditions:'All editions',clear:'Clear filters',contents:'On this page',back:'Back to articles',source:'Original source',sources:'Original sources',search:'Search technology, CVE or topic',latest:'Latest',archive:'Past editions',priorities:'Latest edition priorities'},
    ro:{singular:'rezultat',editions:'Ediție',allEditions:'Toate edițiile',clear:'Resetează filtrele',contents:'În acest articol',back:'Înapoi la articole',source:'Sursă originală',sources:'Surse originale',search:'Caută tehnologie, CVE sau subiect',latest:'Cea mai recentă',archive:'Ediții anterioare',priorities:'Prioritățile ultimei ediții'},
    fr:{singular:'résultat',editions:'Édition',allEditions:'Toutes les éditions',clear:'Réinitialiser les filtres',contents:'Dans cet article',back:'Retour aux articles',source:'Source originale',sources:'Sources originales',search:'Rechercher une technologie, un CVE ou un sujet',latest:'La plus récente',archive:'Éditions précédentes',priorities:'Priorités de la dernière édition'}
  };
  const labels=()=>extras[language]||extras.en;
  const stateKey='weownit-briefing-reader-v1';
  const dateOf=a=>edition(a.publishedAt);
  const knownEditions=[...new Set(data.articles.map(dateOf))].sort().reverse();
  let selectedEdition='',archiveExpanded=false,restored=false;
  const storyHash=()=>location.hash.startsWith('#story-')?location.hash.slice(7):'';
  const saveState=()=>{try{sessionStorage.setItem(stateKey,JSON.stringify({category,query,edition:selectedEdition,archiveExpanded}))}catch(_){}};
  function restoreState(){
    if(!results||restored)return;restored=true;
    if(storyHash())return; // direct story links must never be hidden by previous filters
    if(location.hash!=='#main'&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')return;
    try{const state=JSON.parse(sessionStorage.getItem(stateKey)||'{}');
      category=[0,1,2,3,4].includes(state.category)?state.category:0;
      query=typeof state.query==='string'?state.query.slice(0,120):'';
      selectedEdition=knownEditions.includes(state.edition)?state.edition:'';
      archiveExpanded=!!state.archiveExpanded;
      document.querySelector('#sb-search').value=query;
    }catch(_){}
  }
  const formatEdition=value=>new Intl.DateTimeFormat({en:'en-GB',ro:'ro-RO',fr:'fr-FR'}[language]||'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
  const tokens=value=>normalize(value).replace(/[‐‑‒–—−]/g,'-').trim().split(/\s+/).filter(Boolean);
  function matchesSearch(a){
    const words=tokens(query); if(!words.length)return true;
    // Search technical identifiers in all three language records so switching
    // language does not silently lose a CVE/vendor match.
    const all=['en','ro','fr'].flatMap(l=>[a[l].title,a[l].desc,a[l].tech,a[l].status]);
    const hay=normalize([...all,...a.cves,...a.sources.map(s=>s[0]),a.slug].join(' ')).replace(/[‐‑‒–—−]/g,'-');
    return words.every(w=>hay.includes(w));
  }
  function setupToolbar(){
    if(!results)return;
    const toolbar=document.querySelector('.sb-toolbar'),searchLabel=toolbar.querySelector('.sb-search-label');
    let select=toolbar.querySelector('#sb-edition-select'),clear=toolbar.querySelector('#sb-clear-filters');
    if(!select||!clear){
    const line=document.createElement('div');line.className='sb-discovery';
    searchLabel.classList.add('sb-reader-search');line.append(searchLabel);
    const editionLabel=document.createElement('label');editionLabel.className='sb-edition-label';
    const name=document.createElement('span');name.id='sb-edition-label';
    select=document.createElement('select');select.id='sb-edition-select';select.setAttribute('aria-labelledby',name.id);select.setAttribute('aria-controls','sb-results');
    editionLabel.append(name,select);line.append(editionLabel);
    clear=document.createElement('button');clear.type='button';clear.id='sb-clear-filters';clear.className='sb-clear-filters';clear.setAttribute('aria-controls','sb-results');line.append(clear);toolbar.append(line);
    }
    document.querySelectorAll('[data-sb-cat]').forEach(b=>b.setAttribute('aria-controls','sb-results'));
    document.querySelector('#sb-search').setAttribute('aria-controls','sb-results');
    select.addEventListener('change',()=>{selectedEdition=select.value;archiveExpanded=false;renderResults()});
    clear.addEventListener('click',()=>{category=0;query='';selectedEdition='';archiveExpanded=false;document.querySelector('#sb-search').value='';select.value='';renderResults();document.querySelector('#sb-search').focus({preventScroll:true})});
    results.addEventListener('toggle',event=>{if(event.target.matches('details[data-sb-archive]')){archiveExpanded=event.target.open;saveState()}},true);
  }
  function localizeToolbar(){
    const t=labels(),select=document.querySelector('#sb-edition-select');
    text('#sb-edition-label',t.editions);text('#sb-clear-filters',t.clear);text('#sb-search-label',t.search);document.querySelector('#sb-search').placeholder=t.search;
    select.replaceChildren();
    for(const value of ['',...knownEditions]){
      const option=document.createElement('option');option.value=value;
      option.textContent=value?(value===data.currentEdition?t.latest+' · ':'')+formatEdition(value):t.allEditions;
      select.append(option);
    }
    select.value=selectedEdition;
  }
  function enhanceCard(card,record){
    // Suppress only exact duplicate guidance, retaining the first-action text.
    const actions=[...card.querySelectorAll('p.sb-card-action')];
    const content=el=>normalize(el.textContent.replace(el.querySelector('strong')?.textContent||'','').trim());
    if(actions.length>1&&content(actions[0])===content(actions[1]))actions[0].remove();
    if(card.classList.contains('sb-feature')||!record.sources.length)return;
    const details=document.createElement('details');details.className='sb-card-sources';
    const summary=document.createElement('summary');summary.textContent=(record.sources.length===1?labels().source:labels().sources)+' ('+record.sources.length+')';details.append(summary);
    const list=document.createElement('ul');
    for(const [name,url] of record.sources){
      try{const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol))continue;
        const li=document.createElement('li'),link=document.createElement('a');link.textContent=name;link.href=parsed.href;link.target='_blank';link.rel='noopener noreferrer';li.append(link);list.append(li);
      }catch(_){}
    }
    if(!list.children.length)return;details.append(list);
    const read=card.querySelector('.sb-read');if(read)read.before(details);
  }
  function renderResults(){
    const t=current(),x=labels(),scope=data.articles.filter(a=>(!selectedEdition||dateOf(a)===selectedEdition)&&matchesSearch(a));
    const selected=scope.filter(a=>!category||a.cat===category);
    const filtered=Boolean(category||query.trim()||selectedEdition);
    const isCurrent=a=>!a.archive&&dateOf(a)===data.currentEdition;
    results.replaceChildren();
    const section=(parent,title,records,featured=false)=>{
      if(!records.length)return;
      const group=document.createElement('section');group.className='sb-edition';
      const heading=document.createElement('h2');heading.className='sb-edition-title';heading.textContent=title;
      const count=document.createElement('span');count.className='sb-edition-count';count.textContent=String(records.length);count.setAttribute('aria-hidden','true');heading.append(count);group.append(heading);
      if(featured)group.insertAdjacentHTML('beforeend',data.markup[records[0].slug][language].featured);
      const grid=document.createElement('div');grid.className='sb-grid';
      grid.innerHTML=(featured?records.slice(1):records).map(a=>data.markup[a.slug][language].listing||data.markup[a.slug][language].card).join('');
      if(grid.children.length)group.append(grid);
      records.forEach(a=>{const card=group.querySelector('#story-'+CSS.escape(a.slug));if(card)enhanceCard(card,a)});
      parent.append(group);
    };
    if(!selected.length){const p=document.createElement('p');p.className='sb-empty';p.textContent=t.empty;results.append(p);}
    else if(filtered){
      // A filtered view is always immediately readable; archive records are
      // not hidden inside a second disclosure after a category/search action.
      for(const date of knownEditions) section(results,(date===data.currentEdition?t.currentEdition+' · ':'')+formatEdition(date),selected.filter(a=>dateOf(a)===date));
    }else{
      const latest=selected.filter(isCurrent);
      if(latest.length){
        const priorities=document.createElement('section');priorities.className='sb-priorities';
        const heading=document.createElement('h2');heading.className='sb-edition-title';heading.textContent=x.priorities;
        const list=document.createElement('ul');
        for(const record of latest.slice(0,3)){const item=document.createElement('li'),link=document.createElement('a');link.href='#story-'+record.slug;link.textContent=record[language].title;item.append(link);list.append(item)}
        priorities.append(heading,list);results.append(priorities);
        section(results,t.currentEdition+' · '+formatEdition(data.currentEdition),latest,true);
      }
      const older=selected.filter(a=>!isCurrent(a));
      if(older.length){
        const details=document.createElement('details');details.className='sb-archive';details.dataset.sbArchive='';
        details.open=archiveExpanded||!!storyHash();
        const summary=document.createElement('summary');summary.className='sb-archive-toggle';
        const label=document.createElement('span');label.textContent=x.archive;
        const count=document.createElement('span');count.className='sb-archive-count';count.textContent=String(older.length);
        const chevron=document.createElement('span');chevron.className='sb-archive-chevron';chevron.setAttribute('aria-hidden','true');summary.append(label,count,chevron);details.append(summary);
        for(const date of knownEditions)section(details,formatEdition(date),older.filter(a=>dateOf(a)===date));
        results.append(details);
      }
    }
    text('#sb-result-count',selected.length+' '+(selected.length===1?x.singular:t.results));
    document.querySelectorAll('[data-sb-cat]').forEach(button=>{
      const n=Number(button.dataset.sbCat),amount=n?scope.filter(a=>a.cat===n).length:scope.length;
      button.setAttribute('aria-pressed',String(n===category));
      const count=document.createElement('span');count.className='sb-filter-count';count.textContent=String(amount);
      button.replaceChildren(document.createTextNode(t.filters[n]+' '),count);
    });
    const clear=document.querySelector('#sb-clear-filters');clear.disabled=!filtered;
    SiteI18n.syncInternalLanguageLinks(language);saveState();
  }
  function enhanceArticle(){
    const back=article.querySelector('.sb-back');if(back){back.href='../briefing.html?lang='+language+'#main';back.textContent=labels().back}
    const toc=article.querySelector('.sb-toc'),prose=article.querySelector('.sb-prose');
    if(toc&&prose){
      toc.setAttribute('aria-label',labels().contents);
      const heading=document.createElement('p');heading.className='sb-toc-title';heading.textContent=labels().contents;toc.prepend(heading);
      const details=document.createElement('details');details.className='sb-mobile-contents';
      const summary=document.createElement('summary');summary.textContent=labels().contents;
      const nav=document.createElement('nav');nav.setAttribute('aria-label',labels().contents);
      toc.querySelectorAll('a').forEach(link=>nav.append(link.cloneNode(true)));
      nav.addEventListener('click',e=>{if(e.target.closest('a'))details.open=false});
      details.append(summary,nav);prose.before(details);
    }
  }
  function render(){
    const t=current();
    if(home){
      text('#sb-home-title',t.homeNews);text('#sb-home-intro',t.homeNewsIntro);text('#sb-home-all',t.more);
      home.innerHTML=data.articles.filter(a=>!a.archive && edition(a.publishedAt)===data.currentEdition).slice(0,3).map(a=>data.markup[a.slug][language].card).join('');
    } else if(results){
      text('.sb-eyebrow',t.eyebrow);text('.sb-heading h1',t.title.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim());text('.sb-heading .sb-lead',t.intro);
      document.querySelector('.sb-filters').setAttribute('aria-label',t.label);
      document.querySelectorAll('[data-sb-cat]').forEach(button=>{button.textContent=t.filters[Number(button.dataset.sbCat)];});
      localizeToolbar();
      text('.sb-editorial p',t.bottom);document.getElementById('sb-rss').href='briefing/feed-'+language+'.xml';renderResults();
      document.title=t.listTitle;
      document.querySelector('meta[name="description"]').content=t.intro;
      document.querySelector('meta[property="og:description"]').content=t.intro;
    } else if(article){
      const record=data.articles.find(a=>a.slug===document.body.dataset.sbSlug);
      if(!record)return;
      article.innerHTML=data.markup[record.slug][language].article;enhanceArticle();
      document.title=record[language].title+' — weownit.net';
      const url='https://weownit.net/briefing/'+record.slug+'.html?lang='+language;
      document.querySelector('link[rel="canonical"]').href=url;
      for(const [selector,value] of [['meta[name="description"]',record[language].desc],['meta[property="og:title"]',document.title],['meta[property="og:description"]',record[language].desc],['meta[property="og:url"]',url]])document.querySelector(selector).content=value;
      const schema=document.querySelector('script[type="application/ld+json"]');
      const structured=JSON.parse(schema.textContent);structured.headline=record[language].title;structured.inLanguage=language;structured.url=url;schema.textContent=JSON.stringify(structured);
    }
    const feed=document.getElementById('sb-feed');if(feed)feed.href=(article?'../':'')+'briefing/feed-'+language+'.xml';
    document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===language)));
    SiteI18n.syncInternalLanguageLinks(language);
  }
  if(results){setupToolbar();restoreState()}
  if(!home){
    SiteI18n.installLanguageNavigation();
    document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{language=button.dataset.lang;SiteI18n.setLanguage(language);render();}));
    SiteI18n.setLanguage(language);
  }
  document.addEventListener('site:languagechange',event=>{language=event.detail.language;render();});
  document.querySelectorAll('[data-sb-cat]').forEach(button=>button.addEventListener('click',()=>{category=Number(button.dataset.sbCat);renderResults();}));
  const search=document.getElementById('sb-search');if(search)search.addEventListener('input',()=>{query=search.value;renderResults();});
  render();
  // The direct article-return route has no cinematic journey and starts at
  // the top of the editorial index, below the sticky navigation. The browser's
  // default #main jump can otherwise cover its eyebrow under desktop zoom.
  if(results&&location.hash==='#main'){
    const align=()=>requestAnimationFrame(()=>{
      if(document.querySelector('#bc-journey'))return;
      window.scrollTo({top:0,behavior:'instant'});
      if(getComputedStyle(document.body).overflowY==='auto')document.body.scrollTo({top:0,behavior:'instant'});
    });
    if(document.readyState==='complete')align();else window.addEventListener('load',align,{once:true});
  }
  if(results&&storyHash())requestAnimationFrame(()=>{
    const target=document.getElementById('story-'+storyHash());
    if(target){const archive=target.closest('details[data-sb-archive]');if(archive)archive.open=true;target.scrollIntoView({block:'start',behavior:'instant'})}
  });
})();
