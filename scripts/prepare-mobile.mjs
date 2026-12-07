import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  getSharedManifest,
  getApkPrecache,
  getRequiredWebFiles,
  getSharedAssets,
  getBlockedOtaTerms
} from "./shared-manifest.mjs";

const root = process.cwd();
const webDir = path.join(root, "www");
const sourceAssets = path.join(root, "assets");
const appIconPath = path.join(sourceAssets, "naprawnik-icon-512.svg");
const iconSvg = await readFile(appIconPath, "utf8");
const iconSvg1024 = iconSvg.replace('width="512" height="512"', 'width="1024" height="1024"');
const foregroundSvg = iconSvg1024
  .replace(/<rect width="512" height="512" rx="112" fill="#0a0a14"\/>\s*/, "")
  .replace(/<rect x="24" y="24" width="464" height="464" rx="92" fill="none" stroke="#33334d" stroke-width="10"\/>\s*/, "");

if (foregroundSvg === iconSvg1024) {
  throw new Error("Could not derive the transparent NAPRAWNIK launcher foreground from the SVG icon.");
}

try {
  const { default: sharp } = await import("sharp");
  // Generate the official Capacitor asset inputs from the existing vector logo.
  // These PNGs are build assets, not runtime app data, and are recreated on every build.
  await sharp(Buffer.from(iconSvg1024)).resize(1024, 1024).png().toFile(path.join(sourceAssets, "icon-only.png"));
  await sharp(Buffer.from(foregroundSvg)).resize(1024, 1024).png().toFile(path.join(sourceAssets, "icon-foreground.png"));
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: "#0a0a14" }
  }).png().toFile(path.join(sourceAssets, "icon-background.png"));

  const splashTitle = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="2732" height="340" viewBox="0 0 2732 340">
    <text x="1366" y="145" text-anchor="middle" fill="#ff8c1a" font-family="Courier New, monospace" font-size="146" font-weight="700" letter-spacing="8">NAPRAWNIK</text>
    <text x="1366" y="245" text-anchor="middle" fill="#22d3ee" font-family="Courier New, monospace" font-size="54" font-weight="700" letter-spacing="5">WARSZTAT • DIAGNOSTYKA • NAPRAWY</text>
  </svg>`);
  const splashForeground = await sharp(Buffer.from(foregroundSvg)).resize(1080, 1080).png().toBuffer();
  for (const name of ["splash.png", "splash-dark.png"]) {
    await sharp({
      create: { width: 2732, height: 2732, channels: 4, background: "#0a0a14" }
    }).composite([
      { input: splashForeground, left: 826, top: 560 },
      { input: splashTitle, left: 0, top: 1760 }
    ]).png().toFile(path.join(sourceAssets, name));
  }
} catch (_) {}

const manifest = await getSharedManifest();
const requiredFiles = await getRequiredWebFiles();
const sharedAssets = await getSharedAssets();
const blockedTerms = await getBlockedOtaTerms();

// ============================================================================
// 1. AUTOMATYCZNA SYNCHRONIZACJA WERSJI (Jedno źródło prawdy z manifestu)
// ============================================================================
const appVersion = String(manifest.appVersion || "5.52").trim();
const expectedCacheName = manifest.cacheName || `naprawnik-v${appVersion.replace(/\./g, "-")}`;

// A) Synchronizacja version.json
const versionJsonPath = path.join(root, "version.json");
let appBuild = 1730653000000;
try {
  const vRaw = await readFile(versionJsonPath, "utf8");
  const vData = JSON.parse(vRaw);
  if (vData.version !== appVersion) {
    vData.version = appVersion;
  }
  if (typeof vData.build === "number") {
    appBuild = vData.build;
  }
  await writeFile(versionJsonPath, JSON.stringify(vData, null, 2) + "\n", "utf8");
} catch (_) {
  await writeFile(versionJsonPath, JSON.stringify({ version: appVersion, build: appBuild }, null, 2) + "\n", "utf8");
}

// B) Synchronizacja sw.js
const rootSwPath = path.join(root, "sw.js");
let rootSwContent = await readFile(rootSwPath, "utf8");
const updatedRootSw = rootSwContent.replace(/^const CACHE='naprawnik-v[a-zA-Z0-9-]+';$/m, `const CACHE='${expectedCacheName}';`);
if (updatedRootSw !== rootSwContent) {
  await writeFile(rootSwPath, updatedRootSw, "utf8");
}

// C) Synchronizacja źródłowego index.html (zmienna JS + nagłówek)
const rootIndexPath = path.join(root, "index.html");
let rootIndexContent = await readFile(rootIndexPath, "utf8");
const updatedRootIndex = rootIndexContent
  .replace(/(CURRENT_APP_VERSION\s*=\s*['"])[^'"]+(['"])/g, `$1${appVersion}$2`)
  .replace(/(CURRENT_APP_BUILD\s*=\s*)\d+;/g, `$1${appBuild};`)
  .replace(/(NAPRAWNIK\s+v)\d+\.\d+(?:\.\d+)?/gi, `$1${appVersion}`);
if (updatedRootIndex !== rootIndexContent) {
  await writeFile(rootIndexPath, updatedRootIndex, "utf8");
}

// Verify critical assets defined in shared manifest like "neon-tiles-art.jpg" are tracked
if (!sharedAssets.includes("neon-tiles-art.jpg")) {
  throw new Error("Shared manifest is missing required assets: neon-tiles-art.jpg");
}

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });
for (const file of requiredFiles) {
  await cp(path.join(root, file), path.join(webDir, file));
}
// APK-only affiliate catalog and Market UI; never copied into the published PWA.
await cp(path.join(root, "affiliate"), path.join(webDir, "affiliate"), { recursive: true });
// Offline Three.js bundle, Workbench 3D models, and Garage 3D & Dyno 2T module
await cp(path.join(root, "vendor"), path.join(webDir, "vendor"), { recursive: true });
await cp(path.join(root, "garage3d"), path.join(webDir, "garage3d"), { recursive: true });
await rm(path.join(webDir, "garage3d", "test-calibration.js"), { force: true });
await mkdir(path.join(webDir, "assets"), { recursive: true });
await cp(path.join(sourceAssets, "models"), path.join(webDir, "assets", "models"), { recursive: true });
await cp(path.join(sourceAssets, "brand"), path.join(webDir, "assets", "brand"), { recursive: true });
await cp(path.join(sourceAssets, "naprawnik-market-icon.svg"), path.join(webDir, "assets", "naprawnik-market-icon.svg"));
for (const file of sharedAssets) {
  await cp(path.join(sourceAssets, file), path.join(webDir, "assets", file));
}

// Instrument only the generated Android copy. The published web/PWA source is unchanged.

const mobileIndexPath = path.join(webDir, "index.html");
let mobileHtml = await readFile(mobileIndexPath, "utf8");
// Keep the bottom Market navigation tab in the generated Android app.
// The source index owns the canonical five-tab navigation; the generator
// also patches older builds safely if the Market item is absent.
const marketNavOld = `  <div class="nav">
    <div class="nav-item" data-nav="home">🏠 Home</div>
    <div class="nav-item" data-nav="vehicles">🛵 Garaż</div>
    <div class="nav-item" data-nav="search">🔍 Szukaj</div>
    <div class="nav-item" data-nav="settings">⚙️ Ustawienia</div>
  </div>`;
const marketNavNew = `  <div class="nav">
    <div class="nav-item" data-nav="home"><span aria-hidden="true">🏠</span><span>Home</span></div>
    <div class="nav-item" data-nav="market" aria-label="NAPRAWNIK MARKET"><img src="./assets/naprawnik-market-icon.svg" alt="" width="25" height="25" style="display:block;width:25px;height:25px;object-fit:contain;margin:0 auto 2px"><span>Market</span></div>
    <div class="nav-item" data-nav="vehicles"><span aria-hidden="true">🛵</span><span>Garaż</span></div>
    <div class="nav-item" data-nav="search"><span aria-hidden="true">🔍</span><span>Szukaj</span></div>
    <div class="nav-item" data-nav="settings"><span aria-hidden="true">⚙️</span><span>Ustawienia</span></div>
  </div>`;
if (!mobileHtml.includes('data-nav="market"') && mobileHtml.includes(marketNavOld)) {
  mobileHtml = mobileHtml.replace(marketNavOld, marketNavNew);
}
const marketActiveOld = "currentNav = (view==='search'||view==='settings'||view==='vehicles'||view==='vehicleDetail') ? (view==='vehicleDetail'?'vehicles':view) : 'home';";
const marketActiveNew = "currentNav = view==='market' ? 'market' : (view==='search'||view==='settings'||view==='vehicles'||view==='vehicleDetail') ? (view==='vehicleDetail'?'vehicles':view) : 'home';";
if (!mobileHtml.includes("currentNav = view==='market'") && mobileHtml.includes(marketActiveOld)) {
  mobileHtml = mobileHtml.replace(marketActiveOld, marketActiveNew);
}
mobileHtml = mobileHtml.replace(
  "else if(view==='market') { if(window.NaprawnikMarket && window.NaprawnikMarket.open) window.NaprawnikMarket.open(); }",
  "else if(view==='market') { if(window.NaprawnikMarket && window.NaprawnikMarket.open) window.NaprawnikMarket.open(arg || ''); }"
);
const navMarker = "function nav(view, arg, restoreState){";
// Add the dedicated Market tile only to the generated Android HTML, never to the PWA source.
const marketTile = `<button type="button" class="market-hero-tile" data-market-open aria-label="Otwórz NAPRAWNIK MARKET" style="display:block;width:100%;padding:0;margin:10px 0 14px;overflow:hidden;border:1px solid rgba(255,142,46,.8);border-radius:18px;background:#101827;box-shadow:0 8px 24px rgba(0,0,0,.32),0 0 18px rgba(255,132,38,.16);color:#fff;cursor:pointer;">
    <img src="./assets/naprawnik-market-banner.png" alt="NAPRAWNIK MARKET — części, narzędzia i wyposażenie warsztatu. Otwórz katalog." loading="lazy" decoding="async" style="display:block;width:100%;height:auto;max-height:230px;object-fit:contain;margin:0 auto;">
  </button>\n`;
const homeMarker = '<div class="special-section-header" style="margin:10px 0 8px">';
if (!mobileHtml.includes("data-market-open")) {
  if (!mobileHtml.includes(homeMarker)) throw new Error("Could not find home module section for APK-only Market tile.");
  mobileHtml = mobileHtml.replace(homeMarker, marketTile + homeMarker);
}

if (!mobileHtml.includes(navMarker)) {
  throw new Error("Could not uniquely locate NAPRAWNIK navigation function for the Android back button.");
}
if (!mobileHtml.includes("window.__naprawnikView")) {
  mobileHtml = mobileHtml.replace(
    navMarker,
    navMarker + '\n  window.__naprawnikView = String(view || "home");'
  );
}

// Helper do bezpiecznego wycinania całych funkcji z kodu JS po klamrach { }
function removeJsFunction(source, signature) {
  const startIdx = source.indexOf(signature);
  if (startIdx === -1) return source;
  let depth = 0;
  let endIdx = -1;
  for (let i = startIdx; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}") {
      depth--;
      if (depth === 0) {
        endIdx = i + 1;
        break;
      }
    }
  }
  return endIdx !== -1 ? source.slice(0, startIdx) + source.slice(endIdx) : source;
}

// Sanitize mobile HTML to guarantee complete isolation from production Web PWA:
// 1. Replace renderAndroidApkCard() with native offline status card
// 2. Remove syncApkWithWebNow() function and all calls
// 3. Remove web updater (checkForAppUpdates, handleAppUpdateClick, timers) from APK
const apkCardStart = mobileHtml.indexOf("function renderAndroidApkCard");
if (apkCardStart !== -1) {
  let depth = 0;
  let endIdx = -1;
  for (let i = apkCardStart; i < mobileHtml.length; i++) {
    if (mobileHtml[i] === "{") depth++;
    else if (mobileHtml[i] === "}") {
      depth--;
      if (depth === 0) {
        endIdx = i + 1;
        break;
      }
    }
  }
  if (endIdx !== -1) {
    mobileHtml = mobileHtml.slice(0, apkCardStart) +
      `function renderAndroidApkCard(){\n` +
      `  if (typeof window !== 'undefined' && window.__naprawnikNative) {\n` +
      `    return \`<div class="diag-card" style="border-color:#00f57a"><h2 style="color:#00f57a">📱 Aplikacja Android (Wersja Warsztatowa Offline)</h2><div class="diag-sub">Zainstalowany pakiet APK działa w 100% lokalnie w warsztacie bez konieczności połączenia z internetem.</div><button type="button" class="btn" style="border-color:#00e5ff;color:#00e5ff;margin-top:8px" onclick="if(window.__naprawnikApkUpdater)window.__naprawnikApkUpdater.openModal(true)">🔄 Sprawdź aktualizacje APK</button></div>\`;\n` +
      `  }\n` +
      `  return \`<div class="diag-card" style="border-color:#00f57a"><h2 style="color:#00f57a">📲 Aplikacja Android (APK)</h2><div class="diag-sub">Pobierz oficjalny instalator NAPRAWNIKA na telefon Android — działa w 100% offline w warsztacie.</div><a class="btn" style="border-color:#00f57a;color:#00f57a;text-decoration:none" href="https://naprawnik-download.pages.dev/" target="_blank" rel="noopener noreferrer">📲 Pobierz aplikację Android (APK) ↗</a></div>\`;\n` +
      `}` +
      mobileHtml.slice(endIdx);
  }
}

