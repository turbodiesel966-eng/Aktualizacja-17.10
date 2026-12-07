const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('NAPRAWNIK MASTER — limity planów i klucze storage są poprawnie zdefiniowane', () => {
  const html = read('index.html');
  assert.ok(html.includes("'naprawnik_orders'"), 'Brak klucza naprawnik_orders w storage');
  assert.ok(html.includes("'naprawnik_measurements'"), 'Brak klucza naprawnik_measurements w storage');

  // Weryfikacja wartości limitów w kodzie
  assert.match(html, /amator:\s*1,\s*pro:\s*3,\s*warsztat:\s*500/);
  assert.match(html, /amator:\s*5,\s*pro:\s*15,\s*warsztat:\s*200/);
  assert.match(html, /amator:\s*20,\s*pro:\s*150,\s*warsztat:\s*5000/);
});

test('NAPRAWNIK MASTER — Moduł 1: Karta Zlecenia Serwisowego jest zintegrowany', () => {
  const html = read('index.html');
  assert.ok(html.includes('function renderOrders('), 'Brak renderOrders');
  assert.ok(html.includes('function renderOrderDetail('), 'Brak renderOrderDetail');
  assert.ok(html.includes('function renderNewOrderForm('), 'Brak renderNewOrderForm');
  assert.ok(html.includes('function saveNewOrder('), 'Brak saveNewOrder');
  assert.ok(html.includes('function printOrderPdf('), 'Brak printOrderPdf');
  assert.ok(html.includes('function initSignaturePad('), 'Brak initSignaturePad');
  assert.ok(html.includes('function transferOrderToRepairs('), 'Brak transferOrderToRepairs');
  assert.ok(html.includes("orders:'warsztat'") || html.includes("orders: 'warsztat'"), 'Zlecenia muszą być ograniczone do WARSZTAT');
});

test('NAPRAWNIK MASTER — Moduł 2: Elektroniczne Laboratorium jest zintegrowany', () => {
  const html = read('index.html');
  assert.ok(html.includes('function renderElectronicLab('), 'Brak renderElectronicLab');
  assert.ok(html.includes('function evaluateLabStatus('), 'Brak evaluateLabStatus');
  assert.ok(html.includes('function saveLabMeasurement('), 'Brak saveLabMeasurement');
  assert.ok(html.includes('const LAB_SYSTEM_PRESETS = ['), 'Brak LAB_SYSTEM_PRESETS');
  assert.ok(html.includes('BHP i przygotowanie stanowiska pomiarowego'), 'Brak sekcji BHP');
});

test('NAPRAWNIK MASTER — Moduł 3: Inteligentny Dobór Części posiada kategorie i stopnie pewności', () => {
  const html = read('index.html');
  assert.ok(html.includes('function setPartsCat('), 'Brak setPartsCat');
  assert.ok(html.includes('function getPartCategory('), 'Brak getPartCategory');
  assert.ok(html.includes('function getConfidenceBadge('), 'Brak getConfidenceBadge');
  assert.ok(html.includes('Potwierdzona (OEM / DTR)'), 'Brak plakietki potwierdzonej zgodności');
});

test('NAPRAWNIK MASTER — Moduł 4: Historia Napraw ze Zdjęciami posiada obsługę załączników', () => {
  const html = read('index.html');
  assert.ok(html.includes('function attachRepairPhoto('), 'Brak attachRepairPhoto');
  assert.ok(html.includes('function compressImageToDataUrl('), 'Brak compressImageToDataUrl');
  assert.ok(html.includes('function zoomPhoto('), 'Brak zoomPhoto');
  assert.ok(html.includes('rPhotoPreview'), 'Brak podglądu zdjęć w formularzu naprawy');
});

test('NAPRAWNIK MASTER — Moduł 5: Automatyczny Plan Serwisowy jest zintegrowany', () => {
  const html = read('index.html');
  assert.ok(html.includes('function renderAutomatedServicePlan('), 'Brak renderAutomatedServicePlan');
  assert.ok(html.includes('function completeServiceInterval('), 'Brak completeServiceInterval');
  assert.ok(html.includes('const STANDARD_SERVICE_INTERVALS = ['), 'Brak STANDARD_SERVICE_INTERVALS');
});

test('NAPRAWNIK MASTER — billing.js prezentuje nowe limity i kartę zużycia planu', () => {
  const billing = read('billing.js');
  assert.ok(billing.includes('Wykorzystanie i limity Twojego planu'), 'Brak karty zużycia planu w billing.js');
  assert.ok(billing.includes('Własne pojazdy w kartotece'), 'Brak limitu pojazdów w billing.js');
  assert.ok(billing.includes('planUsage'), 'Brak obsługi planUsage w billing.js');
});

test('NAPRAWNIK — przycisk powrót zachowuje historię ekranów oraz pozycję przewijania', () => {
  const html = read('index.html');
  assert.ok(html.includes('function back(){ return `<div class="btn back" onclick="navBack()">← Powrót</div>`; }'), 'Przycisk back() musi wywoływać navBack(), a nie twarde nav("home")');
  assert.ok(html.includes('function navBack()'), 'Brak funkcji navBack()');
  assert.ok(html.includes('navHistory.pop()'), 'navBack musi zdejmofać poprzedni stan z navHistory');
  assert.ok(html.includes('restoreScrollPos'), 'Brak restoreScrollPos przywracającego przewinięcie');
  assert.ok(html.includes('getScrollPos'), 'Brak getScrollPos pobierającego przewinięcie');
  assert.ok(html.includes('screenScroll: currentNavState.screenScroll'), 'Stan historii musi zapisywać screenScroll');
});

test('NAPRAWNIK — przycisk Aktualizuj na górze zmieniający kolor i treść po wykryciu aktualizacji', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const version = JSON.parse(read('version.json'));

  // 1. Przycisk na górze z domyślną nazwą Aktualizuj
  assert.ok(html.includes('id="topUpdateBar"'), 'Brak górnego paska aktualizacji #topUpdateBar');
  assert.ok(html.includes('id="btnAppUpdate"'), 'Brak przycisku aktualizacji #btnAppUpdate');
  assert.ok(html.includes('Aktualizuj'), 'Brak domyślnego napisu Aktualizuj');

  // 2. Napis po wykryciu aktualizacji i zmiana stylu
  assert.ok(
    html.includes('Rób Aktualizacje ten pojeb znów coś wymyślił i dodał!!!!'),
    'Brak wymaganego napisu alertu po wykryciu aktualizacji'
  );
  assert.ok(html.includes('update-ready'), 'Brak klasy zmiany koloru update-ready');
  assert.ok(html.includes('updateBtnPulse'), 'Brak animacji pulsowania przycisku po wykryciu aktualizacji');

  // 3. Połączenie z wersją i automatyczne wykrywanie zmian w tle bez powiadomień
  assert.ok(html.includes('function checkForAppUpdates('), 'Brak funkcji checkForAppUpdates');
  assert.ok(html.includes('function triggerUpdateState('), 'Brak funkcji triggerUpdateState');
  assert.ok(html.includes('version.json'), 'Wykrywanie musi odpytywać version.json');
  assert.ok(typeof version.version === 'string', 'Plik version.json musi zawierać pole version');
  assert.ok(typeof version.build === 'number', 'Plik version.json musi zawierać timestamp buildu');

  // 4. Obsługa Service Worker skipWaiting
  assert.ok(sw.includes('skipWaiting'), 'Service worker musi obsługiwać skipWaiting');

  // 5. Ochrona przed zapętleniem aktualizacji (Single Source of Truth i ochrona localStorage)
  const currentBuildMatch = html.match(/const CURRENT_APP_BUILD\s*=\s*(\d+);/);
  assert.ok(currentBuildMatch, 'index.html musi definiować CURRENT_APP_BUILD');
  assert.equal(Number(currentBuildMatch[1]), version.build, 'CURRENT_APP_BUILD w index.html musi być identyczny z build w version.json');

  const currentVersionMatch = html.match(/const CURRENT_APP_VERSION\s*=\s*['"]([^'"]+)['"];/);
  assert.ok(currentVersionMatch, 'index.html musi definiować CURRENT_APP_VERSION');
  assert.equal(currentVersionMatch[1], version.version, 'CURRENT_APP_VERSION w index.html musi być identyczny z version w version.json');

  assert.ok(html.includes('naprawnik_last_updated_build'), 'Mechanizm aktualizacji musi zapisywać i respektować naprawnik_last_updated_build w localStorage');
  assert.ok(html.includes('controllerchange'), 'Obsługa aktualizacji musi nasłuchiwać zdarzenia controllerchange dla płynnego przeładowania');

  // 6. Weryfikacja odizolowania w wersji APK (www/)
  const wwwHtml = read('www/index.html');
  assert.ok(wwwHtml.includes('id="topUpdateBar" class="top-update-bar" style="display:none !important"'), 'Pasek aktualizacji w APK musi być ukryty');
  assert.ok(wwwHtml.includes('function triggerUpdateState(){}'), 'triggerUpdateState w APK musi być pustą zaślepką');
});

test('NAPRAWNIK MASTER — Kalkulator Squish & CR oraz presety tuningowe 2T/4T', () => {
  const html = read('index.html');
  assert.ok(html.includes('Kalkulator Squish Clearance & Stopnia Sprężania (CR)'), 'Brak nagłówka kalkulatora Squish & CR');
  assert.ok(html.includes('applySquishPreset'), 'Brak funkcji applySquishPreset');
  assert.ok(html.includes('calcSquishAndCr'), 'Brak funkcji calcSquishAndCr');
  assert.ok(html.includes('SQUISH_PRESETS'), 'Brak mapy presetów SQUISH_PRESETS');
  assert.ok(html.includes('am6'), 'Brak presetu AM6');
  assert.ok(html.includes('aerox'), 'Brak presetu Aerox');
  assert.ok(html.includes('bb70_racing'), 'Brak presetu BB70 Racing');

  // Ekstrakcja funkcji do testów jednostkowych
  const vm = require('vm');
  const sandbox = { Math, parseFloat, console };
  const fnCode = html.slice(html.indexOf('function calcSquishAndCr('), html.indexOf('function calcSquishAndCrUI('));
  vm.runInNewContext(fnCode, sandbox);

  // Testy matematyczne
  const resOptimal = sandbox.calcSquishAndCr(40.0, 39.2, 0.85, 4.5);
  assert.strictEqual(resOptimal.dispCc, 49.3);
  assert.strictEqual(resOptimal.cr, 11.9);
  assert.strictEqual(resOptimal.status, 'optimal');

  const resDanger = sandbox.calcSquishAndCr(47.6, 39.2, 0.45, 5.0);
  assert.strictEqual(resDanger.status, 'danger');
  assert.ok(resDanger.message.includes('KRYTYCZNE NIEBEZPIECZEŃSTWO'));

  const resRacing = sandbox.calcSquishAndCr(47.6, 39.2, 0.65, 5.0);
  assert.strictEqual(resRacing.status, 'warning_tight');
});

test('NAPRAWNIK MASTER — Skaner VIN aparatem i kodów kreskowych (HTML5 zero-cost)', () => {
  const html = read('index.html');
  assert.ok(html.includes('startVinCameraScan'), 'Brak funkcji startVinCameraScan');
  assert.ok(html.includes('closeVinScanModal'), 'Brak funkcji closeVinScanModal');
  assert.ok(html.includes('scanVinFromFileInput'), 'Brak funkcji scanVinFromFileInput');
  assert.ok(html.includes('BarcodeDetector'), 'Brak detektora kodów kreskowych BarcodeDetector');
  assert.ok(html.includes('getUserMedia'), 'Brak wywołania kamery getUserMedia');
  assert.ok(html.includes('📷 Skanuj'), 'Brak przycisku skanowania w formularzach');
});

test('NAPRAWNIK MASTER — Rentowność i marża warsztatu (poufny widok mechanika)', () => {
  const html = read('index.html');
  assert.ok(html.includes('Analiza rentowności i zysk warsztatu (POUFNE)'), 'Brak karty rentowności w zleceniu');
  assert.ok(html.includes('no-print'), 'Karta rentowności musi być ukryta przed wydrukiem');
  assert.ok(html.includes('updateOrderLaborCost'), 'Brak funkcji updateOrderLaborCost');
  assert.ok(html.includes('grossProfit'), 'Brak wyliczenia zysku czystego grossProfit');
  assert.ok(html.includes('marginPercent'), 'Brak wyliczenia marży marginPercent');
  assert.ok(html.includes('markupPartsPercent'), 'Brak wyliczenia narzutu na częściach markupPartsPercent');
});

