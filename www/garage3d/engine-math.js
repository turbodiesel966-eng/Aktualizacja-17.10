/* NAPRAWNIK — GARAŻ 3D & HAMOWNIA 2T
 * FAZA 1: Silnik Matematyczny Fizyki 2T, Krzywe Hamowni, Aerodynamika Vmax, Kolor Świecy i System Awarii Live
 * 100% Offline, Vanilla JS (UMD: przeglądarka + Node.js).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const db = require('./db/engines-db.js');
    module.exports = factory(db);
    return;
  }
  const api = factory(root.NaprawnikGarageDB);
  if (root) {
    root.NaprawnikGarageMath = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (DB) {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // 1. TWARDA WALIDACJA MONTAŻU MECHANICZNEGO (Big Bore na seryjnych karterach / niezgodny skok wału)
  function validateMountCompatibility(rawSetup) {
    const eng = DB.getEnginePlatform(rawSetup && rawSetup.engineId);
    const crankcase = DB.getPartById(eng.id, 'crankcase', rawSetup && rawSetup.crankcase);
    const cylinder = DB.getPartById(eng.id, 'cylinder', rawSetup && rawSetup.cylinder);
    const crankshaft = DB.getPartById(eng.id, 'crankshaft', rawSetup && rawSetup.crankshaft);

    const reasons = [];
    if (cylinder && cylinder.requiresBigBoreCase && (!crankcase || !crankcase.allowsBigBore)) {
      reasons.push(
        `TWARDA BLOKADA MONTAŻU: Cylinder „${cylinder.name}” nie wejdzie w nierozwiercone kartery! Wybierz w Karterach: Rozwiert CNC + spawanie pod Big Bore.`
      );
    }
    if (crankshaft && crankshaft.requiresBigBoreCase && (!crankcase || !crankcase.allowsBigBore)) {
      reasons.push(
        `TWARDA BLOKADA MONTAŻU: Przeciwwagi wału „${crankshaft.name}” kolidują ze ścianką seryjnej skrzyni korbowej! Wymagany Rozwiert CNC karterów.`
      );
    }
    if (cylinder && crankshaft && Math.abs(cylinder.strokeReqMm - crankshaft.strokeMm) > 0.5) {
      reasons.push(
        `NIEZGODNY SKOK WAŁU: Cylinder wymaga skoku ${cylinder.strokeReqMm} mm, a wybrany wał ma skok ${crankshaft.strokeMm} mm!`
      );
    }

    return {
      canMount: reasons.length === 0,
      hardBlockReasons: reasons,
      hardBlockReason: reasons[0] || null
    };
  }

  // Wyznaczenie idealnej dyszy głównej dla danej konfiguracji (punkt „Kawa z mlekiem”)
  function computeIdealMainJet(parts) {
    const { crankcase, cylinder, exhaust, carburetor } = parts;
    const exhFlowBonus = Math.round((exhaust.powerMult - 1.0) * 28);
    const caseBonus = Math.round((crankcase.flowMult - 1.0) * 35);
    const carbScale = carburetor.sizeMm / Math.max(12, cylinder.optCarbMm);
    const cylJetShift = Math.round((cylinder.optJetDelta || 0) * clamp(1.05 - (carbScale - 1) * 0.35, 0.55, 1.25));
    return Math.round(clamp(carburetor.baseJet + cylJetShift * 0.45 + exhFlowBonus + caseBonus, 50, 178));
  }

  // Symulator koloru świecy zapłonowej (Plug Chop)
  function evaluateSparkPlug(mainJet, idealJet, carbSizeMm, cylMinCarbMm) {
    const undersizedCarbPenalty = carbSizeMm < cylMinCarbMm ? (cylMinCarbMm - carbSizeMm) * 0.032 : 0;
    const afrLoadRatio = (mainJet / Math.max(40, idealJet)) - undersizedCarbPenalty;

    if (afrLoadRatio < 0.87) {
      return {
        ratio: afrLoadRatio,
        status: 'very_lean',
        colorHex: '#f1f5f9',
        label: '⚪ BIAŁA / SZARA (Skrajnie ubogo — grozi zatarciem!)',
        isLeanDanger: true,
        isFourStroking: false,
        powerFactor: clamp(0.84 + (afrLoadRatio - 0.75) * 0.9, 0.68, 0.94)
      };
    }
    if (afrLoadRatio < 0.95) {
      return {
        ratio: afrLoadRatio,
        status: 'lean',
        colorHex: '#d6d3d1',
        label: '🔘 JASNOSZARA (Zbyt ubogo — wysoka temp. tłoka)',
        isLeanDanger: afrLoadRatio < 0.91,
        isFourStroking: false,
        powerFactor: 0.97
      };
    }
    if (afrLoadRatio <= 1.06) {
      return {
        ratio: afrLoadRatio,
        status: 'optimal',
        colorHex: '#b45309',
        label: '🟤 KAWA Z MLEKIEM (Idealny skład mieszanki 2T!)',
        isLeanDanger: false,
        isFourStroking: false,
        powerFactor: 1.00
      };
    }
    if (afrLoadRatio <= 1.15) {
      return {
        ratio: afrLoadRatio,
        status: 'rich',
        colorHex: '#57361a',
        label: '🟫 CIEMNOBRĄZOWA (Bezpiecznie / lekko bogato)',
        isLeanDanger: false,
        isFourStroking: false,
        powerFactor: 0.95
      };
    }
    return {
      ratio: afrLoadRatio,
      status: 'very_rich',
      colorHex: '#18181b',
      label: '⚫ CZARNA I MOKRA (Zalewa i 4-taktuje na górze!)',
      isLeanDanger: false,
      isFourStroking: true,
      powerFactor: clamp(0.88 - (afrLoadRatio - 1.15) * 0.75, 0.62, 0.88)
    };
  }

  // Obliczenie pełnej krzywej hamowni (KM i Nm) od 3000 do 15500 RPM
  function computeDynoCurve(eng, parts, tuning, plugEval) {
    const { crankcase, cylinder, exhaust, carburetor } = parts;
    const squishMm = Number(tuning.squishMm);

    // Dopasowanie rezonansu wydechu do optymalnych obrotów cylindra
    const rpmGap = Math.abs(exhaust.resPeakRpm - cylinder.optRpm);
    const resonanceSync = clamp(1.04 - (rpmGap / 4800) * 0.34, 0.66, 1.04);

    // Dopasowanie średnicy gardzieli gaźnika względem optymalnego gaźnika cylindra (cylinder.baseHp zakłada już optCarbMm!)
    let carbRelativeFactor = 1.0;
    if (carburetor.sizeMm < cylinder.optCarbMm) {
      const deficit = cylinder.optCarbMm - carburetor.sizeMm;
      carbRelativeFactor = clamp(1.0 - deficit * 0.026, 0.68, 1.0);
    } else {
      const excess = carburetor.sizeMm - cylinder.optCarbMm;
      carbRelativeFactor = clamp(1.0 + Math.min(excess, 4.5) * 0.018 - Math.max(0, excess - 6) * 0.02, 0.90, 1.09);
    }

    // Mnożnik karterów: cylindry Big Bore mają rozwiert CNC wliczony w swoje katalogowe baseHp, mniejsze zyskują na portingu
    const effectiveCaseMult = cylinder.requiresBigBoreCase
      ? 1.0 + Math.max(0, crankcase.flowMult - 1.13)
      : crankcase.flowMult;

    // Mnożnik wydechu znormalizowany względem klasy cylindra (baseHp cylindra wyczynowego zakłada już wydech rezonansowy!)
    const cylRefExhMult =
      cylinder.requiresBigBoreCase ? 1.24 :
      (cylinder.optRpm >= 12500 ? 1.18 :
      (cylinder.optRpm >= 10200 ? 1.08 :
      ((cylinder.optRpm >= 8700 || cylinder.cc > 110) ? 1.00 : 0.88)));
    const effectiveExhaustMult = clamp(exhaust.powerMult / cylRefExhMult, 0.58, 1.32);

    // Wpływ szczeliny Squish na turbulencję MSV i stopień sprężania
    const squishDiff = squishMm - cylinder.optSquishMm;
    let squishFactor = 1.0;
    if (squishDiff > 0) {
      squishFactor = clamp(1.0 - squishDiff * 0.14, 0.82, 1.0);
    } else {
      squishFactor = squishMm < 0.48 ? 0.91 : clamp(1.0 + Math.abs(squishDiff) * 0.05, 1.0, 1.03);
    }

    const targetPeakRpm = Math.round(cylinder.optRpm * 0.56 + exhaust.resPeakRpm * 0.44);
    const potentialPeakHp =
      cylinder.baseHp *
      effectiveCaseMult *
      effectiveExhaustMult *
      carbRelativeFactor *
      resonanceSync *
      squishFactor *
      plugEval.powerFactor;

    const points = [];
    let peakHp = 0;
    let peakHpRpm = targetPeakRpm;
    let peakNm = 0;
    let peakNmRpm = targetPeakRpm;

    for (let rpm = 3000; rpm <= 15500; rpm += 250) {
      // Kształt bazowy okien cylindra
      const cylSpread = rpm < targetPeakRpm ? 3100 : 1850;
      const zCyl = (rpm - targetPeakRpm) / cylSpread;
      const baseBell = Math.exp(-0.5 * zCyl * zCyl);

      // Podbicie fali zwrotnej dyfuzora 2T (pipe on-cam)
      const pipeWidth = Math.max(950, (exhaust.resMaxRpm - exhaust.resMinRpm) * 0.52);
      const zPipe = (rpm - exhaust.resPeakRpm) / pipeWidth;
      const pipeBoost = exhaust.visualStyle === 'box'
        ? (0.86 + 0.14 * Math.exp(-0.5 * zPipe * zPipe))
        : (0.64 + 0.39 * Math.exp(-0.5 * zPipe * zPipe));

      // Dziura na dole przy zbyt wyścigowym wydechu na małym cylindrze
      let lowEndBog = 1.0;
      if (exhaust.resMinRpm > cylinder.optRpm + 800 && rpm < exhaust.resMinRpm) {
        lowEndBog = 0.66;
      }

      // 4-taktowanie (przebogacenie) odcina górne obroty
      let fourStrokeCut = 1.0;
      if (plugEval.isFourStroking && rpm > targetPeakRpm * 0.86) {
        fourStrokeCut = clamp(1.0 - ((rpm - targetPeakRpm * 0.86) / 3500) * 0.42, 0.55, 1.0);
      }

      // Twardy spadek powyżej bezpiecznych obrotów przepływu okien
      let overRevDrop = 1.0;
      const hardCeiling = Math.max(targetPeakRpm + 1350, exhaust.resMaxRpm + 650);
      if (rpm > hardCeiling) {
        overRevDrop = Math.exp(-Math.pow((rpm - hardCeiling) / 1250, 2));
      }

      const hp = Math.max(0.35, potentialPeakHp * baseBell * pipeBoost * lowEndBog * fourStrokeCut * overRevDrop);
      // P[KM] = M[Nm] * RPM / 7023.5  =>  M[Nm] = P[KM] * 7023.5 / RPM
      const nm = (hp * 7023.5) / rpm;

      const roundedHp = Number(hp.toFixed(2));
      const roundedNm = Number(nm.toFixed(2));
      points.push({ rpm, hp: roundedHp, nm: roundedNm });

      if (roundedHp > peakHp) {
        peakHp = roundedHp;
        peakHpRpm = rpm;
      }
      if (roundedNm > peakNm) {
        peakNm = roundedNm;
        peakNmRpm = rpm;
      }
    }

    return {
      points,
      peakHp,
      peakHpRpm,
      peakNm,
      peakNmRpm,
      resonanceSync
    };
  }

  // Symulacja czasowa dynamiki pojazdu 1D (0–50 km/h, ET 200m, Vmax z oporem powietrza CdA + wagą kierowcy + limitem przełożeń CVT)
  function simulateRoadPerformance(eng, parts, tuning, dyno) {
    const { cvt, exhaust, cylinder } = parts;
    const riderKg = clamp(Number(tuning.riderKg) || 78, 45, 145);
    const totalMassKg = eng.scooterMassKg + riderKg;
    const rollerG = clamp(Number(tuning.rollerG) || cvt.optRollerG, 2.2, 16.0);

    // Optymalna waga rolek przesuwa się w dół dla wyżej kręcących wydechów
    const rpmShiftFactor = clamp((dyno.peakHpRpm - 7500) / 5500, -0.2, 1.1);
    const idealRollerG = Number(clamp(cvt.optRollerG - rpmShiftFactor * (eng.id === 'piaggio_bigblock_180' ? 1.8 : 0.95), 2.8, 14.5).toFixed(1));

    // Obroty pracy wariatora podczas przyspieszania (zależne od wagi rolek!)
    const rollerDelta = rollerG - idealRollerG;
    const cvtShiftRpm = clamp(
      dyno.peakHpRpm - rollerDelta * (eng.id === 'piaggio_bigblock_180' ? 390 : 680),
      4400,
      15000
    );

    // Helper: interpolacja mocy silnika (KM) dla dowolnego RPM
    function hpAtRpm(rpm) {
      const r = clamp(rpm, 3000, 15500);
      const idx = Math.min(dyno.points.length - 2, Math.max(0, Math.floor((r - 3000) / 250)));
      const p0 = dyno.points[idx];
      const p1 = dyno.points[idx + 1];
      const t = (r - p0.rpm) / 250;
      return p0.hp + (p1.hp - p0.hp) * t;
    }

    const effectiveFinalGear = eng.finalGearRatio / (cvt.gearScale || 1.0);
    // Prędkość [m/s] przy zadanym RPM i maksymalnym rozwarciu wariatora:
    // wheelRpm = engineRpm / (effectiveFinalGear / cvt.maxRatio * 2.15)
    // Ukalibrowany mnożnik przekładni pasowej: przy Minarelli stock_rest (maxRatio 1.38) i 8200 RPM -> ~47 km/h;
    // stock_open (maxRatio 2.18) i 8800 RPM -> ~76 km/h; Overrange +18% (maxRatio 2.72, gearScale 1.18) i 13500 RPM -> ~136 km/h!
    const maxCvtOverdrive = cvt.maxRatio / 1.88;
    const mpsPerRpmAtFullShift = (eng.wheelCircM * maxCvtOverdrive) / (effectiveFinalGear * 60);

    const rhoAir = 1.225;
    const g = 9.81;
    const crr = 0.017;
    const dt = 0.05;

    let v = 0; // m/s
    let dist = 0; // m
    let time0to50 = null;
    let time200m = null;
    let speedAt200mKmh = 0;
    let maxOperatingRpm = cvtShiftRpm;

    for (let t = 0; t <= 42.0; t += dt) {
      // Minimalne obroty wynikające z pełnego wyjścia paska na wariatorze (koniec przełożenia)
      const gearLockedRpm = v / Math.max(0.00001, mpsPerRpmAtFullShift);
      let currentRpm;
      if (t < 0.75) {
        // Faza zasprzęglania odśrodkowego ze startu
        const clutchEngage = cvt.id.includes('overrange') ? 6800 : (cvt.id.includes('multivar') || cvt.id.includes('hi_speed') ? 5400 : 4200);
        currentRpm = clutchEngage + (cvtShiftRpm - clutchEngage) * (t / 0.75);
      } else {
        currentRpm = Math.max(cvtShiftRpm, gearLockedRpm);
      }

      // Odcięcie obrotów przez koniec skali wydechu / blokadę wariatora
      const maxReachableRpm = cvt.hasWasher
        ? Math.min(cylinder.maxSafeRpm + 900, exhaust.resMaxRpm + 1700)
        : Math.min(15400, Math.max(dyno.peakHpRpm + 1650, exhaust.resMaxRpm + 1100));

      let enginePowerW = hpAtRpm(currentRpm) * 735.5 * cvt.efficiency;
      if (currentRpm >= maxReachableRpm) {
        enginePowerW *= 0.12; // ściana obrotów / koniec przełożenia
      }
      if (currentRpm > maxOperatingRpm) maxOperatingRpm = currentRpm;

      const vSafe = Math.max(1.4, v);
      const maxTireLaunchForce = totalMassKg * g * 0.68;
      const driveForce = Math.min(maxTireLaunchForce, enginePowerW / vSafe);
      const aeroDrag = 0.5 * rhoAir * eng.cdA * v * v;
      const rollingDrag = totalMassKg * g * crr;

      const accel = (driveForce - aeroDrag - rollingDrag) / totalMassKg;
      v = Math.max(0, v + accel * dt);
      dist += v * dt;

      const kmh = v * 3.6;
      if (time0to50 === null && kmh >= 50.0) {
        time0to50 = Number((t + dt).toFixed(2));
      }
      if (time200m === null && dist >= 200.0) {
        time200m = Number((t + dt).toFixed(2));
        speedAt200mKmh = Number(kmh.toFixed(1));
      }
    }

    const vmaxKmh = Number((v * 3.6).toFixed(1));
    const gearCeilingKmh = Number((mpsPerRpmAtFullShift * Math.min(15200, dyno.peakHpRpm + 1350) * 3.6).toFixed(1));
    const vmaxLimitedBy = cvt.hasWasher
      ? 'blokada wariatora (podkładka)'
      : (vmaxKmh >= gearCeilingKmh - 2.5 ? 'koniec przełożenia napędowego (RPM)' : 'opór powietrza CdA i moc silnika');

    return {
      vmaxKmh,
      time0to50Sec: time0to50, // null gdy zablokowany skuter nie osiąga 50 km/h!
      time200mSec: time200m || 18.5,
      speedAt200mKmh: speedAt200mKmh || vmaxKmh,
      idealRollerG,
      cvtShiftRpm: Math.round(cvtShiftRpm),
      maxOperatingRpm: Math.round(maxOperatingRpm),
      vmaxLimitedBy
    };
  }

  // Ocena ostrzeżeń przed startem oraz generowanie automatycznych podpowiedzi regulacji
  function buildWarningsAndAdvice(eng, parts, tuning, idealJet, plugEval, road, dyno) {
    const warnings = [];
    const advice = [];
    const { cylinder, crankshaft, exhaust, carburetor, cvt } = parts;
    const squishMm = Number(tuning.squishMm);
    const rollerG = Number(tuning.rollerG);
    const mainJet = Number(tuning.mainJet);

    // 1. Podpowiedzi regulacji (dysza, squish, rolki)
    if (Math.abs(mainJet - idealJet) >= 4) {
      if (mainJet < idealJet) {
        advice.push(`Dysza główna za mała (${mainJet}) — zwiększ w okolice #${idealJet}, aby uzyskać kolor świecy „kawa z mlekiem” i schłodzić denko tłoka.`);
      } else {
        advice.push(`Dysza główna za duża (${mainJet}) — zmniejsz w okolice #${idealJet}, aby wyeliminować przerywanie (4-taktowanie) na wysokich obrotach.`);
      }
    } else {
      advice.push(`Dysza główna #${mainJet} dobrana w punkt (świeca: kawa z mlekiem).`);
    }

    if (Math.abs(squishMm - cylinder.optSquishMm) >= 0.12) {
      advice.push(`Optymalny squish dla tego cylindra to ~${cylinder.optSquishMm.toFixed(2)} mm (obecnie ${squishMm.toFixed(2)} mm — skoryguj grubością uszczelki pod cylindrem).`);
    }

    if (Math.abs(rollerG - road.idealRollerG) >= 0.6) {
      if (rollerG > road.idealRollerG) {
        advice.push(`Rolki ${rollerG.toFixed(1)} g są za ciężkie (wariator trzyma ${road.cvtShiftRpm} RPM pod pasmem mocy ${dyno.peakHpRpm} RPM) — załóż lżejsze ~${road.idealRollerG} g dla lepszego startu 0–50 km/h.`);
      } else {
        advice.push(`Rolki ${rollerG.toFixed(1)} g są za lekkie (silnik przekręca ${road.cvtShiftRpm} RPM) — dociąż wariator do ~${road.idealRollerG} g.`);
      }
    } else {
      advice.push(`Waga rolek (${rollerG.toFixed(1)} g) trafia idealnie w szczyt mocy (${dyno.peakHpRpm} RPM).`);
    }

    // 2. Ostrzeżenia warsztatowe (NIE blokują przycisku „Odpal mimo to”!)
    if (squishMm < 0.50) {
      warnings.push({
        severity: 'critical',
        code: 'WARN_SQUISH_COLLISION',
        text: `Krytycznie mały squish (${squishMm.toFixed(2)} mm < 0.50 mm)! Spalanie stukowe i uderzenie rozszerzającego się tłoka o głowicę wypali dziurę w tłoku!`
      });
    }
    if (carburetor.sizeMm < cylinder.minCarbMm) {
      warnings.push({
        severity: 'critical',
        code: 'WARN_CARB_TOO_SMALL',
        text: `Gaźnik ${carburetor.sizeMm} mm jest za mały do cylindra ${Math.round(cylinder.cc)} cm³ (wymagane min. ${cylinder.minCarbMm} mm)! Brak chłodzenia wewnętrznego zatrze tłok pod obciążeniem.`
      });
    }
    if (plugEval.isLeanDanger) {
      warnings.push({
        severity: 'critical',
        code: 'WARN_LEAN_MIXTURE',
        text: `Zbyt uboga mieszanka (świeca biała/jasnoszara, dysza #${mainJet} vs zalecana #${idealJet}) — wysokie ryzyko spuchnięcia tłoka!`
      });
    }
    if (dyno.peakHp > crankshaft.maxHp * 1.08 || dyno.peakHpRpm > crankshaft.maxRpm + 400) {
      warnings.push({
        severity: 'critical',
        code: 'WARN_CRANK_OVERLOAD',
        text: `Setup generuje ${dyno.peakHp.toFixed(1)} KM @ ${dyno.peakHpRpm} RPM, co przekracza wytrzymałość wału (${crankshaft.maxHp} KM / ${crankshaft.maxRpm} RPM)! Grozi zmieleniem korbowodu.`
      });
    }
    if (dyno.peakHp > cvt.maxHp * 1.10) {
      warnings.push({
        severity: 'high',
        code: 'WARN_CVT_OVERLOAD',
        text: `Moc ${dyno.peakHp.toFixed(1)} KM przekracza limit paska/napędu (${cvt.maxHp} KM) — ryzyko zerwania paska CVT!`
      });
    }
    if (cvt.id.includes('stock') && !cvt.hasWasher && (road.cvtShiftRpm > cvt.maxRpm + 300 || rollerG < cvt.optRollerG - 1.6)) {
      warnings.push({
        severity: 'high',
        code: 'WARN_CLUTCH_SLIP',
        text: `Seryjne sprzęgło i dzwon pracują w ciągłym uślizgu powyżej ${cvt.maxRpm} RPM — grozi spaleniem dzwonu sprzęgła!`
      });
    }
    if (cvt.hasWasher && (cylinder.cc > 55 || exhaust.visualStyle !== 'box')) {
      warnings.push({
        severity: 'high',
        code: 'WARN_WASHER_LEFT_IN',
        text: `Założyłeś tuningowy cylinder/wydech, ale zostawiłeś podkładkę blokującą na wariatorze! Silnik będzie wył bez wzrostu Vmax.`
      });
    }

    return { warnings, advice };
  }

  // Główna funkcja symulacji kompletnego projektu 2T
  function simulateSetup(rawSetup) {
    const eng = DB.getEnginePlatform(rawSetup && rawSetup.engineId);
    const setup = Object.assign({}, eng.stockDefaults, rawSetup || {}, { engineId: eng.id });

    const mountCheck = validateMountCompatibility(setup);
    const parts = {
      crankcase: DB.getPartById(eng.id, 'crankcase', setup.crankcase),
      cylinder: DB.getPartById(eng.id, 'cylinder', setup.cylinder),
      crankshaft: DB.getPartById(eng.id, 'crankshaft', setup.crankshaft),
      exhaust: DB.getPartById(eng.id, 'exhaust', setup.exhaust),
      carburetor: DB.getPartById(eng.id, 'carburetor', setup.carburetor),
      cvt: DB.getPartById(eng.id, 'cvt', setup.cvt)
    };

    const tuning = {
      mainJet: clamp(Number(setup.mainJet) || parts.carburetor.baseJet, 48, 185),
      squishMm: clamp(Number(setup.squishMm) || parts.cylinder.optSquishMm, 0.30, 2.00),
      rollerG: clamp(Number(setup.rollerG) || parts.cvt.optRollerG, 2.2, 16.0),
      riderKg: clamp(Number(setup.riderKg) || 78, 45, 145)
    };

    // Budżetownik: suma cen wszystkich wybranych części + obróbki karterów
    const totalCostPln =
      (parts.crankcase.price || 0) +
      (parts.cylinder.price || 0) +
      (parts.crankshaft.price || 0) +
      (parts.exhaust.price || 0) +
      (parts.carburetor.price || 0) +
      (parts.cvt.price || 0);

    // Symulacja bazowej serii OEM (do wykresu „Przed i Po” oraz Dragu 200m)
    const stockParts = {
      crankcase: DB.getPartById(eng.id, 'crankcase', eng.stockDefaults.crankcase),
      cylinder: DB.getPartById(eng.id, 'cylinder', eng.stockDefaults.cylinder),
      crankshaft: DB.getPartById(eng.id, 'crankshaft', eng.stockDefaults.crankshaft),
      exhaust: DB.getPartById(eng.id, 'exhaust', eng.stockDefaults.exhaust),
      carburetor: DB.getPartById(eng.id, 'carburetor', eng.stockDefaults.carburetor),
      cvt: DB.getPartById(eng.id, 'cvt', eng.stockDefaults.cvt)
    };
    const stockIdealJet = computeIdealMainJet(stockParts);
    const stockPlug = evaluateSparkPlug(eng.stockDefaults.mainJet, stockIdealJet, stockParts.carburetor.sizeMm, stockParts.cylinder.minCarbMm);
    const stockDyno = computeDynoCurve(eng, stockParts, eng.stockDefaults, stockPlug);
    const stockRoad = simulateRoadPerformance(eng, stockParts, eng.stockDefaults, stockDyno);

    const idealJet = computeIdealMainJet(parts);
    const plug = evaluateSparkPlug(tuning.mainJet, idealJet, parts.carburetor.sizeMm, parts.cylinder.minCarbMm);
    const dyno = computeDynoCurve(eng, parts, tuning, plug);
    const road = simulateRoadPerformance(eng, parts, tuning, dyno);

    // Realistyczne spalanie 2T [l / 100 km]: rośnie z gardzielą gaźnika, mocą i przebogaceniem dyszy
    const richFuelPenalty = plug.ratio > 1.05 ? (plug.ratio - 1.0) * 2.4 : 0;
    const fuelL100km = Number(
      clamp(
        2.35 + (parts.carburetor.sizeMm - 12) * 0.16 + dyno.peakHp * 0.155 + richFuelPenalty,
        2.4,
        11.8
      ).toFixed(1)
    );

    const { warnings, advice } = buildWarningsAndAdvice(eng, parts, tuning, idealJet, plug, road, dyno);

    return {
      engine: eng,
      setup: Object.assign({}, setup, tuning),
      parts,
      mountCheck,
      canStartWithWarnings: mountCheck.canMount, // Ostrzeżenia NIGDY nie blokują odpalenia!
      idealJet,
      sparkPlug: plug,
      dyno,
      stockBaseline: {
        dyno: stockDyno,
        road: stockRoad
      },
      vmaxKmh: road.vmaxKmh,
      time0to50Sec: road.time0to50Sec,
      time200mSec: road.time200mSec,
      speedAt200mKmh: road.speedAt200mKmh,
      idealRollerG: road.idealRollerG,
      cvtShiftRpm: road.cvtShiftRpm,
      vmaxLimitedBy: road.vmaxLimitedBy,
      fuelL100km,
      totalCostPln,
      warnings,
      tuningAdvice: advice
    };
  }

  // SYSTEM AWARII I ZUŻYCIA (LIVE) — wywoływany w trakcie trzymania pełnego gazu na hamowni / manetce / Dragu 200m
  // Zwraca pierwszą awarię, której próg wytrzymałości czasowej `triggerAfterSec` został przekroczony, wraz z Raportem Strat.
  function evaluateLiveFailure(simResult, fullThrottleSec) {
    if (!simResult || !simResult.mountCheck || !simResult.mountCheck.canMount) {
      return { failed: false, potentialFailures: [] };
    }

    const { parts, setup, sparkPlug, dyno, cvtShiftRpm } = simResult;
    const { cylinder, crankshaft, carburetor, cvt } = parts;
    const candidates = [];

    // 1. Wypalenie dziury w tłoku / uderzenie o głowicę (Squish < 0.50 mm)
    if (setup.squishMm < 0.50) {
      const sec = clamp(1.2 + (setup.squishMm - 0.30) * 5.5, 1.1, 2.5);
      const pistonCost = cylinder.cc > 100 ? 460 : (cylinder.price > 1200 ? 420 : 240);
      const headCost = cylinder.price > 1000 ? 290 : 140;
      candidates.push({
        code: 'PISTON_HOLE_SQUISH',
        triggerAfterSec: sec,
        damagedPart3D: 'cylinder',
        title: '💥 WYPALONA DZIURA W DENKU TŁOKA (Detonacja / Kolizja Squish!)',
        mechanism: `Szczelina squish ${setup.squishMm.toFixed(2)} mm była poniżej granicy rozszerzalności cieplnej korbowodu (0.50 mm). Wybuchowe spalanie stukowe i uderzanie denka tłoka o głowicę przebiło tłok na wylot!`,
        casualties: [
          `Tłok kuty/odlewany z pierścieniem i zabezpieczeniami (${pistonCost} PLN)`,
          `Planowanie / wkładka komory spalania głowicy + komplet uszczelek (${headCost} PLN)`
        ],
        repairCostPln: pistonCost + headCost
      });
    }

    // 2. Spuchnięcie i zatarcie tłoka (cylinder >= 68cc na gaźniku 12mm LUB biała świeca / skrajnie mała dysza)
    const tinyCarbOn70 = carburetor.sizeMm < cylinder.minCarbMm;
    if (tinyCarbOn70 || sparkPlug.isLeanDanger) {
      const fragility = cylinder.thermalFragility || 1.0;
      const baseSec = tinyCarbOn70 && sparkPlug.isLeanDanger ? 1.8 : (tinyCarbOn70 ? 2.6 : 3.1);
      const sec = Number(clamp(baseSec / fragility, 1.5, 3.8).toFixed(2));
      const kitRepairCost = cylinder.visualTier === 'budget'
        ? 189
        : (cylinder.price > 1300 ? 920 : Math.max(320, Math.round(cylinder.price * 0.55)));
      candidates.push({
        code: 'PISTON_SEIZURE_LEAN',
        triggerAfterSec: sec,
        damagedPart3D: 'cylinder',
        title: '🔥 ZATARCIE TŁOKA NA DĘBOWO (Spuchnięcie od ubogiej mieszanki!)',
        mechanism: tinyCarbOn70
          ? `Cylinder ${Math.round(cylinder.cc)} cm³ połączony z maleńkim gaźnikiem ${carburetor.sizeMm} mm stracił wewnętrzne chłodzenie ładunkiem paliwowo-olejowym. Tłok spuchł przy oknie wydechowym i stanął w tulei!`
          : `Zbyt mała dysza główna (#${setup.mainJet} przy zalecanej #${simResult.idealJet}, biała świeca) rozgrzała denko tłoka powyżej 320°C i zerwała film olejowy 2T!`,
        casualties: [
          cylinder.price > 700
            ? `Regeneracja/honowanie Nicasilu + nowy selekcjonowany tłok (${kitRepairCost} PLN)`
            : `Nowy zestaw naprawczy cylindra z tłokiem i uszczelkami (${kitRepairCost} PLN)`,
          `Czyszczenie skrzyni korbowej z opiłków aluminium (120 PLN)`
        ],
        repairCostPln: kitRepairCost + 120
      });
    }

    // 3. Wybuch wału korbowego / zmielone łożysko stopy korbowodu (markowy 70cc+ na seryjnym wale)
    if (dyno.peakHp > crankshaft.maxHp * 1.14 || dyno.peakHpRpm > crankshaft.maxRpm + 750) {
      const overload = Math.max(dyno.peakHp / crankshaft.maxHp, dyno.peakHpRpm / crankshaft.maxRpm);
      const sec = Number(clamp(3.6 - (overload - 1.1) * 3.2, 1.7, 3.6).toFixed(2));
      const newCrankCost = simResult.engine.id === 'piaggio_bigblock_180' ? 990 : 540;
      const laborAndBearings = 420;
      candidates.push({
        code: 'CRANKSHAFT_EXPLOSION',
        triggerAfterSec: sec,
        damagedPart3D: 'crankshaft',
        title: '💣 WYBUCH WAŁU KORBOWEGO (Zmielony koszyk igiełkowy korbowodu!)',
        mechanism: `Wał „${crankshaft.name}” (limit ${crankshaft.maxHp} KM / ${crankshaft.maxRpm} RPM) nie wytrzymał obciążenia ${dyno.peakHp.toFixed(1)} KM @ ${dyno.peakHpRpm} RPM. Pękł koszyk dolnego łożyska stopy korbowodu, blokując obrót wału!`,
        casualties: [
          `Wzmocniony wał korbowy pełne przeciwwagi (${newCrankCost} PLN)`,
          `Komplet łożysk wału SKF C4 + uszczelniacze FKM + rozpołowienie karterów (${laborAndBearings} PLN)`
        ],
        repairCostPln: newCrankCost + laborAndBearings
      });
    }

    // 4. Zerwanie paska napędowego CVT (moc > limitu seryjnego napędu)
    if (dyno.peakHp > cvt.maxHp * 1.16) {
      const sec = Number(clamp(3.9 - ((dyno.peakHp / cvt.maxHp) - 1.15) * 2.8, 2.0, 3.9).toFixed(2));
      const beltKitCost = simResult.engine.id === 'piaggio_bigblock_180' ? 390 : 260;
      candidates.push({
        code: 'CVT_BELT_SNAP',
        triggerAfterSec: sec,
        damagedPart3D: 'cvt',
        title: '⛓️ ZERWANY PASEK NAPĘDOWY CVT (Zmielony pod pokrywą przekładni!)',
        mechanism: `Moment obrotowy (${dyno.peakNm.toFixed(1)} Nm / ${dyno.peakHp.toFixed(1)} KM) rozerwał kord w napędzie „${cvt.name}” (limit ${cvt.maxHp} KM). Nitki paska owinęły się wokół tulei wariatora i wałka sprzęgła!`,
        casualties: [
          `Wzmacniany pasek napędowy X-Kevlar / Aramid (${beltKitCost} PLN)`,
          `Nowe ślizgi wariatora i czyszczenie przekładni z resztek gumy (75 PLN)`
        ],
        repairCostPln: beltKitCost + 75
      });
    }

    // 5. Spalenie dzwonu i okładzin sprzęgła (zbyt lekkie rolki / zbyt wysokie RPM na seryjnym sprzęgle)
    if (cvt.id.includes('stock') && !cvt.hasWasher && (cvtShiftRpm > cvt.maxRpm + 450 || setup.rollerG < cvt.optRollerG - 1.9)) {
      const sec = 3.4;
      candidates.push({
        code: 'CLUTCH_BELL_BURN',
        triggerAfterSec: sec,
        damagedPart3D: 'cvt',
        title: '🟣 SPALONY DZWON I SPRZĘGŁO (Fioletowa stal i zeszklone okładziny!)',
        mechanism: `Zbyt lekkie rolki (${setup.rollerG.toFixed(1)} g) wymusiły ciągły poślizg seryjnego sprzęgła przy ${cvtShiftRpm} RPM. Dzwon rozgrzał się do fioletowego koloru i uległ zwichrowaniu!`,
        casualties: [
          `Sportowe sprzęgło 3-szczękowe regulowane (279 PLN)`,
          `Wentylowany dzwon sprzęgła CNC (179 PLN)`
        ],
        repairCostPln: 458
      });
    }

    candidates.sort((a, b) => a.triggerAfterSec - b.triggerAfterSec);
    const active = candidates.find((c) => Number(fullThrottleSec) >= c.triggerAfterSec) || null;

    return {
      failed: Boolean(active),
      failure: active,
      potentialFailures: candidates
    };
  }

  return Object.freeze({
    validateMountCompatibility,
    computeIdealMainJet,
    evaluateSparkPlug,
    simulateSetup,
    evaluateLiveFailure
  });
});
