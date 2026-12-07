const CACHE='naprawnik-v5-60-g3d';
const PRECACHE=['./index.html','./platform-adapter.js','./billing.js?v=17','./katalog-techniczny.js','./druciarstwo.js','./motocykle-multi-data.js','./motocykle-multi.js','./vin-decoder.js','./assets/brand/README.txt','./manifest.webmanifest','./affiliate/catalog.js','./affiliate/catalog.json','./affiliate/market-partners.json','./affiliate/market-catalog.js','./affiliate/market-ui.js',
  './affiliate/market-recommendations.js','./assets/naprawnik-market-icon.svg','./assets/naprawnik-market-banner.png','./assets/naprawnik-icon.svg','./assets/naprawnik-icon-192.svg','./assets/naprawnik-icon-512.svg','./assets/workshop-bg.jpg','./assets/mod-clients.jpg','./assets/mod-orders.jpg','./assets/mod-diag.jpg','./assets/mod-electric.jpg','./assets/mod-tech.jpg','./assets/mod-tools.jpg','./assets/neon-tiles-art.jpg','./assets/tile-hud.jpg','./assets/tile-jetting.jpg','./assets/tile-cvt.jpg','./assets/tile-pinouts.jpg','./assets/tile-squish.jpg','./assets/tile-orders.jpg','./assets/tile-druciarstwo.jpg'];
// Ciężka paczka 3D (Three.js + Stół Probierczy 3D + Garaż 3D & Hamownia 2T) keszowana w tle po aktywacji, aby nie blokować pierwszego startu PWA
const LAZY_3D_PRECACHE=['./workbench3d-sim.js','./workbench3d-scene.js','./vendor/three/three.module.js','./vendor/three/OrbitControls.js','./vendor/three/GLTFLoader.js','./vendor/three/BufferGeometryUtils.js','./vendor/three/RoomEnvironment.js','./assets/models/electrical/manifest.json','./garage3d/garage3d.css','./garage3d/db/engines-db.js','./garage3d/engine-math.js','./garage3d/viewer-3d.js','./garage3d/audio-dyno.js','./garage3d/garage3d-app.js','./garage3d/models/manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(ks=>Promise.all(ks.filter(k=>k.startsWith('naprawnik-')&&k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
      .then(()=>{
        // Nieblokujące do-keszowanie silnika 3D w tle pod pełną pracę offline
        caches.open(CACHE).then(c=>c.addAll(LAZY_3D_PRECACHE)).catch(()=>{});
      })
  );
});
self.addEventListener('message',e=>{if(e.data&&e.data.action==='skipWaiting')self.skipWaiting();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/.netlify/'))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));}return r;}).catch(()=>caches.match('./index.html')));
    return;
  }
  if(['script','style','image','manifest'].includes(e.request.destination)||u.pathname.includes('/vendor/three/')||u.pathname.includes('/garage3d/')||u.pathname.includes('/assets/models/')||u.pathname.includes('/assets/brand/')||u.pathname.includes('/affiliate/')){
    // Stale-While-Revalidate: natychmiastowy zwrot z cache bez opóźnienia sieci + odświeżenie w tle
    e.respondWith(caches.match(e.request).then(cached=>{
      const netFetch=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;}).catch(()=>cached);
      return cached||netFetch;
    }));
  }
});