test('NAPRAWNIK MASTER — IndexedDB oraz rozszerzenie bazy danych D1 (katalog techniczny)', () => {
  const html = read('index.html');
  const workerSrc = read('workers/subscriptions/src/index.mjs');
  const migration = read('workers/subscriptions/migrations/0008_technical_catalog.sql');

  // IndexedDB
  assert.ok(html.includes('naprawnik_db'), 'Brak bazy IndexedDB naprawnik_db');
  assert.ok(html.includes('idbSavePhoto'), 'Brak funkcji idbSavePhoto');
  assert.ok(html.includes('idbGetPhoto'), 'Brak funkcji idbGetPhoto');

  // D1 Migration
  assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS catalog_models'), 'Brak tabeli catalog_models w migracji');
  assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS catalog_parts'), 'Brak tabeli catalog_parts w migracji');
  assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS catalog_tuning_specs'), 'Brak tabeli catalog_tuning_specs w migracji');
  assert.ok(migration.includes('Minarelli AM6'), 'Brak danych AM6 w migracji');

  // Worker API
  assert.ok(workerSrc.includes('/api/catalog/sync'), 'Brak endpointu /api/catalog/sync w Workerze');
  assert.ok(workerSrc.includes('/api/tuning-specs'), 'Brak endpointu /api/tuning-specs w Workerze');
});

test('NAPRAWNIK MASTER — Nowe Moduły Warsztatowe: WhatsApp/SMS, Etykiety PDF, Eksport CSV i Voice Dictation', () => {
  const html = read('index.html');

  // WhatsApp & SMS
  assert.ok(html.includes('sendCustomerNotification'), 'Brak funkcji sendCustomerNotification');
  assert.ok(html.includes('https://wa.me/'), 'Brak obsługi linku WhatsApp wa.me');
  assert.ok(html.includes('sms:'), 'Brak obsługi protokołu SMS');

  // Service Tag PDF
  assert.ok(html.includes('printServiceTagPdf'), 'Brak funkcji printServiceTagPdf');
  assert.ok(html.includes('NASTĘPNY PRZEGLĄD'), 'Brak pola następnego przeglądu w zawieszce');

  // CSV Export
  assert.ok(html.includes('exportOrdersCsv'), 'Brak funkcji exportOrdersCsv');
  assert.ok(html.includes('\\uFEFF'), 'Eksport CSV musi posiadać UTF-8 BOM dla Excela');

  // Voice Dictation
  assert.ok(html.includes('initVoiceDictation'), 'Brak funkcji initVoiceDictation');
  assert.ok(html.includes('pl-PL'), 'Dyktowanie musi być w języku pl-PL');
});

test('NAPRAWNIK MASTER — Narzędzia Tuningowe: Pinouty CDI, Stroiciel Gaźnika, Tuning CVT i Tabele Momentów Nm (bez HUD)', () => {
  const html = read('index.html');

  // Pinouts
  assert.ok(html.includes('renderPinouts'), 'Brak widoku renderPinouts');
  assert.ok(html.includes('PINOUT_DEVICES'), 'Brak bazy modułów PINOUT_DEVICES');
  assert.ok(html.includes('ac_cdi_5pin'), 'Brak modułu AC-CDI');
  assert.ok(html.includes('ducati_am6'), 'Brak modułu Ducati AM6');

  // Jetting Wizard
  assert.ok(html.includes('renderJettingWizard'), 'Brak widoku renderJettingWizard');
  assert.ok(html.includes('calcJettingUI'), 'Brak funkcji calcJettingUI');
  assert.ok(html.includes('Plug Chop'), 'Brak instrukcji testu świecy Plug Chop');

  // CVT Tuning
  assert.ok(html.includes('renderCvtTuning'), 'Brak widoku renderCvtTuning');
  assert.ok(html.includes('calcCvtUI'), 'Brak funkcji calcCvtUI');

  // Usunięty Obrotomierz Akustyczny / HUD oraz rozbudowane tabele momentów Nm (1–4 cyl.)
  assert.ok(!html.includes('renderWorkshopHud'), 'Widok renderWorkshopHud powinien być całkowicie usunięty');
  assert.ok(!html.includes('Obrotomierz Akustyczny'), 'Kafelek Obrotomierz Akustyczny powinien być usunięty');
  assert.ok(!html.includes("nav('hud')"), "Nawigacja nav('hud') powinna być usunięta");
  assert.ok(html.includes('WORKSHOP_HEAD_TORQUE_TABLE'), 'Brak rozbudowanej tabeli momentów głowicy 1–4 cyl.');
  assert.ok(html.includes('WORKSHOP_SPARK_PLUG_TORQUE_TABLE'), 'Brak rozbudowanej tabeli momentów świec zapłonowych');
  assert.ok(html.includes('750–1000+ cm³'), 'Brak przedziału 750–1000+ cm³ w tabeli momentów głowicy');

  // Ujednolicona baza pojazdów oraz przełączalna flaga FREE_ACCESS_MODE
  assert.ok(html.includes('const FREE_ACCESS_MODE = true;'), 'Brak globalnej stałej FREE_ACCESS_MODE = true');
  assert.ok(html.includes('function getUnifiedVehicleCatalog()'), 'Brak Single Source of Truth getUnifiedVehicleCatalog()');
  assert.ok(html.includes('Promocja: wszystkie funkcje PRO i WARSZTAT są obecnie odblokowane za darmo'), 'Brak komunikatu promocyjnego w Ustawieniach');

  // Navigation & Tier lock definition preserved
  assert.ok(html.includes("pinouts:'pro'"), 'Pinouty muszą zachować definicję planu PRO w NAV_MIN');
});

test('NAPRAWNIK MASTER — DRUCIARSTWO ULTIMATE: Baza Patentów, Janusz 3000, Recykling i Czerwona Linia Bezpieczeństwa', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const druc = read('druciarstwo.js');

  // Integracja z aplikacją i Service Workerem
  assert.ok(html.includes('<script src="./druciarstwo.js"></script>'), 'Brak załączenia druciarstwo.js w index.html');
  assert.ok(html.includes("else if(view==='druciarstwo') renderDruciarstwo(arg);"), 'Brak obsługi widoku druciarstwo w nav()');
  assert.ok(html.includes("druciarstwo:'DRUCIARSTWO — Kreatywne Naprawy Garażowe'"), 'Brak etykiety druciarstwo w NAV_LABEL');
  assert.ok(sw.includes("'./druciarstwo.js'"), 'Brak druciarstwo.js w precache sw.js');
  assert.ok(sw.includes("'./assets/tile-druciarstwo.jpg'"), 'Brak tile-druciarstwo.jpg w precache sw.js');

  // Specjalny kafelek 3D na pulpicie głównym
  assert.ok(html.includes("tile('🪛','DRUCIARSTWO','druciarstwo'"), 'Brak kafelka DRUCIARSTWO na pulpicie głównym');
  assert.ok(html.includes("image:'./assets/tile-druciarstwo.jpg'"), 'Kafelek DRUCIARSTWO musi posiadać grafikę 3D');
  assert.ok(fs.existsSync(path.join(root, 'assets', 'tile-druciarstwo.jpg')), 'Brak pliku grafiki assets/tile-druciarstwo.jpg');

  // Baza danych i stałe
  assert.ok(druc.includes('const LEVELS = {'), 'Brak skali poziomów LEVELS');
  assert.ok(druc.includes('CO TU SIĘ ODPIERDALA?'), 'Brak poziomu 3 w skali druciarstwa');
  assert.ok(druc.includes('const SAFETY = {'), 'Brak klasyfikacji bezpieczeństwa SAFETY');
  assert.ok(druc.includes('CZERWONA LINIA / ZABRONIONE'), 'Brak poziomu danger w SAFETY');
  assert.ok(druc.includes('const BUILTIN_PATENTS = ['), 'Brak bazy BUILTIN_PATENTS');
  assert.ok(druc.includes('const RECYCLE_DATABASE = ['), 'Brak bazy materiałów z odzysku RECYCLE_DATABASE');

  // Generator Janusz Engineering 3000
  assert.ok(druc.includes('JANUSZ ENGINEERING 3000'), 'Brak generatora Janusz 3000');
  assert.ok(druc.includes('handleJanuszSubmit'), 'Brak funkcji handleJanuszSubmit');
  assert.ok(druc.includes('activateZeroCostMode'), 'Brak trybu zerowego kosztu activateZeroCostMode');

  // 12 ustrukturyzowanych punktów w kartach patentów
  assert.ok(druc.includes('1. Pomysł:'), 'Brak punktu 1 w karcie');
  assert.ok(druc.includes('4. Instrukcja wykonania krok po kroku:'), 'Brak instrukcji krok po kroku w karcie');
  assert.ok(druc.includes('9. Ograniczenia i czego unikać:'), 'Brak punktu o ograniczeniach');
  assert.ok(druc.includes('12. Ocena mechaników:'), 'Brak oceniania w karcie patentu');

  // Bezpieczeństwo i Czerwona Linia
  assert.ok(druc.includes('CZERWONA LINIA BEZPIECZEŃSTWA'), 'Brak baneru Czerwonej Linii Bezpieczeństwa');
  assert.ok(druc.includes('Hamulcach'), 'Ostrzeżenie o hamulcach');
  assert.ok(druc.includes('Układzie kierowniczym'), 'Ostrzeżenie o kierownicy');
  assert.ok(druc.includes('Ramie nośnej'), 'Ostrzeżenie o ramie');
  assert.ok(druc.includes('Ciśnieniowych przewodach paliwowych'), 'Ostrzeżenie o przewodach paliwowych EFI');

  // Storage i wymiana danych JSON
  assert.ok(druc.includes("'naprawnik_druciarstwo_custom'"), 'Brak klucza storage dla własnych patentów');
  assert.ok(druc.includes("'naprawnik_druciarstwo_favorites'"), 'Brak klucza storage dla ulubionych');
  assert.ok(druc.includes("'naprawnik_druciarstwo_ratings'"), 'Brak klucza storage dla ocen');
  assert.ok(druc.includes('exportDruciarstwoJson'), 'Brak eksportu JSON');
  assert.ok(druc.includes('importDruciarstwoJson'), 'Brak importu JSON');
});

test('NAPRAWNIK MASTER — Audyt i rozbudowa baz danych: katalog techniczny OEM, diagnostyka EFI i recykling', () => {
  const html = read('index.html');
  const kt = read('katalog-techniczny.js');
  const druc = read('druciarstwo.js');

  // 1. Katalog Techniczny — weryfikacja naprawy struktury i liczby rekordów
  const vm = require('node:vm');
  const context = { window: {} };
  vm.runInNewContext(kt, context, { filename: 'katalog-techniczny.js' });
  const catalog = context.window.NAPRAWNIK_KATALOG;
  assert.ok(catalog.records.length >= 160, `Oczekiwano co najmniej 160 rekordów w katalogu, znaleziono ${catalog.records.length}`);

  // Weryfikacja nowych modeli
  assert.ok(catalog.search('PCX 125').length >= 5, 'Katalog musi zawierać specyfikację Honda PCX 125');
  assert.ok(catalog.search('i-Get 125').length >= 3, 'Katalog musi zawierać specyfikację Piaggio/Vespa i-Get 125');
  assert.ok(catalog.search('139FMB').length >= 4, 'Katalog musi zawierać specyfikację silnika biegowego 139FMB');
  assert.ok(catalog.search('D50B0').length >= 4, 'Katalog musi zawierać specyfikację Derbi D50B0');

  // 2. Baza Diagnostyczna — nowe karty usterkowe
  assert.ok(html.includes('fuel-pump-strainer-efi'), 'Brak karty diagnostycznej zapchanego sitka pompy paliwa EFI');
  assert.ok(html.includes('valve-stem-seals-4t'), 'Brak karty uszczelniaczy zaworowych');
  assert.ok(html.includes('spark-plug-cap-puncture'), 'Brak karty przebicia fajki świecy');
  assert.ok(html.includes('cooling-airlock-bleed-lc'), 'Brak karty zapowietrzonego układu LC');
  assert.ok(html.includes('clutch-shoe-spring-broken'), 'Brak karty pękniętej sprężynki sprzęgła');
  assert.ok(html.includes('vacuum-petcock-fuel-in-oil'), 'Brak karty benzyny w oleju przez kranik');

  // 3. Druciarstwo — rozbudowa patentów i recyklingu
  assert.ok(druc.includes('dtt-06'), 'Brak patentu dtt-06');
  assert.ok(druc.includes('met-04'), 'Brak patentu met-04');
  assert.ok(druc.includes('Stara kuchenka mikrofalowa'), 'Brak kuchenki mikrofalowej w bazie recyklingu');
  assert.ok(druc.includes('Stary alternator samochodowy'), 'Brak alternatora w bazie recyklingu');
});

