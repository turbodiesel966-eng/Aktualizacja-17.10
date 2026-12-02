/* NAPRAWNIK MARKET UI — Production Web/PWA and Android APK (Etap 4: Multi-Partner + 6 Kategorii Moto/Warsztat). */
(function () {
  "use strict";
  const API = "https://naprawnik-market-live.turbodiesel966.workers.dev";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = p => p == null ? "Sprawdź cenę w sklepie" : new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(p);

  async function request(path) {
    const response = await fetch(API + path, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error("Katalog online chwilowo niedostępny (HTTP " + response.status + ").");
    return response.json();
  }

  function mapProgramToPartnerId(programName) {
    const p = String(programName || "").toLocaleLowerCase("pl");
    if (p.includes("tooles")) return "tooles";
    if (p.includes("motolak")) return "motolak";
    if (p.includes("gadżet") || p.includes("gadzet")) return "gadzetyrajdowe";
    return "tooles";
  }

  function trackOfferClick(partnerId, title, itemId) {
    try {
      if (typeof window.trackModuleClick === "function") {
        window.trackModuleClick("market_offer:" + String(partnerId || "partner"), "Market: " + String(title || "").slice(0, 70));
      }
      if (window.NaprawnikMarketRecommendations && typeof window.NaprawnikMarketRecommendations.clicked === "function") {
        window.NaprawnikMarketRecommendations.clicked("market-search", Number(itemId) || 0);
      }
    } catch (_) {}
  }

  async function open(initialQuery) {
    if (typeof window !== "undefined") window.__naprawnikView = "market";
    const screen = document.querySelector(".screen");
    if (!screen) return;

    const CatalogMod = window.NaprawnikMarketCatalog || {
      PARTNER_CONFIG: {},
      MARKET_CATEGORIES: [],
      VEHICLE_TYPES: [{ id: "all", label: "Wszystkie typy", icon: "🏁" }],
      MARKET_CATALOG_ITEMS: [],
      resolvePartnerOffer: () => ({ url: null, isLivePartner: false, partner: null }),
      classifyLiveProductCategory: () => "tools_diag",
      filterCatalogItems: (arr) => arr
    };

    const categories = CatalogMod.MARKET_CATEGORIES;
    const partners = Object.values(CatalogMod.PARTNER_CONFIG);
    const startQuery = String(initialQuery || "").slice(0, 100);

    let activeCategory = "";
    let activePartner = "";
    let activeVehicleType = "all";
    let liveItemsCache = [];
    let liveLoaded = false;

    const catChipsHtml =
      '<button type="button" class="mkt-cat-chip active" data-mcat="">🏁 Wszystkie sekcje</button>' +
      categories.map(c =>
        '<button type="button" class="mkt-cat-chip" data-mcat="' + esc(c.id) + '" style="--mkt-cat-accent:' + esc(c.accent) + '">' +
        '<span>' + esc(c.icon) + '</span><span>' + esc(c.shortName || c.name) + '</span></button>'
      ).join("");

    const partnerOptionsHtml =
      '<option value="">🤝 Wszyscy partnerzy i sloty (' + partners.length + ')</option>' +
      partners.map(p =>
        '<option value="' + esc(p.id) + '">' +
        (p.status === "active" ? "✅ " : "⏳ ") + esc(p.name) + " (" + esc(p.network) + ")" +
        '</option>'
      ).join("");

    const vehiclePillsHtml = CatalogMod.VEHICLE_TYPES.map(vt =>
      '<button type="button" class="mkt-veh-pill' + (vt.id === "all" ? " active" : "") + '" data-mveh="' + esc(vt.id) + '">' +
      esc(vt.icon) + " " + esc(vt.label) + '</button>'
    ).join("");

    screen.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
        '<div class="btn back" style="margin:0" onclick="if(typeof nav===\'function\'){nav(\'home\');}else{renderHome();}">← Wróć do warsztatu</div>' +
        '<button type="button" class="btn" style="width:auto;margin:0;padding:7px 13px;border-color:#eab308;color:#fde047;background:rgba(234,179,8,0.14)" onclick="window.NaprawnikMarketRecommendations&&window.NaprawnikMarketRecommendations.showList()">🛒 Lista zakupów</button>' +
      '</div>' +

      '<div class="brand-hero" style="min-height:112px;margin-bottom:12px">' +
        '<img class="brand-custom-logo" src="./assets/brand/logo-main.webp" alt="NAPRAWNIK" style="display:none;max-height:76px;width:auto;object-fit:contain;position:relative;z-index:3" onload="this.style.display=\'block\';var fb=this.nextElementSibling;if(fb)fb.style.display=\'none\';" onerror="this.style.display=\'none\'">' +
        '<div class="hero-center">' +
          '<div style="display:flex;align-items:center;gap:8px;justify-content:center;margin-bottom:2px">' +
            '<img src="./assets/naprawnik-market-icon.svg" alt="" width="30" height="30" style="object-fit:contain">' +
            '<span style="font-size:11px;font-weight:900;color:#fde047;letter-spacing:1px">KATALOG CZĘŚCI • NARZĘDZI • CHEMII</span>' +
          '</div>' +
          '<div class="app-title" style="font-size:clamp(26px,6vw,40px) !important">NAPRAWNIK MARKET</div>' +
          '<div class="app-sub">2T / 4T • GAŹNIKI • ELEKTRYKA • CVT • NARZĘDZIA</div>' +
        '</div>' +
      '</div>' +

      '<div class="card section-accent-gold">' +
        '<h2>🔎 Wyszukiwarka części motocyklowych i narzędzi</h2>' +
        '<input id="marketQuery" placeholder="Szukaj: cylinder, gaźnik PHBG, dysze, stator, CDI, pasek CVT, multimetr, klucz Nm..." autocomplete="off" value="' + esc(startQuery) + '" style="margin-bottom:8px">' +
        '<div class="mkt-cat-chips-bar" id="marketCatBar" role="tablist" aria-label="Kategorie Marketu">' + catChipsHtml + '</div>' +
        '<div class="mkt-filters-row">' +
          '<div style="flex:1;min-width:210px">' +
            '<label for="marketPartner" style="display:block;font-size:10.5px;font-weight:800;color:#cbd5e1;margin-bottom:4px">Filtruj wg partnera / sklepu:</label>' +
            '<select id="marketPartner" style="margin-bottom:0">' + partnerOptionsHtml + '</select>' +
          '</div>' +
          '<div style="flex:1.2;min-width:230px">' +
            '<div style="font-size:10.5px;font-weight:800;color:#cbd5e1;margin-bottom:4px">Przeznaczenie (typ pojazdu):</div>' +
            '<div class="mkt-veh-bar" id="marketVehBar">' + vehiclePillsHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div id="marketStatus" class="mkt-status-bar">Ładowanie katalogu części warsztatowych i ofert partnerów…</div>' +
      '</div>' +

      '<div id="marketResults" class="mkt-results-grid"></div>' +

      '<div class="card section-accent-emerald" style="margin-top:12px">' +
        '<h2>🤝 Informacja partnerska i lista zakupów</h2>' +
        '<p style="font-size:11.5px;color:#cbd5e1;line-height:1.5;margin-bottom:10px">Linki afiliacyjne mogą przynosić NAPRAWNIKOWI prowizję — nie podwyższa to ceny zakupu dla Ciebie. Przed montażem zawsze porównaj wymiary części (np. średnicę sworznia 10/12 mm, gwint świecy, liczbę pinów CDI) z pojazdem na stole.</p>' +
        '<button type="button" class="btn" style="margin:0;border-color:#10b981;color:#6ee7b7" onclick="window.NaprawnikMarketRecommendations&&window.NaprawnikMarketRecommendations.showList()">🛒 Otwórz zapisaną listę zakupów warsztatowych</button>' +
      '</div>';

    const queryEl = document.getElementById("marketQuery");
    const partnerEl = document.getElementById("marketPartner");
    const statusEl = document.getElementById("marketStatus");
    const resultsEl = document.getElementById("marketResults");
    const catBarEl = document.getElementById("marketCatBar");
    const vehBarEl = document.getElementById("marketVehBar");
    let debounceTimer = null;

    function getCategoryMeta(catId) {
      return categories.find(c => c.id === catId) || { icon: "🧰", name: "Wyposażenie warsztatu", accent: "#ff991f" };
    }

    function buildCombinedOffers() {
      // 1. Pozycje z lokalnego katalogu motocyklowo-warsztatowego
      const curated = CatalogMod.MARKET_CATALOG_ITEMS.map((item, idx) => {
        const resolved = CatalogMod.resolvePartnerOffer(item);
        return {
          uid: item.id,
          numericId: 9000 + idx,
          title: item.title,
          partnerId: item.partnerId,
          partnerName: resolved.partner ? resolved.partner.name : item.partnerId,
          partnerStatus: resolved.partner ? resolved.partner.status : "awaiting_contract",
          category: item.category,
          vehicleType: item.vehicleType || "uniwersalne",
          price: item.price,
          imageUrl: item.imageUrl || null,
          workshopUse: item.workshopUse || "",
          productUrl: resolved.url,
          needsPartnerLink: Boolean(item.needsPartnerLink && !resolved.url),
          liveSearchFallback: item.liveSearchFallback || item.searchQuery || "",
          isCuratedMoto: true
        };
      });

      // 2. Zweryfikowane oferty live z Workera WebePartners (Tooles.pl, Motolak, Gadżety Rajdowe)
      const liveMapped = liveItemsCache.map((raw) => {
        const pId = mapProgramToPartnerId(raw.program);
        const catId = CatalogMod.classifyLiveProductCategory(raw.title, raw.category);
        return {
          uid: "live-" + String(raw.id),
          numericId: Number(raw.id) || 0,
          title: raw.title,
          partnerId: pId,
          partnerName: raw.program || "Partner WebePartners",
          partnerStatus: "active",
          category: catId,
          vehicleType: "uniwersalne",
          price: raw.price != null ? Number(raw.price) : null,
          imageUrl: raw.image_url || null,
          workshopUse: raw.brand
            ? ("Producent / marka: " + raw.brand + " • Kategoria dostawcy: " + (raw.category || "Warsztat"))
            : ("Oferta bezpośrednia z katalogu " + (raw.program || "partnera") + " — sprawdź szczegóły techniczne na karcie sklepu."),
          productUrl: raw.product_url || null,
          needsPartnerLink: false,
          liveSearchFallback: "",
          isCuratedMoto: false
        };
      });

      // Jeśli użytkownik filtruje konkretnego partnera live (np. Tooles), pokaż najpierw live oferty
      return activePartner === "tooles" || activePartner === "gadzetyrajdowe"
        ? [...liveMapped, ...curated]
        : [...curated, ...liveMapped];
    }

    function renderResults() {
      const allOffers = buildCombinedOffers();
      const filtered = CatalogMod.filterCatalogItems(allOffers, {
        query: queryEl.value,
        category: activeCategory,
        partnerId: activePartner,
        vehicleType: activeVehicleType
      });

      const activeCatObj = activeCategory ? getCategoryMeta(activeCategory) : null;
      statusEl.innerHTML = filtered.length
        ? ('✅ Wyświetlono <b>' + filtered.length + '</b> pozycji' +
          (activeCatObj ? ' w sekcji <b>' + esc(activeCatObj.name) + '</b>' : ' we wszystkich 6 sekcjach') +
          (liveLoaded ? ' • Połączono z katalogiem live partnerów' : ' • Tryb katalogu wbudowanego (offline-ready)'))
        : 'Brak wyników dla wybranych filtrów — wyczyść frazę lub przełącz kategorię na „Wszystkie sekcje”.';

      if (!filtered.length) {
        resultsEl.innerHTML = '<div class="card"><div class="empty">Brak dopasowanych produktów. Spróbuj wpisać krótszą nazwę podzespołu (np. „stator”, „CDI”, „gaźnik”, „pasek”, „klucz”).</div></div>';
        return;
      }

      const vehBadgeLabel = {
        skuter: "🛵 Skuter / 50–125",
        moto: "🏍️ Motocykl",
        uniwersalne: "🔧 Uniwersalne"
      };

      resultsEl.innerHTML = filtered.slice(0, 60).map(item => {
        const catMeta = getCategoryMeta(item.category);
        const safeTitleAttr = esc(item.title).replace(/'/g, "&#39;");
        const safePartnerAttr = esc(item.partnerId);

        let ctaHtml = "";
        if (item.productUrl) {
          ctaHtml =
            '<a class="mkt-cta-btn" href="' + esc(item.productUrl) + '" target="_blank" rel="noopener noreferrer sponsored" ' +
            'data-mkt-track-partner="' + safePartnerAttr + '" data-mkt-track-title="' + safeTitleAttr + '" data-mkt-track-id="' + Number(item.numericId) + '">' +
            'OTWÓRZ OFERTĘ ↗</a>';
        } else if (item.liveSearchFallback && !item.needsPartnerLink) {
          ctaHtml =
            '<button type="button" class="mkt-cta-btn" data-mkt-search-live="' + esc(item.liveSearchFallback) + '" ' +
            'data-mkt-track-partner="' + safePartnerAttr + '" data-mkt-track-title="' + safeTitleAttr + '" data-mkt-track-id="' + Number(item.numericId) + '">' +
            'POKAŻ OFERTY W SKLEPIE ↗</button>';
        } else {
          ctaHtml =
            '<button type="button" class="mkt-cta-btn pending" data-market-add data-product-id="' + Number(item.numericId) + '" data-product-title="' + safeTitleAttr + '" ' +
            'data-mkt-track-partner="' + safePartnerAttr + '" data-mkt-track-title="' + safeTitleAttr + '" data-mkt-track-id="' + Number(item.numericId) + '">' +
            '＋ DODAJ DO LISTY ZAKUPÓW (SLOT PARTNERA)</button>';
        }

        const partnerPillClass = item.needsPartnerLink ? "mkt-partner-pill slot" : "mkt-partner-pill verified";
        const partnerPillText = item.needsPartnerLink
          ? ("⏳ " + esc(item.partnerName) + " • Gotowy pod link")
          : ("🤝 " + esc(item.partnerName));

        return (
          '<article class="mkt-product-card" style="--mkt-accent:' + esc(catMeta.accent) + '">' +
            '<div class="mkt-card-banner">' +
              '<span class="mkt-cat-tag">' + esc(catMeta.icon) + " " + esc(catMeta.name) + '</span>' +
              '<span class="mkt-veh-tag">' + esc(vehBadgeLabel[item.vehicleType] || "🔧 Warsztat") + '</span>' +
            '</div>' +
            '<div class="mkt-card-body">' +
              (item.imageUrl
                ? '<img src="' + esc(item.imageUrl) + '" alt="" loading="lazy" class="mkt-prod-thumb">'
                : '<div class="mkt-prod-icon-box" aria-hidden="true">' + esc(catMeta.icon) + '</div>') +
              '<div class="mkt-card-info">' +
                '<div class="mkt-prod-title">' + esc(item.title) + '</div>' +
                '<div class="mkt-meta-row">' +
                  '<span class="' + partnerPillClass + '">' + partnerPillText + '</span>' +
                  '<span class="mkt-price-tag">' + esc(money(item.price)) + (item.needsPartnerLink && item.price ? ' <small style="font-weight:600;color:#cbd5e1">(orientacyjnie)</small>' : '') + '</span>' +
                '</div>' +
                (item.workshopUse
                  ? '<div class="mkt-workshop-use"><b>🛠️ Do czego w warsztacie:</b> ' + esc(item.workshopUse) + '</div>'
                  : '') +
                '<div class="mkt-actions-row">' +
                  ctaHtml +
                  (item.productUrl
                    ? '<button type="button" class="btn mkt-save-btn" data-market-add data-product-id="' + Number(item.numericId) + '" data-product-title="' + safeTitleAttr + '">＋ Lista zakupów</button>'
                    : '') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join("");
    }

    async function fetchLiveFeed() {
      try {
        const params = new URLSearchParams({ limit: "40" });
        if (queryEl.value.trim()) params.set("q", queryEl.value.trim());
        const data = await request("/products?" + params.toString());
        liveItemsCache = Array.isArray(data.items) ? data.items : [];
        liveLoaded = true;
      } catch (_) {
        // W trybie offline zachowujemy pełną użyteczność na wbudowanym katalogu MARKET_CATALOG_ITEMS
        liveLoaded = false;
      }
      renderResults();
    }

    // Wyrenderuj natychmiast lokalny katalog 6 sekcji (0 ms opóźnienia), a w tle dociągnij oferty live
    renderResults();
    fetchLiveFeed();

    catBarEl.addEventListener("click", (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-mcat]") : null;
      if (!btn) return;
      activeCategory = btn.getAttribute("data-mcat") || "";
      catBarEl.querySelectorAll("[data-mcat]").forEach(b => b.classList.toggle("active", b === btn));
      if (typeof window.trackModuleClick === "function") {
        window.trackModuleClick("market_cat:" + (activeCategory || "all"), "Market Kategoria: " + (activeCategory || "Wszystkie"));
      }
      renderResults();
    });

    vehBarEl.addEventListener("click", (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest("[data-mveh]") : null;
      if (!btn) return;
      activeVehicleType = btn.getAttribute("data-mveh") || "all";
      vehBarEl.querySelectorAll("[data-mveh]").forEach(b => b.classList.toggle("active", b === btn));
      renderResults();
    });

    partnerEl.addEventListener("change", () => {
      activePartner = partnerEl.value || "";
      renderResults();
    });

    let renderTimer = null;
    queryEl.addEventListener("input", () => {
      clearTimeout(renderTimer);
      renderTimer = setTimeout(renderResults, 130);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(fetchLiveFeed, 320);
    });

    resultsEl.addEventListener("click", (ev) => {
      const tracked = ev.target && ev.target.closest ? ev.target.closest("[data-mkt-track-partner]") : null;
      if (tracked) {
        trackOfferClick(
          tracked.getAttribute("data-mkt-track-partner"),
          tracked.getAttribute("data-mkt-track-title"),
          tracked.getAttribute("data-mkt-track-id")
        );
      }
      const liveFallbackBtn = ev.target && ev.target.closest ? ev.target.closest("[data-mkt-search-live]") : null;
      if (liveFallbackBtn) {
        const term = liveFallbackBtn.getAttribute("data-mkt-search-live") || "";
        queryEl.value = term;
        activePartner = "tooles";
        partnerEl.value = "tooles";
        fetchLiveFeed();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  document.addEventListener("click", event => {
    const entry = event.target && typeof event.target.closest === "function" ? event.target.closest("[data-market-open]") : null;
    if (entry) {
      event.preventDefault();
      if (typeof window.nav === "function") {
        window.nav("market");
      } else {
        open();
      }
    }
  });

  window.NaprawnikMarket = Object.freeze({ open });
})();
