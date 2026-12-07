/* NAPRAWNIK — GARAŻ 3D & HAMOWNIA 2T
 * FAZA 2: Widok 3D Silnika 2T (Three.js Offline + GLTFLoader + Tryb X-Ray + Animacja Napędu i Podświetlenie Awarii)
 */
(function (root) {
  'use strict';

  async function createGarage3DViewer(container) {
    if (!container) return null;

    let THREE, OrbitControls, GLTFLoader, RoomEnvironment;
    try {
      const [threeMod, orbitMod, gltfMod, envMod] = await Promise.all([
        import('../vendor/three/three.module.js'),
        import('../vendor/three/OrbitControls.js'),
        import('../vendor/three/GLTFLoader.js'),
        import('../vendor/three/RoomEnvironment.js')
      ]);
      THREE = threeMod;
      OrbitControls = orbitMod.OrbitControls;
      GLTFLoader = gltfMod.GLTFLoader;
      RoomEnvironment = envMod.RoomEnvironment;
    } catch (err) {
      container.innerHTML = `<div style="padding:18px;color:#fca5a5;font-size:12px">⚠️ Nie udało się zainicjować WebGL/Three.js: ${String(err && err.message || err)}</div>`;
      return null;
    }

    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    const w0 = Math.max(280, container.clientWidth || 560);
    const h0 = Math.max(250, container.clientHeight || 340);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.045);

    const camera = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 45);
    camera.position.set(2.85, 1.65, 3.35);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0, false);
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    let envTarget = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      envTarget = pmrem.fromScene(room, 0.04);
      scene.environment = envTarget.texture;
      pmrem.dispose();
      room.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    } catch (_) {}

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0.05, 0.58, 0.0);
    controls.minDistance = 1.5;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.49;

    // Oświetlenie stanowiska hamowni
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.7));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(3.8, 6.2, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-4.0, 3.2, -3.5);
    scene.add(rimLight);

    const orangeUnderLight = new THREE.PointLight(0xf97316, 0.8, 4.5);
    orangeUnderLight.position.set(0.5, 0.25, 1.2);
    scene.add(orangeUnderLight);

    // Podest rolkowy hamowni podwoziowej
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78, metalness: 0.22 });
    const platform = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.5), floorMat);
    platform.position.set(-0.1, -0.07, 0);
    platform.receiveShadow = true;
    scene.add(platform);

    const dynoRollerMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.26 });
    const dynoRoller1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.92, 28), dynoRollerMat);
    dynoRoller1.rotation.x = Math.PI / 2;
    dynoRoller1.position.set(-1.18, 0.05, 0);
    scene.add(dynoRoller1);
    const dynoRoller2 = dynoRoller1.clone();
    dynoRoller2.position.set(-0.74, 0.05, 0);
    scene.add(dynoRoller2);

    // Rejestry grup części i materiałów (pod X-Ray i czerwony alarm awarii)
    const rootAssembly = new THREE.Group();
    scene.add(rootAssembly);

    const partGroups = {
      crankcase: new THREE.Group(),
      cylinder: new THREE.Group(),
      crankshaft: new THREE.Group(),
      exhaust: new THREE.Group(),
      carburetor: new THREE.Group(),
      cvt: new THREE.Group(),
      plastics: new THREE.Group(),
      wheel: new THREE.Group()
    };
    Object.values(partGroups).forEach((g) => rootAssembly.add(g));

    const xrayMaterials = [];
    function makeXRayCoverMaterial(hexColor, baseOpacity) {
      const m = new THREE.MeshPhysicalMaterial({
        color: hexColor,
        roughness: 0.28,
        metalness: 0.18,
        clearcoat: 0.7,
        transparent: true,
        opacity: baseOpacity !== undefined ? baseOpacity : 1.0
      });
      m.userData.solidOpacity = baseOpacity !== undefined ? baseOpacity : 1.0;
      xrayMaterials.push(m);
      return m;
    }

    // Materiały bazowe PBR
    const castAluMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.36 });
    const darkAluMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.76, roughness: 0.42 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.94, roughness: 0.16 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86, metalness: 0.05 });

    // 1. KARTERY + TYLNE KOŁO + AMORTYZATOR
    const crankBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 24), castAluMat);
    crankBlock.rotation.x = Math.PI / 2;
    crankBlock.position.set(0.32, 0.56, 0);
    crankBlock.castShadow = true;
    partGroups.crankcase.add(crankBlock);

    // Długie ramię przekładni wahacza Minarelli / Piaggio
    const transArm = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.24), castAluMat);
    transArm.position.set(-0.34, 0.54, 0.14);
    transArm.castShadow = true;
    partGroups.crankcase.add(transArm);

    // Pompa wody LC z prawej strony + węże chłodnicze
    const waterPump = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.10, 20), darkAluMat);
    waterPump.rotation.x = Math.PI / 2;
    waterPump.position.set(0.32, 0.56, -0.26);
    partGroups.crankcase.add(waterPump);

    // Tylny amortyzator ze sprężyną wyścigową
    const shockGrp = new THREE.Group();
    shockGrp.position.set(-0.78, 0.88, 0.16);
    shockGrp.rotation.z = -0.24;
    const shockRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 12), chromeMat);
    shockGrp.add(shockRod);
    const shockSpring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.42, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4, roughness: 0.3 })
    );
    shockGrp.add(shockSpring);
    partGroups.crankcase.add(shockGrp);

    // Tylne koło 13" z tarczą hamulcową
    partGroups.wheel.position.set(-0.96, 0.52, -0.02);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 18, 36), rubberMat);
    tire.castShadow = true;
    partGroups.wheel.add(tire);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.28 })
    );
    rim.rotation.x = Math.PI / 2;
    partGroups.wheel.add(rim);
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.44, 0.15),
        new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.65, roughness: 0.25 })
      );
      spoke.rotation.z = (s * Math.PI) / 5;
      partGroups.wheel.add(spoke);
    }
    const brakeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.015, 24), chromeMat);
    brakeDisc.rotation.x = Math.PI / 2;
    brakeDisc.position.z = -0.11;
    partGroups.wheel.add(brakeDisc);

    // 2. WEWNĘTRZNY WAŁ KORBOWY + TŁOK (widoczne w trybie X-Ray!)
    const crankSpinGroup = new THREE.Group();
    crankSpinGroup.position.set(0.32, 0.56, 0);
    const crankWebMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
    const crankInsertMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.2 });
    const webL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 24), crankWebMat);
    webL.rotation.x = Math.PI / 2;
    webL.position.z = 0.07;
    crankSpinGroup.add(webL);
    const webR = webL.clone();
    webR.position.z = -0.07;
    crankSpinGroup.add(webR);
    const hpcPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14), crankInsertMat);
    hpcPlug.rotation.x = Math.PI / 2;
    hpcPlug.position.set(0.08, 0.05, 0);
    crankSpinGroup.add(hpcPlug);
    const crankShaftPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 16), chromeMat);
    crankShaftPin.rotation.x = Math.PI / 2;
    crankShaftPin.position.z = 0.12;
    crankSpinGroup.add(crankShaftPin);
    partGroups.crankshaft.add(crankSpinGroup);

    const pistonMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.15, 20), chromeMat);
    pistonMesh.rotation.z = -Math.PI / 2 + 0.18;
    pistonMesh.position.set(0.62, 0.62, 0);
    partGroups.crankshaft.add(pistonMesh);

    // 3. WEWNĘTRZNY NAPĘD CVT (Wariator + Pasek Kevlar + Sprzęgło i Dzwon — widoczne pod pokrywą X-Ray!)
    const frontVariator = new THREE.Group();
    frontVariator.position.set(0.32, 0.56, 0.31);
    const varSheave = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.07, 24), castAluMat);
    varSheave.rotation.x = Math.PI / 2;
    frontVariator.add(varSheave);
    const varFins = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 16), chromeMat);
    varFins.rotation.x = Math.PI / 2;
    varFins.position.z = 0.04;
    frontVariator.add(varFins);
    partGroups.cvt.add(frontVariator);

    const rearClutch = new THREE.Group();
    rearClutch.position.set(-0.88, 0.53, 0.31);
    const torquePulley = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.6, roughness: 0.3 })
    );
    torquePulley.rotation.x = Math.PI / 2;
    torquePulley.position.z = -0.03;
    rearClutch.add(torquePulley);
    const clutchBellMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.24 });
    const clutchBell = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.075, 24), clutchBellMat);
    clutchBell.rotation.x = Math.PI / 2;
    clutchBell.position.z = 0.035;
    rearClutch.add(clutchBell);
    partGroups.cvt.add(rearClutch);

    // Pasek napędowy CVT (cały + postrzępiony w razie zerwania!)
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.70, 0.30),
      new THREE.Vector3(-0.28, 0.72, 0.30),
      new THREE.Vector3(-0.88, 0.70, 0.30),
      new THREE.Vector3(-1.05, 0.53, 0.30),
      new THREE.Vector3(-0.88, 0.36, 0.30),
      new THREE.Vector3(-0.28, 0.40, 0.30),
      new THREE.Vector3(0.32, 0.42, 0.30),
      new THREE.Vector3(0.47, 0.56, 0.30)
    ], true);
    const intactBeltMesh = new THREE.Mesh(
      new THREE.TubeGeometry(beltCurve, 44, 0.024, 8, true),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 })
    );
    partGroups.cvt.add(intactBeltMesh);

    const snappedBeltGroup = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const shred = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.025, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
      );
      shred.position.set(-0.25 + (k - 2) * 0.18, 0.46 + (k % 2) * 0.16, 0.32);
      shred.rotation.z = (k - 2) * 0.42;
      snappedBeltGroup.add(shred);
    }
    snappedBeltGroup.visible = false;
    partGroups.cvt.add(snappedBeltGroup);

    // 4. POKRYWA PRZEKŁADNI CVT + PLASTIKI NADWOZIA SKUTERA (Prześwietlane przyciskiem X-RAY!)
    const cvtCoverMat = makeXRayCoverMaterial(0x1e293b, 1.0);
    const cvtOuterCover = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.42, 0.11), cvtCoverMat);
    cvtOuterCover.position.set(-0.28, 0.54, 0.39);
    cvtOuterCover.castShadow = true;
    partGroups.plastics.add(cvtOuterCover);

    const kickStarter = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.05), chromeMat);
    kickStarter.position.set(-0.08, 0.62, 0.47);
    kickStarter.rotation.z = 0.22;
    partGroups.plastics.add(kickStarter);

    // Sportowe owiewki boczne nad silnikiem (styl Aerox / Runner — zdejmowane przez X-Ray!)
    const fairingMat = makeXRayCoverMaterial(0x111827, 0.96);
    const fairingAccentMat = makeXRayCoverMaterial(0xea580c, 0.96);

    const sideFairingL = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.38, 0.06), fairingMat);
    sideFairingL.position.set(-0.32, 1.06, 0.44);
    sideFairingL.rotation.z = 0.16;
    partGroups.plastics.add(sideFairingL);

    const sideFairingR = sideFairingL.clone();
    sideFairingR.position.z = -0.44;
    partGroups.plastics.add(sideFairingR);

    const tailRoof = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.92), fairingAccentMat);
    tailRoof.position.set(-0.36, 1.24, 0.0);
    tailRoof.rotation.z = 0.16;
    partGroups.plastics.add(tailRoof);

    const underSeatTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.78), fairingMat);
    underSeatTunnel.position.set(0.45, 1.02, 0.0);
    partGroups.plastics.add(underSeatTunnel);

    // 5. DYNAMICZNIE PRZEBUDOWYWANE PODZESPOŁY TUNINGOWE (Cylinder, Gaźnik, Wydech)
    const cylBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.34 });
    const cylHeadMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.24 });

    const cylGroupInner = new THREE.Group();
    cylGroupInner.position.set(0.62, 0.62, 0);
    cylGroupInner.rotation.z = -Math.PI / 2 + 0.18;
    const cylBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.19, 0.30, 24), cylBodyMat);
    cylBarrel.castShadow = true;
    cylGroupInner.add(cylBarrel);

    const cylHead = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.11, 24), cylHeadMat);
    cylHead.position.y = 0.205;
    cylHead.castShadow = true;
    cylGroupInner.add(cylHead);

    // Świeca + czerwona fajka WN
    const sparkPlug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15 })
    );
    sparkPlug.position.y = 0.31;
    cylGroupInner.add(sparkPlug);
    const plugBoot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
    );
    plugBoot.position.y = 0.36;
    cylGroupInner.add(plugBoot);
    partGroups.cylinder.add(cylGroupInner);

    // Gaźnik + Filtr powietrza
    const carbBodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.20), castAluMat);
    carbBodyMesh.position.set(0.26, 0.86, 0.0);
    carbBodyMesh.castShadow = true;
    partGroups.carburetor.add(carbBodyMesh);

    const stockAirboxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.30, 0.22), rubberMat);
    stockAirboxMesh.position.set(-0.22, 0.82, 0.26);
    partGroups.carburetor.add(stockAirboxMesh);

    const racingPodFilterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.28, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.72 })
    );
    racingPodFilterMesh.rotation.z = Math.PI / 2 - 0.3;
    racingPodFilterMesh.position.set(0.02, 0.92, 0.08);
    racingPodFilterMesh.visible = false;
    partGroups.carburetor.add(racingPodFilterMesh);

    // 3 warianty wydechu 3D: Box OEM vs Sport Expansion Chamber vs High-End Race Screamer
    const boxExhaustGrp = new THREE.Group();
    const boxHeaderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.68, 0.46, -0.02),
      new THREE.Vector3(0.55, 0.22, -0.18),
      new THREE.Vector3(0.05, 0.24, -0.34),
      new THREE.Vector3(-0.48, 0.42, -0.36)
    ]);
    boxExhaustGrp.add(new THREE.Mesh(new THREE.TubeGeometry(boxHeaderCurve, 24, 0.036, 12, false), darkAluMat));
    const boxCan = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.30, 0.18), rubberMat);
    boxCan.position.set(-0.78, 0.50, -0.36);
    boxCan.rotation.z = -0.18;
    boxCan.castShadow = true;
    boxExhaustGrp.add(boxCan);
    partGroups.exhaust.add(boxExhaustGrp);

    function buildExpansionChamberGroup(isHyperRace) {
      const grp = new THREE.Group();
      const steelPipeMat = new THREE.MeshStandardMaterial({
        color: isHyperRace ? 0xd97706 : 0xcbd5e1,
        metalness: 0.88,
        roughness: 0.24
      });
      // Kolektor i dyfuzor stożkowy
      const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.68, 0.46, -0.02),
        new THREE.Vector3(0.62, 0.20, -0.18),
        new THREE.Vector3(0.18, 0.19, -0.36),
        new THREE.Vector3(-0.45, 0.34, -0.40),
        new THREE.Vector3(-0.98, 0.62, -0.38)
      ]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 32, isHyperRace ? 0.055 : 0.045, 14, false), steelPipeMat));

      // Gruszka rezonansowa (belly + przeciwstożek)
      const belly = new THREE.Mesh(
        new THREE.CylinderGeometry(isHyperRace ? 0.165 : 0.135, 0.065, 0.58, 22),
        steelPipeMat
      );
      belly.rotation.z = Math.PI / 2 + 0.28;
      belly.position.set(-0.34, 0.30, -0.39);
      belly.castShadow = true;
      grp.add(belly);

      const baffleCone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, isHyperRace ? 0.165 : 0.135, 0.44, 22),
        steelPipeMat
      );
      baffleCone.rotation.z = Math.PI / 2 + 0.36;
      baffleCone.position.set(-0.80, 0.48, -0.39);
      baffleCone.castShadow = true;
      grp.add(baffleCone);

      // Końcówka tłumiąca (Kevlar / Carbon / Alu) zawinięta do przodu jak w Yasuni R / C16 / Roost
      const silencerMat = new THREE.MeshStandardMaterial({
        color: isHyperRace ? 0x1e293b : 0xfbbf24,
        metalness: 0.55,
        roughness: 0.32
      });
      const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.48, 20), silencerMat);
      silencer.rotation.z = Math.PI / 2 - 0.24;
      silencer.position.set(-0.74, 0.74, -0.38);
      silencer.castShadow = true;
      grp.add(silencer);

      return grp;
    }

    const sportChamberGrp = buildExpansionChamberGroup(false);
    sportChamberGrp.visible = false;
    partGroups.exhaust.add(sportChamberGrp);

    const raceChamberGrp = buildExpansionChamberGroup(true);
    raceChamberGrp.visible = false;
    partGroups.exhaust.add(raceChamberGrp);

    // Pula dymu 3D po awarii
    const smokePuffs = [];
    const smokeGeo = new THREE.SphereGeometry(0.09, 10, 10);
    for (let i = 0; i < 24; i++) {
      const smMat = new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0, depthWrite: false });
      const m = new THREE.Mesh(smokeGeo, smMat);
      m.visible = false;
      scene.add(m);
      smokePuffs.push({ mesh: m, mat: smMat, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0 });
    }

    // Opcjonalny loader GLTF (.glb z /garage3d/models/manifest.json)
    let loadedGlbEngineId = null;
    async function tryLoadOptionalGlb(engineId) {
      if (loadedGlbEngineId === engineId) return;
      loadedGlbEngineId = engineId;
      try {
        const res = await fetch('./garage3d/models/manifest.json');
        if (!res.ok || disposed) return;
        const manifest = await res.json();
        const glbUrl = manifest && manifest.models && manifest.models[engineId];
        if (typeof glbUrl === 'string' && glbUrl.endsWith('.glb')) {
          const loader = new GLTFLoader();
          loader.load(glbUrl, (gltf) => {
            if (disposed || !gltf || !gltf.scene) return;
            rootAssembly.clear();
            rootAssembly.add(gltf.scene);
          }, undefined, () => {});
        }
      } catch (_) {}
    }

    // Stan animacji i X-Ray
    let xrayActive = false;
    let damagedPartKey = null;
    let failureCode = null;
    let currentRpm = 0;
    let engineRunning = false;
    let disposed = false;
    let rafId = 0;
    let smokeTimer = 0;

    function setXRay(enabled) {
      xrayActive = Boolean(enabled);
      xrayMaterials.forEach((m) => {
        m.opacity = xrayActive ? 0.14 : m.userData.solidOpacity;
        m.depthWrite = !xrayActive;
        m.needsUpdate = true;
      });
    }

    // Synchronizacja wyglądu 3D z wybranymi częściami z konfiguratora
    function applySetupVisuals(simResult) {
      if (!simResult || !simResult.parts) return;
      tryLoadOptionalGlb(simResult.engine.id);

      const { cylinder, carburetor, exhaust } = simResult.parts;
      const isBigBlock = simResult.engine.id === 'piaggio_bigblock_180';
      cylGroupInner.scale.setScalar(isBigBlock ? 1.24 : (cylinder.cc > 80 ? 1.14 : 1.0));

      // Kolor głowicy i cylindra wg marki (Seria / Stage6 / Malossi / Polini / 2Fast)
      const tierColors = {
        stock: { body: 0x27272a, head: 0x64748b },
        budget: { body: 0x18181b, head: 0x94a3b8 },
        sport: { body: 0x334155, head: 0xcbd5e1 },
        midrace: { body: 0xcbd5e1, head: 0xe2e8f0 },
        s6: { body: 0xd1d5db, head: 0xf97316 },
        malossi: { body: 0xd1d5db, head: 0xdc2626 },
        polini: { body: 0x1d4ed8, head: 0x2563eb },
        '2fast': { body: 0xe2e8f0, head: 0x0284c7 }
      };
      const tc = tierColors[cylinder.visualTier] || tierColors.stock;
      cylBodyMat.color.setHex(tc.body);
      cylHeadMat.color.setHex(tc.head);

      // Gaźnik + Filtr stożkowy vs seryjny Airbox
      const carbScale = 0.85 + Math.min(0.65, (carburetor.sizeMm - 12) * 0.03);
      carbBodyMesh.scale.setScalar(carbScale);
      const isRaceCarb = carburetor.sizeMm >= 19;
      stockAirboxMesh.visible = !isRaceCarb;
      racingPodFilterMesh.visible = isRaceCarb;

      // Wydech 3D
      boxExhaustGrp.visible = exhaust.visualStyle === 'box';
      sportChamberGrp.visible = exhaust.visualStyle === 'chamber';
      raceChamberGrp.visible = exhaust.visualStyle === 'race_chamber';
    }

    function setDamagedPart(partKey, failCode) {
      damagedPartKey = partKey || null;
      failureCode = failCode || null;

      // Jeśli zerwało pasek — podmień model paska na postrzępiony i włącz X-Ray, żeby mechanik od razu to zobaczył!
      const beltSnapped = failureCode === 'CVT_BELT_SNAP';
      intactBeltMesh.visible = !beltSnapped;
      snappedBeltGroup.visible = beltSnapped;

      // Jeśli spaliło dzwon sprzęgła — przebarw stal dzwonu na fioletowo
      clutchBellMat.color.setHex(failureCode === 'CLUTCH_BELL_BURN' ? 0x7e22ce : 0x64748b);

      if (damagedPartKey && (damagedPartKey === 'crankshaft' || damagedPartKey === 'cvt') && !xrayActive) {
        setXRay(true);
      }

      // Wyzeruj poprzednie czerwone świecenie
      Object.entries(partGroups).forEach(([, grp]) => {
        grp.traverse((obj) => {
          if (obj.isMesh && obj.material && obj.material.emissive) {
            obj.material.emissive.setHex(0x000000);
            obj.material.emissiveIntensity = 0;
          }
        });
      });
    }

    function setLiveEngineState(running, rpm) {
      engineRunning = Boolean(running);
      currentRpm = Math.max(0, Number(rpm) || 0);
    }

    function handleResize() {
      if (disposed || !container) return;
      const w = Math.max(260, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    let resizeObs = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(handleResize);
      resizeObs.observe(container);
    }
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let pulseClock = 0;

    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      pulseClock += dt;

      controls.update();

      // Obrót wału, wariatora, koła i ruch tłoka przy odpalonym silniku
      if (engineRunning && currentRpm > 100 && !damagedPartKey) {
        const radPerSec = (currentRpm / 60) * 0.45;
        crankSpinGroup.rotation.z -= radPerSec * dt;
        frontVariator.rotation.z -= radPerSec * dt;
        pistonMesh.position.x = 0.62 + Math.sin(pulseClock * (currentRpm / 140)) * 0.045;

        if (currentRpm > 3900) {
          const wheelSpeed = ((currentRpm - 3900) / 60) * 0.16;
          rearClutch.rotation.z -= wheelSpeed * 1.8 * dt;
          partGroups.wheel.rotation.z -= wheelSpeed * dt;
          dynoRoller1.rotation.y += wheelSpeed * 2.0 * dt;
          dynoRoller2.rotation.y += wheelSpeed * 2.0 * dt;
        }
        // Drgania silnika 2T na wolnych obrotach
        rootAssembly.position.y = Math.sin(pulseClock * 55) * 0.0025;
      } else {
        rootAssembly.position.y = 0;
      }

      // Czerwony puls uszkodzonej części + dym po awarii!
      if (damagedPartKey && partGroups[damagedPartKey]) {
        const intensity = 0.45 + 0.45 * Math.abs(Math.sin(pulseClock * 6.5));
        partGroups[damagedPartKey].traverse((obj) => {
          if (obj.isMesh && obj.material && obj.material.emissive) {
            obj.material.emissive.setHex(0xdc2626);
            obj.material.emissiveIntensity = intensity;
          }
        });

        smokeTimer += dt;
        if (smokeTimer >= 0.10) {
          smokeTimer = 0;
          const slot = smokePuffs.find((s) => s.life <= 0);
          if (slot) {
            const origin = damagedPartKey === 'cvt'
              ? new THREE.Vector3(-0.35, 0.58, 0.34)
              : (damagedPartKey === 'crankshaft' ? new THREE.Vector3(0.32, 0.60, 0.0) : new THREE.Vector3(0.64, 0.68, 0.0));
            slot.maxLife = 1.4 + Math.random() * 0.7;
            slot.life = slot.maxLife;
            slot.mesh.position.set(origin.x + (Math.random() - 0.5) * 0.16, origin.y, origin.z + (Math.random() - 0.5) * 0.16);
            slot.mesh.scale.setScalar(0.5);
            slot.mesh.visible = true;
            slot.vx = (Math.random() - 0.5) * 0.25;
            slot.vy = 0.55 + Math.random() * 0.35;
            slot.vz = (Math.random() - 0.5) * 0.25;
          }
        }
      }

      for (const s of smokePuffs) {
        if (s.life > 0) {
          s.life -= dt;
          if (s.life <= 0) {
            s.mesh.visible = false;
          } else {
            const p = 1 - s.life / s.maxLife;
            s.mesh.position.x += s.vx * dt;
            s.mesh.position.y += s.vy * dt;
            s.mesh.position.z += s.vz * dt;
            s.mesh.scale.setScalar(0.5 + p * 1.9);
            s.mat.opacity = Math.sin(p * Math.PI) * 0.42;
          }
        }
      }

      renderer.render(scene, camera);
    }

    animate();

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObs) {
        try { resizeObs.disconnect(); } catch (_) {}
      }
      window.removeEventListener('resize', handleResize);
      try { controls.dispose(); } catch (_) {}

      const geos = new Set();
      const mats = new Set();
      scene.traverse((o) => {
        if (o.geometry && !geos.has(o.geometry)) {
          geos.add(o.geometry);
          o.geometry.dispose();
        }
        const mList = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
        mList.forEach((m) => {
          if (!mats.has(m)) {
            mats.add(m);
            m.dispose();
          }
        });
      });
      if (envTarget) {
        try { envTarget.dispose(); } catch (_) {}
      }
      scene.clear();
      try {
        renderer.dispose();
        renderer.forceContextLoss();
      } catch (_) {}
    }

    return {
      setXRay,
      isXRay: () => xrayActive,
      applySetupVisuals,
      setDamagedPart,
      setLiveEngineState,
      resetCamera: () => {
        camera.position.set(2.85, 1.65, 3.35);
        controls.target.set(0.05, 0.58, 0.0);
        controls.update();
      },
      dispose
    };
  }

  const api = { createGarage3DViewer };
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NaprawnikGarageViewer3D = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