test('NAPRAWNIK MASTER — Rozbudowa Druciarstwa Ultimate i Bazy Danych v5.29', () => {
  const html = read('index.html');
  const kt = read('katalog-techniczny.js');
  const druc = read('druciarstwo.js');

  // 1. Rozbudowa modułu Druciarstwo Ultimate
  const vm = require('node:vm');
  const drucContext = { window: {}, console };
  vm.runInNewContext(druc, drucContext);
  assert.ok(drucContext.window.DRUCIARSTWO_DATABASE.length >= 45, `Oczekiwano co najmniej 45 patentów w Druciarstwie, znaleziono ${drucContext.window.DRUCIARSTWO_DATABASE.length}`);
  assert.ok(drucContext.window.DRUCIARSTWO_RECYCLE.length >= 12, `Oczekiwano co najmniej 12 źródeł recyklingu, znaleziono ${drucContext.window.DRUCIARSTWO_RECYCLE.length}`);
  assert.ok(drucContext.window.DRUCIARSTWO_ARTIFACTS.length === 12, 'Oczekiwano 12 Świętych Artefaktów Druciarza');
  assert.ok(drucContext.window.DRUCIARSTWO_SAVINGS.length >= 20, 'Oczekiwano co najmniej 20 pozycji w kalkulatorze oszczędności');
  assert.ok(druc.includes('handleSafetyQuizSubmit'), 'Brak obsługi quizu bezpieczeństwa handleSafetyQuizSubmit');
  assert.ok(druc.includes('toggleSavingItem'), 'Brak funkcji toggleSavingItem');

  // 2. Rozbudowa Katalogu Technicznego OEM
  const ktContext = { window: {} };
  vm.runInNewContext(kt, ktContext, { filename: 'katalog-techniczny.js' });
  const catalog = ktContext.window.NAPRAWNIK_KATALOG;
  assert.ok(catalog.records.length >= 190, `Oczekiwano co najmniej 190 rekordów w katalogu, znaleziono ${catalog.records.length}`);
  assert.ok(catalog.search('Junak').length >= 4, 'Brak specyfikacji Junak 121/M12');
  assert.ok(catalog.search('Zontes').length >= 4, 'Brak specyfikacji Zontes 125');
  assert.ok(catalog.search('Simson').length >= 3, 'Brak specyfikacji Simson S51 M541');
  assert.ok(catalog.search('WSK').length >= 2, 'Brak specyfikacji WSK 125');

  // 3. Rozbudowa Bazy Diagnostycznej w index.html
  assert.ok(html.includes('ground_strap_voltage_drop'), 'Brak karty diagnostycznej spadku napięcia na masie');
  assert.ok(html.includes('cv_carb_membrane_pinhole'), 'Brak karty uszkodzonej membrany gaźnika CV');
  assert.ok(html.includes('variator_sliders_wear'), 'Brak karty zużycia ślizgów wariatora');
  assert.ok(html.includes('reed_valve_petal_frayed_2t'), 'Brak karty zaworu membranowego 2T');
  assert.ok(html.includes('water_pump_mechanical_seal_leak'), 'Brak karty uszczelniacza pompy wody');
  assert.ok(html.includes('pickup_coil_gap_fault'), 'Brak karty szczeliny impulsatora');
  assert.ok(html.includes('bearings-minarelli-6204'), 'Brak łożysk Minarelli w PARTS_DATABASE');
  assert.ok(html.includes('cvt-belts-master-table'), 'Brak tabeli pasków CVT w PARTS_DATABASE');
});

test('NAPRAWNIK v5.18 — Przebudowa Strony Głównej na 6 Głównych Modułów, Podkategorie i Szybkie Akcje', () => {
  const html = read('index.html');

  // 1. Weryfikacja 6 głównych modułów
  assert.ok(html.includes('const MAIN_MODULES = ['), 'Brak definicji MAIN_MODULES');
  assert.ok(html.includes("id: 'mod_clients'") && html.includes("title: 'KLIENCI I POJAZDY'"), 'Brak Modułu 1: KLIENCI I POJAZDY');
  assert.ok(html.includes("id: 'mod_orders'") && html.includes("title: 'ZLECENIA WARSZTATOWE'"), 'Brak Modułu 2: ZLECENIA WARSZTATOWE');
  assert.ok(html.includes("id: 'mod_diag'") && html.includes("title: 'DIAGNOSTYKA'"), 'Brak Modułu 3: DIAGNOSTYKA');
  assert.ok(html.includes("id: 'mod_electric'") && html.includes("title: 'ELEKTRYKA I POMIARY'"), 'Brak Modułu 4: ELEKTRYKA I POMIARY');
  assert.ok(html.includes("id: 'mod_tech'") && html.includes("title: 'BAZA TECHNICZNA'"), 'Brak Modułu 5: BAZA TECHNICZNA');
  assert.ok(html.includes("id: 'mod_tools'") && html.includes("title: 'KALKULATORY I NARZĘDZIA'"), 'Brak Modułu 6: KALKULATORY I NARZĘDZIA');

  // 2. Weryfikacja widoku podkategorii modułu i filtrowania wewnątrz modułu
  assert.ok(html.includes('function renderModuleView(modId)'), 'Brak funkcji renderModuleView');
  assert.ok(html.includes('function filterModuleView(rawQuery)'), 'Brak funkcji filterModuleView');
  assert.ok(html.includes("else if(view==='module') renderModuleView(arg);"), 'Brak obsługi widoku module w nav()');

  // 3. Weryfikacja szybkich akcji, ostatniej aktywności, przypomnień i ulubionych na stronie głównej
  assert.ok(html.includes('id="homeQuickActions"'), 'Brak sekcji Szybkie akcje na stronie głównej');
  assert.ok(html.includes('Nowe zlecenie') && html.includes('Dodaj pojazd') && html.includes('Szybka diagnostyka'), 'Brak wymaganych przycisków Szybkich akcji');
  assert.ok(html.includes('function renderHomeRecentWidget()') && html.includes('function recordRecentActivity(view, arg)'), 'Brak obsługi Ostatniej aktywności');
  assert.ok(html.includes('function renderHomeRemindersWidget()'), 'Brak widżetu Przypomnień na stronie głównej');
  assert.ok(html.includes('function renderHomeFavoritesWidget()') && html.includes('function toggleFavoriteTool(itemId, ev)'), 'Brak widżetu Ulubionych funkcji');

  // 4. Weryfikacja projektu graficznego 3D Cyber-Workshop (oryginalny gradient fiolet->pomarańcz, dedykowane ilustracje 3D, tło warsztatowe, 45 podkategorii)
  assert.ok(html.includes('--nap-grad-purple-orange'), 'Brak zmiennej oryginalnego gradientu fiolet -> pomarańcz');
  assert.ok(html.includes('./assets/workshop-bg.jpg'), 'Brak pełnowartościowego tła warsztatowego ./assets/workshop-bg.jpg');
  for (const img of ['mod-clients.jpg', 'mod-orders.jpg', 'mod-diag.jpg', 'mod-electric.jpg', 'mod-tech.jpg', 'mod-tools.jpg']) {
    assert.ok(html.includes(`./assets/${img}`), `Brak dedykowanej grafiki 3D ./assets/${img} w MAIN_MODULES`);
    assert.ok(fs.existsSync(path.join(root, 'assets', img)), `Brak pliku grafiki assets/${img} na dysku`);
  }
  assert.ok(html.includes('class="tile-visual mod6-visual"'), 'Karty 6 modułów muszą posiadać grafikę 3D .mod6-visual');
  assert.ok(html.includes('class="mod-sub-thumb"'), 'Podkategorie muszą posiadać ilustracje 3D .mod-sub-thumb');
  assert.ok(html.includes('class="special-section-header"'), 'Brak nagłówka sekcji specjalnej na stronie głównej');
  assert.ok(html.includes('class="symptom-chips-row"'), 'Brak paska szybkich filtrów objawów');
});



