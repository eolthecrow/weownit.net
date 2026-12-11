/* Establish the Products first-paint state before the body is parsed.
 * A failed or delayed enhancement must never leave the catalogue inaccessible. */
(() => {
  "use strict";
  const html = document.documentElement;
  let lang = new URL(location.href).searchParams.get("lang");
  if (!["en","ro","fr"].includes(lang)) {
    try { lang = localStorage.getItem("siteLanguage"); } catch (_) {}
  }
  html.dataset.eiInitialLanguage = ["en","ro","fr"].includes(lang) ? lang : "en";
  html.classList.add("ei-loading");
  function releaseFallback() {
    const index = document.getElementById("engineering-index");
    if (index?.dataset.eiReady === "true") return;
    index?.remove();
    document.querySelector("main > .hero")?.classList.remove("ei-replaced");
    document.getElementById("planned-catalog")?.classList.remove("ei-source");
    html.classList.remove("ei-loading");
  }
  // Deferred scripts normally finish before load. Timeout also covers a stalled request.
  window.addEventListener("load", releaseFallback, {once:true});
  window.setTimeout(releaseFallback, 4000);
})();
