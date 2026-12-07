/* NAPRAWNIK — GARAŻ 3D & HAMOWNIA 2T
 * FAZA 3: Kontroler UI, Manetka Live, Wirtualny Drag 200m, Kodowanie URL (?g3d=...) i Eksport Karty Projektu PNG
 * 100% Offline, Vanilla JS (ES6+), Mobile-First.
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'naprawnik_garage3d_v1';
  let activeController = null;

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // ===========================================================================
  // 1. KOMPAKTOWY KODEK LINKU URL SETUPU (?g3d=mh.2.7.3.5.5.3.136.56.35)
  // ===========================================================================
  function encodeSetupCode(setup, DB) {
    const eng = DB.getEnginePlatform(setup.engineId);
    const idxOf = (cat, id) => Math.max(0, (eng.parts[cat] || []).findIndex((p) => p.id === id));
    const tokens = [
      eng.shortCode,
      idxOf('crankcase', setup.crankcase),
      idxOf('cylinder', setup.cylinder),
      idxOf('crankshaft', setup.crankshaft),
      idxOf('exhaust', setup.exhaust),
      idxOf('carburetor', setup.carburetor),
      idxOf('cvt', setup.cvt),
      Math.round(Number(setup.mainJet) || 70),
      Math.round((Number(setup.squishMm) || 0.9) * 100),
      Math.round((Number(setup.rollerG) || 5.5) * 10)
    ];
    return tokens.join('.');
  }

  function decodeSetupCode(rawCode, DB) {
    if (!rawCode || typeof rawCode !== 'string') return null;
    let code = rawCode.trim();
    // Pozwól wkleić cały URL albo sam kod ?g3d=...
    if (code.includes('g3d=')) {
      try {
        const u = new URL(code, 'https://naprawnik.local/');
        code = u.searchParams.get('g3d') || code;
      } catch (_) {
        const m = code.match(/[?&]g3d=([^&#\s]+)/);
        if (m) code = decodeURIComponent(m[1]);
      }
    }
    const parts = code.split('.');
    if (parts.length < 10) return null;

    const engEntry = Object.values(DB.ENGINES_DB).find((e) => e.shortCode === parts[0]);
    if (!engEntry) return null;

    const pickId = (cat, rawIdx) => {
      const arr = engEntry.parts[cat] || [];
      const i = Math.max(0, Math.min(arr.length - 1, Number(rawIdx) || 0));
      return arr[i] ? arr[i].id : engEntry.stockDefaults[cat];
    };

    return {
      engineId: engEntry.id,
      crankcase: pickId('crankcase', parts[1]),
      cylinder: pickId('cylinder', parts[2]),
      crankshaft: pickId('crankshaft', parts[3]),
      exhaust: pickId('exhaust', parts[4]),
      carburetor: pickId('carburetor', parts[5]),
      cvt: pickId('cvt', parts[6]),
      mainJet: Math.max(48, Math.min(185, Number(parts[7]) || engEntry.stockDefaults.mainJet)),
      squishMm: Math.max(0.30, Math.min(2.00, (Number(parts[8]) || 95) / 100)),
      rollerG: Math.max(2.2, Math.min(16.0, (Number(parts[9]) || 55) / 10)),
      riderKg: 78
    };
  }

  // Gotowe presety warsztatowe dla każdej z 4 rodzin silnikowych
  function buildPresetSetup(engineId, presetType, DB, Math2T) {
    const eng = DB.getEnginePlatform(engineId);
    const pickLast = (cat, offsetFromEnd) => {
      const list = eng.parts[cat];
      return list[Math.max(0, list.length - 1 - (offsetFromEnd || 0))].id;
    };
    const pickIdx = (cat, idx) => {
      const list = eng.parts[cat];
      return list[Math.min(list.length - 1, idx)].id;
    };

    if (presetType === 'stock') {
      return DB.createStockSetup(eng.id);
    }

    let draft;
    if (presetType === 'street') {
      draft = {
        engineId: eng.id,
        crankcase: pickIdx('crankcase', 0),
        cylinder: pickIdx('cylinder', Math.min(2, eng.parts.cylinder.length - 2)),
        crankshaft: pickIdx('crankshaft', 1),
        exhaust: pickIdx('exhaust', Math.min(2, eng.parts.exhaust.length - 2)),
        carburetor: pickIdx('carburetor', 1),
        cvt: pickIdx('cvt', Math.min(2, eng.parts.cvt.length - 1)),
        riderKg: 78
      };
    } else if (presetType === 'midrace') {
      draft = {
        engineId: eng.id,
        crankcase: pickIdx('crankcase', 1),
        cylinder: pickLast('cylinder', 2),
        crankshaft: pickIdx('crankshaft', Math.min(2, eng.parts.crankshaft.length - 2)),
        exhaust: pickLast('exhaust', 1),
        carburetor: pickLast('carburetor', 1),
        cvt: pickIdx('cvt', Math.min(2, eng.parts.cvt.length - 1)),
        riderKg: 78
      };
    } else if (presetType === 'hyper') {
      draft = {
        engineId: eng.id,
        crankcase: pickLast('crankcase', 0),
        cylinder: pickLast('cylinder', 0),
        crankshaft: pickLast('crankshaft', 0),
        exhaust: pickLast('exhaust', 0),
        carburetor: pickLast('carburetor', 0),
        cvt: pickLast('cvt', 0),
        riderKg: 75
      };
    } else {
      // 'grenade' — celowo źle złożony projekt (70cc na małym gaźniku 12mm i seryjnym wale/napędzie) do pokazu awarii!
      draft = {
        engineId: eng.id,
        crankcase: pickIdx('crankcase', 0),
        cylinder: pickIdx('cylinder', 1),
        crankshaft: pickIdx('crankshaft', 0),
        exhaust: pickIdx('exhaust', Math.min(2, eng.parts.exhaust.length - 1)),
        carburetor: pickIdx('carburetor', 0),
        cvt: pickIdx('cvt', Math.min(1, eng.parts.cvt.length - 1)),
        squishMm: 0.44,
        riderKg: 78
      };
      const preG = Math2T.simulateSetup(draft);
      draft.mainJet = Math.max(52, preG.idealJet - 16);
      draft.rollerG = preG.idealRollerG;
      return draft;
    }

    const cylObj = DB.getPartById(eng.id, 'cylinder', draft.cylinder);
    draft.squishMm = cylObj ? cylObj.optSquishMm : 0.85;
    const pre = Math2T.simulateSetup(draft);
    draft.mainJet = pre.idealJet;
    draft.rollerG = pre.idealRollerG;
    return draft;
  }

  // ===========================================================================
  // 2. EKSPORT KARTY PROJEKTU PNG (1080x1350 — gotowa pod TikTok / Grupy FB / Discord)
  // ===========================================================================
  async function exportProjectCardPng(simResult, setupCode) {
    const W = 1080;
    const H = 1350;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d');

    // Tło plakatu warsztatowego
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#090d18');
    bgGrad.addColorStop(0.55, '#111a2e');
    bgGrad.addColorStop(1, '#1a1025');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Ramka neonowa
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Nagłówek NAPRAWNIK
    ctx.fillStyle = '#f97316';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText('⚙️ NAPRAWNIK • GARAŻ 3D & HAMOWNIA 2T', 64, 86);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillText(simResult.engine.name.toUpperCase(), 64, 144);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText(simResult.engine.vehicles, 64, 180);

    // 6 Dużych kafelków KPI
    const kpis = [
      { lbl: 'MOC MAKSYMALNA', val: `${simResult.dyno.peakHp.toFixed(1)} KM`, sub: `@ ${simResult.dyno.peakHpRpm} RPM (Seria: ${simResult.stockBaseline.dyno.peakHp.toFixed(1)} KM)`, col: '#f97316' },
      { lbl: 'MOMENT OBROTOWY', val: `${simResult.dyno.peakNm.toFixed(1)} Nm`, sub: `@ ${simResult.dyno.peakNmRpm} RPM`, col: '#38bdf8' },
      { lbl: 'REALNY VMAX (GPS)', val: `${simResult.vmaxKmh.toFixed(1)} km/h`, sub: simResult.vmaxLimitedBy, col: '#fde047' },
      { lbl: 'SPRINT 0–50 / 200M', val: simResult.time0to50Sec ? `${simResult.time0to50Sec} s` : 'BLOKADA', sub: `Drag 200m: ${simResult.time200mSec} s`, col: '#4ade80' },
      { lbl: 'ŚWIECA & SPALANIE', val: `${simResult.fuelL100km} L/100`, sub: `Dysza #${simResult.setup.mainJet} • Squish ${simResult.setup.squishMm.toFixed(2)}mm`, col: '#c084fc' },
      { lbl: 'BUDŻET PROJEKTU', val: `${simResult.totalCostPln} PLN`, sub: `Rolki: ${simResult.setup.rollerG.toFixed(1)} g`, col: '#34d399' }
    ];

    kpis.forEach((k, i) => {
      const colIdx = i % 3;
      const rowIdx = Math.floor(i / 3);
      const bx = 64 + colIdx * 324;
      const by = 214 + rowIdx * 148;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = k.col;
      ctx.lineWidth = 3;
      ctx.fillRect(bx, by, 304, 130);
      ctx.strokeRect(bx, by, 304, 130);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText(k.lbl, bx + 18, by + 32);

      ctx.fillStyle = k.col;
      ctx.font = '900 38px system-ui, sans-serif';
      ctx.fillText(k.val, bx + 18, by + 80);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText(k.sub.slice(0, 34), bx + 18, by + 110);
    });

    // Wykres Hamowni „Przed i Po” na karcie PNG
    const gx = 64, gy = 530, gw = 952, gh = 330;
    ctx.fillStyle = '#070a12';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeRect(gx, gy, gw, gh);

    ctx.fillStyle = '#fde047';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText('WYKRES HAMOWNI 2T — PRZED (SERIA) vs PO (TWÓJ SETUP)', gx + 20, gy + 34);

    const plotX = gx + 60, plotY = gy + 56, plotW = gw - 100, plotH = gh - 92;
    const maxHp = Math.max(10, Math.ceil(simResult.dyno.peakHp * 1.18));
    const xOf = (r) => plotX + ((r - 3000) / 12500) * plotW;
    const yOf = (h) => plotY + plotH - (h / maxHp) * plotH;

    ctx.strokeStyle = 'rgba(148,163,184,0.18)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const yy = plotY + (plotH * i) / 4;
      ctx.beginPath(); ctx.moveTo(plotX, yy); ctx.lineTo(plotX + plotW, yy); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText(`${Math.round(((4 - i) / 4) * maxHp)} KM`, gx + 8, yy + 5);
    }

    // Seria (przerywana)
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    simResult.stockBaseline.dyno.points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(xOf(p.rpm), yOf(p.hp)); else ctx.lineTo(xOf(p.rpm), yOf(p.hp));
    });
    ctx.stroke();
    ctx.restore();

    // Setup (pomarańczowa)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 5;
    ctx.beginPath();
    simResult.dyno.points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(xOf(p.rpm), yOf(p.hp)); else ctx.lineTo(xOf(p.rpm), yOf(p.hp));
    });
    ctx.stroke();

    // Lista części projektu
    ctx.fillStyle = '#67e8f9';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText('SPECYFIKACJA CZĘŚCI PROJEKTU:', 64, 905);

    const partLines = [
      ['🧱 Kartery:', simResult.parts.crankcase],
      ['🔥 Cylinder:', simResult.parts.cylinder],
      ['⚙️ Wał korbowy:', simResult.parts.crankshaft],
      ['🎺 Wydech:', simResult.parts.exhaust],
      ['🫁 Gaźnik:', simResult.parts.carburetor],
      ['⛓️ Napęd CVT:', simResult.parts.cvt]
    ];

    partLines.forEach(([label, partObj], idx) => {
      const py = 948 + idx * 52;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(64, py - 28, 952, 42);
      ctx.fillStyle = '#fde047';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.fillText(label, 78, py);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.fillText(String(partObj.name).slice(0, 62), 235, py);
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 18px monospace';
      ctx.fillText(`${partObj.price} PLN`, 910, py);
    });

    // Stopka z kodem projektu
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 18px monospace';
    ctx.fillText(`Kod projektu NAPRAWNIK: ?g3d=${setupCode}`, 64, 1292);

    const blob = await new Promise((resolve) => cv.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const fileName = `NAPRAWNIK-2T-${simResult.engine.shortCode}-${Math.round(simResult.dyno.peakHp)}KM.png`;
    if (root.NaprawnikPlatform && typeof root.NaprawnikPlatform.exportFile === 'function') {
      await root.NaprawnikPlatform.exportFile(blob, fileName, 'Karta Projektu Garaż 3D 2T');
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
    }
  }

  // ===========================================================================
  // 3. WIRTUALNY WYŚCIG DRAG 200M (ANIMACJA NA CANVASIE + AWARIE W TRAKCIE BIEGU)
  // ===========================================================================
  function createDragRaceSimulator(canvas, Math2T, onRaceFailure) {
    let rafId = 0;
    let racing = false;
    let state = {
      lightStage: 0, // 0=ready, 1=red, 2=yellow, 3=green GO!
      elapsed: 0,
      player: { dist: 0, v: 0, finishedTime: null, failedAtDist: null, failure: null, label: 'Twój Setup' },
      rival: { dist: 0, v: 0, finishedTime: null, label: 'Seria OEM' },
      winnerText: ''
    };

    function drawTrack() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, canvas.clientWidth || 560);
      const h = Math.max(180, canvas.clientHeight || 195);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      // Asfalt toru 200m
      ctx.fillStyle = '#0b101b';
      ctx.fillRect(0, 0, w, h);

      const startX = 56;
      const finishX = w - 42;
      const trackLenPx = finishX - startX;

      // Linie dystansu: 0m, 50m, 100m, 150m, 200m META
      ctx.font = 'bold 10px monospace';
      [0, 50, 100, 150, 200].forEach((m) => {
        const x = startX + (m / 200) * trackLenPx;
        ctx.strokeStyle = m === 200 ? '#fde047' : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = m === 200 ? 3 : 1;
        ctx.beginPath();
        ctx.moveTo(x, 26);
        ctx.lineTo(x, h - 18);
        ctx.stroke();
        ctx.fillStyle = m === 200 ? '#fde047' : '#94a3b8';
        ctx.fillText(m === 200 ? 'META 200m' : `${m}m`, Math.min(w - 58, x - 10), h - 5);
      });

      // Pas rozdzielający 2 tory
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
      ctx.beginPath();
      ctx.moveTo(12, h * 0.52);
      ctx.lineTo(w - 12, h * 0.52);
      ctx.stroke();
      ctx.restore();

      // Choinka startowa (Christmas Tree)
      const lights = [
        { col: state.lightStage === 1 ? '#ef4444' : '#331114', x: 18 },
        { col: state.lightStage === 2 ? '#eab308' : '#332b11', x: 32 },
        { col: state.lightStage >= 3 ? '#22c55e' : '#11331c', x: 46 }
      ];
      lights.forEach((l) => {
        ctx.fillStyle = l.col;
        ctx.beginPath();
        ctx.arc(l.x, 14, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Status u góry
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      const topMsg = state.winnerText ||
        (state.lightStage === 0 ? 'Gotowy na linii startu 200m' :
        (state.lightStage < 3 ? ' Przygotuj manetkę…' : `⏱️ Czas biegu: ${state.elapsed.toFixed(2)} s`));
      ctx.fillText(topMsg, 64, 18);

      // Rysowanie zawodnika na pasie
      function drawRacer(racer, laneY, colorHex) {
        const clampedM = Math.min(200, racer.dist);
        const rx = startX + (clampedM / 200) * trackLenPx;

        // Ślad przyspieszenia
        ctx.strokeStyle = colorHex;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(startX, laneY + 6);
        ctx.lineTo(rx, laneY + 6);
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Sylwetka skutera 2T (2 koła + rama/owiewka)
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = racer.failure ? '#ef4444' : colorHex;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(rx - 12, laneY + 12, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(rx + 10, laneY + 12, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = racer.failure ? '#ef4444' : colorHex;
        ctx.beginPath();
        ctx.moveTo(rx - 14, laneY + 8);
        ctx.lineTo(rx - 2, laneY - 2);
        ctx.lineTo(rx + 11, laneY + 4);
        ctx.lineTo(rx + 6, laneY + 10);
        ctx.closePath();
        ctx.fill();

        // Telemetria nad pasem
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 11px system-ui, sans-serif';
        const statusStr = racer.failure
          ? `💥 AWARIA na ${Math.round(racer.failedAtDist)}m!`
          : (racer.finishedTime ? `🏁 META: ${racer.finishedTime.toFixed(2)} s (${(racer.v * 3.6).toFixed(1)} km/h)` : `${(racer.v * 3.6).toFixed(0)} km/h • ${Math.round(racer.dist)} m`);
        ctx.fillText(`${racer.label}: ${statusStr}`, 14, laneY - 12);
      }

      drawRacer(state.player, 62, '#f97316');
      drawRacer(state.rival, 134, '#38bdf8');

      ctx.restore();
    }

    function stepVehicle1D(racer, sim, elapsed, dt) {
      if (racer.finishedTime !== null) return;
      if (racer.failure) {
        racer.v = Math.max(0, racer.v - 8.5 * dt);
        racer.dist += racer.v * dt;
        return;
      }

      const eng = sim.engine;
      const cvt = sim.parts.cvt;
      const totalMass = eng.scooterMassKg + (sim.setup.riderKg || 78);
      const maxCvtOverdrive = cvt.maxRatio / 1.88;
      const effectiveGear = eng.finalGearRatio / (cvt.gearScale || 1.0);
      const mpsPerRpm = (eng.wheelCircM * maxCvtOverdrive) / (effectiveGear * 60);

      const gearRpm = racer.v / Math.max(0.00001, mpsPerRpm);
      const rpm = elapsed < 0.7
        ? 4500 + (sim.cvtShiftRpm - 4500) * (elapsed / 0.7)
        : Math.max(sim.cvtShiftRpm, gearRpm);

      // Interpolacja mocy z wykresu hamowni
      const pts = sim.dyno.points;
      const rClamped = Math.max(3000, Math.min(15500, rpm));
      const idx = Math.min(pts.length - 2, Math.floor((rClamped - 3000) / 250));
      const frac = (rClamped - pts[idx].rpm) / 250;
      const hp = pts[idx].hp + (pts[idx + 1].hp - pts[idx].hp) * frac;

      const maxReachRpm = cvt.hasWasher
        ? Math.min(sim.parts.cylinder.maxSafeRpm + 900, sim.parts.exhaust.resMaxRpm + 1700)
        : Math.min(15400, Math.max(sim.dyno.peakHpRpm + 1650, sim.parts.exhaust.resMaxRpm + 1100));

      let powerW = hp * 735.5 * cvt.efficiency;
      if (rpm >= maxReachRpm) powerW *= 0.12;

      const driveF = Math.min(totalMass * 9.81 * 0.68, powerW / Math.max(1.4, racer.v));
      const dragF = 0.5 * 1.225 * eng.cdA * racer.v * racer.v + totalMass * 9.81 * 0.017;
      const acc = (driveF - dragF) / totalMass;

      racer.v = Math.max(0, racer.v + acc * dt);
      racer.dist += racer.v * dt;
      racer.liveRpm = rpm;

      if (racer.dist >= 200) {
        racer.dist = 200;
        racer.finishedTime = elapsed;
      }
    }

    function startRace(playerSim, rivalSim, rivalLabel, soundEngine) {
      if (!playerSim || !playerSim.mountCheck.canMount) return;
      if (rafId) cancelAnimationFrame(rafId);
      racing = true;

      state = {
        lightStage: 1,
        elapsed: 0,
        player: { dist: 0, v: 0, liveRpm: 3200, finishedTime: null, failedAtDist: null, failure: null, label: 'Twój Setup' },
        rival: { dist: 0, v: 0, liveRpm: 3200, finishedTime: null, failure: null, label: rivalLabel || 'Seria OEM' },
        winnerText: ''
      };

      let countdown = 0.9;
      let lastTs = performance.now();
      if (soundEngine) soundEngine.start();

      function tick(now) {
        if (!racing) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        if (countdown > 0) {
          countdown -= dt;
          state.lightStage = countdown > 0.45 ? 1 : 2;
          if (soundEngine) soundEngine.update(3600 + (0.9 - countdown) * 2200, 0.35, playerSim);
          drawTrack();
          rafId = requestAnimationFrame(tick);
          return;
        }

        state.lightStage = 3;
        state.elapsed += dt;

        stepVehicle1D(state.player, playerSim, state.elapsed, dt);
        stepVehicle1D(state.rival, rivalSim, state.elapsed, dt);

        // Sprawdzenie awarii w trakcie wyścigu 200m!
        if (!state.player.failure && state.player.finishedTime === null) {
          const liveFail = Math2T.evaluateLiveFailure(playerSim, state.elapsed * 0.88);
          if (liveFail.failed) {
            state.player.failure = liveFail.failure;
            state.player.failedAtDist = state.player.dist;
            if (soundEngine) soundEngine.playFailureSound();
            if (typeof onRaceFailure === 'function') onRaceFailure(liveFail.failure);
          } else if (soundEngine) {
            soundEngine.update(state.player.liveRpm || 7500, 1.0, playerSim);
          }
        }

        const playerDone = state.player.finishedTime !== null || (state.player.failure && state.player.v < 0.5);
        const rivalDone = state.rival.finishedTime !== null || state.elapsed > 22.0;

        if (playerDone && rivalDone) {
          racing = false;
          if (soundEngine) soundEngine.stop();
          if (state.player.failure) {
            state.winnerText = `💥 DNF! Twój skuter padł na ${Math.round(state.player.failedAtDist)}m — wygrywa ${state.rival.label}!`;
          } else if (state.player.finishedTime <= (state.rival.finishedTime || 99)) {
            const diff = ((state.rival.finishedTime || 22) - state.player.finishedTime).toFixed(2);
            state.winnerText = `🏆 WYGRANA! Twój Setup: ${state.player.finishedTime.toFixed(2)} s (szybszy o ${diff} s na 200m!)`;
          } else {
            const diff = (state.player.finishedTime - state.rival.finishedTime).toFixed(2);
            state.winnerText = `🥈 Przegrana o ${diff} s — popraw wagę rolek lub przełożenia!`;
          }
          drawTrack();
          return;
        }

        drawTrack();
        rafId = requestAnimationFrame(tick);
      }

      rafId = requestAnimationFrame(tick);
    }

    function stop() {
      racing = false;
      if (rafId) cancelAnimationFrame(rafId);
    }

    return { startRace, drawTrack, stop };
  }

  // ===========================================================================
  // 4. GŁÓWNY MOUNT MODUŁU „GARAŻ 3D & HAMOWNIA 2T”
  // ===========================================================================
  async function mountGarage3D(container, initialUrlCode) {
    if (!container) return null;
    if (activeController && typeof activeController.dispose === 'function') {
      activeController.dispose();
    }

    const DB = root.NaprawnikGarageDB;
    const Math2T = root.NaprawnikGarageMath;
    const ViewerMod = root.NaprawnikGarageViewer3D;
    const AudioDyno = root.NaprawnikGarageAudioDyno;

    if (!DB || !Math2T || !ViewerMod || !AudioDyno) {
      container.innerHTML = '<div class="card" style="border-color:#ef4444;color:#fca5a5">Błąd inicjalizacji modułów /garage3d/. Odśwież aplikację.</div>';
      return null;
    }

    // Wczytaj zapisany setup z URL (?g3d=...) lub localStorage
    let currentSetup = null;
    const urlParam = initialUrlCode || (typeof location !== 'undefined' ? new URLSearchParams(location.search).get('g3d') : null);
    if (urlParam) {
      currentSetup = decodeSetupCode(urlParam, DB);
    }
    if (!currentSetup) {
      try {
        const savedRaw = localStorage.getItem(STORAGE_KEY);
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw);
          if (parsed && parsed.currentSetup && DB.ENGINES_DB[parsed.currentSetup.engineId]) {
            currentSetup = parsed.currentSetup;
          }
        }
      } catch (_) {}
    }
    if (!currentSetup) {
      currentSetup = DB.createStockSetup('minarelli_horiz_lc');
    }

    let rivalCustomSetup = null;
    let activeFailure = null;
    let engineRunning = false;
    let dynoPullActive = false;
    let liveRpm = 0;
    let throttle01 = 0;
    let wotStressSec = 0;
    let mainLoopId = 0;
    let disposed = false;

    const soundEngine = AudioDyno.create2TSoundEngine();

    function persistSetup() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentSetup, updatedAt: Date.now() }));
      } catch (_) {}
    }

    const engTabsHtml = Object.values(DB.ENGINES_DB).map((e) => `
      <button type="button" class="g3d-eng-btn" data-eng-id="${esc(e.id)}">
        <strong>🔧 ${esc(e.name)}</strong>
        <small>${esc(e.vehicles)}</small>
      </button>
    `).join('');

    container.innerHTML = `
      <div class="g3d-root">
        <div class="g3d-hero-bar">
          <div class="g3d-pill-row">
            <span class="g3d-badge">⚡ GARAŻ 3D &amp; HAMOWNIA 2T</span>
            <span class="g3d-badge free">100% DARMOWE • OFFLINE</span>
          </div>
          <h2 class="g3d-title">Konfigurator Silników 2T, Widok X-Ray, Hamownia Live i Drag 200m</h2>
          <div class="g3d-sub">Składaj realne sety od 50cc po Big Bore 86/94cc i Runnera 180 FXR, strój dyszę główną po kolorze świecy, kręć manetką z dźwiękiem 2T i uważaj na zatarcie!</div>
        </div>

        <div class="g3d-engine-tabs" id="g3dEngineTabs">${engTabsHtml}</div>

        <div class="g3d-preset-bar" id="g3dPresetBar">
          <button type="button" class="g3d-preset-chip" data-preset="stock">🛵 Seria zablokowana</button>
          <button type="button" class="g3d-preset-chip" data-preset="street">🟢 Uliczny Sport 70</button>
          <button type="button" class="g3d-preset-chip" data-preset="midrace">🔥 Mid-Race / 172cc</button>
          <button type="button" class="g3d-preset-chip" data-preset="hyper">🚀 Pełny Big Bore CNC</button>
          <button type="button" class="g3d-preset-chip" data-preset="grenade" style="border-color:#ef4444;color:#fca5a5">💣 Setup-Mina (Test Zatarcia!)</button>
        </div>

        <div class="g3d-grid">
          <!-- LEWA KOLUMNA: WIDOK 3D + MANETKA + HAMOWNIA -->
          <div style="display:flex;flex-direction:column;gap:12px;min-width:0">
            <div class="g3d-panel accent-cyan">
              <div class="g3d-sec-head">
                <h3>🧊 Stanowisko 3D &amp; Manetka Gazu</h3>
                <span id="g3dEngineTag" style="font-size:11px;color:#67e8f9;font-weight:800"></span>
              </div>

              <div class="g3d-viewport-box">
                <div id="g3dThreeMount" class="g3d-3d-Mount"></div>
                <div class="g3d-3d-overlay-top">
                  <span class="g3d-hud-chip" id="g3dStateChip">🔑 Silnik zgaszony</span>
                  <span class="g3d-hud-chip" id="g3dBudgetTopChip">💰 Budżet: 0 PLN</span>
                </div>
              </div>

              <div class="g3d-3d-toolbar">
                <button type="button" class="g3d-tool-btn" id="g3dBtnXRay">🦴 X-Ray: Zdejmij plastiki</button>
                <button type="button" class="g3d-tool-btn" id="g3dBtnResetCam">🎥 Reset kamery</button>
                <button type="button" class="g3d-tool-btn" id="g3dBtnMute">🔊 Dźwięk 2T: WŁ.</button>
              </div>

              <div class="g3d-tacho-wrap">
                <div class="g3d-tacho-top">
                  <span style="font-size:11.5px;font-weight:800;color:#cbd5e1">OBROTOMIERZ &amp; MANETKA GAZU:</span>
                  <span class="g3d-rpm-val" id="g3dRpmReadout">0 RPM</span>
                </div>
                <div class="g3d-tacho-bar-bg">
                  <div class="g3d-tacho-bar-fill" id="g3dTachoFill"></div>
                </div>
                <div class="g3d-throttle-row">
                  <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:800">
                    <span>✊ Otwarcie przepustnicy (Manetka):</span>
                    <span id="g3dThrottlePct" style="color:#fb923c">0%</span>
                  </div>
                  <input type="range" id="g3dThrottleSlider" class="g3d-slider" min="0" max="100" value="0">
                </div>

                <div class="g3d-start-grid">
                  <button type="button" class="g3d-big-btn start" id="g3dBtnStart">🔑 Odpal silnik</button>
                  <button type="button" class="g3d-big-btn dyno" id="g3dBtnDynoPull">📈 Pomiar na Hamowni</button>
                </div>
              </div>

              <div id="g3dHardBlockBox" class="g3d-hardblock-box" style="display:none"></div>
              <div id="g3dWarnBox" class="g3d-warn-box" style="display:none"></div>
              <div id="g3dDamageBox" class="g3d-damage-report" style="display:none"></div>
            </div>

            <!-- WYKRES HAMOWNI + KPI -->
            <div class="g3d-panel accent-orange">
              <div class="g3d-sec-head">
                <h3>📊 Hamownia Podwoziowa — Przed (Seria) i Po</h3>
                <span id="g3dResonanceBadge" style="font-size:11px;color:#4ade80;font-weight:800"></span>
              </div>

              <div class="g3d-kpi-grid" id="g3dKpiGrid"></div>
              <canvas id="g3dDynoCanvas" class="g3d-dyno-canvas"></canvas>
              <div id="g3dTuningAdvice" class="g3d-advice-box"></div>
            </div>
          </div>

          <!-- PRAWA KOLUMNA: DOBÓR CZĘŚCI + SUWAKI REGULACJI -->
          <div style="display:flex;flex-direction:column;gap:12px;min-width:0">
            <div class="g3d-panel accent-gold">
              <div class="g3d-sec-head">
                <h3>🛠️ Dobór Części i Obróbki (Ceny PLN)</h3>
                <span id="g3dTotalCostTag" style="font-size:12.5px;font-weight:900;color:#4ade80">0 PLN</span>
              </div>
              <div id="g3dPartsSelectors"></div>
            </div>

            <div class="g3d-panel accent-cyan">
              <div class="g3d-sec-head">
                <h3>🎛️ Strojenie: Gaźnik, Squish i Napęd CVT</h3>
                <button type="button" class="g3d-preset-chip" id="g3dBtnAutoTune" style="padding:4px 10px;font-size:10.5px">🎯 Auto-regulacja w punkt</button>
              </div>

              <!-- Dysza główna + kolor świecy -->
              <div class="g3d-part-block">
                <div class="g3d-part-label">
                  <span>🫁 Dysza główna gaźnika: <b id="g3dJetVal" style="color:#fde047">#64</b></span>
                  <span id="g3dIdealJetHint" style="font-size:11px;color:#94a3b8"></span>
                </div>
                <input type="range" id="g3dJetSlider" class="g3d-slider" min="50" max="178" step="1" value="64">
                <div class="g3d-plug-indicator">
                  <span class="g3d-plug-swatch" id="g3dPlugSwatch"></span>
                  <div style="font-size:11.5px;line-height:1.35">
                    <div style="font-size:10px;color:#94a3b8;font-weight:800">SYMULATOR KOLORU IZOLATORA ŚWIECY:</div>
                    <strong id="g3dPlugLabel"></strong>
                  </div>
                </div>
              </div>

              <!-- Squish -->
              <div class="g3d-part-block">
                <div class="g3d-part-label">
                  <span>📏 Szczelina Squish (tłok–głowica): <b id="g3dSquishVal" style="color:#67e8f9">1.15 mm</b></span>
                  <span id="g3dOptSquishHint" style="font-size:11px;color:#94a3b8"></span>
                </div>
                <input type="range" id="g3dSquishSlider" class="g3d-slider" min="0.35" max="1.65" step="0.02" value="1.15">
                <div class="g3d-part-desc">Poniżej 0.50 mm: strefa detonacji i uderzenia tłoka o głowicę! Powyżej 1.30 mm: spadek kompresji.</div>
              </div>

              <!-- Rolki wariatora -->
              <div class="g3d-part-block">
                <div class="g3d-part-label">
                  <span>⚖️ Waga rolek wariatora: <b id="g3dRollerVal" style="color:#4ade80">6.5 g</b></span>
                  <span id="g3dOptRollerHint" style="font-size:11px;color:#94a3b8"></span>
                </div>
                <input type="range" id="g3dRollerSlider" class="g3d-slider" min="2.5" max="15.0" step="0.1" value="6.5">
                <div class="g3d-part-desc" id="g3dCvtRpmInfo"></div>
              </div>

              <!-- Waga kierowcy -->
              <div class="g3d-part-block">
                <div class="g3d-part-label">
                  <span>🪖 Waga kierowcy (do Vmax i 0–50): <b id="g3dRiderVal">78 kg</b></span>
                </div>
                <input type="range" id="g3dRiderSlider" class="g3d-slider" min="50" max="130" step="1" value="78">
              </div>
            </div>
          </div>
        </div>

        <!-- FAZA 3: WIRTUALNY DRAG 200M + UDOSTĘPNIANIE LINKU I KARTY PNG -->
        <div class="g3d-panel accent-purple">
          <div class="g3d-sec-head">
            <h3>🏁 Wirtualny Drag 200m &amp; Udostępnianie Projektu</h3>
            <span id="g3dRivalModeTag" style="font-size:11px;color:#e9d5ff;font-weight:800">Rywal: Seria OEM</span>
          </div>

          <canvas id="g3dDragCanvas" class="g3d-drag-canvas"></canvas>

          <div class="g3d-share-row" style="margin-bottom:10px">
            <button type="button" class="g3d-big-btn dyno" id="g3dBtnRunDrag" style="flex:1.4;min-width:190px">🚦 START WYŚCIGU DRAG 200M!</button>
            <button type="button" class="g3d-tool-btn" id="g3dBtnCopyLink">🔗 Kopiuj krótki link setupu</button>
            <button type="button" class="g3d-tool-btn" id="g3dBtnExportPng" style="border-color:#f97316;color:#fed7aa">📸 Pobierz Kartę PNG (TikTok)</button>
          </div>

          <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center">
            <input id="g3dFriendCodeInput" placeholder="Wklej link lub kod setupu kolegi (?g3d=...), aby wczytać albo ścigać się z nim na 200m" style="flex:1;min-width:220px;margin:0;background:#090d16;border:1.5px solid #475569">
            <button type="button" class="g3d-preset-chip" id="g3dBtnSetRival">🏎️ Ustaw jako rywala 200m</button>
            <button type="button" class="g3d-preset-chip" id="g3dBtnLoadCode">📥 Wczytaj ten setup</button>
            <button type="button" class="g3d-preset-chip" id="g3dBtnResetRival">🔄 Rywal: Seria</button>
          </div>
          <div id="g3dShareToast" style="font-size:11.5px;color:#4ade80;font-weight:800;margin-top:6px;min-height:16px"></div>
        </div>
      </div>
    `;

    // Elementy DOM
    const engTabsEl = container.querySelector('#g3dEngineTabs');
    const partsHostEl = container.querySelector('#g3dPartsSelectors');
    const dynoCanvas = container.querySelector('#g3dDynoCanvas');
    const dragCanvas = container.querySelector('#g3dDragCanvas');
    const kpiGridEl = container.querySelector('#g3dKpiGrid');
    const hardBlockEl = container.querySelector('#g3dHardBlockBox');
    const warnBoxEl = container.querySelector('#g3dWarnBox');
    const damageBoxEl = container.querySelector('#g3dDamageBox');
    const adviceEl = container.querySelector('#g3dTuningAdvice');
    const btnStart = container.querySelector('#g3dBtnStart');
    const btnDynoPull = container.querySelector('#g3dBtnDynoPull');
    const throttleSlider = container.querySelector('#g3dThrottleSlider');
    const throttlePctEl = container.querySelector('#g3dThrottlePct');
    const rpmReadoutEl = container.querySelector('#g3dRpmReadout');
    const tachoFillEl = container.querySelector('#g3dTachoFill');
    const stateChipEl = container.querySelector('#g3dStateChip');
    const budgetTopChipEl = container.querySelector('#g3dBudgetTopChip');
    const totalCostTagEl = container.querySelector('#g3dTotalCostTag');
    const engineTagEl = container.querySelector('#g3dEngineTag');
    const resBadgeEl = container.querySelector('#g3dResonanceBadge');

    const jetSlider = container.querySelector('#g3dJetSlider');
    const jetValEl = container.querySelector('#g3dJetVal');
    const idealJetHintEl = container.querySelector('#g3dIdealJetHint');
    const plugSwatchEl = container.querySelector('#g3dPlugSwatch');
    const plugLabelEl = container.querySelector('#g3dPlugLabel');

    const squishSlider = container.querySelector('#g3dSquishSlider');
    const squishValEl = container.querySelector('#g3dSquishVal');
    const optSquishHintEl = container.querySelector('#g3dOptSquishHint');

    const rollerSlider = container.querySelector('#g3dRollerSlider');
    const rollerValEl = container.querySelector('#g3dRollerVal');
    const optRollerHintEl = container.querySelector('#g3dOptRollerHint');
    const cvtRpmInfoEl = container.querySelector('#g3dCvtRpmInfo');

    const riderSlider = container.querySelector('#g3dRiderSlider');
    const riderValEl = container.querySelector('#g3dRiderVal');
    const shareToastEl = container.querySelector('#g3dShareToast');
    const rivalModeTagEl = container.querySelector('#g3dRivalModeTag');

    let latestSim = Math2T.simulateSetup(currentSetup);

    // Inicjalizacja widoku 3D
    const viewer3D = await ViewerMod.createGarage3DViewer(container.querySelector('#g3dThreeMount'));

    function triggerMechanicalFailure(failureObj) {
      if (!failureObj) return;
      activeFailure = failureObj;
      engineRunning = false;
      dynoPullActive = false;
      liveRpm = 0;
      throttle01 = 0;
      throttleSlider.value = '0';
      throttlePctEl.textContent = '0%';
      soundEngine.playFailureSound();
      if (viewer3D) {
        viewer3D.setLiveEngineState(false, 0);
        viewer3D.setDamagedPart(failureObj.damagedPart3D, failureObj.code);
        const xrayBtn = container.querySelector('#g3dBtnXRay');
        if (xrayBtn) xrayBtn.classList.toggle('active', viewer3D.isXRay());
      }
      refreshUI(false);
    }

    const dragSim = createDragRaceSimulator(dragCanvas, Math2T, (fail) => {
      triggerMechanicalFailure(fail);
    });

    function buildPartSelectorsHtml() {
      const eng = DB.getEnginePlatform(currentSetup.engineId);
      partsHostEl.innerHTML = DB.PART_CATEGORIES.map((cat) => {
        const list = eng.parts[cat.id] || [];
        const selId = currentSetup[cat.id];
        const curObj = DB.getPartById(eng.id, cat.id, selId);
        const optionsHtml = list.map((p) =>
          `<option value="${esc(p.id)}"${p.id === curObj.id ? ' selected' : ''}>${esc(p.name)} (${p.price > 0 ? '+' + p.price + ' PLN' : '0 PLN'})</option>`
        ).join('');
        return `
          <div class="g3d-part-block">
            <label class="g3d-part-label" for="g3dSel_${cat.id}">
              <span>${cat.icon} ${esc(cat.label)}</span>
              <span style="color:#4ade80">${curObj.price} PLN</span>
            </label>
            <select id="g3dSel_${cat.id}" class="g3d-part-select" data-part-cat="${cat.id}">${optionsHtml}</select>
            <div class="g3d-part-desc">${esc(curObj.desc || '')}</div>
          </div>
        `;
      }).join('');

      partsHostEl.querySelectorAll('[data-part-cat]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const cat = sel.getAttribute('data-part-cat');
          currentSetup[cat] = sel.value;
          // Przy zmianie gaźnika lub cylindra delikatnie podpowiedz bazę tylko jeśli nie popsuliśmy celowo
          activeFailure = null;
          wotStressSec = 0;
          if (viewer3D) viewer3D.setDamagedPart(null, null);
          refreshUI(true);
        });
      });
    }

    function refreshUI(rebuildDropdowns) {
      latestSim = Math2T.simulateSetup(currentSetup);
      currentSetup = Object.assign({}, latestSim.setup);
      persistSetup();

      if (rebuildDropdowns) {
        buildPartSelectorsHtml();
      }

      // Aktywna zakładka silnika
      engTabsEl.querySelectorAll('[data-eng-id]').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-eng-id') === currentSetup.engineId);
      });

      engineTagEl.textContent = `${latestSim.parts.cylinder.cc.toFixed(0)} cm³ • ${latestSim.engine.cooling}`;
      budgetTopChipEl.textContent = `💰 Budżet: ${latestSim.totalCostPln} PLN`;
      totalCostTagEl.textContent = `Suma: ${latestSim.totalCostPln} PLN`;

      const syncPct = Math.round(latestSim.dyno.resonanceSync * 100);
      resBadgeEl.textContent = `Zgranie wydechu: ${syncPct}%`;

      // Suwaki
      jetSlider.value = String(currentSetup.mainJet);
      jetValEl.textContent = `#${currentSetup.mainJet}`;
      idealJetHintEl.textContent = `Cel: ~#${latestSim.idealJet}`;
      plugSwatchEl.style.background = latestSim.sparkPlug.colorHex;
      plugLabelEl.textContent = latestSim.sparkPlug.label;

      squishSlider.value = String(currentSetup.squishMm);
      squishValEl.textContent = `${Number(currentSetup.squishMm).toFixed(2)} mm`;
      optSquishHintEl.textContent = `Zalecany: ${latestSim.parts.cylinder.optSquishMm.toFixed(2)} mm`;

      rollerSlider.value = String(currentSetup.rollerG);
      rollerValEl.textContent = `${Number(currentSetup.rollerG).toFixed(1)} g`;
      optRollerHintEl.textContent = `Optymalne: ~${latestSim.idealRollerG} g`;
      cvtRpmInfoEl.textContent = `Wariator trzyma przy starcie ~${latestSim.cvtShiftRpm} RPM (szczyt mocy silnika: ${latestSim.dyno.peakHpRpm} RPM).`;

      riderSlider.value = String(currentSetup.riderKg);
      riderValEl.textContent = `${currentSetup.riderKg} kg`;

      // 6 Kafelków KPI
      const hpDiff = (latestSim.dyno.peakHp - latestSim.stockBaseline.dyno.peakHp).toFixed(1);
      kpiGridEl.innerHTML = `
        <div class="g3d-kpi">
          <div class="g3d-kpi-lbl">Moc maksymalna</div>
          <div class="g3d-kpi-val" style="color:#fb923c">${latestSim.dyno.peakHp.toFixed(1)} KM</div>
          <div class="g3d-kpi-sub">@ ${latestSim.dyno.peakHpRpm} (${hpDiff >= 0 ? '+' + hpDiff : hpDiff} vs seria)</div>
        </div>
        <div class="g3d-kpi">
          <div class="g3d-kpi-lbl">Moment obrotowy</div>
          <div class="g3d-kpi-val" style="color:#38bdf8">${latestSim.dyno.peakNm.toFixed(1)} Nm</div>
          <div class="g3d-kpi-sub">@ ${latestSim.dyno.peakNmRpm} RPM</div>
        </div>
        <div class="g3d-kpi">
          <div class="g3d-kpi-lbl">Realny Vmax (GPS)</div>
          <div class="g3d-kpi-val" style="color:#fde047">${latestSim.vmaxKmh.toFixed(1)} km/h</div>
          <div class="g3d-kpi-sub">Limit: ${esc(latestSim.vmaxLimitedBy)}</div>
        </div>
        <div class="g3d-kpi">
          <div class="g3d-kpi-lbl">Sprint 0–50 km/h</div>
          <div class="g3d-kpi-val" style="color:#4ade80">${latestSim.time0to50Sec ? latestSim.time0to50Sec + ' s' : 'Blokada <50'}</div>
          <div class="g3d-kpi-sub">200m ET: ${latestSim.time200mSec} s</div>
        </div>
        <div class="g3d-kpi">
          <div class="g3d-kpi-lbl">Spalanie 2T</div>
          <div class="g3d-kpi-val">${latestSim.fuelL100km} l/100</div>
          <div class="g3d-kpi-sub">Gaźnik ${latestSim.parts.carburetor.sizeMm} mm</div>
        </div>
        <div class="g3d-kpi">
          <div class="g3d-kpi-lbl">Koszt projektu</div>
          <div class="g3d-kpi-val" style="color:#34d399">${latestSim.totalCostPln} PLN</div>
          <div class="g3d-kpi-sub">Części + obróbka</div>
        </div>
      `;

      // Twarda blokada montażu vs Ostrzeżenia („Odpal mimo to”)
      if (!latestSim.mountCheck.canMount) {
        engineRunning = false;
        soundEngine.stop();
        hardBlockEl.style.display = 'block';
        hardBlockEl.innerHTML = `<b>🔒 ${esc(latestSim.mountCheck.hardBlockReason)}</b>`;
        btnStart.className = 'g3d-big-btn locked';
        btnStart.textContent = '🔒 Blokada montażu';
      } else {
        hardBlockEl.style.display = 'none';
        if (activeFailure) {
          btnStart.className = 'g3d-big-btn locked';
          btnStart.textContent = '💥 Silnik uszkodzony';
        } else if (engineRunning) {
          btnStart.className = 'g3d-big-btn stop';
          btnStart.textContent = '🛑 Zgaś silnik';
        } else if (latestSim.warnings.length > 0) {
          btnStart.className = 'g3d-big-btn warn-start';
          btnStart.textContent = '⚠️ Odpal mimo to!';
        } else {
          btnStart.className = 'g3d-big-btn start';
          btnStart.textContent = '🔑 Odpal silnik';
        }
      }

      if (latestSim.mountCheck.canMount && latestSim.warnings.length > 0) {
        warnBoxEl.style.display = 'block';
        warnBoxEl.innerHTML = `
          <b>⚠️ Ostrzeżenia mechanika (${latestSim.warnings.length}) — możesz kliknąć „Odpal mimo to”, ale ryzykujesz awarię:</b>
          <ul>${latestSim.warnings.map((w) => `<li>${esc(w.text)}</li>`).join('')}</ul>
        `;
      } else {
        warnBoxEl.style.display = 'none';
      }

      // Raport Strat po awarii
      if (activeFailure) {
        stateChipEl.className = 'g3d-hud-chip danger';
        stateChipEl.textContent = '💥 AWARIA NA STANOWISKU!';
        damageBoxEl.style.display = 'block';
        damageBoxEl.innerHTML = `
          <div class="g3d-damage-title">${esc(activeFailure.title)}</div>
          <div style="font-size:12px;color:#fee2e2;line-height:1.45;margin-bottom:8px">${esc(activeFailure.mechanism)}</div>
          <div style="font-size:11.5px;color:#fecaca">
            <b>Lista strat do wymiany:</b>
            <ul style="margin:4px 0 6px 18px;padding:0">${activeFailure.casualties.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="g3d-damage-cost">💸 Koszt naprawy: ${activeFailure.repairCostPln} PLN</span>
            <button type="button" class="g3d-big-btn start" id="g3dBtnRepairEngine" style="padding:9px 14px">🔧 Napraw silnik i wyczyść opiłki</button>
          </div>
        `;
        const repBtn = damageBoxEl.querySelector('#g3dBtnRepairEngine');
        if (repBtn) {
          repBtn.onclick = () => {
            activeFailure = null;
            wotStressSec = 0;
            if (viewer3D) viewer3D.setDamagedPart(null, null);
            refreshUI(false);
          };
        }
      } else {
        damageBoxEl.style.display = 'none';
        stateChipEl.className = 'g3d-hud-chip';
        stateChipEl.textContent = engineRunning ? '🔥 Silnik pracuje (2T Live)' : '🔑 Silnik zgaszony';
      }

      adviceEl.innerHTML = `<b>💡 Podpowiedź strojenia 2T:</b><br>• ` + latestSim.tuningAdvice.map(esc).join('<br>• ');

      if (viewer3D) viewer3D.applySetupVisuals(latestSim);
      AudioDyno.renderDynoChart(dynoCanvas, latestSim, {
        liveRpm: engineRunning || activeFailure ? liveRpm : 0,
        failed: Boolean(activeFailure)
      });
      dragSim.drawTrack();
    }

    // --- ZDARZENIA INTERFEJSU ---
    engTabsEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-eng-id]');
      if (!btn) return;
      const newEngId = btn.getAttribute('data-eng-id');
      if (newEngId === currentSetup.engineId) return;
      engineRunning = false;
      dynoPullActive = false;
      activeFailure = null;
      wotStressSec = 0;
      rivalCustomSetup = null;
      rivalModeTagEl.textContent = 'Rywal: Seria OEM';
      soundEngine.stop();
      if (viewer3D) viewer3D.setDamagedPart(null, null);
      currentSetup = DB.createStockSetup(newEngId);
      refreshUI(true);
    });

    container.querySelector('#g3dPresetBar').addEventListener('click', (ev) => {
      const chip = ev.target.closest('[data-preset]');
      if (!chip) return;
      activeFailure = null;
      wotStressSec = 0;
      if (viewer3D) viewer3D.setDamagedPart(null, null);
      currentSetup = buildPresetSetup(currentSetup.engineId, chip.getAttribute('data-preset'), DB, Math2T);
      refreshUI(true);
    });

    container.querySelector('#g3dBtnAutoTune').addEventListener('click', () => {
      currentSetup.squishMm = latestSim.parts.cylinder.optSquishMm;
      const tmp = Math2T.simulateSetup(currentSetup);
      currentSetup.mainJet = tmp.idealJet;
      currentSetup.rollerG = tmp.idealRollerG;
      activeFailure = null;
      wotStressSec = 0;
      if (viewer3D) viewer3D.setDamagedPart(null, null);
      refreshUI(false);
    });

    jetSlider.addEventListener('input', () => {
      currentSetup.mainJet = Number(jetSlider.value);
      refreshUI(false);
    });
    squishSlider.addEventListener('input', () => {
      currentSetup.squishMm = Number(squishSlider.value);
      refreshUI(false);
    });
    rollerSlider.addEventListener('input', () => {
      currentSetup.rollerG = Number(rollerSlider.value);
      refreshUI(false);
    });
    riderSlider.addEventListener('input', () => {
      currentSetup.riderKg = Number(riderSlider.value);
      refreshUI(false);
    });

    // Przyciski 3D
    const btnXRay = container.querySelector('#g3dBtnXRay');
    btnXRay.addEventListener('click', () => {
      if (!viewer3D) return;
      const next = !viewer3D.isXRay();
      viewer3D.setXRay(next);
      btnXRay.classList.toggle('active', next);
      btnXRay.textContent = next ? '🦴 X-Ray: AKTYWNY' : '🦴 X-Ray: Zdejmij plastiki';
    });

    container.querySelector('#g3dBtnResetCam').addEventListener('click', () => {
      if (viewer3D) viewer3D.resetCamera();
    });

    const btnMute = container.querySelector('#g3dBtnMute');
    btnMute.addEventListener('click', () => {
      const isMuted = soundEngine.toggleMute();
      btnMute.textContent = isMuted ? '🔇 Dźwięk 2T: WYCISZONY' : '🔊 Dźwięk 2T: WŁ.';
    });

    // Odpalanie / Gaszenie silnika + Manetka + Pełny pomiar na hamowni
    btnStart.addEventListener('click', () => {
      if (!latestSim.mountCheck.canMount || activeFailure) return;
      engineRunning = !engineRunning;
      dynoPullActive = false;
      if (engineRunning) {
        liveRpm = 2100;
        wotStressSec = 0;
        soundEngine.start();
      } else {
        liveRpm = 0;
        throttle01 = 0;
        throttleSlider.value = '0';
        throttlePctEl.textContent = '0%';
        soundEngine.stop();
      }
      refreshUI(false);
    });

    throttleSlider.addEventListener('input', () => {
      dynoPullActive = false;
      throttle01 = Number(throttleSlider.value) / 100;
      throttlePctEl.textContent = `${Math.round(throttle01 * 100)}%`;
      if (!engineRunning && throttle01 > 0.05 && latestSim.mountCheck.canMount && !activeFailure) {
        engineRunning = true;
        liveRpm = 2100;
        soundEngine.start();
        refreshUI(false);
      }
    });

    btnDynoPull.addEventListener('click', () => {
      if (!latestSim.mountCheck.canMount) return;
      if (activeFailure) {
        activeFailure = null;
        if (viewer3D) viewer3D.setDamagedPart(null, null);
      }
      engineRunning = true;
      dynoPullActive = true;
      liveRpm = 3000;
      throttle01 = 1.0;
      wotStressSec = 0;
      throttleSlider.value = '100';
      throttlePctEl.textContent = '100%';
      soundEngine.start();
      refreshUI(false);
    });

    // Wyścig Drag 200m + Udostępnianie URL / PNG
    container.querySelector('#g3dBtnRunDrag').addEventListener('click', () => {
      if (!latestSim.mountCheck.canMount) {
        shareToastEl.textContent = '⚠️ Najpierw usuń blokadę montażu karterów/wału!';
        return;
      }
      if (activeFailure) {
        activeFailure = null;
        if (viewer3D) viewer3D.setDamagedPart(null, null);
        refreshUI(false);
      }
      engineRunning = false;
      dynoPullActive = false;
      const rivalSim = rivalCustomSetup
        ? Math2T.simulateSetup(rivalCustomSetup)
        : Math2T.simulateSetup(DB.createStockSetup(currentSetup.engineId));
      const rivalLbl = rivalCustomSetup ? 'Setup Kolegi (Link)' : 'Seria OEM';
      dragSim.startRace(latestSim, rivalSim, rivalLbl, soundEngine);
    });

    container.querySelector('#g3dBtnCopyLink').addEventListener('click', async () => {
      const code = encodeSetupCode(currentSetup, DB);
      const isNativeApk = typeof window !== 'undefined' && window.NaprawnikPlatform && typeof window.NaprawnikPlatform.isNative === 'function' && window.NaprawnikPlatform.isNative();
      const base = (!isNativeApk && typeof location !== 'undefined' && /^https?:/.test(location.protocol))
        ? (location.origin + location.pathname)
        : 'https://naprawnik-download.pages.dev/';
      const url = `${base}?g3d=${code}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        }
        if (typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(history.state, '', `?g3d=${code}`);
        }
        shareToastEl.textContent = `✅ Skopiowano krótki link do projektu: ${url}`;
      } catch (_) {
        shareToastEl.textContent = `🔗 Link do skopiowania: ${url}`;
      }
    });

    container.querySelector('#g3dBtnExportPng').addEventListener('click', async () => {
      shareToastEl.textContent = '📸 Generowanie Karty Projektu PNG (1080×1350)...';
      const code = encodeSetupCode(currentSetup, DB);
      await exportProjectCardPng(latestSim, code);
      shareToastEl.textContent = '✅ Karta Projektu PNG gotowa!';
    });

    const friendInput = container.querySelector('#g3dFriendCodeInput');
    container.querySelector('#g3dBtnSetRival').addEventListener('click', () => {
      const parsed = decodeSetupCode(friendInput.value, DB);
      if (!parsed) {
        shareToastEl.textContent = '⚠️ Nieprawidłowy link lub kod setupu (?g3d=...).';
        return;
      }
      rivalCustomSetup = parsed;
      const rSim = Math2T.simulateSetup(parsed);
      rivalModeTagEl.textContent = `Rywal: ${rSim.engine.shortCode.toUpperCase()} (${rSim.dyno.peakHp.toFixed(1)} KM)`;
      shareToastEl.textContent = `🏎️ Załadowano rywala na Drag 200m (${rSim.dyno.peakHp.toFixed(1)} KM, Vmax ${rSim.vmaxKmh} km/h)! Kliknij START WYŚCIGU.`;
    });

    container.querySelector('#g3dBtnLoadCode').addEventListener('click', () => {
      const parsed = decodeSetupCode(friendInput.value, DB);
      if (!parsed) {
        shareToastEl.textContent = '⚠️ Nieprawidłowy link lub kod setupu (?g3d=...).';
        return;
      }
      activeFailure = null;
      wotStressSec = 0;
      if (viewer3D) viewer3D.setDamagedPart(null, null);
      currentSetup = parsed;
      refreshUI(true);
      shareToastEl.textContent = '📥 Wczytano projekt z linku do Twojego garażu!';
    });

    container.querySelector('#g3dBtnResetRival').addEventListener('click', () => {
      rivalCustomSetup = null;
      rivalModeTagEl.textContent = 'Rywal: Seria OEM';
      shareToastEl.textContent = '🔄 Przywrócono Serię OEM jako rywala na 200m.';
    });

    // --- PĘTLA FIZYKI OBROTÓW MANETKI I TESTU AWARII LIVE (60 FPS) ---
    let lastTick = performance.now();
    function liveLoop(now) {
      if (disposed) return;
      mainLoopId = requestAnimationFrame(liveLoop);
      const dt = Math.min(0.05, (now - lastTick) / 1000);
      lastTick = now;

      if (engineRunning && !activeFailure) {
        const maxPossibleRpm = Math.min(
          15400,
          Math.max(latestSim.dyno.peakHpRpm + 1500, latestSim.parts.exhaust.resMaxRpm + 1000)
        );
        const idleRpm = 1950 + Math.sin(now * 0.018) * 75;

        if (dynoPullActive) {
          // Płynny przelot pomiarowy po rolce hamowni od 3000 RPM do odcinki
          liveRpm += 2750 * dt;
          wotStressSec += dt * 1.15;
          if (liveRpm >= maxPossibleRpm) {
            dynoPullActive = false;
            throttle01 = 0;
            throttleSlider.value = '0';
            throttlePctEl.textContent = '0%';
          }
        } else {
          const targetRpm = idleRpm + Math.pow(throttle01, 0.86) * (maxPossibleRpm - idleRpm);
          const rate = targetRpm > liveRpm ? 4.8 : 2.6;
          liveRpm += (targetRpm - liveRpm) * Math.min(1, rate * dt);
          if (throttle01 > 0.68) {
            wotStressSec += dt * throttle01;
          } else {
            wotStressSec = Math.max(0, wotStressSec - dt * 0.45);
          }
        }

        // Jeśli przebogacona mieszanka 4-taktuje — obroty lekko szarpią na górze
        if (latestSim.sparkPlug.isFourStroking && throttle01 > 0.5 && liveRpm > 6500) {
          liveRpm += Math.sin(now * 0.09) * 145;
        }

        // Sprawdzenie awarii Live podczas trzymania gazu / pomiaru na hamowni
        const failEval = Math2T.evaluateLiveFailure(latestSim, wotStressSec);
        if (failEval.failed) {
          triggerMechanicalFailure(failEval.failure);
          return;
        }

        rpmReadoutEl.textContent = `${Math.round(liveRpm)} RPM`;
        tachoFillEl.style.width = `${Math.min(100, (liveRpm / 15500) * 100).toFixed(1)}%`;
        soundEngine.update(liveRpm, throttle01, latestSim);
        if (viewer3D) viewer3D.setLiveEngineState(true, liveRpm);
        AudioDyno.renderDynoChart(dynoCanvas, latestSim, {
          liveRpm,
          sweepMaxRpm: dynoPullActive ? liveRpm : 15500,
          failed: false
        });
      } else {
        rpmReadoutEl.textContent = '0 RPM';
        tachoFillEl.style.width = '0%';
      }
    }

    refreshUI(true);
    mainLoopId = requestAnimationFrame(liveLoop);

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (mainLoopId) cancelAnimationFrame(mainLoopId);
      dragSim.stop();
      soundEngine.dispose();
      if (viewer3D) viewer3D.dispose();
    }

    activeController = { dispose };
    return activeController;
  }

  function disposeActiveGarage3D() {
    if (activeController && typeof activeController.dispose === 'function') {
      activeController.dispose();
    }
    activeController = null;
  }

  const exported = {
    STORAGE_KEY,
    mount: mountGarage3D,
    dispose: disposeActiveGarage3D,
    encodeSetupCode,
    decodeSetupCode
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.NaprawnikGarage3D = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