test('NAPRAWNIK — Moduł Motocykli 3–4 Cylindry (400–650 cm³): Katalog, 6 Działów A–F, 12 Drzew (8 pkt), Porównanie Cylindrów R3/R4 i 7 Schematów SVG', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const dataSrc = read('motocykle-multi-data.js');
  const uiSrc = read('motocykle-multi.js');

  // 1. Integracja z index.html oraz Service Workerem
  assert.ok(html.includes('<script src="./motocykle-multi-data.js"></script>'), 'Brak motocykle-multi-data.js w index.html');
  assert.ok(html.includes('<script src="./motocykle-multi.js"></script>'), 'Brak motocykle-multi.js w index.html');
  assert.ok(html.includes("else if(view==='multicyl') renderMulticyl(arg);"), 'Brak routingu widoku multicyl w nav()');
  assert.ok(html.includes("multicyl:'MOTOCYKLE 3–4 CYLINDRY (400–650 cm³)'"), 'Brak etykiety multicyl w NAV_LABEL');
  assert.ok(sw.includes("'./motocykle-multi-data.js'") && sw.includes("'./motocykle-multi.js'"), 'Brak plików modułu 3-4 cyl w precache sw.js');

  // 2. Uruchomienie warstwy danych i silnika UI w sandboxie VM
  const vm = require('node:vm');
  const fakeContainer = { innerHTML: '' };
  const fakeStorage = {};
  const sandbox = {
    window: {},
    globalThis: {},
    localStorage: {
      getItem: k => (k in fakeStorage ? fakeStorage[k] : null),
      setItem: (k, v) => { fakeStorage[k] = String(v); }
    },
    document: {
      activeElement: null, getElementById: id => (id === 'screen' ? fakeContainer : ({ 'mc-param-in-compression': { value: '12.8 bar (A)' }, 'mc-new-brand': { value: 'Kove' }, 'mc-new-model': { value: '450RR' } }[id] || null))
    },
    console
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  vm.runInNewContext(dataSrc, sandbox, { filename: 'motocykle-multi-data.js' });
  vm.runInNewContext(uiSrc, sandbox, { filename: 'motocykle-multi.js' });

  const data = sandbox.NAPRAWNIK_MULTICYL_DATA;
  const api = sandbox.NAPRAWNIK_MULTICYL;
  assert.ok(data, 'Brak obiektu NAPRAWNIK_MULTICYL_DATA');
  assert.ok(api, 'Brak obiektu NAPRAWNIK_MULTICYL');

  // 3. Walidacja bazy danych — 0 błędów, 10 marek, >=90 modeli, >=80 silników, 30 parametrów
  const validationErrors = data.validate();
  assert.strictEqual(validationErrors.length, 0, 'Walidacja danych wykryła błędy: ' + validationErrors.join('; '));

  const norm = api.getData();
  const requiredBrands = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'Triumph', 'BMW', 'Ducati', 'Aprilia', 'Benelli', 'MV Agusta'];
  for (const b of requiredBrands) {
    assert.ok(norm.MANUFACTURERS.some(m => m.name === b), `Brak wymaganej marki: ${b}`);
  }
  const brandsWithSerial400to650Multi = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'Triumph', 'Benelli', 'MV Agusta'];
  for (const b of brandsWithSerial400to650Multi) {
    assert.ok(norm.MODELS.some(m => m.brand === b), `Brak modeli 400–650 cm³ dla marki: ${b}`);
  }
  assert.ok(norm.MODELS.length >= 90, `Oczekiwano >= 90 modeli w katalogu, znaleziono ${norm.MODELS.length}`);
  assert.ok(Object.keys(norm.ENGINES).length >= 80, `Oczekiwano >= 80 profili silników, znaleziono ${Object.keys(norm.ENGINES).length}`);
  assert.strictEqual(Object.keys(norm.PARAM_KEYS).length, 30, 'Oczekiwano 30 kluczy parametrów serwisowych');

  // Sprawdzenie obecności silników 3-cylindrowych i 4-cylindrowych, R3/R4/V4, gaźnikowych i EFI, powietrzem/olejem/cieczą
  assert.ok(norm.MODELS.some(m => m.cylinders === 3 && m.layout === 'R3'), 'Brak modeli 3-cylindrowych R3');
  assert.ok(norm.MODELS.some(m => m.cylinders === 4 && m.layout === 'R4'), 'Brak modeli 4-cylindrowych R4');
  assert.ok(norm.MODELS.some(m => m.cylinders === 4 && m.layout === 'V4'), 'Brak modeli 4-cylindrowych V4');
  assert.ok(norm.MODELS.some(m => m.fuelSystem === 'carb'), 'Brak modeli gaźnikowych');
  assert.ok(norm.MODELS.some(m => m.fuelSystem === 'efi'), 'Brak modeli EFI');
  assert.ok(norm.MODELS.some(m => m.cooling === 'air'), 'Brak modeli chłodzonych powietrzem');
  assert.ok(norm.MODELS.some(m => m.cooling === 'air-oil'), 'Brak modeli chłodzonych powietrzem i olejem');
  assert.ok(norm.MODELS.some(m => m.cooling === 'liquid'), 'Brak modeli chłodzonych cieczą');

  // 4. Weryfikacja 8 działów diagnostycznych A–H
  assert.strictEqual(api.DIAGNOSTIC_SECTIONS.length, 8, 'Oczekiwano 8 działów diagnostycznych A–H');
  assert.deepStrictEqual([...api.DIAGNOSTIC_SECTIONS.map(s => s.id)], ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  const totalProcs = api.DIAGNOSTIC_SECTIONS.reduce((acc, s) => acc + s.procedures.length, 0);
  assert.ok(totalProcs >= 45, `Oczekiwano co najmniej 45 procedur w działach A–H, znaleziono ${totalProcs}`);

  // 5. Weryfikacja 12 inteligentnych drzew diagnostycznych × 8 obowiązkowych punktów na każdy krok
  const sampleModel = norm.MODELS[0];
  const sampleEngine = norm.ENGINES[sampleModel.engineId];
  const trees = api.buildDiagnosticTrees({ model: sampleModel, engine: sampleEngine, params: sampleEngine.params });
  assert.strictEqual(trees.length, 12, 'Oczekiwano dokładnie 12 drzew objawowych');
  for (const t of trees) {
    const stepValues = Object.values(t.steps);
    assert.ok(stepValues.length >= 3, `Drzewo ${t.id} musi posiadać co najmniej 3 kroki`);
    for (const st of stepValues) {
      for (const reqField of ['check', 'how', 'tool', 'expected', 'abnormal', 'nextText', 'causes', 'repair']) {
        assert.ok(typeof st[reqField] === 'string' && st[reqField].length > 10, `Brak pola ${reqField} w drzewie ${t.id}`);
      }
    }
  }

  // 6. Weryfikacja diagnostyki porównawczej cylindrów (R3 = 3 kolumny, R4 = 4 kolumny) oraz Kalkulatora Płytek
  const sheetR3 = api.getMeasurementSheetForModel('triumph-street-triple-675-d67ld', 3);
  assert.strictEqual(sheetR3.cylinders.length, 3, 'Dla silnika R3 karta musi mieć 3 kolumny cylindrów');
  const sheetR4 = api.getMeasurementSheetForModel('honda-cbr600rr-pc37', 4);
  assert.strictEqual(sheetR4.cylinders.length, 4, 'Dla silnika R4 karta musi mieć 4 kolumny cylindrów');

  const compCheck = api.analyzeNumericRow(['12.8', '12.6', '9.1', '12.7'], 'bar', 1.5, 8.5);
  assert.strictEqual(compCheck.ready, true);
  assert.strictEqual(compCheck.status, 'warn', 'Rozrzut > 1.5 bar musi generować ostrzeżenie');
  assert.strictEqual(compCheck.deviations[3].warn, true, 'Cylinder 3 z kompresją 9.1 bar musi być oznaczony ostrzeżeniem');

  const shimCheck = api.calculateShim('0.10', '0.16', '0.20', '1.90');
  assert.strictEqual(shimCheck.valid, true);
  assert.strictEqual(shimCheck.inSpec, false);
  assert.strictEqual(shimCheck.exactNewShim, '1.820');

  // 7. Weryfikacja 7 schematów technicznych SVG i renderowania wszystkich 5 zakładek
  assert.strictEqual(api.TECHNICAL_SCHEMATICS.length, 7, 'Oczekiwano 7 autorskich schematów SVG');
  for (const tab of ['katalog', 'drzewa', 'cylindry', 'dzialy', 'schematy']) {
    sandbox.renderMulticyl(tab);
    assert.ok(fakeContainer.innerHTML.includes('NAPRAWNIK — MOTOCYKLE 3–4 CYLINDRY'), `Renderowanie zakładki ${tab} nie powiodło się`);
  }
  api.selectModel('s_gt550');
  api.setTab('cylindry');
  assert.ok(fakeContainer.innerHTML.includes('CYLINDER 3') && !fakeContainer.innerHTML.includes('CYLINDER 4'), 'R3 musi renderowac 3 kolumny');
  api.selectModel('h_cbr600rr_37');
  api.setTab('cylindry');
  assert.ok(fakeContainer.innerHTML.includes('CYLINDER 4'), 'R4 musi renderowac 4 kolumny');
  api.loadDemoMeasurements();
  assert.ok(fakeContainer.innerHTML.includes('Podparty zawór wydechowy na Cyl 3!'));
  api.clearMeasurements();
  api.setTab('katalog');
  api.saveCustomParam('compression');
  assert.ok(fakeContainer.innerHTML.includes('12.8 bar (A)') && fakeContainer.innerHTML.includes('POZIOM A • ZWERYFIKOWANE'));
  const countBefore = api.getData().MODELS.length;
  api.addCustomModel();
  assert.strictEqual(api.getData().MODELS.length, countBefore + 1);
  api.selectTree('no_spark');
  api.goToTreeStep('step_2');
  assert.ok(fakeContainer.innerHTML.includes('KROK 2: Pomiar czujnika położenia wału korbowego'));
  api.setTab('schematy');
  api.selectSchematic('sch_sync');
  api.zoomSchematic(25);
  assert.ok(fakeContainer.innerHTML.includes('125%'));
});

test('NAPRAWNIK MASTER — Zintegrowany system warsztatowy: diagnostyka różnicowa, trendy Lab, kontrola jakości, magazyn i powiązania', () => {
  const vm = require('node:vm');
  const html = read('index.html');
  const ktSrc = read('katalog-techniczny.js');
  const multiDataSrc = read('motocykle-multi-data.js');

  const fakeScreen = { innerHTML: '', scrollTop: 0, querySelector: () => null, querySelectorAll: () => [] };
  const fakeWindow = {
    navigator: { serviceWorker: { register: () => Promise.resolve({ addEventListener(){} }) } },
    document: {
      getElementById: (id) => id === 'screen' ? fakeScreen : { innerHTML: '', textContent: '', value: '', classList: { add(){}, remove(){}, toggle(){} }, style: {} },
      querySelector: (sel) => sel === '#screen' ? fakeScreen : { classList: { add(){}, remove(){}, toggle(){} }, dataset: { nav: 'home' } },
      querySelectorAll: () => [],
      createElement: () => ({ appendChild(){}, removeChild(){}, style: {}, setAttribute(){} }),
      body: { appendChild(){}, removeChild(){} },
      addEventListener: () => {}
    },
    location: { protocol: 'https:', href: 'https://example.test/', search: '' },
    localStorage: { _d: {}, getItem(k){ return this._d[k] || null; }, setItem(k,v){ this._d[k] = String(v); }, removeItem(k){ delete this._d[k]; } },
    addEventListener: () => {},
    scrollTo: () => {},
    setTimeout: () => {},
    setInterval: () => {},
    alert: () => {},
    console
  };
  fakeWindow.window = fakeWindow;
  fakeWindow.globalThis = fakeWindow;
  const ctx = vm.createContext(fakeWindow);
  const mainScript = html.match(/<script(?![^>]*\bsrc\b)[^>]*>([\s\S]*?)<\/script>/i)[1];
  vm.runInContext(mainScript, ctx);
  vm.runInContext(ktSrc, ctx);
  vm.runInContext(multiDataSrc, ctx);

  // 1. Klasyfikacja jakości A/B/C/U i matchVehicle w katalog-techniczny.js
  assert.ok(ctx.NAPRAWNIK_KATALOG.records.every(r => ['A','B','C','U'].includes(r.reliability)), 'Każdy rekord katalogu musi mieć klasyfikację A/B/C/U');
  const aeroxMatches = ctx.NAPRAWNIK_KATALOG.matchVehicle({ brand: 'Yamaha', model: 'Aerox 50', engine: '50 cm3 2T' });
  assert.ok(aeroxMatches.length >= 3, 'matchVehicle musi dopasować rekordy OEM dla Yamaha Aerox 50');

  // 2. matchModels i verify w motocykle-multi-data.js
  assert.strictEqual(ctx.NAPRAWNIK_MULTICYL_DATA.validate().length, 0);
  const atvMatch = ctx.NAPRAWNIK_MULTICYL_DATA.matchModels({ brand: 'Polaris', model: 'Sportsman 570' });
  assert.ok(atvMatch.some(m => m.id === 'pol_sportsman570'), 'matchModels musi dopasować quad Polaris Sportsman 570');
  assert.ok(ctx.NAPRAWNIK_MULTICYL_DATA.FAULTS.f_atv_cvu_belt_burn.verify.includes('Po naprawie'), 'Usterki muszą mieć procedurę kontroli po naprawie');

  // 3. Diagnostyka różnicowa: podział na potwierdzone / hipotezy / wykluczone
  const diffProfiles = vm.runInContext('DIFFERENTIAL_DIAG_PROFILES', ctx);
  ctx.setDiffTestStatus('t_spark_gap', 'ok');
  ctx.setDiffTestStatus('t_pickup', 'bad');
  const diffRes = ctx.evaluateDifferentialState(diffProfiles.brak_iskry);
  assert.ok(diffRes.confirmed.some(h => h.id === 'hyp_pickup'), 'Zły pomiar impulsatora musi potwierdzać hyp_pickup');
  assert.ok(diffRes.excluded.some(h => h.id === 'hyp_plug_cap'), 'Poprawna próba iskry musi wykluczyć hyp_plug_cap');

  // 4. Elektroniczne Laboratorium: analiza wielu pomiarów, usterki termiczne oraz trendy Przed/Po
  const diagLabEval = ctx.analyzeLabHistory([
    { presetId: 'impulsator', label: 'Impulsator', measuredValue: 165, unit: 'Ω', refMin: 100, refMax: 250, phase: 'before', tempCondition: 'cold' },
    { presetId: 'impulsator', label: 'Impulsator', measuredValue: 990, unit: 'Ω', refMin: 100, refMax: 250, phase: 'before', tempCondition: 'warm' }
  ]);
  assert.strictEqual(diagLabEval.thermalAlerts.length, 1, 'Analiza Lab musi wykryć usterkę termiczną (Zimny OK -> Gorący poza normą)');
  assert.ok(diagLabEval.nextRecommendation && diagLabEval.nextRecommendation.preset.id === 'stator_zasilanie', 'Lab musi wskazać następny zalecany pomiar');

  const postRepairEval = ctx.analyzeLabHistory([
    { presetId: 'impulsator', label: 'Impulsator', measuredValue: 165, unit: 'Ω', refMin: 100, refMax: 250, phase: 'before', tempCondition: 'cold' },
    { presetId: 'impulsator', label: 'Impulsator', measuredValue: 990, unit: 'Ω', refMin: 100, refMax: 250, phase: 'before', tempCondition: 'warm' },
    { presetId: 'impulsator', label: 'Impulsator', measuredValue: 168, unit: 'Ω', refMin: 100, refMax: 250, phase: 'after', tempCondition: 'warm' }
  ]);
  assert.strictEqual(postRepairEval.comparisons.length, 1, 'Analiza Lab musi porównać pomiary Przed i Po naprawie');
  assert.strictEqual(postRepairEval.comparisons[0].improved, true, 'Po naprawie pomiar powinien wrócić do normy');
  assert.strictEqual(postRepairEval.thermalAlerts.length, 0, 'Po naprawionym pomiarze alert termiczny powinien wygasnąć');

  // 5. Kontrola Jakości Napraw dla 8 typów
  const qualTypes = vm.runInContext('QUALITY_CHECKLISTS_BY_TYPE', ctx);
  for (const qt of ['sprzeglo','hamulce','zawieszenie','silnik','elektryka','paliwo','chlodzenie','przeglad']) {
    assert.ok(qualTypes[qt] && qualTypes[qt].steps.length >= 4, `Brak pełnej procedury kontroli jakości dla ${qt}`);
  }

  // 6. Zlecenia + Magazyn + Dodatkowe usterki (zaakceptowane vs odrzucone)
  const sampleOrder = {
    id: 'ord_test_1', status: 'w_trakcie', laborCost: 100, laborInternalCost: 40,
    partsList: [{ name: 'Pasek CVT', inventoryId: 'inv_1', qty: 2, costPrice: 50, unitPrice: 90, total: 180, totalCost: 100 }],
    extraFindings: [
      { id: 'ef1', desc: 'Króciec', estPrice: 80, estInternal: 40, consent: 'accepted' },
      { id: 'ef2', desc: 'Opona', estPrice: 300, estInternal: 200, consent: 'rejected' }
    ]
  };
  const ctxOrders = vm.runInContext('orders', ctx);
  ctxOrders.push(sampleOrder);
  ctx.recalculateOrderTotal(sampleOrder);
  assert.strictEqual(sampleOrder.totalCost, 360, 'Akceptowana usterka dodatkowa (+80) + części (180) + robocizna (100) = 360 zł; odrzucona nie wlicza się do rachunku');
  assert.strictEqual(sampleOrder.grossProfit, 180, 'Zysk czysty powinien uwzględniać hurtowe koszty części, zaakceptowanych dodatków i robocizny');
  const resMap = ctx.getInventoryReservations();
  assert.strictEqual(resMap['inv_1'], 2, 'Otwarte zlecenie musi rezerwować 2 szt. w magazynie');
});

