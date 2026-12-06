import { handleAffHubImport } from "./affhub-ingest.mjs";
/**
 * NAPRAWNIK MARKET — WebePartners datafeed adapter.
 * Isolated Worker; do not bind to production billing databases or secrets.
 *
 * Required bindings:
 *   DB: dedicated D1 database for the market catalog
 *   MARKET_ADMIN_TOKEN: Worker secret used by POST /admin/sync and /admin/status
 *   FEED_CONFIG: Worker secret JSON array:
 *     [{"program":"Strefa Motocykli","url":"https://...","category":"motocykle"}]
 *
 * Public API:
 *   GET /health
 *   GET /products?q=&category=&limit=&cursor=&sort=
 *   GET /categories
 * Admin API:
 *   POST /admin/sync (Authorization: Bearer ...)
 *   GET /admin/status (Authorization: Bearer ...)
 *   GET /admin/discover (Authorization: Bearer ...)
 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Vary": "Origin"
};
const MAX_FEEDS = 50;
const MAX_PRODUCTS_PER_FEED = 20000;
const MAX_QUERY = 100;
const MAX_LIMIT = 60;
const WORKSHOP_SCOPE = "(lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%motocykl%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%skuter%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%scooter%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%motorower%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%moped%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%motocross%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%enduro%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%quad%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%atv%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%off-road%' OR lower(p.category) LIKE '%motocykl%' OR lower(p.category) LIKE '%skuter%' OR lower(p.category) LIKE '%motorower%' OR lower(p.category) LIKE '%quad%' OR lower(p.category) LIKE '%atv%' OR (lower(p.title) LIKE '%synchronizacj%' AND lower(p.title) LIKE '%ga\u017Anik%') OR (lower(p.category) LIKE '%narz\u0119dzia i sprz\u0119t warsztatowy%' AND (lower(p.title) LIKE '%klucz%' OR lower(p.title) LIKE '%nasadk%' OR lower(p.title) LIKE '%grzechotk%' OR lower(p.title) LIKE '%szczypc%' OR lower(p.title) LIKE '%kombinerk%' OR lower(p.title) LIKE '%multimetr%' OR lower(p.title) LIKE '%miernik%' OR lower(p.title) LIKE '%tester%' OR lower(p.title) LIKE '%diagnost%' OR lower(p.title) LIKE '%kompresor%' OR lower(p.title) LIKE '%podno\u015Bnik%' OR lower(p.title) LIKE '%stojak%' OR lower(p.title) LIKE '%imad\u0142o%' OR lower(p.title) LIKE '%\u015Bci\u0105gacz%' OR lower(p.title) LIKE '%honownic%' OR lower(p.title) LIKE '%nitownic%' OR lower(p.title) LIKE '%suwmiark%' OR lower(p.title) LIKE '%mikrometr%' OR lower(p.title) LIKE '%prostownik%' OR lower(p.title) LIKE '%zestaw narz\u0119dzi%' OR lower(p.title) LIKE '%\u015Brubokr\u0119t%' OR lower(p.title) LIKE '%wkr\u0119tak%' OR lower(p.title) LIKE '%lampa warsztatow%' OR lower(p.title) LIKE '%latarka czo\u0142ow%' OR lower(p.title) LIKE '%\u0142adowarka akumulator%' OR lower(p.title) LIKE '%spawark%' OR lower(p.title) LIKE '%szlifierk%' OR lower(p.title) LIKE '%wiertark%'))) AND NOT (lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%kosiark%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%podkaszark%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%wykaszark%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%kosy spalin%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%pilark%\u0142a\u0144cuchow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%pi\u0142y \u0142a\u0144cuchow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%\u017Cywop\u0142ot%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%sekator%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%opryskiwacz%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%glebogryzark%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%dywaniki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%kamera cofania%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%czujniki parkowania%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%hak holowniczy%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%koby\u0142ki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%podstawki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%spinki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%ko\u0142ki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%klipsy samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%tapicerka samochodow%' OR (lower(p.category) LIKE '%akcesoria samochodowe%' AND NOT (lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%motocykl%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%skuter%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%scooter%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%motorower%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%quad%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%atv%')) OR (lower(p.category) LIKE '%dom i ogr\xF3d%' AND NOT (lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%motocykl%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%skuter%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%quad%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%atv%')) OR lower(p.category) LIKE '%koszulki%' OR lower(p.category) LIKE '%bluzy%' OR lower(p.category) LIKE '%czapki%' OR lower(p.category) LIKE '%kurtki%' OR lower(p.category) LIKE '%breloczki%' OR lower(p.category) LIKE '%torby%' OR lower(p.category) LIKE '%modele samochod\xF3w%' OR lower(p.category) LIKE '%na prezent%' OR lower(p.category) LIKE '%bezr\u0119kawniki%' OR (lower(p.category) LIKE '%fotele%' AND lower(p.title) NOT LIKE '%motocykl%' AND lower(p.title) NOT LIKE '%quad%' AND lower(p.title) NOT LIKE '%atv%') OR (lower(p.category) LIKE '%przetwornice napi\u0119cia%' AND lower(p.category) LIKE '%akumulatory%' AND lower(p.title) NOT LIKE '%motocykl%' AND lower(p.title) NOT LIKE '%skuter%') OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%do szlifowania drewna%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%frez tarnik%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%toyota gazoo%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%rally-raid%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%w2rc%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%breloczek%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%wycieraczki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%ko\u0142paki%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%baga\u017Cnik dachow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%fotelik samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%pokrowiec na samochod%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%pokrowce samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%wyci\u0105garki samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%prostownik samochodow%' OR lower(p.title || ' ' || coalesce(p.description, '')) LIKE '%\u0142adowarka samochodow%')";

function isWorkshopProduct(title, category, description) {
  const titleText = String(title || "");
  const descriptionText = String(description || "");
  const t = (titleText + " " + String(category || "") + " " + descriptionText).toLocaleLowerCase("pl-PL");
  const fitmentText = (titleText + " " + descriptionText).toLocaleLowerCase("pl-PL");
  const c = String(category || "").toLocaleLowerCase("pl-PL");
  const explicitVehicleFit = /(motocykl|motocykla|motocykli|skuter|scooter|motorower|moped|motocross|enduro|quad|atv|off[- ]road)/i.test(fitmentText) || /(motocykl|skuter|motorower|quad|atv)/i.test(c);
  const gardenOnly = /(kosiark|podkaszark|wykaszark|kosy spalin|kos spalin|pilark.{0,8}łańcuchow|pił.{0,8}łańcuchow|dmuchaw.{0,8}liści|żywopłot|sekator|opryskiwacz|glebogryzark|traktor ogrodow|gleba ogrodow)/i.test(t);
  const carOnly = /(dywaniki samochodow|wycieraczki samochodow|kołpaki|bagażnik dachow|fotelik samochodow|kamera cofania|czujniki parkowania|hak holowniczy|pokrowiec na samochod|pokrowce samochodow|wyciągarki samochodow|spinki samochodow|kołki samochodow|klipsy samochodow|tapicerka samochodow|prostownik samochodow|ładowarka samochodow)/i.test(t) || c.includes("akcesoria samochodowe");
  const merchandiseOnly = /(koszulki|t-shirt|bluzy|czapki|kurtki|breloczki|torby|modele samochodow|na prezent|bezrękawniki)/i.test(c) || /(toyota gazoo|rally-raid|w2rc|sparco|breloczek|koszulka|bluza z kapturem)/i.test(t);
  const nonMotorcycleOnly = (c.includes("fotele") && !/(motocykl|quad|atv)/i.test(fitmentText)) || (c.includes("przetwornice napięcia") && c.includes("akumulatory") && !/(motocykl|skuter)/i.test(titleText)) || /(do szlifowania drewna|frez tarnik|obróbki drewna)/i.test(t);
  if (gardenOnly || merchandiseOnly || nonMotorcycleOnly) return 0;
  if (carOnly) return explicitVehicleFit ? 1 : 0;
  if (explicitVehicleFit) return 1;
  const universalTool = /(klucz|nasadk|grzechotk|szczypc|kombinerk|śrubokręt|wkrętak|multimetr|miernik|tester|diagnost|kompresor|podnośnik|stojak|imadło|ściągacz|honownic|nitownic|suwmiark|mikrometr|lampa warsztatow|latarka czołow|ładowarka akumulator|prostownik|spawark|szlifierk|wiertark|zestaw narzędzi|synchronizacj.{0,30}gaźnik)/i.test(t);
  if (universalTool && (c.includes("narzędzia i sprzęt warsztatowy") || t.includes("warsztat") || t.includes("synchronizacj"))) return 1;
  return /(łańcuch motocyklowy|zębatka motocyklowa)/i.test(t) ? 1 : 0;
}
function sanitizeFtsQuery(raw) {
  const tokens = String(raw || "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return "";
  return tokens.map(t => `"${t}"*`).join(" AND ");
}

function allowedFeedHosts(env) {
  return new Set(String(env.FEED_ALLOWED_HOSTS || "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean));
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

function safeText(value, max = 500) {
  return String(value ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim().slice(0, max);
}

function xmlTag(block, names) {
  for (const name of names) {
    const re = new RegExp("<(?:[\\w.-]+:)?" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + name + "\\s*>", "i");
    const match = block.match(re);
    if (match) return safeText(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"), 2000);
  }
  return "";
}

function parseFeed(body, feed, contentType) {
  const trimmedBody = body.trimStart();
  if (/json/i.test(contentType) || trimmedBody.startsWith("{") || trimmedBody.startsWith("[")) {
    let parsed;
    try { parsed = JSON.parse(body); } catch { throw new Error("Feed declares JSON but could not be parsed"); }
    const rows = Array.isArray(parsed) ? parsed :
      (parsed.products || parsed.items || parsed.data || parsed.offers || []);
    if (!Array.isArray(rows)) throw new Error("Unrecognized JSON feed structure");
    return rows.slice(0, MAX_PRODUCTS_PER_FEED).map((p, i) => {
      const pick = (...keys) => {
        for (const key of keys) if (p?.[key] != null && p[key] !== "") return p[key];
        return "";
      };
      const title = safeText(pick("name", "title", "product_name"), 300);
      const url = safeText(pick("aw_deep_link", "deeplink", "link", "url", "product_url"), 2000);
      const image = safeText(pick("aw_image_url", "image_link", "image", "image_url"), 2000);
      const priceRaw = pick("search_price", "price", "sale_price", "amount");
      const price = Number(String(priceRaw).replace(",", ".").replace(/[^0-9.]/g, ""));
      if (!title || !/^https:\/\//i.test(url)) return null;
      const desc = safeText(pick("description", "product_description"), 2000);
      const cat = safeText(pick("category", "shopcategory", "product_type") || feed.category || "inne", 100);
      return {
        external_id: safeText(pick("aw_product_id", "id", "product_id", "sku") || url || title, 180) || String(i),
        title,
        description: desc,
        brand: safeText(pick("brand", "manufacturer"), 200),
        category: cat,
        price: Number.isFinite(price) && price > 0 ? price : null,
        currency: safeText(pick("currency", "currency_code") || "PLN", 3).toUpperCase(),
        product_url: url,
        image_url: /^https:\/\//i.test(image) ? image : null,
        program: safeText(feed.program, 120),
        is_workshop: isWorkshopProduct(title, cat, desc)
      };
    }).filter(Boolean);
  }
  const items = body.match(/<(?:[\w.-]+:)?(?:product|item|entry|offer)(?:\s[^>]*)?>[\s\S]*?<\/(?:[\w.-]+:)?(?:product|item|entry|offer)\s*>/gi) || [];
  return items.slice(0, MAX_PRODUCTS_PER_FEED).map((block, i) => {
    const get = (...names) => xmlTag(block, names);
    const title = get("name", "title", "product_name");
    const url = get("aw_deep_link", "deeplink", "link", "url", "product_url");
    const image = get("aw_image_url", "image_link", "image", "image_url");
    const id = get("aw_product_id", "id", "product_id", "sku") || url || title;
    const priceRaw = get("search_price", "price", "sale_price", "amount");
    const price = Number(String(priceRaw).replace(",", ".").replace(/[^0-9.]/g, ""));
    if (!title || !url || !/^https:\/\//i.test(url)) return null;
    const desc = get("description", "product_description");
    const cat = safeText(get("shopcategory", "category", "product_type") || feed.category || "inne", 100);
    return {
      external_id: safeText(id, 180) || String(i),
      title: safeText(title, 300),
      description: desc,
      brand: get("brand", "manufacturer", "producer"),
      category: cat,
      price: Number.isFinite(price) && price > 0 ? price : null,
      currency: safeText(get("currency", "currency_code") || "PLN", 3).toUpperCase(),
      product_url: url,
      image_url: /^https:\/\//i.test(image) ? image : null,
      program: safeText(feed.program, 120),
      is_workshop: isWorkshopProduct(title, cat, desc)
    };
  }).filter(Boolean);
}

async function webepartnersGet(path, env) {
  if (!env.WEBEPARTNERS_API_KEY || !env.WEBEPARTNERS_LOGIN) throw new Error("WebePartners API credentials are not configured");
  const auth = btoa(env.WEBEPARTNERS_LOGIN + ":" + env.WEBEPARTNERS_API_KEY);
  const response = await fetch("https://api2.webepartners.pl" + path, {
    headers: { "Authorization": "Basic " + auth, "Accept": "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("WebePartners API HTTP " + response.status + " at " + path);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Unexpected WebePartners response at " + path);
  return data;
}

const MARKET_TERMS = /(motoryz|motocykl|skuter|scooter|cross|enduro|quad|atv|gadzetyrajdowe|tooles|topbuy|etomnar)/i;

async function discoverWebeFeeds(env) {
  const programs = await webepartnersGet("/Wydawca/GetPrograms", env);
  const accepted = programs.filter(p => Number(p.relationId) === 4 && p.isXml === true &&
    !/topbuy/i.test(String(p.programName || "")) &&
    MARKET_TERMS.test([p.programName, p.categoryName].filter(Boolean).join(" ")));
  const feeds = [];
  for (const p of accepted.slice(0, 40)) {
    const rows = await webepartnersGet("/Wydawca/GetFeeds?programId=" + encodeURIComponent(p.programId), env);
    for (const f of rows) {
      if (f.programId != null && Number(f.programId) !== Number(p.programId)) continue;
      const rawUrl = String(f.feedUrl || "").trim();
      if (!rawUrl) continue;
      let u;
      try { u = new URL(rawUrl); } catch { continue; }
      if (u.protocol !== "https:" || u.username || u.password || u.hash || (u.port && u.port !== "443")) continue;
      feeds.push({
        program: safeText(f.programName || p.programName, 120),
        url: u.href,
        category: safeText(p.categoryName || "motocykle", 100),
        feedName: safeText(f.feedName || "", 120)
      });
    }
  }
  const unique = new Map();
  for (const f of feeds) unique.set(f.url, f);
  return { programs: accepted, feeds: [...unique.values()].slice(0, MAX_FEEDS) };
}

async function feedConfig(env) {
  const configured = String(env.FEED_CONFIG || "").trim();
  if (configured) {
    let feeds;
    try { feeds = JSON.parse(configured); } catch { throw new Error("FEED_CONFIG is not valid JSON"); }
    if (!Array.isArray(feeds) || feeds.length > MAX_FEEDS) throw new Error("FEED_CONFIG must be an array of up to 50 feeds");
    const allowed = allowedFeedHosts(env);
    if (!allowed.size) throw new Error("FEED_ALLOWED_HOSTS must list exact approved feed hostnames");
    for (const f of feeds) {
      let u;
      try { u = new URL(f.url); } catch { throw new Error("Each feed requires a valid HTTPS URL"); }
      if (u.protocol !== "https:" || u.username || u.password || u.hash || (u.port && u.port !== "443")) throw new Error("Feed URL must use an allowlisted HTTPS hostname without credentials or custom ports");
      if (!allowed.has(u.hostname.toLowerCase())) throw new Error("Feed URL must use an allowlisted HTTPS hostname without credentials or custom ports");
    }
    return feeds;
  }
  return (await discoverWebeFeeds(env)).feeds;
}

async function authorized(request, env) {
  const expected = env.MARKET_ADMIN_TOKEN;
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied || supplied.length !== expected.length) return false;
  const a = new TextEncoder().encode(supplied), b = new TextEncoder().encode(expected);
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function syncFeeds(env, feedOverride = null) {
  const feeds = feedOverride || await feedConfig(env);
  const results = [];
  for (const feed of feeds) {
    const started = Date.now();
    try {
      const response = await fetch(feed.url, { headers: { "Accept": "application/xml,text/xml,application/json" }, redirect: "manual", signal: AbortSignal.timeout(25000) });
      if (response.status >= 300 && response.status < 400) throw new Error("Feed redirects are blocked; use the final HTTPS feed URL from WebePartners");
      if (!response.ok) throw new Error("Feed HTTP " + response.status);
      const declaredLength = Number(response.headers.get("content-length") || 0);
      if (declaredLength > 25 * 1024 * 1024) throw new Error("Feed exceeds 25 MB limit");
      const body = await response.text();
      if (body.length > 25 * 1024 * 1024) throw new Error("Feed exceeds 25 MB limit");
      const products = parseFeed(body, feed, response.headers.get("content-type") || "");
      let imported = 0;
      for (let i = 0; i < products.length; i += 50) {
        const batch = products.slice(i, i + 50);
        const stmts = batch.map(p => env.DB.prepare(`INSERT INTO market_products
          (program, external_id, title, description, brand, category, price, currency, product_url, image_url, is_workshop, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(program, external_id) DO UPDATE SET
          title=excluded.title, description=excluded.description, brand=excluded.brand,
          category=excluded.category, price=excluded.price, currency=excluded.currency,
          product_url=excluded.product_url, image_url=excluded.image_url,
          is_workshop=excluded.is_workshop, updated_at=datetime('now')`)
          .bind(p.program, p.external_id, p.title, p.description, p.brand, p.category, p.price, p.currency, p.product_url, p.image_url, p.is_workshop ?? 1));
        await env.DB.batch(stmts);
        imported += batch.length;
      }
      await env.DB.prepare(`INSERT INTO market_sync_runs(program,status,product_count,duration_ms,message)
        VALUES (?, 'ok', ?, ?, ?)`).bind(feed.program, imported, Date.now() - started, "Feed synchronized").run();
      results.push({ program: feed.program, status: "ok", imported });
    } catch (e) {
      const message = safeText(e?.message || "Unknown error", 300);
      await env.DB.prepare(`INSERT INTO market_sync_runs(program,status,product_count,duration_ms,message)
        VALUES (?, 'error', 0, ?, ?)`).bind(safeText(feed.program, 120), Date.now() - started, message).run();
      results.push({ program: feed.program, status: "error", message });
    }
  }
  return results;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/health" && request.method === "GET") return json({ ok: true, service: "naprawnik-market", version: 1 });
    if (url.pathname === "/products" && request.method === "GET") {
      const q = safeText(url.searchParams.get("q"), MAX_QUERY);
      const category = safeText(url.searchParams.get("category"), 100);
      const sort = safeText(url.searchParams.get("sort"), 20);
      const limit = Math.max(1, Math.min(MAX_LIMIT, Number(url.searchParams.get("limit")) || 30));
      const cursor = Math.max(0, Number(url.searchParams.get("cursor")) || 0);

      let orderBy = "p.title COLLATE NOCASE ASC";
      if (sort === "price_asc") orderBy = "p.price ASC NULLS LAST, p.title COLLATE NOCASE ASC";
      else if (sort === "price_desc") orderBy = "p.price DESC NULLS LAST, p.title COLLATE NOCASE ASC";

      const ftsQuery = q ? sanitizeFtsQuery(q) : "";
      let rows;

      if (ftsQuery) {
        try {
          const where = ["p.is_workshop = 1", WORKSHOP_SCOPE];
          const values = [ftsQuery];
          if (category) {
            where.push("p.category = ?");
            values.push(category);
          }
          const sql = `SELECT p.id, p.program, p.external_id, p.title, p.description, p.brand, p.category, p.price, p.currency, p.product_url, p.image_url, p.updated_at
            FROM market_products_fts f
            JOIN market_products p ON f.rowid = p.id
            WHERE market_products_fts MATCH ? AND ${where.join(" AND ")}
            ORDER BY ${orderBy}
            LIMIT ? OFFSET ?`;
          rows = await env.DB.prepare(sql).bind(...values, limit, cursor).all();
        } catch (e) {
          const where = ["is_workshop = 1", WORKSHOP_SCOPE.replace(/p\./g, "")];
          const values = [];
          if (category) {
            where.push("category = ?");
            values.push(category);
          }
          where.push("(title LIKE ? OR brand LIKE ? OR description LIKE ?)");
          values.push("%" + q + "%", "%" + q + "%", "%" + q + "%");
          const orderByNoPrefix = orderBy.replace(/p\./g, "");
          const sql = `SELECT id, program, external_id, title, description, brand, category, price, currency, product_url, image_url, updated_at
            FROM market_products
            WHERE ${where.join(" AND ")}
            ORDER BY ${orderByNoPrefix}
            LIMIT ? OFFSET ?`;
          rows = await env.DB.prepare(sql).bind(...values, limit, cursor).all();
        }
      } else {
        const where = ["is_workshop = 1", WORKSHOP_SCOPE.replace(/p\./g, "")];
        const values = [];
        if (category) {
          where.push("category = ?");
          values.push(category);
        }
        const orderByNoPrefix = orderBy.replace(/p\./g, "");
        const sql = `SELECT id, program, external_id, title, description, brand, category, price, currency, product_url, image_url, updated_at
          FROM market_products
          WHERE ${where.join(" AND ")}
          ORDER BY ${orderByNoPrefix}
          LIMIT ? OFFSET ?`;
        rows = await env.DB.prepare(sql).bind(...values, limit, cursor).all();
      }

      const items = rows.results || [];
      return json({
        items,
        next_cursor: items.length === limit ? cursor + limit : null
      });
    }
    if (url.pathname === "/categories" && request.method === "GET") {
      const categoryScope = WORKSHOP_SCOPE.replace(/p\./g, "");
      const rows = await env.DB.prepare("SELECT category, COUNT(*) AS count FROM market_products WHERE is_workshop = 1 AND " + categoryScope + " GROUP BY category ORDER BY category").all();
      return json({ categories: rows.results || [] });
    }
    if (url.pathname === "/admin/discover" && request.method === "GET") {
      if (!(await authorized(request, env))) return json({ error: "Unauthorized" }, 401);
      const discovered = await discoverWebeFeeds(env);
      return json({
        accepted_xml_programs: discovered.programs.map(p => ({ programId: p.programId, programName: p.programName, categoryName: p.categoryName, relationId: p.relationId, isXml: p.isXml })),
        feeds: discovered.feeds.map(f => ({ program: f.program, feedName: f.feedName, category: f.category, host: new URL(f.url).hostname })),
        program_count: discovered.programs.length,
        feed_count: discovered.feeds.length
      });
    }
    if (url.pathname.startsWith("/admin/")) {
      if (!(await authorized(request, env))) return json({ error: "Unauthorized" }, 401);
      if (url.pathname === "/admin/affhub-import" && request.method === "POST") {
        const response = await handleAffHubImport(request, env, isWorkshopProduct);
        return new Response(response.body, { status: response.status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
      }
      if (!(await authorized(request, env))) return json({ error: "Unauthorized" }, 401);
      if (url.pathname === "/admin/sync" && request.method === "POST") return json({ results: await syncFeeds(env) });
      if (url.pathname === "/admin/status" && request.method === "GET") {
        const [products, runs] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS count FROM market_products").first(),
          env.DB.prepare("SELECT program,status,product_count,duration_ms,message,created_at FROM market_sync_runs ORDER BY id DESC LIMIT 20").all()
        ]);
        return json({ product_count: products?.count || 0, recent_runs: runs.results || [] });
      }
    }
    return json({ error: "Not found" }, 404);
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      const feeds = await feedConfig(env);
      if (!feeds.length) return;
      const row = await env.DB.prepare("SELECT value FROM market_sync_state WHERE key = 'next_feed'").first();
      const index = Math.max(0, Number(row?.value) || 0) % feeds.length;
      const result = await syncFeeds(env, [feeds[index]]);
      await env.DB.prepare("INSERT INTO market_sync_state(key,value,updated_at) VALUES ('next_feed',?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=datetime('now')")
        .bind(String((index + 1) % feeds.length)).run();
      console.log(JSON.stringify({ event: "market_feed_rotation", index, feed_count: feeds.length, result }));
    })());
  }
};

export { parseFeed, feedConfig, isWorkshopProduct, sanitizeFtsQuery, WORKSHOP_SCOPE };
