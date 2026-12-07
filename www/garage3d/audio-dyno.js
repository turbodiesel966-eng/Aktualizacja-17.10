/* NAPRAWNIK — GARAŻ 3D & HAMOWNIA 2T
 * FAZA 2: Wykres Hamowni „Przed i Po” na Canvasie + Syntezator Dźwięku Silnika 2T (Web Audio API)
 * Reaguje na barwę wydechu, obroty manetki, 4-taktowanie (za duża dysza) oraz dźwięk zatarcia/zerwania paska.
 */
(function (root) {
  'use strict';

  // ===========================================================================
  // 1. SYNTEZATOR DŹWIĘKU DWUSUWU 2T (Web Audio API — 0 plików MP3, 100% live)
  // ===========================================================================
  function create2TSoundEngine() {
    let ctx = null;
    let oscPrimary = null;
    let oscHarmonic = null;
    let shaper = null;
    let pipeFilter = null;
    let masterGain = null;
    let stutterLfo = null;
    let stutterGain = null;
    let running = false;
    let muted = false;

    const TONE_PRESETS = {
      muffled: { filterFreq: 420, q: 1.4, harmonicRatio: 2.0, gainScale: 0.72 },
      touring: { filterFreq: 590, q: 2.1, harmonicRatio: 2.0, gainScale: 0.85 },
      sport: { filterFreq: 860, q: 3.4, harmonicRatio: 3.0, gainScale: 0.95 },
      crisp: { filterFreq: 1120, q: 4.5, harmonicRatio: 3.0, gainScale: 1.02 },
      metallic: { filterFreq: 1450, q: 5.8, harmonicRatio: 4.0, gainScale: 1.08 },
      screamer: { filterFreq: 1820, q: 7.2, harmonicRatio: 4.0, gainScale: 1.15 }
    };

    function makeDistortionCurve(amount) {
      const n = 256;
      const curve = new Float32Array(n);
      const deg = Math.PI / 180;
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
      }
      return curve;
    }

    function ensureContext() {
      const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AudioCtx) return false;
      if (!ctx) {
        ctx = new AudioCtx();
        oscPrimary = ctx.createOscillator();
        oscHarmonic = ctx.createOscillator();
        oscPrimary.type = 'sawtooth';
        oscHarmonic.type = 'square';

        const harmGain = ctx.createGain();
        harmGain.gain.value = 0.36;

        shaper = ctx.createWaveShaper();
        shaper.curve = makeDistortionCurve(34);

        pipeFilter = ctx.createBiquadFilter();
        pipeFilter.type = 'bandpass';
        pipeFilter.frequency.value = 820;
        pipeFilter.Q.value = 3.2;

        // Modulator przerywania 4-taktującego (gdy dysza główna jest za duża!)
        stutterGain = ctx.createGain();
        stutterGain.gain.value = 1.0;

        stutterLfo = ctx.createOscillator();
        stutterLfo.type = 'square';
        stutterLfo.frequency.value = 19;
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 0.0;
        stutterLfo.connect(lfoDepth);
        lfoDepth.connect(stutterGain.gain);
        stutterGain.userData = { lfoDepth };

        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;

        oscPrimary.connect(shaper);
        oscHarmonic.connect(harmGain);
        harmGain.connect(shaper);
        shaper.connect(pipeFilter);
        pipeFilter.connect(stutterGain);
        stutterGain.connect(masterGain);
        masterGain.connect(ctx.destination);

        oscPrimary.start();
        oscHarmonic.start();
        stutterLfo.start();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return true;
    }

    function start() {
      if (!ensureContext()) return;
      running = true;
    }

    function stop() {
      running = false;
      if (ctx && masterGain) {
        try {
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        } catch (_) {}
      }
    }

    function update(rpm, throttle01, simResult) {
      if (!ctx || !running || muted) {
        if (ctx && masterGain) {
          try { masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03); } catch (_) {}
        }
        return;
      }

      const now = ctx.currentTime;
      const toneKey = (simResult && simResult.parts && simResult.parts.exhaust && simResult.parts.exhaust.tone) || 'sport';
      const preset = TONE_PRESETS[toneKey] || TONE_PRESETS.sport;

      // W silniku 2T zapłon następuje co 1 obrót wału: f0 = RPM / 60 Hz
      const baseHz = Math.max(28, rpm / 60);
      oscPrimary.frequency.setTargetAtTime(baseHz, now, 0.025);
      oscHarmonic.frequency.setTargetAtTime(baseHz * preset.harmonicRatio, now, 0.025);

      // Rezonans dyfuzora wyostrza barwę po wejściu na obroty „pipe on-cam”
      const exh = simResult && simResult.parts && simResult.parts.exhaust;
      const inPipeBand = exh && rpm >= exh.resMinRpm ? Math.min(1, (rpm - exh.resMinRpm) / 1800) : 0;
      const dynamicFilterHz = preset.filterFreq * (0.72 + throttle01 * 0.45 + inPipeBand * 0.42);
      pipeFilter.frequency.setTargetAtTime(dynamicFilterHz, now, 0.03);
      pipeFilter.Q.setTargetAtTime(preset.q * (0.85 + inPipeBand * 0.35), now, 0.03);

      // Przerywanie / 4-taktowanie przy przebogaconej dyszy głównej na wysokich obrotach
      const isRichStutter = Boolean(
        simResult &&
        simResult.sparkPlug &&
        simResult.sparkPlug.isFourStroking &&
        throttle01 > 0.45 &&
        rpm > 6200
      );
      const lfoDepthNode = stutterGain && stutterGain.userData && stutterGain.userData.lfoDepth;
      if (lfoDepthNode) {
        stutterLfo.frequency.setTargetAtTime(14 + (rpm / 1000) * 1.4, now, 0.03);
        lfoDepthNode.gain.setTargetAtTime(isRichStutter ? 0.48 : 0.0, now, 0.025);
      }

      // Charakterystyczny „ring-ding-ding” dwusuwu przy zamkniętej manetce na schodzeniu z obrotów
      let targetVol = (0.045 + throttle01 * 0.065) * preset.gainScale;
      if (throttle01 < 0.06 && rpm > 2600) {
        const popGate = Math.sin(now * 29) > 0.52 ? 0.055 : 0.012;
        targetVol = popGate * preset.gainScale;
      }
      masterGain.gain.setTargetAtTime(Math.min(0.14, targetVol), now, 0.025);
    }

    function playFailureSound() {
      stop();
      if (!ensureContext()) return;
      try {
        const now = ctx.currentTime;
        const crashOsc = ctx.createOscillator();
        const crashGain = ctx.createGain();
        crashOsc.type = 'sawtooth';
        crashOsc.frequency.setValueAtTime(640, now);
        crashOsc.frequency.exponentialRampToValueAtTime(55, now + 0.42);
        crashGain.gain.setValueAtTime(0.14, now);
        crashGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        crashOsc.connect(crashGain);
        crashGain.connect(ctx.destination);
        crashOsc.start(now);
        crashOsc.stop(now + 0.46);
      } catch (_) {}
    }

    function toggleMute() {
      muted = !muted;
      return muted;
    }

    function dispose() {
      stop();
      if (ctx) {
        try { ctx.close(); } catch (_) {}
        ctx = null;
      }
    }

    return { start, stop, update, playFailureSound, toggleMute, isMuted: () => muted, dispose };
  }

  // ===========================================================================
  // 2. WYKRES HAMOWNI NA CANVASIE („PRZED I PO”: Szara przerywana = Seria, Pomarańczowa = Setup)
  // ===========================================================================
  function renderDynoChart(canvas, simResult, liveOpts) {
    if (!canvas || !simResult || !simResult.dyno) return;
    const opts = liveOpts || {};
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(300, canvas.clientWidth || 560);
    const cssH = Math.max(210, canvas.clientHeight || 245);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    // Tło wykresu
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 42;
    const padR = 42;
    const padT = 28;
    const padB = 30;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    const curPts = simResult.dyno.points;
    const stkPts = simResult.stockBaseline.dyno.points;
    const minRpm = 3000;
    const maxRpm = 15500;

    const maxHpVal = Math.max(
      10,
      Math.ceil(Math.max(simResult.dyno.peakHp, simResult.stockBaseline.dyno.peakHp) * 1.18)
    );
    const maxNmVal = Math.max(
      8,
      Math.ceil(Math.max(simResult.dyno.peakNm, simResult.stockBaseline.dyno.peakNm) * 1.22)
    );

    const xOf = (rpm) => padL + ((rpm - minRpm) / (maxRpm - minRpm)) * plotW;
    const yOfHp = (hp) => padT + plotH - (hp / maxHpVal) * plotH;
    const yOfNm = (nm) => padT + plotH - (nm / maxNmVal) * plotH;

    // Pasmo rezonansu wydechu (zielonkawa poświata w tle)
    const exh = simResult.parts.exhaust;
    if (exh) {
      const rx1 = Math.max(padL, xOf(exh.resMinRpm));
      const rx2 = Math.min(padL + plotW, xOf(exh.resMaxRpm));
      if (rx2 > rx1) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.fillRect(rx1, padT, rx2 - rx1, plotH);
        ctx.fillStyle = 'rgba(110, 231, 183, 0.65)';
        ctx.font = 'bold 9.5px system-ui, sans-serif';
        ctx.fillText('PASMO REZONANSU', rx1 + 4, padT + 12);
      }
    }

    // Siatka i osie
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.font = '10px monospace';
    for (let i = 0; i <= 5; i++) {
      const y = padT + (plotH * i) / 5;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();

      const hpTick = ((5 - i) / 5) * maxHpVal;
      const nmTick = ((5 - i) / 5) * maxNmVal;
      ctx.fillStyle = '#fb923c';
      ctx.textAlign = 'right';
      ctx.fillText(hpTick.toFixed(0) + ' KM', padL - 5, y + 3);

      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'left';
      ctx.fillText(nmTick.toFixed(0) + ' Nm', padL + plotW + 5, y + 3);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    for (let rpm = 3000; rpm <= 15000; rpm += 2000) {
      const x = xOf(rpm);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillText((rpm / 1000).toFixed(0) + 'k', x, padT + plotH + 15);
    }
    ctx.fillText('Obroty silnika [RPM]', padL + plotW / 2, cssH - 4);

    // 1. Szara przerywana linia = SERIA OEM (PRZED)
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    stkPts.forEach((p, idx) => {
      const x = xOf(p.rpm);
      const y = yOfHp(p.hp);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // 2. Cyjanowa linia = MOMENT OBROTOWY SETUPU [Nm]
    const maxDrawRpm = opts.sweepMaxRpm || 15500;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    curPts.filter((p) => p.rpm <= maxDrawRpm).forEach((p, idx) => {
      const x = xOf(p.rpm);
      const y = yOfNm(p.nm);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 3. Pomarańczowa gruba linia = MOC AKTUALNEGO SETUPU [KM] (PO)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(249, 115, 22, 0.45)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    curPts.filter((p) => p.rpm <= maxDrawRpm).forEach((p, idx) => {
      const x = xOf(p.rpm);
      const y = yOfHp(p.hp);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Punkt szczytu mocy setupu
    if (maxDrawRpm >= simResult.dyno.peakHpRpm) {
      const px = xOf(simResult.dyno.peakHpRpm);
      const py = yOfHp(simResult.dyno.peakHp);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Żywy kursor obrotów manetki / pomiaru na hamowni
    if (opts.liveRpm && opts.liveRpm >= minRpm) {
      const lx = xOf(Math.min(maxRpm, opts.liveRpm));
      ctx.strokeStyle = opts.failed ? '#ef4444' : '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, padT);
      ctx.lineTo(lx, padT + plotH);
      ctx.stroke();

      if (opts.failed) {
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💥 AWARIA!', Math.min(padL + plotW - 35, Math.max(padL + 35, lx)), padT + 24);
      }
    }

    // Legenda u góry wykresu
    ctx.textAlign = 'left';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`--- Seria: ${simResult.stockBaseline.dyno.peakHp.toFixed(1)} KM`, padL, 16);
    ctx.fillStyle = '#f97316';
    ctx.fillText(`━━ Setup: ${simResult.dyno.peakHp.toFixed(1)} KM @ ${simResult.dyno.peakHpRpm}`, padL + 122, 16);
    if (cssW > 430) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`━━ Moment: ${simResult.dyno.peakNm.toFixed(1)} Nm`, padL + 285, 16);
    }

    ctx.restore();
  }

  const api = { create2TSoundEngine, renderDynoChart };
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NaprawnikGarageAudioDyno = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