test('Cennik 6 pakietów afiliacyjnych NAPRAWNIK PRO / VIP (7/30/365 dni, -20% zniżki, 30% prowizji, portfel 39 zł i powiadomienia admina)', () => {
  const rootDir = path.resolve(__dirname, '..');
  const billingSource = fs.readFileSync(path.join(rootDir, 'billing.js'), 'utf8');
  const workerSource = fs.readFileSync(path.join(rootDir, 'workers/subscriptions/src/index.mjs'), 'utf8');
  const migrationSource = fs.readFileSync(path.join(rootDir, 'workers/subscriptions/migrations/0009_affiliate_wallet_plans.sql'), 'utf8');

  // 1. Worker 6 pakietów (PRO: 1900, 3900, 29900; WARSZTAT VIP: 3900, 6900, 54900)
  assert.match(workerSource, /pro_7d:\s*\{\s*name:\s*"NAPRAWNIK PRO - 7 dni",\s*priceGrosze:\s*1900,\s*days:\s*7,\s*tier:\s*"pro"/);
  assert.match(workerSource, /pro_30d:\s*\{\s*name:\s*"NAPRAWNIK PRO - 30 dni",\s*priceGrosze:\s*3900,\s*days:\s*30,\s*tier:\s*"pro"/);
  assert.match(workerSource, /pro_365d:\s*\{\s*name:\s*"NAPRAWNIK PRO - 365 dni \(Rok\)",\s*priceGrosze:\s*29900,\s*days:\s*365,\s*tier:\s*"pro"/);
  assert.match(workerSource, /workshop_7d:\s*\{\s*name:\s*"NAPRAWNIK WARSZTAT VIP - 7 dni",\s*priceGrosze:\s*3900,\s*days:\s*7,\s*tier:\s*"warsztat"/);
  assert.match(workerSource, /workshop_30d:\s*\{\s*name:\s*"NAPRAWNIK WARSZTAT VIP - 30 dni",\s*priceGrosze:\s*6900,\s*days:\s*30,\s*tier:\s*"warsztat"/);
  assert.match(workerSource, /workshop_365d:\s*\{\s*name:\s*"NAPRAWNIK WARSZTAT VIP - 365 dni \(Rok\)",\s*priceGrosze:\s*54900,\s*days:\s*365,\s*tier:\s*"warsztat"/);

  // 2. Worker /api/buy-pro-wallet z proCost = 39.00 oraz powiadomienia sendAdminNotification (Discord / Telegram)
  assert.match(workerSource, /const proCost = 39\.00;/);
  assert.match(workerSource, /Za mało środków w portfelu \(wymagane 39 zł\)/);
  assert.match(workerSource, /async function sendAdminNotification\(env, title, fields/);
  assert.match(workerSource, /env\?\.DISCORD_WEBHOOK_URL/);
  assert.match(workerSource, /env\?\.TELEGRAM_BOT_TOKEN && env\?\.TELEGRAM_CHAT_ID/);
  assert.match(workerSource, /💰 Nowy zakup NAPRAWNIK \(Stripe\)!/);
  assert.match(workerSource, /🔄 Aktywacja PRO 30 dni z Portfela \(39 zł\)/);
  assert.match(workerSource, /🚨 ZLECENIE WYPŁATY BLIK!/);

  // 3. Frontend billing.js — 6 kart w dwóch liniach (PRO: 19/39/299 zł, VIP: 39/69/549 zł) i przelicznik -20%
  assert.match(billingSource, /key:\s*'pro_7d'[\s\S]*?basePrice:\s*19,\s*priceGrosze:\s*1900,\s*durationDays:\s*7/);
  assert.match(billingSource, /key:\s*'pro_30d'[\s\S]*?basePrice:\s*39,\s*priceGrosze:\s*3900,\s*durationDays:\s*30/);
  assert.match(billingSource, /key:\s*'pro_365d'[\s\S]*?basePrice:\s*299,\s*priceGrosze:\s*29900,\s*durationDays:\s*365/);
  assert.match(billingSource, /key:\s*'workshop_7d'[\s\S]*?basePrice:\s*39,\s*priceGrosze:\s*3900,\s*durationDays:\s*7/);
  assert.match(billingSource, /key:\s*'workshop_30d'[\s\S]*?basePrice:\s*69,\s*priceGrosze:\s*6900,\s*durationDays:\s*30/);
  assert.match(billingSource, /key:\s*'workshop_365d'[\s\S]*?basePrice:\s*549,\s*priceGrosze:\s*54900,\s*durationDays:\s*365/);
  assert.match(billingSource, /\(basePrice \* 0\.8\)\.toFixed\(2\)\.replace\('\.', ','\) \+ ' zł'/);
  assert.match(billingSource, /const proCost = 39\.00;/);

  // 4. Schemat D1 i uszczelnienie Portfela (bonus_balance 10.0 vs wallet_balance 0.0 na BLIK)
  assert.match(migrationSource, /CREATE TABLE IF NOT EXISTS users/);
  assert.match(migrationSource, /bonus_balance REAL NOT NULL DEFAULT 10\.0/);
  assert.match(migrationSource, /wallet_balance REAL NOT NULL DEFAULT 0\.0/);
  assert.match(migrationSource, /CREATE TABLE IF NOT EXISTS referrals/);
  assert.match(migrationSource, /CREATE TABLE IF NOT EXISTS payouts/);
  assert.match(workerSource, /usedFromBonus = Number\(Math\.min\(bonusBalance, proCost\)\.toFixed\(2\)\)/);
  assert.match(workerSource, /usedFromWallet = Number\(Math\.max\(0, proCost - usedFromBonus\)\.toFixed\(2\)\)/);
  assert.match(workerSource, /walletBalance < 50\.00/);

  // 5. Etap 3: UI Portfela (2 kafelki, kopiowanie kodu, wypłata BLIK)
  assert.match(billingSource, /Saldo na pakiety PRO/);
  assert.match(billingSource, /Masz 10 zł bonusu na start! Uzbieraj 39 zł, aby odblokować Miesiąc PRO za darmo/);
  assert.match(billingSource, /Gotówka do wypłaty BLIK/);
  assert.match(billingSource, /Kopiuj mój kod rabatowy \(-20%\)/);
  assert.match(billingSource, /Skopiowano!/);
  assert.match(billingSource, /Wypłać na BLIK/);

  // 6. Etap 4: Wiralowy Generator Kart Diagnozy w HTML5 Canvas + Bento Grid UI & Taby Cennika
  const indexSource = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.match(billingSource, /window\.npGenerateDiagnosisShareCard = function\(diagnosisData\)/);
  assert.match(billingSource, /NAPRAWNIK - Diagnostyka Jednośladów/);
  assert.match(billingSource, /Zdiagnozuj swój skuter\/motocykl w aplikacji NAPRAWNIK! Użyj mojego kodu:/);
  assert.match(billingSource, /canvas\.toDataURL\('image\/png'\)/);
  assert.match(billingSource, /navigator\.share/);
  assert.match(indexSource, /Pokaż diagnozę na grupie \(Zgarnij do \+132 zł\)/);
  assert.match(billingSource, /PAKIETY PRO \(Dla Ciebie\)/);
  assert.match(billingSource, /WARSZTAT VIP \(Dla Mechaników\)/);
  assert.match(billingSource, /NAJBARDZIEJ OPŁACALNY \(Prowizja do 132 zł!\)/);
  assert.match(billingSource, /window\.npSwitchAffiliateTab = function\(tabKey\)/);
  assert.match(indexSource, /Twój Portfel Warsztatowy: 10,00 zł na start!/);
  assert.match(indexSource, /Odbierz \/ Zarabiaj →/);
  assert.match(indexSource, /nav-wallet-badge/);
});

test('NAPRAWNIK ETAP 2 — Głęboka Elektronika, Poradniki Mocy, Licznik Kliknięć D1 i Darmowy Lokalny Asystent Offline', () => {
  const vm = require('node:vm');
  const html = read('index.html');
  const billing = read('billing.js');
  const worker = read('workers/subscriptions/src/index.mjs');
  const clicksSql = read('workers/subscriptions/migrations/0010_module_clicks.sql');
  const sw = read('sw.js');
  const wwwSw = read('www/sw.js');

  // 1. Service Worker cache version bumped to naprawnik-v5-52-etap2+ / v5-60+
  assert.match(sw, /const CACHE='naprawnik-v5-\d+(-[a-z0-9-]+)?';/, 'sw.js musi mieć aktualną wersję cache naprawnik-v5-*');
  assert.match(wwwSw, /const CACHE='naprawnik-v5-\d+(-[a-z0-9-]+)?-native';/, 'www/sw.js musi mieć aktualną wersję cache naprawnik-v5-*-native');

  // 2. ZADANIE 1: Rozbudowa diagnostyki elektroniki i walidacja baz danych
  for (const caseId of [
    'tps-potentiometer-5v-diag',
    'map-iap-sensor-efi-diag',
    'ckp-pickup-thermal-cutout',
    'ect-eot-ntc-sensor-diag',
    'lambda-o2-sensor-closed-loop',
    'efi-fuel-pump-relay-injector-limp',
    'charging-3phase-1phase-vdrop-drain',
    'steering-head-harness-chafing'
  ]) {
    assert.ok(html.includes(`"id": "${caseId}"`), 'Brak nowej karty elektroniki: ' + caseId);
  }
  for (const flowId of ['tpsMapDiag', 'ckpEctLambdaDiag', 'efiLimpPumpDiag', 'chargingDropDrainDiag']) {
    assert.ok(html.includes(flowId + ':'), 'Brak nowej ścieżki TAK/NIE elektroniki: ' + flowId);
  }

  const mcCtx = { window: {} };
  vm.runInNewContext(read('motocykle-multi-data.js'), mcCtx);
  assert.equal(mcCtx.window.NAPRAWNIK_MULTICYL_DATA.validate().length, 0, 'Walidacja motocykle-multi-data.js nie może zwracać błędów');

  const katCtx = { window: {} };
  vm.runInNewContext(read('katalog-techniczny.js'), katCtx);
  assert.ok(katCtx.window.NAPRAWNIK_KATALOG.records.length >= 240, 'Katalog techniczny powinien zawierać rozbudowane rekordy czujników i modeli');

  // 3. ZADANIE 2: Poradniki „Jak łatwo zyskać moc” (2T 50/70, 4T 50–125, 250–600cc)
  assert.ok(html.includes('const POWER_GUIDES = ['), 'Brak bazy POWER_GUIDES');
  assert.ok(html.includes('function renderPowerGuides('), 'Brak widoku renderPowerGuides');
  assert.ok(html.includes('pwr_2t_variator_ring') && html.includes('pwr_2t_exhaust_derestrict'), 'Brak poradników odblokowania 2T');
  assert.ok(html.includes('pwr_4t_gy6_derestrict') && html.includes('pwr_4t_139fmb_125_gearing'), 'Brak poradników 4T 50/72/110/125cc');
  assert.ok(html.includes('pwr_mid_250_600_restore'), 'Brak poradnika odzyskania mocy fabrycznej 250–600cc');

  // 4. ZADANIE 3: Licznik kliknięć w moduły (Frontend + Worker + D1 + Admin Panel)
  assert.match(clicksSql, /CREATE TABLE IF NOT EXISTS module_clicks/);
  assert.ok(html.includes('function trackModuleClick(moduleId, label)'), 'Brak funkcji trackModuleClick w index.html');
  assert.ok(billing.includes('window.npTrackModuleClick = function(moduleId, label)'), 'Brak npTrackModuleClick w billing.js');
  assert.ok(billing.includes('Najczęściej klikane moduły (Ranking)'), 'Brak sekcji rankingu kliknięć w Panelu Admina');
  assert.ok(billing.includes('window.npRefreshModuleClicks = async function()'), 'Brak przycisku odświeżania rankingu kliknięć');
  assert.ok(worker.includes('url.pathname === "/api/analytics/click"'), 'Brak endpointu /api/analytics/click w Workerze');
  assert.ok(worker.includes('url.pathname === "/api/admin/module-clicks"'), 'Brak endpointu /api/admin/module-clicks w Workerze');

  // 5. ZADANIE 4: Darmowy Lokalny Asystent Offline (brak komunikatów o wyłączonym budżecie API + trafność silnika synonimów)
  assert.ok(!html.includes('wróci po konfiguracji osobnego budżetu API'), 'Komunikat o wyłączonym budżecie API musi być usunięty');
  assert.ok(html.includes('function computeOfflineAssistantMatches('), 'Brak silnika computeOfflineAssistantMatches');
  assert.ok(html.includes('function renderOfflineAssistant('), 'Brak widoku renderOfflineAssistant');

  const inlineScript = html.split('<script>')[1].split('</script>')[0];
  const screenEl = { innerHTML: '', style: {}, scrollTop: 0, querySelectorAll() { return []; } };
  const store = new Map();
  const runtimeCtx = {
    window: {},
    navigator: { onLine: false },
    location: { protocol: 'https:', hostname: 'localhost', search: '', pathname: '/' },
    history: { replaceState() {}, pushState() {}, state: null },
    localStorage: {
      getItem(k) { return store.has(k) ? store.get(k) : null; },
      setItem(k, v) { store.set(k, String(v)); },
      removeItem(k) { store.delete(k); }
    },
    document: {
      body: { classList: { toggle() {} } },
      querySelector(sel) {
        if (sel === '#screen') return screenEl;
        if (['#clock', '#planBadge', '.frame', '#lockScreen'].includes(sel)) return { style: {}, textContent: '', innerHTML: '', querySelectorAll() { return []; } };
        return null;
      },
      querySelectorAll() { return []; },
      getElementById(id) { return id === 'screen' ? screenEl : null; },
      addEventListener() {}
    },
    alert() {}, confirm() { return true; },
    console, Date, Math, JSON, Set, Map, Array, Object, String, Number, RegExp, Promise, URL, URLSearchParams, encodeURIComponent, setTimeout() {}, clearTimeout() {}
  };
  runtimeCtx.window = runtimeCtx;
  vm.runInNewContext(inlineScript, runtimeCtx, { filename: 'index-etap2.js' });
  vm.runInNewContext(read('katalog-techniczny.js'), runtimeCtx);
  vm.runInNewContext(read('motocykle-multi-data.js'), runtimeCtx);

  const q1 = runtimeCtx.computeOfflineAssistantMatches('nie ma iskry na ciepłym', 5);
  assert.ok(q1.length >= 3, 'Asystent offline powinien zwrócić TOP rozwiązania dla braku iskry na ciepłym');
  assert.ok(q1.some(r => r.id.includes('ckp') || /impulsator|ciep/i.test(r.title)), 'Brak dopasowania CKP/impulsatora dla „nie ma iskry na ciepłym”');

  const q2 = runtimeCtx.computeOfflineAssistantMatches('dusi się jak dam gazu', 5);
  assert.ok(q2.length >= 3 && q2.some(r => /tps|gaznik|dusi|dlawi/i.test(r.hayTitle)), 'Brak dopasowania TPS/gaźnika dla „dusi się jak dam gazu”');

  const q3 = runtimeCtx.computeOfflineAssistantMatches('nie ładuje aku', 5);
  assert.ok(q3.length >= 3 && q3.some(r => /ladowan|regulator/i.test(r.hayTitle)), 'Brak dopasowania ładowania/regulatora dla „nie ładuje aku”');

  const q4 = runtimeCtx.computeOfflineAssistantMatches('cbr nie kręci', 5);
  assert.ok(q4.length >= 3 && q4.some(r => /cbr/i.test(r.title) || /rozrusznik|przekaznik|stopk/i.test(r.hayTitle)), 'Brak dopasowania dla „cbr nie kręci”');

  // Sprawdź też lokalne zliczanie kliknięć przy nawigacji
  runtimeCtx.nav('power', 'all');
  const savedClicks = JSON.parse(store.get('naprawnik_module_clicks_local') || '{}');
  assert.equal(savedClicks['power:all']?.clicks, 1, 'Nawigacja do modułu mocy powinna inkrementować licznik kliknięć');
});

test('NAPRAWNIK ETAP 3 — Interaktywny Stół Probierczy 3D (Three.js Offline, Fizyka Obwodów, Multimetr, Test Dymny, 6 Usterek i Precache)', () => {
  const html = read('index.html');
  const pwaSw = read('sw.js');
  const apkSw = read('www/sw.js');
  const WorkbenchSim = require('../workbench3d-sim.js');
  const WorkbenchScene = require('../workbench3d-scene.js');

  // 1. Weryfikacja lokalnego bundla Three.js (100% offline, bez linków CDN) oraz plików 3D w PWA + APK www/
  const requiredThreeFiles = [
    'vendor/three/three.module.js',
    'vendor/three/OrbitControls.js',
    'vendor/three/GLTFLoader.js',
    'vendor/three/BufferGeometryUtils.js',
    'vendor/three/RoomEnvironment.js',
    'assets/models/electrical/manifest.json',
    'workbench3d-sim.js',
    'workbench3d-scene.js'
  ];
  for (const rel of requiredThreeFiles) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Brak pliku źródłowego 3D: ${rel}`);
    assert.ok(fs.existsSync(path.join(root, 'www', rel)), `Brak zsynchronizowanego pliku 3D w APK www/: ${rel}`);
    assert.ok(pwaSw.includes(`./${rel}`), `Plik ./${rel} musi być w PRECACHE sw.js`);
    assert.ok(apkSw.includes(`./${rel}`), `Plik ./${rel} musi być w PRECACHE www/sw.js`);
  }
  assert.match(pwaSw, /const CACHE='naprawnik-v5-\d+(-[a-z0-9-]+)?';/, 'sw.js musi używać wersji naprawnik-v5-*');
  assert.match(apkSw, /const CACHE='naprawnik-v5-\d+(-[a-z0-9-]+)?-native';/, 'www/sw.js musi używać wersji naprawnik-v5-*-native');
  assert.ok(!read('workbench3d-scene.js').includes('https://'), 'workbench3d-scene.js nie może pobierać zasobów z zewnętrznego CDN');

  // 2. Weryfikacja leniwego ładowania (lazy-loading), integracji UI i zwalniania WebGL w index.html
  assert.ok(!html.includes('<script src="./workbench3d-scene.js">'), 'Moduł 3D musi ładować się leniwie (lazy-load), nie blokować startu aplikacji');
  assert.ok(html.includes('function renderWorkbench3D()'), 'Brak funkcji renderWorkbench3D() w index.html');
  assert.ok(html.includes('NaprawnikWorkbench3D.dispose()'), 'Brak zwalniania pamięci WebGL przy opuszczeniu widoku workbench3d');
  assert.ok(Object.keys(WorkbenchScene.CAMERA_PRESETS).length === 6, 'Wymagane 6 presetów kamery 3D (Cały stół, Stator, CDI, Regulator, Świeca, Akumulator)');

  // 3. Test logiki połączeń: wykrywanie iskry w poprawnym obwodzie i blokada gaszenia (Kill-Switch)
  const sim = WorkbenchSim.createWorkbenchSimulation();
  assert.equal(Object.keys(sim.COMPONENT_DEFS).length, 6, 'Stół musi definiować wszystkie 6 głównych podzespołów 3D');
  assert.equal(Object.keys(sim.FAULT_MODES).length, 6, 'Symulator musi obsługiwać 6 trybów usterek');

  sim.loadReferenceWiring();
  assert.equal(sim.checkWiringStatus().ok, true, 'Wzorcowe okablowanie musi przechodzić walidację 100%');

  // Przy wyłączonym zapłonie (OFF) stacyjka zwiera pin KILL do masy — brak iskry
  const idleEval = sim.evaluateCircuit();
  assert.equal(idleEval.hasSpark, false, 'Przy wyłączonym zapłonie iskra musi być nieaktywna');
  assert.equal(idleEval.killActive, true, 'Stacyjka na OFF musi zwierać linię gaszenia CDI do masy');

  // Włączenie zapłonu i kopnięcie startera -> mocna iskra + ładowanie 14.25V DC
  const crankEval = sim.triggerKickstart(true);
  assert.equal(crankEval.hasSpark, true, 'Poprawny obwód podczas rozruchu musi generować iskrę na świecy');
  assert.equal(crankEval.isCharging, true, 'Poprawny obwód podczas pracy musi ładować akumulator');
  assert.equal(crankEval.batteryVoltage, 14.25, 'Napięcie ładowania wzorcowego musi wynosić ~14.25 V DC');

  // 4. Test odczytów Wirtualnego Multimetru dla wszystkich 6 trybów symulacji usterek
  // A) Tryb 1: ok (układ sprawny)
  sim.setMeterMode('20V_DC');
  sim.setProbes('BAT_POS', 'BAT_NEG');
  assert.equal(sim.measureMultimeter().display, '14.25');

  sim.setMeterMode('200_OHM');
  sim.setProbes('STATOR_PKP', 'STATOR_GND');
  assert.equal(sim.measureMultimeter().display, '138.4', 'Sprawny impulsator musi mieć ~138.4 Ω');

  sim.setMeterMode('20K_OHM');
  sim.setProbes('PLUG_CAP', 'COIL_GND');
  assert.equal(sim.measureMultimeter().display, '8.42', 'Sprawna cewka wtórna + fajka 5kΩ musi pokazywać ~8.42 kΩ');

  sim.setMeterMode('BUZZER');
  sim.setProbes('BAT_NEG', 'FRAME_GND');
  assert.equal(sim.measureMultimeter().buzzer, true, 'Sprawna masa musi aktywować piszczyk ciągłości (Buzzer)');

  // B) Tryb 2: open_gnd (urwana masa na ramie)
  sim.setFaultMode('open_gnd');
  sim.setMeterMode('BUZZER');
  sim.setProbes('BAT_NEG', 'FRAME_GND');
  assert.equal(sim.measureMultimeter().buzzer, false, 'Urwana masa ramy musi przerwać piszczyk między AKU− a RAMA GND');
  assert.equal(sim.measureMultimeter().display, 'OL');

  // C) Tryb 3: open_pickup (przerwany impulsator — OL i brak iskry)
  sim.setFaultMode('open_pickup');
  assert.equal(sim.evaluateCircuit().hasSpark, false, 'Przerwany impulsator musi zatrzymać iskrę');
  sim.setMeterMode('200_OHM');
  sim.setProbes('STATOR_PKP', 'STATOR_GND');
  assert.equal(sim.measureMultimeter().display, 'OL', 'Przerwany impulsator musi pokazywać OL na omomierzu');
  sim.setMeterMode('200V_AC');
  assert.equal(sim.measureMultimeter().display, '0.0', 'Przerwany impulsator musi dawać 0.0 V AC');

  // D) Tryb 4: stator_chg_short (przebicie cewki ładowania do masy)
  sim.setFaultMode('stator_chg_short');
  sim.setMeterMode('200V_AC');
  sim.setProbes('STATOR_CHG', 'STATOR_GND');
  assert.equal(sim.measureMultimeter().display, '0.2', 'Zwarta cewka ładowania musi dawać śladowe 0.2 V AC zamiast ~28 V');
  assert.equal(sim.evaluateCircuit().isCharging, false, 'Zwarta cewka ładowania musi wyłączyć ładowanie akumulatora');

  // E) Tryb 5: reg_overcharge (uszkodzony regulator — przeładowanie 17.80 V DC)
  sim.setFaultMode('reg_overcharge');
  sim.setMeterMode('20V_DC');
  sim.setProbes('BAT_POS', 'BAT_NEG');
  const overRead = sim.measureMultimeter();
  assert.equal(overRead.display, '17.80', 'Uszkodzony regulator musi podawać 17.80 V DC');
  assert.match(overRead.note, /PRZEŁADOWANIE/);

  // F) Tryb 6: bad_coil_cap (przebicie fajki / cewki WN — brak iskry + OL na 20 kΩ)
  sim.setFaultMode('bad_coil_cap');
  assert.equal(sim.evaluateCircuit().hasSpark, false, 'Uszkodzona fajka/cewka WN musi powodować brak iskry');
  sim.setMeterMode('20K_OHM');
  sim.setProbes('PLUG_CAP', 'COIL_GND');
  assert.equal(sim.measureMultimeter().display, 'OL', 'Przerwana fajka/cewka WN musi pokazywać OL na 20 kΩ');

  // 5. Testy „Testu Dymnego” (wykrywanie zwarć i błędów podłączenia)
  // Scenariusz 1: Zwarcie +12V za bezpiecznikiem bezpośrednio do masy GND -> przepala bezpiecznik 15A
  sim.setFaultMode('ok');
  sim.loadReferenceWiring();
  sim.addWire('FUSE_OUT', 'FRAME_GND');
  const shortRes = sim.evaluateCircuit();
  assert.equal(shortRes.fuseBlown, true, 'Zwarcie +12V do GND musi przepalić bezpiecznik 15A');
  assert.equal(shortRes.smokeEvent?.code, 'short_12v_gnd_fused');

  // Wymiana bezpiecznika po usunięciu zwarcia przywraca sprawność
  sim.removeWire('FRAME_GND--FUSE_OUT');
  sim.replaceFuse();
  assert.equal(sim.state.fuseBlown, false);

  // Scenariusz 2: Podanie surowego AC ze statora na wejście +12V DC modułu CDI -> dym z CDI
  sim.loadReferenceWiring();
  sim.addWire('STATOR_HV', 'CDI_DC12');
  const acToDcRes = sim.triggerKickstart(true);
  assert.equal(acToDcRes.smokeEvent?.code, 'ac_into_dc_cdi', 'Podanie AC HV na pin +12V DC musi spalić przetwornicę CDI');
  assert.equal(sim.state.damagedComponents.cdi, true);
  assert.equal(acToDcRes.hasSpark, false);

  // Scenariusz 3: Odwrotna polaryzacja akumulatora na regulatorze napięcia -> dym z regulatora
  sim.clearWires();
  sim.repairAllComponents();
  sim.addWire('BAT_POS', 'REG_GND');
  sim.addWire('BAT_NEG', 'REG_DC_OUT');
  const revRegRes = sim.triggerKickstart(true);
  assert.equal(revRegRes.smokeEvent?.code, 'reverse_polarity_reg', 'Odwrotna polaryzacja akumulatora musi uszkodzić regulator');
  assert.equal(sim.state.damagedComponents.regulator, true);

  // Scenariusz 4: Podanie stałego +12V DC na impulsator CKP -> spalenie impulsatora
  sim.clearWires();
  sim.repairAllComponents();
  sim.addWire('BAT_POS', 'STATOR_PKP');
  const pkpBurnRes = sim.evaluateCircuit();
  assert.equal(pkpBurnRes.smokeEvent?.code, 'dc12_on_pickup');
  assert.equal(sim.state.damagedComponents.stator, true);
});

test('NAPRAWNIK ETAP 4 — Market Multi-Partner (6 Kategorii Moto, PARTNER_CONFIG), Banery Tematyczne Kart i Sloty Brandingu (assets/brand/)', () => {
  const html = read('index.html');
  const pwaSw = read('sw.js');
  const apkSw = read('www/sw.js');
  const marketUi = read('affiliate/market-ui.js');
  const partnersJson = JSON.parse(read('affiliate/market-partners.json'));
  const MarketCatalog = require('../affiliate/market-catalog.js');

  // 1. Weryfikacja Service Workera naprawnik-v5-* oraz precache nowych plików
  assert.match(pwaSw, /const CACHE='naprawnik-v5-\d+(-[a-z0-9-]+)?';/, 'sw.js musi mieć cache naprawnik-v5-*');
  assert.match(apkSw, /const CACHE='naprawnik-v5-\d+(-[a-z0-9-]+)?-native';/, 'www/sw.js musi mieć cache naprawnik-v5-*-native');
  for (const rel of ['affiliate/market-catalog.js', 'affiliate/market-partners.json', 'assets/brand/README.txt']) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Brak pliku źródłowego Etapu 4: ${rel}`);
    assert.ok(fs.existsSync(path.join(root, 'www', rel)), `Brak zsynchronizowanego pliku w www/: ${rel}`);
    assert.ok(pwaSw.includes(`./${rel}`), `Brak ./${rel} w PRECACHE sw.js`);
    assert.ok(apkSw.includes(`./${rel}`), `Brak ./${rel} w PRECACHE www/sw.js`);
  }

  // 2. Weryfikacja centralnego PARTNER_CONFIG, 6 kategorii motocyklowych i pozycji katalogu
  assert.ok(Array.isArray(partnersJson.partners) && partnersJson.partners.length >= 5, 'market-partners.json musi definiować partnerów i sloty moto');
  const expectedCatIds = ['engine_2t_4t', 'carb_fuel', 'elec_ignition', 'drive_cvt_chain', 'oils_chem', 'tools_diag'];
  assert.deepEqual(MarketCatalog.MARKET_CATEGORIES.map(c => c.id), expectedCatIds, 'Wymagane dokładnie 6 kategorii warsztatowo-motocyklowych');

  const items = MarketCatalog.MARKET_CATALOG_ITEMS;
  assert.ok(items.length >= 20, `Katalog Marketu musi zawierać min. 20 pozycji warsztatowych, znaleziono: ${items.length}`);

  // Każda z 6 kategorii musi mieć produkty z polami partnerId, category, vehicleType i opisem „Do czego w warsztacie”
  for (const catId of expectedCatIds) {
    const inCat = MarketCatalog.filterCatalogItems(items, { category: catId });
    assert.ok(inCat.length >= 3, `Kategoria ${catId} musi zawierać co najmniej 3 produkty warsztatowe`);
  }
  for (const it of items) {
    assert.ok(MarketCatalog.PARTNER_CONFIG[it.partnerId], `Nieznany partnerId: ${it.partnerId}`);
    assert.ok(['skuter', 'moto', 'uniwersalne'].includes(it.vehicleType), `Nieprawidłowy vehicleType w ${it.id}: ${it.vehicleType}`);
    assert.ok(typeof it.workshopUse === 'string' && it.workshopUse.length >= 25, `Brak opisu warsztatowego w ${it.id}`);
    // Zakaz fałszywych/niebezpiecznych linków: affiliateUrl może być tylko null albo zweryfikowanym HTTPS WebePartners
    if (it.affiliateUrl !== null) {
      assert.match(it.affiliateUrl, /^https:\/\/webep1\.com\//, `Niezweryfikowany link w ${it.id}`);
    } else {
      assert.equal(typeof it.needsPartnerLink, 'boolean', `Brak jawnej flagi needsPartnerLink w ${it.id}`);
    }
  }

  // Weryfikacja 1-liniowej aktywacji partnera w PARTNER_CONFIG (symulacja wpisania umowy)
  const motolakItem = items.find(x => x.partnerId === 'motolak');
  assert.equal(MarketCatalog.resolvePartnerOffer(motolakItem).url, 'https://webep1.com/go/37a852f559');
  const slotItem = items.find(x => x.partnerId === 'scooter_tuning_pl');
  assert.equal(MarketCatalog.resolvePartnerOffer(slotItem).url, null, 'Przed podpisaniem umowy slot nie może generować fałszywego URL');

  // Filtracja po frazie, typie pojazdu i partnerze + UI Marketu z trackModuleClick i CTA
  assert.ok(MarketCatalog.filterCatalogItems(items, { query: 'PHBG', vehicleType: 'skuter' }).length >= 1);
  assert.ok(MarketCatalog.filterCatalogItems(items, { query: 'płytki zaworowe', vehicleType: 'moto' }).length >= 1);
  assert.ok(marketUi.includes('OTWÓRZ OFERTĘ ↗'), 'Brak mocnego przycisku CTA w market-ui.js');
  assert.ok(marketUi.includes('trackModuleClick'), 'Kliknięcia ofert i kategorii Marketu muszą być podpięte pod trackModuleClick');
  assert.ok(html.includes('<script src="./affiliate/market-catalog.js"></script>'), 'index.html musi ładować market-catalog.js');

  // 3. Weryfikacja stylów wysokiego kontrastu i mini-banerów tematycznych kafelków/sekcji
  for (const theme of ['orange', 'cyan', 'gold', 'emerald']) {
    assert.ok(html.includes(`data-bento-theme="${theme}"`), `Brak motywu tematycznego Bento: ${theme}`);
  }
  assert.ok(html.includes('dash-panel--recent') && html.includes('dash-panel--reminders'), 'Ostatnia aktywność i Przypomnienia muszą mieć odrębne style tematyczne');
  assert.ok(html.includes('sec-mini-banner'), 'Sekcje w Garażu, Ustawieniach i Partnerach muszą posiadać mini-banery nagłówkowe');

  // 4. Weryfikacja centralnych zmiennych CSS i slotów brandingu pod podmianę tła i logo zero-code
  assert.ok(html.includes("--app-bg-image:url('./assets/brand/app-bg.webp')"), 'Brak zmiennej CSS --app-bg-image');
  assert.ok(html.includes('--app-bg-overlay:'), 'Brak konfigurowalnej warstwy przyciemniającej --app-bg-overlay');
  assert.ok(html.includes("--app-logo-main:url('./assets/brand/logo-main.webp')"), 'Brak zmiennej CSS --app-logo-main');
  assert.ok(html.includes('src="./assets/brand/logo-main.webp"'), 'Brak slotu <img> dla głównego logo z fallbackiem');
  const brandReadme = read('assets/brand/README.txt');
  assert.ok(brandReadme.includes('app-bg.webp') && brandReadme.includes('logo-main.webp'), 'README.txt w assets/brand/ musi opisywać wymiary i nazwy plików tła oraz logo');
});

test('NAPRAWNIK ETAP 5 — Optymalizacja wydajności (Debounce, Paginacja 610 modeli, Lazy/Defer, SW Etap 5 SWR) i Dokumentacja', () => {
  const html = read('index.html');
  const pwaSw = read('sw.js');
  const apkSw = read('www/sw.js');

  // 1. Service Worker v5.60-g3d + nieblokujący precache 3D w PWA + Stale-While-Revalidate dla statyków
  assert.ok(pwaSw.includes("const CACHE='naprawnik-v5-60-g3d';"), 'sw.js musi mieć cache naprawnik-v5-60-g3d');
  assert.ok(apkSw.includes("const CACHE='naprawnik-v5-60-g3d-native';"), 'www/sw.js musi mieć cache naprawnik-v5-60-g3d-native');
  assert.ok(pwaSw.includes('const LAZY_3D_PRECACHE=['), 'sw.js musi wydzielać paczkę 3D do nieblokującego LAZY_3D_PRECACHE');
  const criticalPreMatch = pwaSw.match(/const PRECACHE=\[([\s\S]*?)\];/);
  assert.ok(criticalPreMatch && !criticalPreMatch[1].includes('vendor/three/three.module.js'), 'Krytyczny PRECACHE w sw.js nie powinien blokować instalacji ciężkim three.module.js');
  assert.ok(pwaSw.includes('caches.match(e.request).then(cached=>'), 'Statyki w sw.js powinny korzystać ze Stale-While-Revalidate');

  // 2. Debounce, porcjowanie 610 modeli, lazy images i defer
  assert.ok(html.includes('function _npDebounce('), 'Brak funkcji _npDebounce w index.html');
  assert.ok(html.includes('const CATALOG_PAGE_SIZE = 60;'), 'Katalog 610 modeli musi być porcjowany (CATALOG_PAGE_SIZE = 60)');
  assert.ok(html.includes('function loadMoreCatalogCards()'), 'Brak przycisku/funkcji doczytywania kolejnych kart Katalogu');
  assert.ok(html.includes('src="./vin-decoder.js" defer'), 'vin-decoder.js powinien mieć atrybut defer');
  assert.ok(html.includes('src="./affiliate/market-ui.js" defer'), 'market-ui.js powinien mieć atrybut defer');
  assert.ok(html.includes('<img class="mod6-img" src="${mod.image}" alt="${escapeHtml(mod.title)}" loading="lazy" decoding="async">'), 'Karty modułów muszą mieć loading="lazy" decoding="async"');

  // 3. Dokumentacja końcowa w głównym katalogu
  const changelog = read('CHANGELOG_PRZEBUDOWA.md');
  const manual = read('INSTRUKCJA_NAPRAWNIK.md');
  for (const needle of ['ETAP 1', 'ETAP 2', 'ETAP 3', 'ETAP 4', 'ETAP 5', 'PRZED vs PO']) {
    assert.ok(changelog.includes(needle), `CHANGELOG_PRZEBUDOWA.md musi zawierać sekcję: ${needle}`);
  }
  for (const needle of ['Czym jest NAPRAWNIK', 'Stół Probierczy 3D', 'FREE_ACCESS_MODE', 'PARTNER_CONFIG', '0010_module_clicks.sql', 'assets/brand/']) {
    assert.ok(manual.includes(needle), `INSTRUKCJA_NAPRAWNIK.md musi zawierać sekcję: ${needle}`);
  }
});

test('NAPRAWNIK — Moduł Garaż 3D & Hamownia 2T (/garage3d/): lazy-loading, 4 silniki 2T, X-Ray, WebAudio, Drag 200m, URL ?g3d= i offline SW', async () => {
  const html = read('index.html');
  const pwaSw = read('sw.js');
  const apkSw = read('www/sw.js');

  // 1. Brak synchronicznego blokowania startu (lazy-loading dopiero po kliknięciu Garaż 3D lub wejściu z linku ?g3d=)
  assert.ok(!html.includes('<script src="./garage3d/'), 'index.html nie może ładować ciężkich skryptów garage3d synchronicznie przy starcie');
  assert.ok(html.includes('function _ensureGarage3DAssets()') && html.includes('function renderGarage3D('), 'Brak funkcji leniwego ładowania Garażu 3D');
  assert.ok(html.includes('data-nav="garage3d"'), 'Brak zakładki Garaż 3D w głównej nawigacji NAPRAWNIKA');
  assert.ok(html.includes("id: 'item_garage3d'") && html.includes("min: ''"), 'Kafelek Garaż 3D musi być w 100% darmowy (min: "")');
  assert.ok(html.includes("params.get('g3d')"), 'Start aplikacji musi obsługiwać krótkie linki projektów ?g3d=');

  // 2. Komplet plików w /garage3d/ i offline Service Worker (PWA + APK)
  const g3dFiles = [
    'garage3d/garage3d.css',
    'garage3d/db/engines-db.js',
    'garage3d/engine-math.js',
    'garage3d/viewer-3d.js',
    'garage3d/audio-dyno.js',
    'garage3d/garage3d-app.js',
    'garage3d/models/manifest.json'
  ];
  for (const rel of g3dFiles) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Brak pliku ${rel} w głównym katalogu`);
    assert.ok(fs.existsSync(path.join(root, 'www', rel)), `Brak pliku www/${rel} w paczce APK`);
    assert.ok(pwaSw.includes(`'./${rel}'`), `sw.js musi keszować ./${rel} do pracy offline`);
    assert.ok(apkSw.includes(`'./${rel}'`), `www/sw.js musi keszować ./${rel} w APK`);
  }

  // 3. Weryfikacja bazy 4 silników, fizyki 2T, kodeka URL (?g3d=) i zapisu localStorage
  const DB = require(path.join(root, 'garage3d/db/engines-db.js'));
  const Math2T = require(path.join(root, 'garage3d/engine-math.js'));
  assert.equal(Object.keys(DB.ENGINES_DB).length, 4, 'Baza musi zawierać dokładnie 4 rodziny silników 2T');

  const vm = require('node:vm');
  const ctx = { window: { NaprawnikGarageEnginesDB: DB, NaprawnikGarageEngineMath: Math2T } };
  ctx.window.window = ctx.window;
  ctx.globalThis = ctx.window;
  vm.runInNewContext(read('garage3d/garage3d-app.js'), ctx);
  const G3D = ctx.window.NaprawnikGarage3D;
  assert.ok(G3D && typeof G3D.encodeSetupCode === 'function' && typeof G3D.decodeSetupCode === 'function', 'Brak publicznego kodeka URL w NaprawnikGarage3D');
  assert.equal(G3D.STORAGE_KEY, 'naprawnik_garage3d_v1', 'Klucz zapisu localStorage musi nazywać się naprawnik_garage3d_v1');

  const customSetup = {
    engineId: 'piaggio_bigblock_180',
    crankcase: 'bb_case_porting',
    cylinder: 'bb_cyl_malossi172',
    crankshaft: 'bb_crank_bgm52',
    exhaust: 'bb_exh_pm59',
    carburetor: 'bb_carb_phbl25',
    cvt: 'bb_cvt_multivar_maxi',
    mainJet: 118,
    squishMm: 1.05,
    rollerG: 10.5,
    riderKg: 80
  };
  const encoded = G3D.encodeSetupCode(customSetup, DB);
  assert.ok(encoded.length > 8 && encoded.length < 120, 'Kod URL projektu powinien być zwięzły');
  const decoded = G3D.decodeSetupCode(`https://naprawnik-download.pages.dev/?g3d=${encoded}`, DB);
  assert.ok(decoded, 'Dekoder URL musi odczytać pełny link ?g3d=...');
  assert.equal(decoded.engineId, 'piaggio_bigblock_180');
  assert.equal(decoded.cylinder, 'bb_cyl_malossi172');
  assert.equal(decoded.exhaust, 'bb_exh_pm59');
  assert.equal(decoded.mainJet, 118);
  assert.equal(decoded.rollerG, 10.5);

  // 4. Test uruchomieniowy UI + WebAudio + Wykresu Hamowni + Dragu 200m + Karty PNG (zero błędów konsoli)
  const consoleErrors = [];
  const makeCtx2d = () => {
    const grad = { addColorStop() {} };
    return new Proxy({
      canvas: { width: 1080, height: 1350 },
      createLinearGradient: () => grad,
      createRadialGradient: () => grad,
      measureText: (t) => ({ width: String(t).length * 8 }),
      getImageData: () => ({ data: new Uint8ClampedArray(16) })
    }, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  };
  const makeEl = (tag) => {
    const listeners = {};
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '', className: '', innerHTML: '', textContent: '', value: '50', disabled: false,
      dataset: {}, style: {},
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      width: 800, height: 400, clientWidth: 800, clientHeight: 400,
      getBoundingClientRect: () => ({ width: 800, height: 400, left: 0, top: 0 }),
      getContext: () => makeCtx2d(),
      toBlob: (cb) => cb(new Blob(['png'], { type: 'image/png' })),
      toDataURL: () => 'data:image/png;base64,AA==',
      appendChild: (c) => c, removeChild() {}, remove() {},
      click() { (listeners.click || []).forEach(fn => fn({ preventDefault() {}, stopPropagation() {}, currentTarget: el, target: el })); },
      querySelector: () => makeEl('div'),
      querySelectorAll: () => [],
      setAttribute(k, v) { el[k] = v; }, getAttribute(k) { return el[k] || null; },
      addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
      removeEventListener() {}
    };
    return el;
  };
  const byId = new Map();
  const presets = [];
  const engineBtns = [];
  const mountRoot = makeEl('div');
  Object.defineProperty(mountRoot, 'innerHTML', {
    get() { return this._h || ''; },
    set(v) {
      this._h = String(v);
      byId.clear(); presets.length = 0; engineBtns.length = 0;
      for (const m of this._h.matchAll(/id="([^"]+)"/g)) { const e = makeEl('div'); e.id = m[1]; byId.set(m[1], e); }
      for (const m of this._h.matchAll(/data-eng-id="([^"]+)"/g)) { const e = makeEl('button'); e.dataset.engId = m[1]; engineBtns.push(e); }
      for (const m of this._h.matchAll(/data-preset="([^"]+)"/g)) { const e = makeEl('button'); e.dataset.preset = m[1]; presets.push(e); }
    }
  });
  mountRoot.querySelector = (sel) => (sel.startsWith('#') && byId.get(sel.slice(1))) || makeEl('div');
  mountRoot.querySelectorAll = (sel) => sel.includes('data-eng-id') ? engineBtns : sel.includes('data-preset') ? presets : [];

  class FakeAudioNode { connect() { return this; } disconnect() {} start() {} stop() {} }
  const makeParam = (v) => ({ value: v || 0, setTargetAtTime(x) { this.value = x; }, setValueAtTime(x) { this.value = x; }, linearRampToValueAtTime(x) { this.value = x; } });
  class FakeAudioContext {
    constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.destination = new FakeAudioNode(); }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
    createOscillator() { const n = new FakeAudioNode(); n.frequency = makeParam(100); return n; }
    createGain() { const n = new FakeAudioNode(); n.gain = makeParam(0); return n; }
    createBiquadFilter() { const n = new FakeAudioNode(); n.frequency = makeParam(800); n.Q = makeParam(1); n.gain = makeParam(0); return n; }
    createWaveShaper() { return new FakeAudioNode(); }
    createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { const n = new FakeAudioNode(); n.playbackRate = makeParam(1); return n; }
  }
  const store = new Map();
  let xrayToggled = false;
  const uiSandbox = {
    console: { log() {}, warn() {}, error: (...a) => consoleErrors.push(a.join(' ')) },
    AudioContext: FakeAudioContext, webkitAudioContext: FakeAudioContext,
    localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, String(v)) },
    navigator: { clipboard: { writeText: () => Promise.resolve() } },
    location: { protocol: 'https:', origin: 'https://naprawnik.test', pathname: '/', search: '' },
    history: { state: null, replaceState() {} },
    URL: Object.assign(URL, { createObjectURL: () => 'blob:test', revokeObjectURL() {} }),
    Blob, Float32Array, Uint8ClampedArray, Math, Number, String, Object, Array, Map, Set, Promise, RegExp, Date, JSON,
    devicePixelRatio: 2,
    performance: { now: () => Date.now() },
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    setTimeout: (fn) => { fn(); return 1; }, clearTimeout() {},
    document: { createElement: (t) => makeEl(t), body: makeEl('body'), head: makeEl('head') },
    NaprawnikGarageDB: DB,
    NaprawnikGarageMath: Math2T,
    NaprawnikGarageViewer3D: {
      createGarage3DViewer: async () => ({
        isXRay: () => xrayToggled,
        setXRay(v) { xrayToggled = Boolean(v); },
        applySetupVisuals() {},
        setLiveEngineState() {},
        setDamagedPart() {},
        resetCamera() {},
        dispose() {}
      })
    }
  };
  uiSandbox.window = uiSandbox;
  uiSandbox.globalThis = uiSandbox;
  vm.createContext(uiSandbox);
  vm.runInContext(read('garage3d/audio-dyno.js'), uiSandbox);
  vm.runInContext(read('garage3d/garage3d-app.js'), uiSandbox);

  const ctrl = await uiSandbox.NaprawnikGarage3D.mount(mountRoot, encoded);
  byId.get('g3dBtnXRay').click();
  assert.equal(xrayToggled, true, 'Przycisk X-Ray musi przełączać tryb rentgenowski widoku 3D');
  byId.get('g3dBtnStart').click();
  byId.get('g3dBtnDynoPull').click();
  byId.get('g3dBtnAutoTune').click();
  const trapPreset = presets.find(b => b.dataset.preset === 'grenade');
  if (trapPreset) trapPreset.click();
  byId.get('g3dBtnRunDrag').click();
  await byId.get('g3dBtnCopyLink').click();
  await byId.get('g3dBtnExportPng').click();
  for (const eb of engineBtns) eb.click();
  ctrl.dispose();

  assert.equal(consoleErrors.length, 0, 'Moduł Garaż 3D nie może generować błędów w konsoli: ' + consoleErrors.join('; '));
  assert.ok(store.has('naprawnik_garage3d_v1'), 'Konfigurator musi automatycznie zapisywać projekt w localStorage (naprawnik_garage3d_v1)');
});