// Wycinanie funkcji synchronizacji z APK
mobileHtml = removeJsFunction(mobileHtml, "async function syncApkWithWebNow");
mobileHtml = removeJsFunction(mobileHtml, "function syncApkWithWebNow");
mobileHtml = mobileHtml
  .replace(/id="topUpdateBar" class="top-update-bar"/g, 'id="topUpdateBar" class="top-update-bar" style="display:none !important"')
  .replace(/syncApkWithWebNow\(\)/g, "/* offline */")
  .replace(/onclick="syncApkWithWebNow\(\)"/g, 'style="display:none"')
  .replace(/onclick="handleAppUpdateClick\([^)]*\)"/g, 'style="display:none"');

// Bezpieczne zastąpienie webowego updatera pustymi zaślepkami w miejscu definicji
mobileHtml = mobileHtml.replace(
  /function triggerUpdateState\(\)\s*\{[\s\S]*?\n\}\r?\n/,
  "function triggerUpdateState(){}\n"
);
mobileHtml = mobileHtml.replace(
  /async function checkForAppUpdates\(manual\)\s*\{[\s\S]*?\n\}\r?\n/,
  "function checkForAppUpdates(){ return false; }\n"
);
mobileHtml = mobileHtml.replace(
  /async function handleAppUpdateClick\(\)\s*\{[\s\S]*?\n\}\r?\n/,
  "function handleAppUpdateClick(){}\n"
);

