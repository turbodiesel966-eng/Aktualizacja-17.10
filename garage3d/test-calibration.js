#!/usr/bin/env node
/* NAPRAWNIK — GARAŻ 3D & HAMOWNIA 2T
 * FAZA 1: Skrypt testów kalibracyjnych fizyki 2T i awarii (12 scenariuszy warsztatowych)
 * Uruchomienie: node garage3d/test-calibration.js
 */
'use strict';

const assert = require('node:assert/strict');
const DB = require('./db/engines-db.js');
const Math2T = require('./engine-math.js');

const scenarios = [];
function scenario(name, fn) {
  scenarios.push({ name, fn });
}

// 1. Seryjny zablokowany Yamaha Aerox 50 (Minarelli Horizontal LC)
scenario('1. Seryjny zablokowany Aerox 50 LC: ~3.6–5.0 KM i Vmax zablokowany w okolicach 44–51 km/h', () => {
  const setup = DB.createStockSetup('minarelli_horiz_lc');
  const res = Math2T.simulateSetup(setup);
  assert.equal(res.mountCheck.canMount, true);
  assert.ok(res.dyno.peakHp >= 3.2 && res.dyno.peakHp <= 5.2, `Nieoczekiwana moc serii zablokowanej: ${res.dyno.peakHp} KM`);
  assert.ok(res.vmaxKmh >= 42 && res.vmaxKmh <= 52, `Nieoczekiwany Vmax na blokadzie: ${res.vmaxKmh} km/h`);
  assert.equal(res.totalCostPln, 0);
});

// 2. Odblokowany Aerox 50 + Yasuni Z + Dellorto 17.5
scenario('2. Odblokowany Aerox 50 + Yasuni Z + 17.5mm: ~6.0–8.2 KM i realny Vmax ~74–86 km/h', () => {
  const setup = Object.assign(DB.createStockSetup('minarelli_horiz_lc'), {
    exhaust: 'mh_exh_yasuni_z',
    carburetor: 'mh_carb_175',
    cvt: 'mh_cvt_stock_open',
    mainJet: 86,
    rollerG: 5.2
  });
  const res = Math2T.simulateSetup(setup);
  assert.ok(res.dyno.peakHp >= 5.5 && res.dyno.peakHp <= 8.5, `Moc: ${res.dyno.peakHp} KM`);
  assert.ok(res.vmaxKmh >= 72 && res.vmaxKmh <= 88, `Vmax: ${res.vmaxKmh} km/h`);
  assert.ok(res.time0to50Sec !== null && res.time0to50Sec < 7.5, `0-50 km/h: ${res.time0to50Sec}s`);
});

// 3. Uliczny klasyk DR Evolution 70 + Yasuni R + Multivar + Top Racing NG
scenario('3. Uliczny DR Evolution 70cc + Yasuni R + Multivar: 10.5–14.0 KM, kawa z mlekiem, brak awarii na WOT', () => {
  const base = Object.assign(DB.createStockSetup('minarelli_horiz_lc'), {
    crankcase: 'mh_case_porting',
    cylinder: 'mh_cyl_dr70',
    crankshaft: 'mh_crank_top_ng',
    exhaust: 'mh_exh_yasuni_r',
    carburetor: 'mh_carb_175',
    cvt: 'mh_cvt_multivar',
    squishMm: 0.88,
    rollerG: 4.7
  });
  const pre = Math2T.simulateSetup(base);
  base.mainJet = pre.idealJet;
  const res = Math2T.simulateSetup(base);
  assert.equal(res.sparkPlug.status, 'optimal');
  assert.ok(res.dyno.peakHp >= 10.5 && res.dyno.peakHp <= 14.5, `Moc DR70: ${res.dyno.peakHp} KM`);
  assert.ok(res.vmaxKmh >= 92 && res.vmaxKmh <= 112, `Vmax DR70: ${res.vmaxKmh} km/h`);
  const failCheck = Math2T.evaluateLiveFailure(res, 10.0);
  assert.equal(failCheck.failed, false, 'Poprawnie złożony DR70 nie powinien ulec awarii');
});

// 4. Twarda blokada montażu Big Bore 2Fast 86cc na seryjnych karterach
scenario('4. Twarda blokada montażu 2Fast 86cc Big Bore na nierozwierconych karterach', () => {
  const badMount = Object.assign(DB.createStockSetup('minarelli_horiz_lc'), {
    crankcase: 'mh_case_stock',
    cylinder: 'mh_cyl_2fast86',
    crankshaft: 'mh_crank_2fast_44'
  });
  const res = Math2T.simulateSetup(badMount);
  assert.equal(res.mountCheck.canMount, false);
  assert.match(res.mountCheck.hardBlockReason, /TWARDA BLOKADA MONTAŻU/);
});

