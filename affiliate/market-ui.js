/* NAPRAWNIK MARKET UI — Production Web/PWA and Android APK. */
(function () {
  "use strict";
  const API = "https://naprawnik-market-staging.turbodiesel966.workers.dev";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = p => p == null ? "Cena w sklepie" : new Intl.NumberFormat("pl-PL",{style:"currency",currency:"PLN"}).format(p);

  async function request(path) {
    const response = await fetch(API + path, { headers: { "Accept":"application/json" } });
    if (!response.ok) throw new Error("Katalog chwilowo niedostępny (HTTP " + response.status + ").");
    return response.json();
  }

  async function open(initialQuery) {
    if (typeof window !== "undefined") window.__naprawnikView = "market";
    const screen = document.querySelector(".screen");
    if (!screen) return;

    const startQuery = String(initialQuery || "").slice(0, 100);
    screen.innerHTML = '<div class="btn back" onclick="if(typeof nav===\'function\'){nav(\'home\');}else{renderHome();}">← Wróć do warsztatu</div>' +
      '<div class="brand-hero"><div class="app-title">NAPRAWNIK MARKET</div><div class="app-sub">CZĘŚCI • NARZĘDZIA • DIAGNOSTYKA</div></div>' +
      '<div class="card"><h2>🔎 Wyszukiwarka produktów</h2>' +
      '<input id="marketQuery" placeholder="np. multimetr, gaźnik, klucz, podnośnik..." autocomplete="off" value="' + esc(startQuery) + '">' +
      '<select id="marketCategory"><option value="">Wszystkie kategorie</option></select>' +
      '<div id="marketStatus" class="empty">Łączenie z katalogiem…</div>' +
      '<div id="marketResults"></div></div>' +
      '<div class="card"><button type="button" class="btn" onclick="window.NaprawnikMarketRecommendations&&window.NaprawnikMarketRecommendations.showList()">🛒 Otwórz listę zakupów</button><small style="color:var(--dim);font-size:10px;line-height:1.5">Linki afiliacyjne mogą przynosić NAPRAWNIKOWI prowizję. Nie podwyższa to ceny zakupu. Ceny i dostępność potwierdź w sklepie przed zakupem.</small></div>';

    const query = document.getElementById("marketQuery");
    const category = document.getElementById("marketCategory");
    const status = document.getElementById("marketStatus");
    const results = document.getElementById("marketResults");
    let timer;

    async function search() {
      status.textContent = "Wyszukiwanie…";
      try {
        const params = new URLSearchParams({ limit: "40" });
        if (query.value.trim()) params.set("q", query.value.trim());
        if (category.value) params.set("category", category.value);
        const data = await request("/products?" + params.toString());
        const items = data.items || [];
        status.textContent = items.length ? "Znaleziono: " + items.length : "Brak produktów dla tych kryteriów.";
        results.innerHTML = items.map(item => '<div class="entry" style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">' +
          (item.image_url ? '<img src="' + esc(item.image_url) + '" alt="" loading="lazy" style="width:64px;height:64px;object-fit:contain;background:#fff;border-radius:8px;flex-shrink:0;padding:2px">' : '') +
          '<div style="min-width:0;flex:1">' +
          '<div style="font-weight:700;font-size:13px;line-height:1.35;color:var(--text);margin-bottom:3px">' + esc(item.title) + '</div>' +
          '<div style="font-size:11px;color:var(--dim);margin-bottom:3px">' + esc(item.program) + ' • ' + esc(item.brand || item.category) + '</div>' +
          '<div style="font-size:13px;font-weight:700;color:var(--hero)">' + esc(money(item.price)) + '</div>' +
          '<a class="btn" style="margin:6px 0 0;text-decoration:none;display:inline-block;width:auto;padding:6px 14px;border-color:var(--accent);color:var(--accent)" href="' + esc(item.product_url) + '" target="_blank" rel="noopener noreferrer sponsored" onclick="window.NaprawnikMarketRecommendations&&window.NaprawnikMarketRecommendations.clicked(\'market-search\',' + Number(item.id) + ')">Otwórz ofertę ↗</a>' +
          '</div></div>').join("");
      } catch (error) {
        status.textContent = error.message || "Nie udało się pobrać katalogu.";
        results.innerHTML = "";
      }
    }

    try {
      const data = await request("/categories");
      (data.categories || []).forEach(item => {
        const option = document.createElement("option");
        option.value = item.category;
        option.textContent = item.category + " (" + item.count + ")";
        category.appendChild(option);
      });
      await search();
    } catch (error) {
      status.textContent = error.message || "Katalog nie jest jeszcze gotowy.";
    }

    query.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(search, 300);
    });
    category.addEventListener("change", search);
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
