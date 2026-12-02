/* NAPRAWNIK v5.52 — ETAP 3: Interaktywny Stół Probierczy 3D (Elektryka) — Scena Three.js PBR + UI
 * 100% Offline (vendor/three/), leniwe ładowanie (lazy-loading) oraz pełny odzysk pamięci WebGL (dispose).
 */
(function (root) {
  'use strict';

  let activeInstance = null;

  const CAMERA_PRESETS = {
    all: { label: '🛠️ Cały stół', pos: [0.0, 6.3, 6.9], target: [0.0, 0.35, 0.1] },
    stator: { label: '🧲 Stator', pos: [-3.25, 2.55, 1.35], target: [-3.25, 0.42, -1.35] },
    cdi: { label: '🎛️ CDI', pos: [-0.15, 2.25, 0.95], target: [-0.15, 0.38, -1.55] },
    regulator: { label: '❄️ Regulator', pos: [2.95, 2.35, 1.05], target: [2.95, 0.40, -1.45] },
    coil_plug: { label: '⚡ Świeca', pos: [-2.55, 1.95, 3.65], target: [-2.85, 0.42, 1.55] },
    battery_fuse: { label: '🔋 Akumulator', pos: [2.85, 2.45, 4.15], target: [2.75, 0.48, 1.55] }
  };

  function disposeActiveWorkbench() {
    if (activeInstance && typeof activeInstance.dispose === 'function') {
      try {
        activeInstance.dispose();
      } catch (err) {
        console.warn('[Workbench3D] Błąd podczas zwalniania WebGL:', err);
      }
    }
    activeInstance = null;
  }

  // Generator tekstur proceduralnych Canvas (etykiety, uzwojenia miedzi, mata stołu) — 0 zapytań sieciowych
  function makeCanvasTexture(THREE, width, height, drawFn, isSRGB) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, width, height);
    const tex = new THREE.CanvasTexture(canvas);
    if (isSRGB && THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  }

  async function mountWorkbench3D(container) {
    if (!container) return null;
    disposeActiveWorkbench();

    const SimModule = root.NaprawnikWorkbenchSim;
    if (!SimModule || typeof SimModule.createWorkbenchSimulation !== 'function') {
      container.innerHTML = '<div class="card" style="color:#ef4444">Błąd inicjalizacji silnika fizyki stołu probierczego (workbench3d-sim.js).</div>';
      return null;
    }

    container.innerHTML = `
      <div class="wb3d-loading" id="wb3dLoadingBox">
        <div class="wb3d-spinner"></div>
        <div style="font-weight:800;font-size:15px;margin-top:10px">Inicjalizacja silnika 3D PBR (Three.js Offline)…</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px">Budowanie uzwojeń statora, modułu CDI, regulatora, świecy WN i wirtualnego multimetru</div>
      </div>
    `;

    let THREE, OrbitControls, GLTFLoader, RoomEnvironment;
    try {
      const [threeMod, orbitMod, gltfMod, envMod] = await Promise.all([
        import('./vendor/three/three.module.js'),
        import('./vendor/three/OrbitControls.js'),
        import('./vendor/three/GLTFLoader.js'),
        import('./vendor/three/RoomEnvironment.js')
      ]);
      THREE = threeMod;
      OrbitControls = orbitMod.OrbitControls;
      GLTFLoader = gltfMod.GLTFLoader;
      RoomEnvironment = envMod.RoomEnvironment;
    } catch (err) {
      console.error('[Workbench3D] Nie udało się załadować Three.js offline:', err);
      container.innerHTML = `<div class="card" style="border-color:#ef4444"><div style="color:#ef4444;font-weight:800">⚠️ Nie udało się uruchomić silnika 3D</div><div style="font-size:12px;color:var(--muted);margin-top:6px">${String(err && err.message || err)}</div></div>`;
      return null;
    }

    const sim = SimModule.createWorkbenchSimulation();
    let interactionMode = 'wire'; // 'wire' | 'disconnect' | 'probe_red' | 'probe_black'
    let selectedStartPin = null;
    let hoveredPinId = null;
    let hoveredWireId = null;
    let disposed = false;
    let rafId = 0;

    // Web Audio API dla piszczyka ciągłości (Buzzer)
    let audioCtx = null;
    let buzzerOsc = null;
    let buzzerGain = null;
    let soundMuted = false;

    function updateBuzzerSound(shouldBeep) {
      if (disposed || soundMuted || !shouldBeep) {
        if (buzzerGain && audioCtx) {
          try { buzzerGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.02); } catch (_) {}
        }
        return;
      }
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) {
          audioCtx = new Ctx();
          buzzerOsc = audioCtx.createOscillator();
          buzzerGain = audioCtx.createGain();
          buzzerOsc.type = 'square';
          buzzerOsc.frequency.value = 2650;
          buzzerGain.gain.value = 0.0001;
          buzzerOsc.connect(buzzerGain);
          buzzerGain.connect(audioCtx.destination);
          buzzerOsc.start();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        buzzerGain.gain.setTargetAtTime(0.035, audioCtx.currentTime, 0.015);
      } catch (_) {}
    }

    // Zbuduj pełny interfejs warsztatowy
    const pinOptionsHtml = Object.values(sim.PINS)
      .map((p) => `<option value="${p.id}">${p.label}</option>`)
      .join('');
    const faultOptionsHtml = Object.values(sim.FAULT_MODES)
      .map((f) => `<option value="${f.id}">${f.label}</option>`)
      .join('');
    const camButtonsHtml = Object.entries(CAMERA_PRESETS)
      .map(([id, c]) => `<button type="button" class="wb3d-chip" data-cam="${id}">${c.label}</button>`)
      .join('');

    container.innerHTML = `
      <div class="wb3d-shell">
        <div class="wb3d-top-head">
          <div>
            <div class="wb3d-badge-row">
              <span class="wb3d-live-pill">⚡ THREE.JS PBR • 100% OFFLINE</span>
              <span class="wb3d-sub-pill" id="wb3dWireCounter">Przewody: 0 / 15</span>
            </div>
            <h2 class="wb3d-title">Interaktywny Stół Probierczy 3D (Elektryka)</h2>
            <div class="wb3d-subtitle">Podłączaj przewody pin-do-pin, badaj obwód multimetrem i testuj typowe zwarcia bez palenia prawdziwego modułu CDI.</div>
          </div>
          <div class="wb3d-fault-box">
            <label for="wb3dFaultSelect">🧪 Symuluj usterkę treningową:</label>
            <select id="wb3dFaultSelect" class="wb3d-select">${faultOptionsHtml}</select>
            <div id="wb3dFaultHint" class="wb3d-fault-hint">${sim.FAULT_MODES.ok.hint}</div>
          </div>
        </div>

        <div class="wb3d-cam-bar" role="toolbar" aria-label="Presety kamery 3D">
          <span class="wb3d-bar-label">🎥 Kamera:</span>
          ${camButtonsHtml}
        </div>

        <div class="wb3d-main-grid">
          <div class="wb3d-stage-col">
            <div class="wb3d-viewport-wrap" id="wb3dViewportWrap">
              <canvas id="wb3dCanvas"></canvas>
              <div class="wb3d-hud-top">
                <div class="wb3d-status-chip" id="wb3dSimStatusChip">🔑 Zapłon: OFF (Silnik stoi)</div>
                <div class="wb3d-status-chip" id="wb3dSparkChip">⚡ Iskra: BRAK</div>
                <div class="wb3d-status-chip" id="wb3dBatChip">🔋 Aku: 12.65 V</div>
              </div>
              <div class="wb3d-pin-tooltip" id="wb3dPinTooltip" style="display:none"></div>
              <div class="wb3d-hint-bottom" id="wb3dActionHint">
                Kliknij dowolny pin 3D, a następnie drugi pin, aby poprowadzić przewód. Obracaj stół myszką lub palcem (360°).
              </div>
            </div>

            <div class="wb3d-mode-bar">
              <button type="button" class="wb3d-mode-btn active" data-mode="wire">🔌 Łącz piny (Przewód)</button>
              <button type="button" class="wb3d-mode-btn" data-mode="disconnect">✂️ Rozłącz przewód</button>
              <button type="button" class="wb3d-mode-btn probe-red" data-mode="probe_red">🔴 Sonda + (Czerwona)</button>
              <button type="button" class="wb3d-mode-btn probe-black" data-mode="probe_black">⚫ Sonda COM (Czarna)</button>
            </div>

            <div class="wb3d-action-grid">
              <button type="button" class="wb3d-act-btn primary" id="wb3dBtnKick">🔑 Włącz zapłon / Kopnij starter</button>
              <button type="button" class="wb3d-act-btn good" id="wb3dBtnRef">🔌 Podłącz poprawnie (Wzór)</button>
              <button type="button" class="wb3d-act-btn" id="wb3dBtnCheck">❓ Sprawdź połączenia</button>
              <button type="button" class="wb3d-act-btn danger" id="wb3dBtnClear">🧹 Rozłącz wszystko</button>
            </div>

            <div id="wb3dSmokeBanner" class="wb3d-smoke-banner" style="display:none"></div>
            <div id="wb3dCheckBanner" class="wb3d-check-banner" style="display:none"></div>
          </div>

          <div class="wb3d-meter-col">
            <div class="wb3d-multimeter">
              <div class="wb3d-mm-header">
                <div>
                  <div class="wb3d-mm-brand">NAPRAWNIK DMM-830 PRO</div>
                  <div class="wb3d-mm-sub">Wirtualny Multimetr Warsztatowy TrueRMS</div>
                </div>
                <button type="button" class="wb3d-mute-btn" id="wb3dMuteBtn" title="Wycisz piszczyk">🔊</button>
              </div>

              <div class="wb3d-mm-lcd" id="wb3dMmLcd">
                <div class="wb3d-mm-lcd-top">
                  <span id="wb3dMmModeTag">20V DC</span>
                  <span id="wb3dMmBuzzerIcon" style="opacity:0.18">🔊 BEEP</span>
                </div>
                <div class="wb3d-mm-lcd-main">
                  <span id="wb3dMmValue">12.65</span>
                  <span id="wb3dMmUnit" class="wb3d-mm-unit">V DC</span>
                </div>
                <div id="wb3dMmNote" class="wb3d-mm-note">Pomiar napięcia stałego DC.</div>
              </div>

              <div class="wb3d-mm-dial-label">Zakres pomiarowy (pokrętło):</div>
              <div class="wb3d-mm-ranges" id="wb3dMmRanges">
                <button type="button" class="wb3d-range-btn" data-range="OFF">OFF</button>
                <button type="button" class="wb3d-range-btn active" data-range="20V_DC">20V DC</button>
                <button type="button" class="wb3d-range-btn" data-range="200V_AC">200V AC</button>
                <button type="button" class="wb3d-range-btn" data-range="200_OHM">200 Ω</button>
                <button type="button" class="wb3d-range-btn" data-range="20K_OHM">20 kΩ</button>
                <button type="button" class="wb3d-range-btn" data-range="BUZZER">🔊 Buzzer</button>
              </div>

              <div class="wb3d-probe-selects">
                <div class="wb3d-probe-row">
                  <label for="wb3dProbeRedSel"><span class="dot-red"></span> Sonda Czerwona (+):</label>
                  <select id="wb3dProbeRedSel" class="wb3d-select compact">${pinOptionsHtml}</select>
                </div>
                <div class="wb3d-probe-row">
                  <label for="wb3dProbeBlackSel"><span class="dot-black"></span> Sonda Czarna (COM):</label>
                  <select id="wb3dProbeBlackSel" class="wb3d-select compact">${pinOptionsHtml}</select>
                </div>
              </div>

              <div class="wb3d-cheat-card">
                <div class="wb3d-cheat-title">📋 Szybkie wartości wzorcowe OEM:</div>
                <ul class="wb3d-cheat-list">
                  <li><b>Impulsator (CKP ↔ GND):</b> ~138 Ω / ~1.8 V AC</li>
                  <li><b>Cewka zasilająca CDI (HV ↔ GND):</b> ~420 Ω / ~68 V AC</li>
                  <li><b>Ładowanie statora (CHG ↔ GND):</b> ~0.85 Ω / ~28 V AC</li>
                  <li><b>Fajka + wtórne WN (20 kΩ):</b> ~8.42 kΩ (z opornikiem 5 kΩ)</li>
                  <li><b>Ładowanie Aku (20V DC):</b> 14.1–14.5 V (max 15.0 V!)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Elementy UI
    const viewportWrap = container.querySelector('#wb3dViewportWrap');
    const canvas = container.querySelector('#wb3dCanvas');
    const pinTooltip = container.querySelector('#wb3dPinTooltip');
    const actionHint = container.querySelector('#wb3dActionHint');
    const wireCounterEl = container.querySelector('#wb3dWireCounter');
    const simStatusChip = container.querySelector('#wb3dSimStatusChip');
    const sparkChip = container.querySelector('#wb3dSparkChip');
    const batChip = container.querySelector('#wb3dBatChip');
    const smokeBanner = container.querySelector('#wb3dSmokeBanner');
    const checkBanner = container.querySelector('#wb3dCheckBanner');
    const faultSelect = container.querySelector('#wb3dFaultSelect');
    const faultHint = container.querySelector('#wb3dFaultHint');
    const probeRedSel = container.querySelector('#wb3dProbeRedSel');
    const probeBlackSel = container.querySelector('#wb3dProbeBlackSel');
    const mmLcd = container.querySelector('#wb3dMmLcd');
    const mmModeTag = container.querySelector('#wb3dMmModeTag');
    const mmBuzzerIcon = container.querySelector('#wb3dMmBuzzerIcon');
    const mmValue = container.querySelector('#wb3dMmValue');
    const mmUnit = container.querySelector('#wb3dMmUnit');
    const mmNote = container.querySelector('#wb3dMmNote');
    const btnKick = container.querySelector('#wb3dBtnKick');
    const muteBtn = container.querySelector('#wb3dMuteBtn');

    probeRedSel.value = sim.state.probeRed;
    probeBlackSel.value = sim.state.probeBlack;

    // --- INICJALIZACJA SCENY THREE.JS ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1018);
    scene.fog = new THREE.FogExp2(0x0b1018, 0.032);

    const initW = Math.max(300, viewportWrap.clientWidth || 640);
    const initH = Math.max(320, viewportWrap.clientHeight || 460);

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.all.pos);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Środowisko studyjne IBL (realistyczne odbicia na stali, aluminium, miedzi i porcelanie)
    let envRenderTarget = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRenderTarget.texture;
      pmrem.dispose();
      roomEnv.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    } catch (_) {}

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.target.set(...CAMERA_PRESETS.all.target);
    controls.minDistance = 1.65;
    controls.maxDistance = 14.5;
    controls.maxPolarAngle = Math.PI * 0.475;

    // Płynna animacja kamery do presetów
    let camAnim = null;
    function flyToPreset(presetKey) {
      const p = CAMERA_PRESETS[presetKey];
      if (!p) return;
      camAnim = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(...p.pos),
        startTarget: controls.target.clone(),
        endTarget: new THREE.Vector3(...p.target),
        t: 0
      };
    }

    // Oświetlenie warsztatowe
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(4.5, 8.5, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 22.0;
    keyLight.shadow.camera.left = -6.2;
    keyLight.shadow.camera.right = 6.2;
    keyLight.shadow.camera.top = 5.2;
    keyLight.shadow.camera.bottom = -5.2;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.75);
    rimLight.position.set(-5.5, 4.8, -4.5);
    scene.add(rimLight);

    // --- BLAT STOŁU PROBIERCZEGO ---
    const benchTex = makeCanvasTexture(THREE, 1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = '#141b26';
      ctx.fillRect(0, 0, w, h);
      // Delikatna siatka serwisowa co 64px
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= w; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, w - 52, h - 52);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.12)';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('NAPRAWNIK • STÓŁ PROBIERCZY ELEKTRYKI MOTO 12V / AC-CDI', 48, h - 46);
    }, true);
    benchTex.wrapS = benchTex.wrapT = THREE.ClampToEdgeWrapping;

    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.28, 6.8),
      new THREE.MeshStandardMaterial({ map: benchTex, roughness: 0.72, metalness: 0.18 })
    );
    benchTop.position.set(0, -0.14, 0.05);
    benchTop.receiveShadow = true;
    scene.add(benchTop);

    const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.34 });
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(10.72, 0.34, 0.14), railMat);
    frontRail.position.set(0, -0.13, 3.48);
    scene.add(frontRail);
    const backRail = frontRail.clone();
    backRail.position.set(0, -0.13, -3.38);
    scene.add(backRail);

    // Tekstura miedzianych zwojów drutu nawojowego (albedo + bump)
    const copperAlbedoTex = makeCanvasTexture(THREE, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = (y / 6) % 2 === 0 ? '#d97706' : '#92400e';
        ctx.fillRect(0, y, w, 4);
        ctx.fillStyle = 'rgba(254, 215, 170, 0.35)';
        ctx.fillRect(0, y + 1, w, 1);
      }
    }, true);
    const copperBumpTex = makeCanvasTexture(THREE, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, y + 1, w, 3);
        ctx.fillStyle = '#181818';
        ctx.fillRect(0, y + 4, w, 2);
      }
    }, false);

    // Rejestry obiektów interaktywnych i animowanych
    const componentGroups = {};
    const componentSmokeAnchors = {};
    const componentTintMaterials = {};
    const pinObjects = {}; // pinId -> { hitMesh, ringMesh, worldPos: Vector3, terminalMesh }
    const pinHitMeshes = [];
    const wireMeshes = new Map(); // wireId -> Mesh

    let flywheelRotorGroup = null;
    let keyHandleGroup = null;
    let fuseLinkIntactMesh = null;
    let fuseScorchMesh = null;
    let frameCorrosionMesh = null;
    let sparkGapStart = new THREE.Vector3(-2.15, 0.52, 2.02);
    let sparkGapEnd = new THREE.Vector3(-2.15, 0.59, 2.02);

    function registerComponentMaterial(compId, mat) {
      if (!componentTintMaterials[compId]) componentTintMaterials[compId] = [];
      componentTintMaterials[compId].push({
        mat,
        origColor: mat.color ? mat.color.clone() : null,
        origEmissive: mat.emissive ? mat.emissive.clone() : null
      });
      return mat;
    }

    // Dodanie interaktywnego pinu 3D (mosiężny słupek + kolorowa tulejka izolacyjna + pierścień LED + strefa dotyku)
    const pinBrassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.22 });
    const pinChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

    function addInteractivePin(parentGroup, pinId, localX, localY, localZ, opts) {
      const def = sim.PINS[pinId];
      if (!def) return;
      const options = opts || {};
      const pinGrp = new THREE.Group();
      pinGrp.position.set(localX, localY, localZ);

      // Kolorowy kołnierz izolacyjny u podstawy
      const sleeveMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(def.wireColor || '#94a3b8'),
        roughness: 0.42,
        metalness: 0.1
      });
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.08, 16), sleeveMat);
      sleeve.position.y = 0.04;
      sleeve.castShadow = true;
      pinGrp.add(sleeve);

      // Mosiężny / stalowy trzpień konektora
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.042, options.height || 0.16, 16),
        options.chrome ? pinChromeMat : pinBrassMat
      );
      post.position.y = 0.08 + (options.height || 0.16) * 0.5;
      post.castShadow = true;
      pinGrp.add(post);

      // Świecący pierścień statusu naokoło pinu
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.085, 0.125, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.012;
      pinGrp.add(ring);

      // Niewidzialna powiększona sfera dla wygodnego klikania palcem na telefonie
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.165, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 0.14;
      hitMesh.userData.pinId = pinId;
      pinGrp.add(hitMesh);

      parentGroup.add(pinGrp);
      parentGroup.updateMatrixWorld(true);
      const worldPos = new THREE.Vector3();
      post.getWorldPosition(worldPos);
      worldPos.y += (options.height || 0.16) * 0.35;

      pinObjects[pinId] = {
        id: pinId,
        def,
        group: pinGrp,
        hitMesh,
        ringMesh: ring,
        ringMat,
        worldPos
      };
      pinHitMeshes.push(hitMesh);
    }

    // Etykieta tabliczki znamionowej na blacie pod podzespołem
    function addBenchPlate(text, x, z, width) {
      const w = width || 2.1;
      const plateTex = makeCanvasTexture(THREE, 512, 96, (ctx, cw, ch) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, cw - 8, ch - 8);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 28px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cw / 2, ch / 2);
      }, true);
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w * (96 / 512)),
        new THREE.MeshBasicMaterial({ map: plateTex })
      );
      plate.rotation.x = -Math.PI / 2;
      plate.position.set(x, 0.004, z);
      scene.add(plate);
    }

    // --- BUDOWA 6 REALISTYCZNYCH PODZESPOŁÓW PBR ---

    // 1. STATOR 8-CEWKOWY + IMPULSATOR (CKP)
    function buildProceduralStator() {
      const g = new THREE.Group();
      g.position.set(-3.25, 0.0, -1.35);

      const steelMat = registerComponentMaterial('stator', new THREE.MeshStandardMaterial({
        color: 0x94a3b8, metalness: 0.86, roughness: 0.30
      }));
      const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.42 });
      const copperMat = registerComponentMaterial('stator', new THREE.MeshStandardMaterial({
        map: copperAlbedoTex, bumpMap: copperBumpTex, bumpScale: 0.025, metalness: 0.85, roughness: 0.26
      }));
      const hvWrapMat = registerComponentMaterial('stator', new THREE.MeshStandardMaterial({
        color: 0x991b1b, roughness: 0.55, metalness: 0.08
      }));

      // Podstawa dystansowa
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.18, 28), darkSteelMat);
      stand.position.y = 0.09;
      stand.castShadow = true;
      g.add(stand);

      // Rdzeń pakietowany statora (pierścień centralny + otwór na wał + 3 otwory montażowe)
      const coreHub = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.22, 32), steelMat);
      coreHub.position.y = 0.28;
      coreHub.castShadow = true;
      g.add(coreHub);

      const boreHole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 24), new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.9 }));
      boreHole.position.y = 0.28;
      g.add(boreHole);

      for (let b = 0; b < 3; b++) {
        const ang = (b * Math.PI * 2) / 3;
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.27, 6), pinChromeMat);
        bolt.position.set(Math.cos(ang) * 0.41, 0.28, Math.sin(ang) * 0.41);
        g.add(bolt);
      }

      // 8 ramion rdzenia + 7 cewek miedzianych + 1 cewka zasilająca CDI (owinięta czerwoną izolacją)
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8;
        const poleGrp = new THREE.Group();
        poleGrp.rotation.y = angle;

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.44), steelMat);
        arm.position.set(0, 0.28, 0.68);
        poleGrp.add(arm);

        const isHvSource = i === 0;
        const coil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.165, 0.165, 0.30, 20),
          isHvSource ? hvWrapMat : copperMat
        );
        coil.rotation.x = Math.PI / 2;
        coil.position.set(0, 0.28, 0.69);
        coil.castShadow = true;
        poleGrp.add(coil);

        // Nabiegunnik stalowy T-kształtny na końcu cewki
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.065), steelMat);
        shoe.position.set(0, 0.28, 0.90);
        shoe.castShadow = true;
        poleGrp.add(shoe);

        g.add(poleGrp);
      }

      // Obracający się pierścień podglądu koła magnesowego z wypustką wyzwalającą impulsator
      flywheelRotorGroup = new THREE.Group();
      flywheelRotorGroup.position.y = 0.28;
      const rotorRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.03, 0.026, 10, 48),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.28, transparent: true, opacity: 0.55 })
      );
      rotorRing.rotation.x = Math.PI / 2;
      flywheelRotorGroup.add(rotorRing);
      const triggerReluctor = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.12, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.75, roughness: 0.25 })
      );
      triggerReluctor.position.set(0, 0, -1.04);
      flywheelRotorGroup.add(triggerReluctor);
      g.add(flywheelRotorGroup);

      // Zewnętrzny Impulsator (Pickup CKP) na stalowym uchwycie z rdzeniem magnetycznym
      const pkpBracket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.26), steelMat);
      pkpBracket.position.set(0.0, 0.05, -1.24);
      g.add(pkpBracket);

      const pkpBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.28, 0.28),
        registerComponentMaterial('stator', new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.48, metalness: 0.12 }))
      );
      pkpBody.position.set(0.0, 0.21, -1.27);
      pkpBody.castShadow = true;
      g.add(pkpBody);

      const pkpPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 16), pinChromeMat);
      pkpPole.rotation.x = Math.PI / 2;
      pkpPole.position.set(0.0, 0.24, -1.11);
      g.add(pkpPole);

      // Listwa zaciskowa wyprowadzeń statora z przodu podzespołu
      const termBlock = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.15, 0.34),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.15 })
      );
      termBlock.position.set(0, 0.075, 1.28);
      termBlock.castShadow = true;
      g.add(termBlock);

      scene.add(g);
      addInteractivePin(g, 'STATOR_HV', -0.54, 0.15, 1.28);
      addInteractivePin(g, 'STATOR_CHG', -0.27, 0.15, 1.28);
      addInteractivePin(g, 'STATOR_LGT', 0.0, 0.15, 1.28);
      addInteractivePin(g, 'STATOR_PKP', 0.27, 0.15, 1.28);
      addInteractivePin(g, 'STATOR_GND', 0.54, 0.15, 1.28, { chrome: true });

      addBenchPlate('1. STATOR 8-CEWKOWY + IMPULSATOR', -3.25, 0.32, 2.35);
      componentGroups.stator = g;
      componentSmokeAnchors.stator = new THREE.Vector3(-3.25, 0.42, -1.35);
    }

    // 2. MODUŁ ZAPŁONOWY CDI (6-PIN AC/DC, GNIAZDO 4+2)
    function buildProceduralCDI() {
      const g = new THREE.Group();
      g.position.set(-0.15, 0.0, -1.55);

      const cdiLabelTex = makeCanvasTexture(THREE, 512, 320, (ctx, w, h) => {
        ctx.fillStyle = '#141619';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 5;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.fillStyle = '#f97316';
        ctx.font = 'bold 34px system-ui, sans-serif';
        ctx.fillText('CDI UNIT 6-PIN (4+2)', 36, 66);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '22px monospace';
        ctx.fillText('1:PKP   2:COIL   3:GND', 36, 128);
        ctx.fillText('4:AC-HV 5:KILL   6:+12V', 36, 168);
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText('NAPRAWNIK RACING • EPOXY POTTED', 36, 265);
      }, true);

      const caseMat = registerComponentMaterial('cdi', new THREE.MeshStandardMaterial({
        color: 0x181a1f, roughness: 0.58, metalness: 0.12
      }));
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.52, 0.98), caseMat);
      body.position.set(0, 0.28, -0.14);
      body.castShadow = true;
      g.add(body);

      // Gumowa obejma montażowa wokół obudowy CDI
      const sleeve = new THREE.Mesh(
        new THREE.BoxGeometry(1.44, 0.24, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x090b0e, roughness: 0.88 })
      );
      sleeve.position.set(0, 0.28, -0.22);
      g.add(sleeve);

      const topLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(1.24, 0.78),
        new THREE.MeshStandardMaterial({ map: cdiLabelTex, roughness: 0.45 })
      );
      topLabel.rotation.x = -Math.PI / 2;
      topLabel.position.set(0, 0.545, -0.14);
      g.add(topLabel);

      // Profilowana biała kostka 4+2 z zatopioną żywicą podstawą
      const resinBase = new THREE.Mesh(
        new THREE.BoxGeometry(1.30, 0.16, 0.54),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.25 })
      );
      resinBase.position.set(0, 0.08, 0.56);
      g.add(resinBase);

      const nylonMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.05 });
      const shroud4 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.42), nylonMat);
      shroud4.position.set(-0.24, 0.18, 0.56);
      shroud4.castShadow = true;
      g.add(shroud4);

      const shroud2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), nylonMat);
      shroud2.position.set(0.41, 0.18, 0.56);
      shroud2.castShadow = true;
      g.add(shroud2);

      scene.add(g);
      // Gniazdo 4-pin (lewa sekcja) + Gniazdo 2-pin (prawa sekcja)
      addInteractivePin(g, 'CDI_PKP', -0.46, 0.28, 0.44);
      addInteractivePin(g, 'CDI_COIL', -0.06, 0.28, 0.44);
      addInteractivePin(g, 'CDI_GND', -0.46, 0.28, 0.69);
      addInteractivePin(g, 'CDI_KILL', -0.06, 0.28, 0.69);
      addInteractivePin(g, 'CDI_AC_IN', 0.31, 0.28, 0.44);
      addInteractivePin(g, 'CDI_DC12', 0.51, 0.28, 0.69);

      addBenchPlate('2. MODUŁ ZAPŁONOWY CDI (6-PIN)', -0.15, -0.42, 2.15);
      componentGroups.cdi = g;
      componentSmokeAnchors.cdi = new THREE.Vector3(-0.15, 0.56, -1.55);
    }

    // 3. REGULATOR NAPIĘCIA 4-PIN Z RADIATOREM ALUMINIOWYM
    function buildProceduralRegulator() {
      const g = new THREE.Group();
      g.position.set(2.95, 0.0, -1.45);

      const aluMat = registerComponentMaterial('regulator', new THREE.MeshStandardMaterial({
        color: 0xcbd5e1, metalness: 0.88, roughness: 0.28
      }));

      // Podstawa odlewu + ucho montażowe z otworem
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 1.08), aluMat);
      base.position.set(0, 0.11, -0.12);
      base.castShadow = true;
      g.add(base);

      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24), aluMat);
      flange.position.set(0, 0.07, -0.76);
      g.add(flange);
      const boltHole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 16), new THREE.MeshStandardMaterial({ color: 0x0b1018 }));
      boltHole.position.set(0, 0.07, -0.76);
      g.add(boltHole);

      // 8 głębokich żeber chłodzących radiatora
      for (let f = 0; f < 8; f++) {
        const finX = -0.56 + f * 0.16;
        const finH = f === 0 || f === 7 ? 0.30 : 0.40;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.065, finH, 0.96), aluMat);
        fin.position.set(finX, 0.22 + finH * 0.5, -0.12);
        fin.castShadow = true;
        g.add(fin);
      }

      // Zielono-grafitowe gniazdo 4-pinowe z przodu regulatora
      const connShell = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.22, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.46, metalness: 0.12 })
      );
      connShell.position.set(0, 0.11, 0.58);
      connShell.castShadow = true;
      g.add(connShell);

      scene.add(g);
      addInteractivePin(g, 'REG_AC_CHG', -0.40, 0.22, 0.58);
      addInteractivePin(g, 'REG_AC_LGT', -0.13, 0.22, 0.58);
      addInteractivePin(g, 'REG_DC_OUT', 0.14, 0.22, 0.58);
      addInteractivePin(g, 'REG_GND', 0.41, 0.22, 0.58);

      addBenchPlate('3. REGULATOR NAPIĘCIA (4-PIN)', 2.95, -0.42, 2.15);
      componentGroups.regulator = g;
      componentSmokeAnchors.regulator = new THREE.Vector3(2.95, 0.58, -1.45);
    }

    // 4. CEWKA WN + PRZEWÓD WYSOKIEGO NAPIĘCIA + FAJKA 90° + ŚWIECA ZAPŁONOWA
    function buildProceduralCoilAndSparkPlug() {
      const g = new THREE.Group();
      g.position.set(-2.95, 0.0, 1.55);

      const coilMat = registerComponentMaterial('coil_plug', new THREE.MeshStandardMaterial({
        color: 0x18181b, roughness: 0.44, metalness: 0.16
      }));
      const coreSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.30 });

      // Lamelowany rdzeń montażowy cewki WN
      const coreBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 1.32), coreSteel);
      coreBar.position.set(-0.48, 0.18, 0.0);
      coreBar.castShadow = true;
      g.add(coreBar);

      // Cylindryczny korpus cewki WN
      const coilBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.88, 28), coilMat);
      coilBody.rotation.x = Math.PI / 2;
      coilBody.position.set(-0.48, 0.30, 0.0);
      coilBody.castShadow = true;
      g.add(coilBody);

      // Kołnierz wyjścia przewodu WN
      const hvNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.22, 18), coilMat);
      hvNozzle.rotation.z = -Math.PI / 3;
      hvNozzle.position.set(-0.28, 0.44, 0.18);
      g.add(hvNozzle);

      // Gruby czarny przewód wysokiego napięcia prowadzący do fajki 90°
      const hvCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 0.48, 0.20),
        new THREE.Vector3(0.05, 0.72, 0.10),
        new THREE.Vector3(0.38, 0.68, -0.18),
        new THREE.Vector3(0.62, 0.42, -0.26)
      ]);
      const hvCable = new THREE.Mesh(
        new THREE.TubeGeometry(hvCurve, 28, 0.048, 12, false),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.08 })
      );
      hvCable.castShadow = true;
      g.add(hvCable);

      // Gumowa fajka 90° (NGK style, z rezystorem 5 kΩ)
      const bootMat = registerComponentMaterial('coil_plug', new THREE.MeshStandardMaterial({
        color: 0x991b1b, roughness: 0.58, metalness: 0.08
      }));
      const bootVert = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.32, 18), bootMat);
      bootVert.position.set(0.64, 0.36, -0.24);
      bootVert.castShadow = true;
      g.add(bootVert);

      const bootHoriz = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.34, 18), bootMat);
      bootHoriz.rotation.x = Math.PI / 2;
      bootHoriz.position.set(0.64, 0.26, -0.08);
      bootHoriz.castShadow = true;
      g.add(bootHoriz);

      // ŚWIECA ZAPŁONOWA (porcelana z 5 żebrami, sześciokąt na klucz 16mm, gwint M14, elektrody)
      const plugGrp = new THREE.Group();
      plugGrp.position.set(0.64, 0.26, 0.08);

      const ceramicMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc, roughness: 0.12, metalness: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.06
      });
      const ceramicCore = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.36, 24), ceramicMat);
      ceramicCore.rotation.x = Math.PI / 2;
      ceramicCore.position.z = 0.14;
      ceramicCore.castShadow = true;
      plugGrp.add(ceramicCore);

      // Niebieskie pierścienie i karbowania izolatora porcelanowego
      const blueBandMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25 });
      for (let r = 0; r < 4; r++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.012, 10, 24), r === 1 ? blueBandMat : ceramicMat);
        rib.position.z = 0.04 + r * 0.055;
        plugGrp.add(rib);
      }

      // Sześciokąt pod klucz świecowy + podkładka uszczelniająca
      const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.14, 6), pinChromeMat);
      hexNut.rotation.x = Math.PI / 2;
      hexNut.position.z = 0.36;
      hexNut.castShadow = true;
      plugGrp.add(hexNut);

      // Gwintowany korpus M14x1.25
      const threadBody = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.22, 24), coreSteel);
      threadBody.rotation.x = Math.PI / 2;
      threadBody.position.z = 0.53;
      plugGrp.add(threadBody);
      for (let t = 0; t < 5; t++) {
        const th = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.009, 8, 22), pinChromeMat);
        th.position.z = 0.45 + t * 0.036;
        plugGrp.add(th);
      }

      // Elektroda środkowa + zagięta elektroda boczna (masowa) z widoczną przerwą iskrową!
      const centerElec = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.075, 12), pinChromeMat);
      centerElec.rotation.x = Math.PI / 2;
      centerElec.position.z = 0.675;
      plugGrp.add(centerElec);

      const sideStrapVert = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.095, 0.022), coreSteel);
      sideStrapVert.position.set(0, 0.068, 0.65);
      plugGrp.add(sideStrapVert);
      const sideStrapTip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.020, 0.095), coreSteel);
      sideStrapTip.position.set(0, 0.105, 0.695);
      plugGrp.add(sideStrapTip);

      // Metalowy stojak probierczy podtrzymujący świecę
      const plugStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.14), coreSteel);
      plugStand.position.set(0.64, 0.11, 0.44);
      g.add(plugStand);

      g.add(plugGrp);
      scene.add(g);

      // Oblicz dokładne współrzędne światowe przerwy iskrowej dla łuku 3D!
      g.updateMatrixWorld(true);
      sparkGapStart = new THREE.Vector3(0.64, 0.26, 0.795).applyMatrix4(g.matrixWorld);
      sparkGapEnd = new THREE.Vector3(0.64, 0.355, 0.795).applyMatrix4(g.matrixWorld);

      addInteractivePin(g, 'COIL_PRI', -0.62, 0.24, -0.58);
      addInteractivePin(g, 'COIL_GND', -0.34, 0.24, -0.58, { chrome: true });
      addInteractivePin(g, 'PLUG_CAP', 0.64, 0.50, -0.24);
      addInteractivePin(g, 'PLUG_BODY', 0.64, 0.22, 0.44, { chrome: true });

      addBenchPlate('4. CEWKA WN + FAJKA 5kΩ + ŚWIECA', -2.55, 2.68, 2.55);
      componentGroups.coil_plug = g;
      componentSmokeAnchors.coil_plug = new THREE.Vector3(-3.35, 0.45, 1.55);
    }

    // 5. AKUMULATOR 12V AGM + PRZEZROCZYSTA OPRAWKA BEZPIECZNIKA 15A
    function buildProceduralBatteryAndFuse() {
      const g = new THREE.Group();
      g.position.set(2.75, 0.0, 1.55);

      const batCaseMat = registerComponentMaterial('battery_fuse', new THREE.MeshStandardMaterial({
        color: 0x111827, roughness: 0.52, metalness: 0.10
      }));
      const batBox = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.92, 0.92), batCaseMat);
      batBox.position.set(0.18, 0.46, 0.08);
      batBox.castShadow = true;
      g.add(batBox);

      const batLid = new THREE.Mesh(
        new THREE.BoxGeometry(1.52, 0.12, 0.96),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38 })
      );
      batLid.position.set(0.18, 0.96, 0.08);
      batLid.castShadow = true;
      g.add(batLid);

      // Etykieta frontowa akumulatora
      const batTex = makeCanvasTexture(THREE, 512, 256, (ctx, w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, 0, w, 58);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px system-ui, sans-serif';
        ctx.fillText('NAPRAWNIK AGM 12V 7Ah', 24, 41);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 28px monospace';
        ctx.fillText('YTX7A-BS • 120A CCA', 24, 118);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '22px system-ui, sans-serif';
        ctx.fillText('Napięcie spoczynkowe: 12.65 V', 24, 172);
        ctx.fillText('Ładowanie wzorcowe: 14.1–14.5 V', 24, 212);
      }, true);
      const frontSticker = new THREE.Mesh(
        new THREE.PlaneGeometry(1.32, 0.66),
        new THREE.MeshStandardMaterial({ map: batTex, roughness: 0.4 })
      );
      frontSticker.position.set(0.18, 0.46, 0.545);
      g.add(frontSticker);

      // Czerwona osłona klemy (+) i czarna klemy (−)
      const redCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
      redCap.position.set(-0.34, 1.04, -0.12);
      g.add(redCap);

      const blkCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.5 }));
      blkCap.position.set(0.68, 1.04, -0.12);
      g.add(blkCap);

      // OPRAWKA BEZPIECZNIKA PŁYTKOWEGO 15A (niebieski półprzezroczysty korpus + widoczny topik S!)
      const fuseBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.18, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
      );
      fuseBase.position.set(-0.98, 0.09, 0.06);
      fuseBase.castShadow = true;
      g.add(fuseBase);

      const fuseShell = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.52),
        new THREE.MeshPhysicalMaterial({
          color: 0x0284c7,
          transparent: true,
          opacity: 0.50,
          roughness: 0.12,
          metalness: 0.05,
          clearcoat: 0.9
        })
      );
      fuseShell.position.set(-0.98, 0.34, 0.06);
      g.add(fuseShell);

      // Srebrny drucik topikowy wewnątrz bezpiecznika 15A (znika przy przepaleniu!)
      const linkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.98, 0.24, -0.14),
        new THREE.Vector3(-0.98, 0.40, -0.05),
        new THREE.Vector3(-0.98, 0.30, 0.06),
        new THREE.Vector3(-0.98, 0.40, 0.17),
        new THREE.Vector3(-0.98, 0.24, 0.25)
      ]);
      fuseLinkIntactMesh = new THREE.Mesh(
        new THREE.TubeGeometry(linkCurve, 20, 0.018, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.95, roughness: 0.15, emissive: 0x38bdf8, emissiveIntensity: 0.2 })
      );
      g.add(fuseLinkIntactMesh);

      // Czarny osad spalonego łuku elektrycznego wewnątrz bezpiecznika (widoczny po przepaleniu!)
      fuseScorchMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.95, emissive: 0x7f1d1d, emissiveIntensity: 0.45 })
      );
      fuseScorchMesh.position.set(-0.98, 0.35, 0.06);
      fuseScorchMesh.visible = false;
      g.add(fuseScorchMesh);

      scene.add(g);
      addInteractivePin(g, 'BAT_POS', -0.34, 1.10, -0.12);
      addInteractivePin(g, 'BAT_NEG', 0.68, 1.10, -0.12, { chrome: true });
      addInteractivePin(g, 'FUSE_IN', -0.98, 0.18, -0.26);
      addInteractivePin(g, 'FUSE_OUT', -0.98, 0.18, 0.38);

      addBenchPlate('5. AKUMULATOR 12V + BEZPIECZNIK 15A', 2.45, 2.68, 2.75);
      componentGroups.battery_fuse = g;
      componentSmokeAnchors.battery_fuse = new THREE.Vector3(1.77, 0.45, 1.61);
    }

    // 6. STACYJKA Z KLUCZYKIEM + PUNKT MASY RAMY (GND)
    function buildProceduralIgnitionAndGround() {
      const g = new THREE.Group();
      g.position.set(0.0, 0.0, 1.65);

      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.25 });
      const ignStand = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.76), bodyMat);
      ignStand.position.set(-0.42, 0.07, 0.0);
      ignStand.castShadow = true;
      g.add(ignStand);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.48, 28), bodyMat);
      barrel.position.set(-0.42, 0.36, -0.08);
      barrel.castShadow = true;
      g.add(barrel);

      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 28), pinChromeMat);
      bezel.position.set(-0.42, 0.61, -0.08);
      g.add(bezel);

      // Obracany kluczyk w stacyjce (OFF ↔ ON)
      keyHandleGroup = new THREE.Group();
      keyHandleGroup.position.set(-0.42, 0.64, -0.08);
      const keyBlade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.09), pinChromeMat);
      keyBlade.position.y = 0.06;
      keyHandleGroup.add(keyBlade);
      const keyBow = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.22, 0.28),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
      );
      keyBow.position.y = 0.22;
      keyBow.castShadow = true;
      keyHandleGroup.add(keyBow);
      g.add(keyHandleGroup);

      // Wycinek stalowej rury ramy motocykla z zeszlifowanym oczkiem i śrubą masową M6 (FRAME_GND)
      const frameTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 1.24, 22),
        new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.65, roughness: 0.38 })
      );
      frameTube.rotation.x = Math.PI / 2;
      frameTube.position.set(0.52, 0.16, 0.0);
      frameTube.castShadow = true;
      g.add(frameTube);

      const bareMetalBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.09, 20), pinChromeMat);
      bareMetalBoss.position.set(0.52, 0.29, 0.0);
      g.add(bareMetalBoss);

      // Rdza / nalot korozyjny pokazywany podczas symulacji usterki 'open_gnd'!
      frameCorrosionMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.20, 0.10, 18),
        new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.95, metalness: 0.1 })
      );
      frameCorrosionMesh.position.set(0.52, 0.295, 0.0);
      frameCorrosionMesh.visible = false;
      g.add(frameCorrosionMesh);

      scene.add(g);
      addInteractivePin(g, 'IGN_IN', -0.68, 0.14, 0.26);
      addInteractivePin(g, 'IGN_ACC', -0.42, 0.14, 0.26);
      addInteractivePin(g, 'IGN_KILL', -0.16, 0.14, 0.26);
      addInteractivePin(g, 'FRAME_GND', 0.52, 0.33, 0.0, { chrome: true, height: 0.20 });

      addBenchPlate('6. STACYJKA + MASA RAMY (GND)', 0.05, 2.68, 2.25);
      componentGroups.ignition_ground = g;
      componentSmokeAnchors.ignition_ground = new THREE.Vector3(-0.42, 0.55, 1.65);
    }

    buildProceduralStator();
    buildProceduralCDI();
    buildProceduralRegulator();
    buildProceduralCoilAndSparkPlug();
    buildProceduralBatteryAndFuse();
    buildProceduralIgnitionAndGround();

    // Architektura hybrydowa: sprawdź manifest opcjonalnych modeli .glb w assets/models/electrical/manifest.json
    (async () => {
      try {
        const res = await fetch('./assets/models/electrical/manifest.json');
        if (!res.ok || disposed) return;
        const manifest = await res.json();
        const models = manifest && manifest.models ? manifest.models : {};
        const entries = Object.entries(models).filter(([, url]) => typeof url === 'string' && url.endsWith('.glb'));
        if (!entries.length || disposed) return;
        const loader = new GLTFLoader();
        for (const [compId, glbPath] of entries) {
          if (disposed || !componentGroups[compId]) break;
          loader.load(glbPath, (gltf) => {
            if (disposed || !gltf || !gltf.scene) return;
            const grp = componentGroups[compId];
            // Zachowaj interaktywne piny, podmień geometrię wizualną na .glb
            const keepPins = grp.children.filter((ch) => ch.children && ch.children.some((sub) => sub.userData && sub.userData.pinId));
            grp.clear();
            gltf.scene.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
            grp.add(gltf.scene);
            keepPins.forEach((p) => grp.add(p));
          }, undefined, () => {});
        }
      } catch (_) {}
    })();

    // --- SONDY POMIAROWE 3D MULTIMETRU (CZERWONA + I CZARNA COM) ---
    function createProbe3D(hexColor) {
      const pGrp = new THREE.Group();
      const needle = new THREE.Mesh(
        new THREE.ConeGeometry(0.022, 0.22, 14),
        pinChromeMat
      );
      needle.rotation.x = Math.PI;
      needle.position.y = 0.11;
      pGrp.add(needle);

      const handleMat = new THREE.MeshStandardMaterial({ color: hexColor, roughness: 0.35, metalness: 0.1 });
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.036, 0.62, 16), handleMat);
      handle.position.y = 0.52;
      handle.castShadow = true;
      pGrp.add(handle);

      const guardRing = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.035, 18), handleMat);
      guardRing.position.y = 0.24;
      pGrp.add(guardRing);

      // Lekkie pochylenie jak trzymana w dłoni sonda pomiarowa
      const tiltWrap = new THREE.Group();
      pGrp.rotation.z = hexColor === 0xdc2626 ? -0.34 : 0.34;
      pGrp.rotation.x = 0.22;
      tiltWrap.add(pGrp);
      scene.add(tiltWrap);
      return tiltWrap;
    }

    const probeRed3D = createProbe3D(0xdc2626);
    const probeBlack3D = createProbe3D(0x1e293b);

    function syncProbes3D() {
      const rObj = pinObjects[sim.state.probeRed];
      const bObj = pinObjects[sim.state.probeBlack];
      if (rObj) {
        probeRed3D.visible = sim.state.meterMode !== 'OFF';
        probeRed3D.position.copy(rObj.worldPos);
        probeRed3D.position.y += 0.04;
      } else {
        probeRed3D.visible = false;
      }
      if (bObj) {
        probeBlack3D.visible = sim.state.meterMode !== 'OFF';
        probeBlack3D.position.copy(bObj.worldPos);
        // Jeśli obie sondy są na tym samym pinie, rozsuń lekko końcówki
        if (sim.state.probeRed === sim.state.probeBlack) {
          probeBlack3D.position.x += 0.05;
        }
        probeBlack3D.position.y += 0.04;
      } else {
        probeBlack3D.visible = false;
      }
    }

    // --- PRZEWODY 3D (CatmullRomCurve3 + TubeGeometry) ---
    function clearAllWireMeshes() {
      for (const [, mesh] of wireMeshes.entries()) {
        scene.remove(mesh);
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) mesh.material.dispose();
      }
      wireMeshes.clear();
    }

    function rebuildWireMeshes() {
      const desiredIds = new Set(sim.state.wires.map((w) => w.id));
      for (const [id, mesh] of wireMeshes.entries()) {
        if (!desiredIds.has(id)) {
          scene.remove(mesh);
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) mesh.material.dispose();
          wireMeshes.delete(id);
        }
      }

      sim.state.wires.forEach((w, idx) => {
        if (wireMeshes.has(w.id)) return;
        const pA = pinObjects[w.from];
        const pB = pinObjects[w.to];
        if (!pA || !pB) return;

        const vA = pA.worldPos.clone();
        const vB = pB.worldPos.clone();
        const dist = vA.distanceTo(vB);
        const lift = Math.min(1.15, Math.max(0.32, dist * 0.24)) + (idx % 4) * 0.045;
        const mid = vA.clone().lerp(vB, 0.5);
        mid.y = Math.max(vA.y, vB.y) + lift;
        const q1 = vA.clone().lerp(mid, 0.45); q1.y += lift * 0.28;
        const q2 = vB.clone().lerp(mid, 0.45); q2.y += lift * 0.28;

        const curve = new THREE.CatmullRomCurve3([vA, q1, mid, q2, vB]);
        const geom = new THREE.TubeGeometry(curve, 32, 0.032, 10, false);
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(w.color || '#ef4444'),
          roughness: 0.36,
          metalness: 0.08
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.castShadow = true;
        mesh.userData.wireId = w.id;
        mesh.userData.baseColor = new THREE.Color(w.color || '#ef4444');
        scene.add(mesh);
        wireMeshes.set(w.id, mesh);
      });
    }

    // --- EFEKTY SPECJALNE 3D: ISKRA NA ŚWIECY + CZĄSTECZKI DYMU I ZWARCIA ---
    const sparkPoints = new Float32Array(7 * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPoints, 3));
    const sparkMat = new THREE.LineBasicMaterial({ color: 0x93c5fd, linewidth: 2 });
    const sparkLine = new THREE.Line(sparkGeo, sparkMat);
    sparkLine.visible = false;
    scene.add(sparkLine);

    const sparkLight = new THREE.PointLight(0x60a5fa, 0, 2.8);
    sparkLight.position.copy(sparkGapStart).lerp(sparkGapEnd, 0.5);
    scene.add(sparkLight);

    // Pula 36 kłębów dymu 3D oraz 28 iskier zwarciowych (zero alokacji w pętli klatek!)
    const smokePool = [];
    const smokeGeo = new THREE.SphereGeometry(0.11, 10, 10);
    for (let i = 0; i < 36; i++) {
      const smMat = new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.0, depthWrite: false });
      const m = new THREE.Mesh(smokeGeo, smMat);
      m.visible = false;
      scene.add(m);
      smokePool.push({ mesh: m, mat: smMat, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0 });
    }

    const burstPool = [];
    const burstGeo = new THREE.SphereGeometry(0.032, 6, 6);
    const burstMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(burstGeo, burstMat);
      m.visible = false;
      scene.add(m);
      burstPool.push({ mesh: m, life: 0, vx: 0, vy: 0, vz: 0 });
    }

    function triggerSparkBurstAt(originVec) {
      if (!originVec) return;
      for (const b of burstPool) {
        b.life = 0.35 + Math.random() * 0.45;
        b.mesh.position.copy(originVec);
        b.mesh.visible = true;
        b.vx = (Math.random() - 0.5) * 3.4;
        b.vy = 1.4 + Math.random() * 2.8;
        b.vz = (Math.random() - 0.5) * 3.4;
      }
    }

    let smokeSpawnTimer = 0;
    function spawnSmokePuff(originVec) {
      const slot = smokePool.find((s) => s.life <= 0);
      if (!slot || !originVec) return;
      slot.maxLife = 1.6 + Math.random() * 0.9;
      slot.life = slot.maxLife;
      slot.mesh.position.set(
        originVec.x + (Math.random() - 0.5) * 0.26,
        originVec.y + Math.random() * 0.08,
        originVec.z + (Math.random() - 0.5) * 0.26
      );
      slot.mesh.scale.setScalar(0.55);
      slot.mesh.visible = true;
      slot.vx = (Math.random() - 0.5) * 0.32;
      slot.vy = 0.65 + Math.random() * 0.45;
      slot.vz = (Math.random() - 0.5) * 0.32;
    }

    // --- SYNCHRONIZACJA STANU SYMULACJI Z WIDOKIEM 3D I MULTIMETREM ---
    let lastKnownSmokeCode = null;

    function refreshAllUIAndVisuals() {
      const evalRes = sim.evaluateCircuit();
      const mm = sim.measureMultimeter();

      rebuildWireMeshes();
      syncProbes3D();

      // Licznik przewodów
      wireCounterEl.textContent = `Przewody: ${sim.state.wires.length} / ${sim.REFERENCE_WIRES.length}`;

      // Chipy statusu w oknie 3D
      simStatusChip.textContent = sim.state.cranking
        ? '🔑 Zapłon: ON (Rozruch aktywny)'
        : (sim.state.ignitionOn ? '🔑 Zapłon: ON' : '🔑 Zapłon: OFF (Silnik stoi)');
      simStatusChip.className = 'wb3d-status-chip' + (sim.state.cranking ? ' ok' : '');

      sparkChip.textContent = evalRes.hasSpark ? '⚡ Iskra: MOCNA (NIEBIESKA)' : '⚡ Iskra: BRAK';
      sparkChip.className = 'wb3d-status-chip' + (evalRes.hasSpark ? ' spark' : '');

      batChip.textContent = `🔋 Aku: ${evalRes.batteryVoltage.toFixed(2)} V${sim.state.fuseBlown ? ' • [SPALONY FUSE 15A!]' : ''}`;
      batChip.className = 'wb3d-status-chip' + (evalRes.batteryVoltage > 15.2 || sim.state.fuseBlown ? ' danger' : (evalRes.isCharging ? ' ok' : ''));

      btnKick.textContent = sim.state.cranking
        ? '🛑 Wyłącz zapłon / Zatrzymaj silnik'
        : '🔑 Włącz zapłon / Kopnij starter';
      btnKick.classList.toggle('running', sim.state.cranking);

      // Bezpiecznik 15A 3D + Korozja masy ramy 3D + Kluczyk stacyjki 3D
      if (fuseLinkIntactMesh) fuseLinkIntactMesh.visible = !sim.state.fuseBlown;
      if (fuseScorchMesh) fuseScorchMesh.visible = Boolean(sim.state.fuseBlown);
      if (frameCorrosionMesh) frameCorrosionMesh.visible = sim.state.faultMode === 'open_gnd';
      if (keyHandleGroup) keyHandleGroup.rotation.y = sim.state.ignitionOn ? -0.68 : 0.0;

      // Przyciemnienie / żarzenie uszkodzonych podzespołów („Test Dymny”)
      Object.entries(componentTintMaterials).forEach(([compId, list]) => {
        const burned = Boolean(sim.state.damagedComponents[compId]);
        list.forEach(({ mat, origColor, origEmissive }) => {
          if (burned) {
            if (mat.color && origColor) mat.color.copy(origColor).multiplyScalar(0.38);
            if (mat.emissive) mat.emissive.setHex(0x991b1b);
            mat.emissiveIntensity = 0.55;
          } else {
            if (mat.color && origColor) mat.color.copy(origColor);
            if (mat.emissive && origEmissive) mat.emissive.copy(origEmissive);
            mat.emissiveIntensity = 0.0;
          }
        });
      });

      // Wybuch iskier przy świeżym zwarciu / spaleniu bezpiecznika
      const activeAlert = evalRes.smokeEvent || sim.state.lastSmokeAlert;
      if (evalRes.smokeEvent && evalRes.smokeEvent.code !== lastKnownSmokeCode) {
        lastKnownSmokeCode = evalRes.smokeEvent.code;
        const anchor = componentSmokeAnchors[evalRes.smokeEvent.component] || new THREE.Vector3(0, 0.5, 0);
        triggerSparkBurstAt(anchor);
      } else if (!activeAlert) {
        lastKnownSmokeCode = null;
      }

      // Baner diagnostyczny po spaleniu („Test Dymny”)
      if (activeAlert) {
        smokeBanner.style.display = 'block';
        smokeBanner.innerHTML = `
          <div class="wb3d-smoke-title">💨 TEST DYMNY — WYKRYTO AWARIĘ ELEKTRYCZNĄ!</div>
          <div class="wb3d-smoke-grid">
            <div><b>🔥 Co się spaliło:</b> ${activeAlert.whatBurned}</div>
            <div><b>⚡ Dlaczego:</b> ${activeAlert.why}</div>
            <div><b>🛠️ Jak naprawić:</b> ${activeAlert.howToFix}</div>
          </div>
          <div class="wb3d-smoke-actions">
            ${sim.state.fuseBlown ? '<button type="button" class="wb3d-act-btn warn" id="wb3dBtnReplaceFuse">🧯 Wymień bezpiecznik 15A</button>' : ''}
            <button type="button" class="wb3d-act-btn good" id="wb3dBtnRepairAll">🔧 Napraw spalone podzespoły</button>
          </div>
        `;
        const fuseBtn = smokeBanner.querySelector('#wb3dBtnReplaceFuse');
        if (fuseBtn) {
          fuseBtn.onclick = () => {
            sim.replaceFuse();
            refreshAllUIAndVisuals();
          };
        }
        const repBtn = smokeBanner.querySelector('#wb3dBtnRepairAll');
        if (repBtn) {
          repBtn.onclick = () => {
            sim.repairAllComponents();
            refreshAllUIAndVisuals();
          };
        }
      } else {
        smokeBanner.style.display = 'none';
      }

      // Wirtualny Multimetr LCD + Buzzer
      const modeNames = {
        OFF: 'OFF',
        '20V_DC': '20V DC ⎓',
        '200V_AC': '200V AC ∿',
        '200_OHM': '200 Ω',
        '20K_OHM': '20 kΩ',
        BUZZER: '🔊 CIĄGŁOŚĆ'
      };
      mmModeTag.textContent = modeNames[sim.state.meterMode] || sim.state.meterMode;
      mmValue.textContent = sim.state.meterMode === 'OFF' ? '---' : mm.display;
      mmUnit.textContent = mm.unit || '';
      mmNote.textContent = mm.note || '';
      mmLcd.classList.toggle('off', sim.state.meterMode === 'OFF');
      mmLcd.classList.toggle('beep', Boolean(mm.buzzer));
      mmBuzzerIcon.style.opacity = mm.buzzer ? '1' : '0.18';
      updateBuzzerSound(Boolean(mm.buzzer));

      probeRedSel.value = sim.state.probeRed || '';
      probeBlackSel.value = sim.state.probeBlack || '';

      // Kolory pierścieni wokół pinów 3D
      const wiredPins = new Set();
      sim.state.wires.forEach((w) => { wiredPins.add(w.from); wiredPins.add(w.to); });
      Object.values(pinObjects).forEach((po) => {
        if (po.id === selectedStartPin) {
          po.ringMat.color.setHex(0xf97316);
          po.ringMat.opacity = 0.95;
          po.ringMesh.scale.setScalar(1.28);
        } else if (po.id === hoveredPinId) {
          po.ringMat.color.setHex(0x38bdf8);
          po.ringMat.opacity = 0.90;
          po.ringMesh.scale.setScalar(1.22);
        } else if (wiredPins.has(po.id)) {
          po.ringMat.color.setHex(0x22c55e);
          po.ringMat.opacity = 0.55;
          po.ringMesh.scale.setScalar(1.0);
        } else {
          po.ringMat.color.setHex(0x64748b);
          po.ringMat.opacity = 0.25;
          po.ringMesh.scale.setScalar(1.0);
        }
      });

      return evalRes;
    }

    // --- OBSŁUGA RAYCASTERA (MYSZ + DOTYK MOBILNY) ---
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let pointerDownXY = null;

    function updatePointerNDC(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      return rect;
    }

    function onPointerMove(e) {
      if (disposed) return;
      const rect = updatePointerNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);

      const pinHits = raycaster.intersectObjects(pinHitMeshes, false);
      if (pinHits.length > 0) {
        const pId = pinHits[0].object.userData.pinId;
        hoveredPinId = pId;
        hoveredWireId = null;
        canvas.style.cursor = 'pointer';
        const pDef = sim.PINS[pId];
        if (pDef) {
          pinTooltip.style.display = 'block';
          pinTooltip.textContent = `📌 ${pDef.label}`;
          const lx = Math.min(rect.width - 210, Math.max(10, e.clientX - rect.left + 12));
          const ly = Math.max(10, e.clientY - rect.top - 36);
          pinTooltip.style.left = `${lx}px`;
          pinTooltip.style.top = `${ly}px`;
        }
        return;
      }

      hoveredPinId = null;
      const wireArr = Array.from(wireMeshes.values());
      const wireHits = wireArr.length ? raycaster.intersectObjects(wireArr, false) : [];
      wireMeshes.forEach((m) => m.material.color.copy(m.userData.baseColor));

      if (wireHits.length > 0 && !selectedStartPin && (interactionMode === 'wire' || interactionMode === 'disconnect')) {
        const wMesh = wireHits[0].object;
        hoveredWireId = wMesh.userData.wireId;
        wMesh.material.color.setHex(0xf43f5e);
        canvas.style.cursor = 'pointer';
        pinTooltip.style.display = 'block';
        pinTooltip.textContent = '✂️ Kliknij przewód, aby go odłączyć';
        pinTooltip.style.left = `${Math.max(10, e.clientX - rect.left + 12)}px`;
        pinTooltip.style.top = `${Math.max(10, e.clientY - rect.top - 36)}px`;
      } else {
        hoveredWireId = null;
        canvas.style.cursor = 'grab';
        pinTooltip.style.display = 'none';
      }
    }

    function onPointerDown(e) {
      pointerDownXY = { x: e.clientX, y: e.clientY };
    }

    function onPointerUp(e) {
      if (disposed || !pointerDownXY) return;
      const dx = e.clientX - pointerDownXY.x;
      const dy = e.clientY - pointerDownXY.y;
      pointerDownXY = null;
      if (Math.hypot(dx, dy) > 7) return; // To był obrót kamery, nie kliknięcie

      updatePointerNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);

      const pinHits = raycaster.intersectObjects(pinHitMeshes, false);
      if (pinHits.length > 0) {
        const clickedPin = pinHits[0].object.userData.pinId;
        const pDef = sim.PINS[clickedPin];
        checkBanner.style.display = 'none';

        if (interactionMode === 'probe_red') {
          sim.setProbes(clickedPin, undefined);
          if (sim.state.meterMode === 'OFF') sim.setMeterMode('20V_DC');
          actionHint.textContent = `🔴 Sonda czerwona (+) przyłożona do: ${pDef.shortLabel}`;
          refreshAllUIAndVisuals();
          return;
        }
        if (interactionMode === 'probe_black') {
          sim.setProbes(undefined, clickedPin);
          if (sim.state.meterMode === 'OFF') sim.setMeterMode('20V_DC');
          actionHint.textContent = `⚫ Sonda czarna (COM) przyłożona do: ${pDef.shortLabel}`;
          refreshAllUIAndVisuals();
          return;
        }
        if (interactionMode === 'disconnect') {
          const toRemove = sim.state.wires.filter((w) => w.from === clickedPin || w.to === clickedPin);
          toRemove.forEach((w) => sim.removeWire(w.id));
          actionHint.textContent = toRemove.length
            ? `✂️ Odłączono przewody z pinu ${pDef.shortLabel}.`
            : `Brak przewodów na pinie ${pDef.shortLabel}.`;
          refreshAllUIAndVisuals();
          return;
        }

        // Tryb łączenia przewodów (Pin A -> Pin B)
        if (!selectedStartPin) {
          selectedStartPin = clickedPin;
          actionHint.textContent = `📌 Wybrano ${pDef.shortLabel} — kliknij docelowy pin 3D, aby połączyć przewód.`;
          refreshAllUIAndVisuals();
        } else if (selectedStartPin === clickedPin) {
          selectedStartPin = null;
          actionHint.textContent = 'Anulowano wybór pinu początkowego.';
          refreshAllUIAndVisuals();
        } else {
          const res = sim.addWire(selectedStartPin, clickedPin);
          const fromLabel = sim.PINS[selectedStartPin].shortLabel;
          selectedStartPin = null;
          actionHint.textContent = res.ok
            ? `✅ Połączono przewód: ${fromLabel} ↔ ${pDef.shortLabel}`
            : `ℹ️ Połączenie ${fromLabel} ↔ ${pDef.shortLabel} już istnieje.`;
          refreshAllUIAndVisuals();
        }
        return;
      }

      // Kliknięcie istniejącego przewodu 3D rozłącza go
      const wireArr = Array.from(wireMeshes.values());
      const wireHits = wireArr.length ? raycaster.intersectObjects(wireArr, false) : [];
      if (wireHits.length > 0 && !selectedStartPin) {
        const wId = wireHits[0].object.userData.wireId;
        sim.removeWire(wId);
        actionHint.textContent = '✂️ Odłączono wybrany przewód 3D.';
        pinTooltip.style.display = 'none';
        refreshAllUIAndVisuals();
        return;
      }

      if (selectedStartPin) {
        selectedStartPin = null;
        actionHint.textContent = 'Odznaczono wybrany pin.';
        refreshAllUIAndVisuals();
      }
    }

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    // --- ZDARZENIA PRZYCISKÓW INTERFEJSU ---
    container.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => flyToPreset(btn.getAttribute('data-cam')));
    });

    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        interactionMode = btn.getAttribute('data-mode');
        selectedStartPin = null;
        container.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        const hints = {
          wire: '🔌 Tryb okablowania: kliknij pierwszy pin 3D, a następnie drugi pin, aby poprowadzić przewód.',
          disconnect: '✂️ Tryb rozłączania: kliknij dowolny przewód 3D lub pin, aby usunąć połączenie.',
          probe_red: '🔴 Kliknij dowolny pin na stole 3D, aby przyłożyć Czerwoną Sondę (+) multimetru.',
          probe_black: '⚫ Kliknij dowolny pin na stole 3D, aby przyłożyć Czarną Sondę (COM) multimetru.'
        };
        actionHint.textContent = hints[interactionMode] || '';
        refreshAllUIAndVisuals();
      });
    });

    btnKick.addEventListener('click', () => {
      checkBanner.style.display = 'none';
      const evalRes = sim.triggerKickstart();
      if (evalRes.smokeEvent) {
        actionHint.textContent = '💥 Wykryto błąd w połączeniach — zadziałał Test Dymny!';
      } else if (sim.state.cranking && evalRes.hasSpark) {
        actionHint.textContent = '⚡ Silnik kręci! Na świecy skacze niebieska iskra, a regulator ładuje akumulator.';
      } else if (sim.state.cranking && !evalRes.hasSpark) {
        actionHint.textContent = '⚠️ Rozrusznik kręci, ale BRAK ISKRY na świecy! Sprawdź okablowanie lub użyj multimetru.';
      } else {
        actionHint.textContent = '🔑 Wyłączono zapłon (stacyjka w pozycji OFF).';
      }
      refreshAllUIAndVisuals();
    });

    container.querySelector('#wb3dBtnRef').addEventListener('click', () => {
      selectedStartPin = null;
      checkBanner.style.display = 'none';
      sim.loadReferenceWiring();
      actionHint.textContent = '✅ Załadowano pełny wzorcowy schemat 15 połączeń! Kliknij „🔑 Włącz zapłon / Kopnij starter”.';
      refreshAllUIAndVisuals();
    });

    container.querySelector('#wb3dBtnClear').addEventListener('click', () => {
      selectedStartPin = null;
      checkBanner.style.display = 'none';
      sim.clearWires();
      sim.repairAllComponents();
      clearAllWireMeshes();
      actionHint.textContent = '🧹 Stół rozłączony i zresetowany — gotowy do samodzielnego montażu.';
      refreshAllUIAndVisuals();
    });

    container.querySelector('#wb3dBtnCheck').addEventListener('click', () => {
      const status = sim.checkWiringStatus();
      checkBanner.style.display = 'block';
      if (status.ok) {
        checkBanner.className = 'wb3d-check-banner ok';
        checkBanner.innerHTML = '<b>✅ Schemat wzorcowy kompletny!</b> Wszystkie obwody zapłonu CDI, ładowania i mas są prawidłowo zamknięte. Możesz bezpiecznie włączyć zapłon.';
      } else {
        checkBanner.className = 'wb3d-check-banner warn';
        const preview = status.missing.slice(0, 6).map((m) => `<li>${m}</li>`).join('');
        const more = status.missing.length > 6 ? `<li>…oraz ${status.missing.length - 6} innych połączeń</li>` : '';
        checkBanner.innerHTML = `
          <div><b>🔎 Brakujące połączenia do pełnego schematu (${status.missing.length}):</b></div>
          <ul style="margin:6px 0 0 18px;padding:0;font-size:12px">${preview}${more}</ul>
        `;
      }
    });

    faultSelect.addEventListener('change', () => {
      const fId = faultSelect.value;
      sim.setFaultMode(fId);
      faultHint.textContent = sim.FAULT_MODES[fId] ? sim.FAULT_MODES[fId].hint : '';
      refreshAllUIAndVisuals();
    });

    container.querySelectorAll('[data-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const range = btn.getAttribute('data-range');
        sim.setMeterMode(range);
        container.querySelectorAll('[data-range]').forEach((b) => b.classList.toggle('active', b === btn));
        refreshAllUIAndVisuals();
      });
    });

    probeRedSel.addEventListener('change', () => {
      sim.setProbes(probeRedSel.value, undefined);
      refreshAllUIAndVisuals();
    });
    probeBlackSel.addEventListener('change', () => {
      sim.setProbes(undefined, probeBlackSel.value);
      refreshAllUIAndVisuals();
    });

    muteBtn.addEventListener('click', () => {
      soundMuted = !soundMuted;
      muteBtn.textContent = soundMuted ? '🔇' : '🔊';
      refreshAllUIAndVisuals();
    });

    // Responsywne dopasowanie rozmiaru WebGL
    function handleResize() {
      if (disposed || !viewportWrap) return;
      const w = Math.max(280, viewportWrap.clientWidth);
      const h = Math.max(300, viewportWrap.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    let resizeObs = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(handleResize);
      resizeObs.observe(viewportWrap);
    }
    window.addEventListener('resize', handleResize);

    // --- PĘTLA ANIMACJI 60 FPS ---
    const clock = new THREE.Clock();
    let liveCircuitState = refreshAllUIAndVisuals();

    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());

      // Płynny przelot kamery do wybranego podzespołu
      if (camAnim) {
        camAnim.t = Math.min(1, camAnim.t + dt * 2.6);
        const ease = 1 - Math.pow(1 - camAnim.t, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
        if (camAnim.t >= 1) camAnim = null;
      }

      controls.update();

      // Obrót koła magnesowego wokół statora podczas kręcenia rozrusznikiem
      if (flywheelRotorGroup && sim.state.cranking) {
        flywheelRotorGroup.rotation.y += dt * 16.0;
      }

      // Animacja niebieskiej iskry elektrycznej 3D na elektrodzie świecy
      const showSpark = Boolean(sim.state.cranking && liveCircuitState && liveCircuitState.hasSpark);
      if (showSpark) {
        // Realistyczne migotanie wyładowania WN
        const pulse = Math.random() > 0.16;
        sparkLine.visible = pulse;
        sparkLight.intensity = pulse ? (2.6 + Math.random() * 2.4) : 0.2;
        if (pulse) {
          const arr = sparkGeo.attributes.position.array;
          for (let i = 0; i < 7; i++) {
            const frac = i / 6;
            const px = THREE.MathUtils.lerp(sparkGapStart.x, sparkGapEnd.x, frac) + (i > 0 && i < 6 ? (Math.random() - 0.5) * 0.028 : 0);
            const py = THREE.MathUtils.lerp(sparkGapStart.y, sparkGapEnd.y, frac);
            const pz = THREE.MathUtils.lerp(sparkGapStart.z, sparkGapEnd.z, frac) + (i > 0 && i < 6 ? (Math.random() - 0.5) * 0.028 : 0);
            arr[i * 3] = px;
            arr[i * 3 + 1] = py;
            arr[i * 3 + 2] = pz;
          }
          sparkGeo.attributes.position.needsUpdate = true;
        }
      } else {
        sparkLine.visible = false;
        sparkLight.intensity = 0;
      }

      // Cząsteczki unoszącego się dymu z uszkodzonych modułów („Test Dymny”)
      const damagedIds = Object.keys(sim.state.damagedComponents).filter((k) => sim.state.damagedComponents[k]);
      if (damagedIds.length > 0) {
        smokeSpawnTimer += dt;
        if (smokeSpawnTimer >= 0.09) {
          smokeSpawnTimer = 0;
          const pick = damagedIds[Math.floor(Math.random() * damagedIds.length)];
          spawnSmokePuff(componentSmokeAnchors[pick]);
        }
      }

      for (const s of smokePool) {
        if (s.life > 0) {
          s.life -= dt;
          if (s.life <= 0) {
            s.mesh.visible = false;
          } else {
            const prog = 1 - s.life / s.maxLife;
            s.mesh.position.x += s.vx * dt;
            s.mesh.position.y += s.vy * dt;
            s.mesh.position.z += s.vz * dt;
            s.mesh.scale.setScalar(0.55 + prog * 2.1);
            s.mat.opacity = Math.sin(prog * Math.PI) * 0.42;
          }
        }
      }

      // Iskry zwarciowe z grawitacją
      for (const b of burstPool) {
        if (b.life > 0) {
          b.life -= dt;
          if (b.life <= 0) {
            b.mesh.visible = false;
          } else {
            b.vy -= 6.8 * dt;
            b.mesh.position.x += b.vx * dt;
            b.mesh.position.y += b.vy * dt;
            b.mesh.position.z += b.vz * dt;
            if (b.mesh.position.y < 0.02) b.mesh.position.y = 0.02;
          }
        }
      }

      renderer.render(scene, camera);
    }

    // Odświeżaj cache stanu iskry za każdym razem po zmianie UI
    const origRefresh = refreshAllUIAndVisuals;
    refreshAllUIAndVisuals = function () {
      liveCircuitState = origRefresh();
      return liveCircuitState;
    };
    refreshAllUIAndVisuals();
    animate();

    // --- KOMPLETNE ZWALNIANIE PAMIĘCI GPU/DOM PRZY WYJŚCIU Z WIDOKU ---
    function dispose() {
      if (disposed) return;
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      updateBuzzerSound(false);
      if (audioCtx) {
        try { audioCtx.close(); } catch (_) {}
        audioCtx = null;
      }
      if (resizeObs) {
        try { resizeObs.disconnect(); } catch (_) {}
      }
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);

      try { controls.dispose(); } catch (_) {}

      const disposedGeos = new Set();
      const disposedMats = new Set();
      const disposedTexs = new Set();

      scene.traverse((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
        for (const m of mats) {
          if (disposedMats.has(m)) continue;
          disposedMats.add(m);
          ['map', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach((tk) => {
            if (m[tk] && !disposedTexs.has(m[tk])) {
              disposedTexs.add(m[tk]);
              m[tk].dispose();
            }
          });
          m.dispose();
        }
      });

      if (envRenderTarget) {
        try { envRenderTarget.dispose(); } catch (_) {}
      }
      scene.clear();
      try {
        renderer.dispose();
        renderer.forceContextLoss();
      } catch (_) {}
    }

    activeInstance = { sim, dispose };
    return activeInstance;
  }

  const exported = {
    mount: mountWorkbench3D,
    dispose: disposeActiveWorkbench,
    CAMERA_PRESETS
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root) {
    root.NaprawnikWorkbench3D = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

