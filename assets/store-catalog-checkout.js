/* weownit.net — opt-in LIVE checkout for approved digital toolkits and the field guide.
 * Never enables payments on its own. Backend commercial, checkout, webhook,
 * delivery and catalog gates must all pass before a published catalog appears.
 * Keep this file separate from the static price-preview code.
 */
(() => {
  "use strict";
  // Owner-authorized public Store release; backend gates and exact catalog
  // validation still control whether any purchase link is displayed.
  const LIVE_STORE_CATALOG_UI_ENABLED = true;
  const ORIGIN = "https://checkout.weownit.net";
  const PRODUCTS = Object.freeze({
    networkAssessment: ["Network Security Assessment Toolkit 2026",14900,2900,3300],
    networkAutomation: ["Network Automation & Compliance Toolkit 2026",17900,3500,3900],
    firewallHardening: ["Firewall Security & Hardening Toolkit 2026",17900,3500,3900],
    fortinetHardening: ["Fortinet FortiGate Security Hardening Toolkit 2026",12900,2500,2900],
    paloAltoHardening: ["Palo Alto NGFW & Panorama Security Hardening Toolkit 2026",12900,2500,2900],
    checkPointHardening: ["Check Point Gateway & Management Security Hardening Toolkit 2026",12900,2500,2900],
    networkArchitecture: ["Network Architecture & Segmentation Toolkit 2026",19900,3900,4500],
    incidentResponse: ["Cybersecurity Incident Response Toolkit 2026",17900,3500,3900],
    incidentDiagnostics: ["Troubleshooting & Incident Diagnostics Toolkit 2026",14900,2900,3300]
  });
  const optionalProducts = [
    { key: "fieldGuide", offer: ["Security Architecture & Engineering Field Guide",8900,1700,1900], selector: "[data-field-guide-buy]", family: "field-guide" },
    { key: "nis2", offer: ["NIS2 Self-Assessment Toolkit Romania",12900,2500,2900], selector: "[data-nis2-buy]", family: "nis2" }
  ];
  const LABELS = Object.freeze({
    en: { buy:"Buy securely with Stripe", note:"Private ZIP delivery after confirmed payment. Review license and download limits before paying.", available:"Available for secure purchase." },
    ro: { buy:"Cumpără securizat prin Stripe", note:"Livrare ZIP privată după confirmarea plății. Verifică licența și limitele de descărcare înainte de plată.", available:"Disponibil pentru cumpărare securizată." },
    fr: { buy:"Acheter avec Stripe", note:"Livraison ZIP privée après confirmation du paiement. Vérifiez la licence et les limites de téléchargement.", available:"Disponible à l'achat sécurisé." }
  });
  const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
  const expectedEntries = Object.entries(PRODUCTS);
  let accepted = null;

  function validatedCatalog(payload) {
    if (!payload || !Array.isArray(payload.products)) return null;
    const count = payload.products.length;
    if (count < expectedEntries.length || count > expectedEntries.length + optionalProducts.length) return null;
    const byTitle = new Map();
    const seenIDs = new Set();
    for (const p of payload.products) {
      if (!p || typeof p.title !== "string" || byTitle.has(p.title) || !UUID.test(p.id || "") ||
          seenIDs.has(p.id) || p.currency !== "ron" || !Number.isSafeInteger(p.unit_amount) ||
          !Array.isArray(p.prices) || p.prices.length !== 3) return null;
      byTitle.set(p.title, p);
      seenIDs.add(p.id);
    }
    const entries = [...expectedEntries];
    for (const {key, offer} of optionalProducts) {
      if (byTitle.has(offer[0])) entries.push([key, offer]);
    }
    if (entries.length !== count) return null;

    const ids = new Map();
    for (const [key, [title, ron, eur, usd]] of entries) {
      const item = byTitle.get(title);
      if (!item || item.unit_amount !== ron) return null;
      const prices = new Map();
      for (const p of item.prices) {
        if (!p || !["ron","eur","usd"].includes(p.currency) ||
            prices.has(p.currency) || !Number.isSafeInteger(p.unit_amount)) return null;
        prices.set(p.currency, p.unit_amount);
      }
      if (prices.size !== 3 || prices.get("ron") !== ron ||
          prices.get("eur") !== eur || prices.get("usd") !== usd) return null;
      ids.set(key, item.id);
    }
    return ids;
  }

  function language() {
    const code = document.documentElement.lang.toLowerCase().slice(0,2);
    return LABELS[code] ? code : "en";
  }
  function buyLink(key) {
    const optional = optionalProducts.find(product => product.key === key);
    return document.querySelector(optional ? optional.selector : '[data-buy-key="' + key + '"]');
  }

  function syncButtons() {
    if (!accepted) return;
    const lang = language(), labels = LABELS[lang];
    for (const [key, id] of accepted) {
      const link = buyLink(key);
      link.href = ORIGIN + "/buy/" + encodeURIComponent(id) + "?lang=" + lang;
      link.classList.remove("is-contact");
      link.textContent = labels.buy;
      const card = link.closest(".product");
      const note = card && card.querySelector(".checkout-note");
      if (note) note.textContent = labels.note;
    }
    window.WeOwnITStorePricing.setCheckoutAvailable(lang);
    const intro = document.querySelector("#planned-catalog .catalog-intro p");
    if (intro) intro.textContent = labels.available;
  }

  async function init() {
    if (!LIVE_STORE_CATALOG_UI_ENABLED) return;
    if (document.querySelectorAll("[data-buy-key]").length !== expectedEntries.length) return;
    try {
      const response = await fetch(ORIGIN + "/catalog", {
        method:"GET", mode:"cors", credentials:"omit", cache:"no-store"
      });
      if (!response.ok) return;
      const data = await response.json();
      const ids = validatedCatalog(data);
      if (!ids) return; // fail closed for a partial or mismatched catalog
      if ([...ids.keys()].some(key => !buyLink(key))) return;
      accepted = ids;
      syncButtons();
      for (const {key, family} of optionalProducts) {
        if (!accepted.has(key)) continue;
        const section = document.querySelector('[data-product-family="' + family + '"]');
        if (section) {
          section.hidden = false;
          const guide = section.querySelector(".product");
          if (guide && window.location.hash === "#" + guide.id) guide.scrollIntoView({block:"start"});
        }
      }
      document.querySelectorAll(".lang-switch button").forEach(button =>
        button.addEventListener("click", syncButtons));
    } catch (_) {
      // Network or config failure: contact-only links remain untouched.
    }
  }
  void init();
})();