// 5. Pełny projekt Hyper-Racing 2Fast 86cc po rozwiercie CNC karterów
scenario('5. Pełny 2Fast 86cc Big Bore + Roost + PWK 28 + Overrange: 24–33 KM i Vmax > 122 km/h', () => {
  const hyper = {
    engineId: 'minarelli_horiz_lc',
    crankcase: 'mh_case_bigbore_cnc',
    cylinder: 'mh_cyl_2fast86',
    crankshaft: 'mh_crank_2fast_44',
    exhaust: 'mh_exh_roost_86',
    carburetor: 'mh_carb_28_pwk',
    cvt: 'mh_cvt_overrange',
    mainJet: 150,
    squishMm: 0.56,
    rollerG: 3.5,
    riderKg: 75
  };
  hyper.mainJet = Math2T.simulateSetup(hyper).idealJet;
  const res = Math2T.simulateSetup(hyper);
  assert.equal(res.mountCheck.canMount, true);
  assert.ok(res.dyno.peakHp >= 23.5 && res.dyno.peakHp <= 34.5, `Moc 2Fast 86: ${res.dyno.peakHp} KM`);
  assert.ok(res.vmaxKmh >= 122, `Vmax 2Fast 86: ${res.vmaxKmh} km/h`);
  assert.ok(res.totalCostPln > 7000, `Budżetownik 2Fast 86: ${res.totalCostPln} PLN`);
});

// 6. Awaria: Chińskie 70cc + seryjny gaźnik 12mm -> ostrzeżenie NIE blokuje startu, ale zaciera tłok w teście!
scenario('6. Awaria Live: 70cc na gaźniku 12mm pozwala kliknąć „Odpal mimo to”, po czym zaciera tłok i generuje Raport Strat', () => {
  const setup = Object.assign(DB.createStockSetup('peugeot_50_lc'), {
    cylinder: 'peu_cyl_naraku70',
    carburetor: 'peu_carb_gurtner12',
    cvt: 'peu_cvt_stock_open',
    mainJet: 58
  });
  const res = Math2T.simulateSetup(setup);
  assert.equal(res.canStartWithWarnings, true, 'Ostrzeżenie nie może blokować przycisku Odpal mimo to!');
  assert.ok(res.warnings.some((w) => w.code === 'WARN_CARB_TOO_SMALL'));
  const live = Math2T.evaluateLiveFailure(res, 4.5);
  assert.equal(live.failed, true);
  assert.equal(live.failure.code, 'PISTON_SEIZURE_LEAN');
  assert.equal(live.failure.damagedPart3D, 'cylinder');
  assert.ok(live.failure.repairCostPln >= 250);
});

// 7. Awaria: Squish < 0.50 mm -> wypalenie dziury w tłoku
scenario('7. Awaria Live: Squish 0.38 mm wypala dziurę w denku tłoka i wycenia naprawę', () => {
  const setup = Object.assign(DB.createStockSetup('piaggio_hiper2_lc'), {
    cylinder: 'pg_cyl_dueplus',
    crankshaft: 'pg_crank_jasil',
    exhaust: 'pg_exh_yasuni_r',
    carburetor: 'pg_carb_21_phbg',
    cvt: 'pg_cvt_hi_speed',
    mainJet: 104,
    squishMm: 0.38
  });
  const res = Math2T.simulateSetup(setup);
  const live = Math2T.evaluateLiveFailure(res, 3.0);
  assert.equal(live.failed, true);
  assert.equal(live.failure.code, 'PISTON_HOLE_SQUISH');
  assert.equal(live.failure.damagedPart3D, 'cylinder');
});

// 8. Awaria: Markowy High-End Malossi MHR Team 70cc na seryjnym wale -> wybuch wału korbowego
scenario('8. Awaria Live: Malossi MHR Team 70cc na seryjnym wale powoduje wybuch korbowodu', () => {
  const setup = {
    engineId: 'minarelli_horiz_lc',
    crankcase: 'mh_case_porting',
    cylinder: 'mh_cyl_mhr_team',
    crankshaft: 'mh_crank_stock', // seryjny wał!
    exhaust: 'mh_exh_yasuni_c16',
    carburetor: 'mh_carb_24_pwk',
    cvt: 'mh_cvt_overrange',
    mainJet: 126,
    squishMm: 0.58,
    rollerG: 3.7,
    riderKg: 78
  };
  setup.mainJet = Math2T.simulateSetup(setup).idealJet;
  const res = Math2T.simulateSetup(setup);
  const live = Math2T.evaluateLiveFailure(res, 4.0);
  assert.equal(live.failed, true);
  assert.equal(live.failure.code, 'CRANKSHAFT_EXPLOSION');
  assert.equal(live.failure.damagedPart3D, 'crankshaft');
});

