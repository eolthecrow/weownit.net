/* Site theme preference: set the preferred color mode before body paint. */
(() => {
  'use strict';
  const key = 'weownit-theme-v1';
  const allowed = ['system','light','dark'];
  const media = matchMedia('(prefers-color-scheme: dark)');
  let mode = 'system';
  try { const saved = localStorage.getItem(key); if (allowed.includes(saved)) mode = saved; } catch (_) {}
  const applied = () => mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
  function apply() {
    const value = applied();
    const root = document.documentElement;
    if (root.dataset.theme && root.dataset.theme !== value) {
      root.classList.add('wo-theme-changing');
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('wo-theme-changing')));
    }
    root.dataset.theme = value;
    document.documentElement.dataset.themePreference = mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = value === 'dark' ? '#0a151c' : '#f5f8fa';
    document.querySelectorAll('[data-theme-select]').forEach(s => s.value = mode);
  }
  function setMode(value) {
    if (!allowed.includes(value)) return;
    mode = value;
    try { localStorage.setItem(key,mode); } catch (_) {}
    apply();
  }
  apply();
  if (media.addEventListener) media.addEventListener('change', () => {if (mode === 'system') apply();});
  else if (media.addListener) media.addListener(() => {if (mode === 'system') apply();});
  addEventListener('storage',e=>{if(e.key===key){mode=allowed.includes(e.newValue)?e.newValue:'system';apply();}});
  const labels = {
    en:{theme:'Appearance',system:'System',light:'Light',dark:'Dark'},
    ro:{theme:'Aspect',system:'Sistem',light:'Deschis',dark:'Închis'},
    fr:{theme:'Apparence',system:'Système',light:'Clair',dark:'Sombre'}
  };
  const copy = () => labels[document.documentElement.lang] || labels.en;
  function localize() {
    const select=document.querySelector('[data-theme-select]');
    if(select){const c=copy();select.setAttribute('aria-label',c.theme);select.title=c.theme;for(const opt of select.options)opt.textContent=c[opt.value];}
  }
  let initialized=false;
  function setup() {
    if(initialized)return;
    const existing=document.querySelector('[data-theme-select]');
    if(existing){
      existing.addEventListener('change',()=>setMode(existing.value));
      initialized=true;localize();apply();
      document.addEventListener('site:languagechange',localize);return;
    }
    const container=document.querySelector('.rd-nav,.global-nav-actions') || document.querySelector('header nav, header') || document.body;
    if(!container){
      if(document.readyState!=='complete')window.addEventListener('load',setup,{once:true});
      return;
    }
    const el=document.createElement('label');
    el.className='wo-theme-control';
    el.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/></svg><select data-theme-select aria-label="Appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>';
    const themeSelect=el.querySelector('select');
    themeSelect.addEventListener('change',()=>setMode(themeSelect.value));
    if(container.matches('.rd-nav')) { const lang=container.querySelector('.rd-lang'); if(lang)lang.after(el);else container.append(el); }
    else container.append(el);
    initialized=true;localize();apply();
    document.addEventListener('site:languagechange',localize);
  }
  document.addEventListener('DOMContentLoaded',setup,{once:true});
})();