// Wycięcie całego bloku timerów webowego updatera bez uszkadzania składni JS
mobileHtml = mobileHtml.replace(
  /\/\/ Sprawdzanie cykliczne w tle[\s\S]*?if\s*\(\s*pin\s*\)\s*\{/m,
  "// APK: web updater timers disabled in offline APK\nif(pin){"
);

const closingBody = "</body>";
const closingBodyIndex = mobileHtml.lastIndexOf(closingBody);
if (closingBodyIndex < 0) {
  throw new Error("Could not locate the document body close tag for the Android bridge.");
}
if (!mobileHtml.includes("./affiliate/catalog.js")) {
  mobileHtml = mobileHtml.slice(0, closingBodyIndex) +
    '  <script src="./affiliate/catalog.js"></script>\n' +
    '  <script src="./affiliate/market-catalog.js"></script>\n' +
    '  <script src="./affiliate/market-ui.js"></script>\n' +
    mobileHtml.slice(closingBodyIndex);
}
if (!mobileHtml.includes("./native-bridge.js")) {
  const bodyIdx = mobileHtml.lastIndexOf(closingBody);
  mobileHtml = mobileHtml.slice(0, bodyIdx) +
    '  <script src="./native-bridge.js"></script>\n' +
    mobileHtml.slice(bodyIdx);
}

// Weryfikacja poprawności składniowej wszystkich skryptów inline w wygenerowanym HTML dla APK
const apkScriptRegex = /<script(?![^>]*\bsrc\b)[^>]*>([\s\S]*?)<\/script>/gi;
let apkScriptMatch;
let apkScriptIdx = 0;
while ((apkScriptMatch = apkScriptRegex.exec(mobileHtml)) !== null) {
  apkScriptIdx++;
  try {
    new Function(apkScriptMatch[1]);
  } catch (err) {
    throw new Error(`Błąd składni JavaScript w skrypcie ${apkScriptIdx} w www/index.html: ${err.message}`);
  }
}
await writeFile(mobileIndexPath, mobileHtml, "utf8");

// The native bridge must be available on first launch, including when offline.
// The APK is completely isolated from the production Web PWA and uses only local
// pre-packaged assets in www, ensuring 100% reliable offline operation with zero remote OTA fetching.
const mobileSwPath = path.join(webDir, "sw.js");
let mobileSw = await readFile(mobileSwPath, "utf8");
const sourceCacheMatch = mobileSw.match(/^const CACHE='(naprawnik-v[a-zA-Z0-9-]+?)(?:-native)?';$/m);
if (!sourceCacheMatch || mobileSw.match(/^const CACHE=/gm)?.length !== 1) {
  throw new Error("Unexpected source service-worker cache version; refusing to patch the Android cache blindly.");
}
const nativeCacheName = sourceCacheMatch[1] + "-native";

const precacheList = await getApkPrecache();
for (const file of ["./affiliate/catalog.js", "./affiliate/catalog.json", "./affiliate/market-partners.json", "./affiliate/market-catalog.js", "./affiliate/market-ui.js", "./affiliate/market-recommendations.js"]) {
  if (!precacheList.includes(file)) precacheList.push(file);
}
try {
  const brandFiles = await readdir(path.join(sourceAssets, "brand"));
  for (const bf of brandFiles) {
    const relBrand = `./assets/brand/${bf}`;
    if (!precacheList.includes(relBrand)) precacheList.push(relBrand);
  }
} catch (_) {}
const precacheFormatted = precacheList.map(item => `  '${item}'`).join(",\n");

const nativeSwContent = `const CACHE='${nativeCacheName}';
const PRECACHE=[
${precacheFormatted}
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks =>
      Promise.all(
        ks.filter(k => k.startsWith('naprawnik-') && k !== CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data && e.data.action === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/.netlify/')) return;

  if (e.request.mode === 'navigate' || u.pathname === '/' || u.pathname.endsWith('/index.html')) {
    e.respondWith(
      caches.match('./index.html').then(cached => cached || fetch(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
`;

await writeFile(mobileSwPath, nativeSwContent, "utf8");

const rawBridge = await readFile(path.join(root, "scripts", "native-bridge.js"), "utf8");
const iifeBridge = "(function(){\nconst Capacitor = window.Capacitor || { isNativePlatform: () => false, Plugins: {} };\nconst { App, Browser, Filesystem, Share, StatusBar } = Capacitor.Plugins || {};\nconst Directory = { Cache: \"CACHE\" };\nconst Style = { Light: \"LIGHT\" };\n" + rawBridge.replace(/^import\s+.*$/gm, "") + "\n})();\n";
await writeFile(path.join(webDir, "native-bridge.js"), iifeBridge, "utf8");

// Strict Zero OTA & Web Updater isolation audit
const allBlockedInApk = [...blockedTerms, "version.json?_chk="];
for (const term of allBlockedInApk) {
  if (mobileHtml.includes(term)) {
    throw new Error(`Sanitization failed: mobile HTML still contains OTA/Updater marker: ${term}`);
  }
  if (nativeSwContent.includes(term)) {
    throw new Error(`Sanitization failed: mobile service worker contains OTA marker: ${term}`);
  }
  if (iifeBridge.includes(term)) {
    throw new Error(`Sanitization failed: native bridge contains OTA marker: ${term}`);
  }
}

console.log(`NAPRAWNIK v${appVersion} (${nativeCacheName}): Android web assets, affiliate catalog, Market UI, native bridge and isolated offline precache prepared.`);