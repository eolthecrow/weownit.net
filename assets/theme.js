/* Light/dark switch. Dark is the default; the choice is remembered per browser. */
(function () {
  'use strict';
  var KEY = 'wit-theme', root = document.documentElement, button;
  var LABELS = { en: 'Light theme', ro: 'Temă luminoasă', fr: 'Thème clair' };
  // Half-filled circle; the filled side swaps with the theme.
  var RIM = '<circle cx="12" cy="12" r="8.5"/>';
  var RIGHT = RIM + '<path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>';
  var LEFT = RIM + '<path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor" stroke="none"/>';

  function saved() {
    try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f5f8f9' : '#0a151c';
    paint();
  }

  function paint() {
    if (!button) return;
    var light = root.getAttribute('data-theme') === 'light';
    var label = LABELS[(root.lang || 'en').slice(0, 2)] || LABELS.en;
    button.setAttribute('aria-checked', String(light));
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (light ? LEFT : RIGHT) + '</svg>';
  }

  function mount() {
    if (window.top !== window) return; // embedded tool frames follow the parent
    // Pages are also pre-rendered by scripts/build-multilingual.cjs, which saves
    // whatever this script added. Replace that inert copy instead of adding another.
    document.querySelectorAll('.theme-switch, style[data-theme-style]').forEach(function (old) {
      if (old !== style) old.remove();
    });
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-switch';
    button.setAttribute('role', 'switch');
    button.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode */ }
      apply(next);
    });
    // Next to the language buttons where a page has them, else in the header.
    var lang = document.querySelector('header .rd-lang, header .global-nav-actions .lang-switch, header .global-nav-actions .langs, header [data-lang-nav]');
    var header = document.querySelector('header .bar, header');
    if (lang) lang.parentNode.insertBefore(button, lang);
    else if (header) header.appendChild(button);
    else { button.classList.add('theme-switch-floating'); document.body.appendChild(button); }
    paint();
  }

  var style = document.createElement('style');
  style.setAttribute('data-theme-style', '');
  style.textContent = '.theme-switch{display:inline-flex;flex:none;align-items:center;justify-content:center;width:40px;height:40px;margin:0 6px;padding:0;border:1px solid currentColor;border-radius:50%;background:transparent;color:inherit;opacity:.8;cursor:pointer}' +
    '.theme-switch:hover{opacity:1}.theme-switch:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
    '.theme-switch-floating{position:fixed;top:12px;right:12px;z-index:50}@media print{.theme-switch{display:none}}' +
    // Artwork drawn for a dark page: darken the silver logo, frame the hero render.
    ':root[data-theme="light"] .mark img{filter:brightness(.55) saturate(1.8)}' +
    ':root[data-theme="light"] .f-image{-webkit-mask-image:none!important;mask-image:none!important;border-radius:18px}' +
    '@media(min-width:900px){:root[data-theme="light"] .f-image{clip-path:inset(0 0 0 10% round 18px)}}';
  document.head.appendChild(style);

  apply(saved());
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['lang'] });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(saved()); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