// 9. Awaria: Mocny 70cc + wzmocniony wał, ale seryjny pasek CVT -> zerwanie paska
scenario('9. Awaria Live: Stage6 Sport Pro 70cc na wzmocnionym wale i seryjnym napędzie zrywa pasek CVT', () => {
  const setup = {
    engineId: 'minarelli_horiz_lc',
    crankcase: 'mh_case_porting',
    cylinder: 'mh_cyl_s6_sportpro',
    crankshaft: 'mh_crank_s6_hpc',
    exhaust: 'mh_exh_yasuni_r',
    carburetor: 'mh_carb_21',
    cvt: 'mh_cvt_stock_open', // seryjny pasek (limit 9.5 KM)!
    mainJet: 106,
    squishMm: 0.68,
    rollerG: 5.2,
    riderKg: 78
  };
  setup.mainJet = Math2T.simulateSetup(setup).idealJet;
  const res = Math2T.simulateSetup(setup);
  const live = Math2T.evaluateLiveFailure(res, 4.2);
  assert.equal(live.failed, true);
  assert.equal(live.failure.code, 'CVT_BELT_SNAP');
  assert.equal(live.failure.damagedPart3D, 'cvt');
});

// 10. Awaria: Spalony dzwon sprzęgła przy ekstremalnie lekkich rolkach na seryjnym sprzęgle
scenario('10. Awaria Live: Zbyt lekkie rolki (2.8g) na seryjnym sprzęgle palą dzwon na fioletowo', () => {
  const setup = Object.assign(DB.createStockSetup('piaggio_hiper2_lc'), {
    exhaust: 'pg_exh_sp3',
    carburetor: 'pg_carb_175_open',
    cvt: 'pg_cvt_stock_open',
    mainJet: 74,
    rollerG: 2.8
  });
  const res = Math2T.simulateSetup(setup);
  const live = Math2T.evaluateLiveFailure(res, 4.0);
  assert.equal(live.failed, true);
  assert.equal(live.failure.code, 'CLUTCH_BELL_BURN');
});

// 11. Symulator koloru świecy i 4-taktowania przy za dużej dyszy głównej
scenario('11. Za duża dysza główna powoduje czarną mokrą świecę, 4-taktowanie i wzrost spalania', () => {
  const clean = DB.createStockSetup('minarelli_horiz_lc');
  const resOpt = Math2T.simulateSetup(clean);
  const resRich = Math2T.simulateSetup(Object.assign({}, clean, { mainJet: resOpt.idealJet + 26 }));
  assert.equal(resRich.sparkPlug.status, 'very_rich');
  assert.equal(resRich.sparkPlug.isFourStroking, true);
  assert.ok(resRich.fuelL100km > resOpt.fuelL100km);
});

// 12. Piaggio Big Block Gilera Runner 180 FXR -> Malossi 172 + PM59 + PHBL 25 + Multivar Maxi
scenario('12. Gilera Runner 180 Big Block: Seria ~18–20 KM vs Malossi 172 + PM59 ~24–29 KM i Vmax > 130 km/h', () => {
  const stock180 = Math2T.simulateSetup(DB.createStockSetup('piaggio_bigblock_180'));
  assert.ok(stock180.dyno.peakHp >= 17.0 && stock180.dyno.peakHp <= 21.0, `Runner 180 seria: ${stock180.dyno.peakHp} KM`);

  const tuned172 = {
    engineId: 'piaggio_bigblock_180',
    crankcase: 'bb_case_porting',
    cylinder: 'bb_cyl_malossi172',
    crankshaft: 'bb_crank_bgm52',
    exhaust: 'bb_exh_pm59',
    carburetor: 'bb_carb_phbl25',
    cvt: 'bb_cvt_multivar_maxi',
    mainJet: 118,
    squishMm: 1.05,
    rollerG: 10.2,
    riderKg: 78
  };
  tuned172.mainJet = Math2T.simulateSetup(tuned172).idealJet;
  const res172 = Math2T.simulateSetup(tuned172);
  assert.ok(res172.dyno.peakHp >= 23.5 && res172.dyno.peakHp <= 30.5, `Malossi 172 + PM59: ${res172.dyno.peakHp} KM`);
  assert.ok(res172.vmaxKmh >= 128, `Malossi 172 Vmax: ${res172.vmaxKmh} km/h`);
});

let passed = 0;
console.log('=== NAPRAWNIK GARAŻ 3D & HAMOWNIA 2T — TESTY KALIBRACYJNE ===');
for (const s of scenarios) {
  try {
    s.fn();
    passed++;
    console.log(`✔ PASS: ${s.name}`);
  } catch (err) {
    console.error(`✖ FAIL: ${s.name}\n  -> ${err.message}`);
    process.exitCode = 1;
  }
}
console.log(`=== WYNIK KALIBRACJI: ${passed}/${scenarios.length} PASS ===`);

