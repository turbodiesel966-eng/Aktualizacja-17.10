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
    camera.position.set(3.35, 2.15, 3.55);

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
    controls.target.set(-0.12, 0.69, -0.02);
    controls.minDistance = 1.5;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.49;

    // Oświetlenie stanowiska hamowni
    scene.add(new THREE.HemisphereLight(0xe2efff, 0x172334, 0.82));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(3.2, 6.8, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x56bfff, 1.35);
    rimLight.position.set(-4.0, 3.2, -3.5);
    scene.add(rimLight);

    const orangeUnderLight = new THREE.PointLight(0x7aa8d8, 0.62, 4.5);
    orangeUnderLight.position.set(0.5, 0.25, 1.2);
    scene.add(orangeUnderLight);

    // Podest rolkowy hamowni podwoziowej
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78, metalness: 0.22 });
    const platform = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.5), floorMat);
    platform.position.set(-0.1, -0.12, 0);
    platform.receiveShadow = true;
    scene.add(platform);

    const dynoRollerMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.26 });
    // Geometria robocza poziomego zespołu napędowego 2T Minarelli / Piaggio
    const metalAluMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.75, roughness: 0.35 });
    const machinedMat = new THREE.MeshStandardMaterial({ color: 0xd7dde2, metalness: 0.88, roughness: 0.22 });
    const darkCastMat = new THREE.MeshStandardMaterial({ color: 0x303a46, metalness: 0.72, roughness: 0.42 });
    const blackRubberMat = new THREE.MeshStandardMaterial({ color: 0x11151b, metalness: 0.02, roughness: 0.92 });
    const steelBlueMat = new THREE.MeshStandardMaterial({ color: 0x687889, metalness: 0.9, roughness: 0.24 });
    const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.18 });
    const orangeMetalMat = new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.68, roughness: 0.29 });
    const caseAccentMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.83, roughness: 0.3 });
    const redBootMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.15, roughness: 0.56 });
    const emissiveTargets = [];

    function addMesh(group, geometry, material, position, rotation) {
      const mesh = new THREE.Mesh(geometry, material);
      if (position) mesh.position.set(position.x || 0, position.y || 0, position.z || 0);
      if (rotation) mesh.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    }

    function addCylinderBetween(group, a, b, radius, material, radialSegments) {
      const start = new THREE.Vector3(a.x, a.y, a.z);
      const end = new THREE.Vector3(b.x, b.y, b.z);
      const direction = new THREE.Vector3().subVectors(end, start);
      const mesh = addMesh(group, new THREE.CylinderGeometry(radius, radius, direction.length(), radialSegments || 16), material);
      mesh.position.copy(start).add(end).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      return mesh;
    }

    function makeBoltRing(group, center, radius, count, z, boltRadius) {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const bolt = addMesh(group,
          new THREE.CylinderGeometry(boltRadius || 0.018, boltRadius || 0.018, 0.025, 8),
          boltMat,
          { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius, z });
        bolt.rotation.x = Math.PI / 2;
        const washer = addMesh(group, new THREE.TorusGeometry((boltRadius || 0.018) * 1.2, 0.004, 5, 12), steelBlueMat,
          { x: bolt.position.x, y: bolt.position.y, z: z + 0.014 });
        washer.rotation.x = Math.PI / 2;
      }
    }

    function addTube(group, points, radius, material, tubularSegments) {
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      const mesh = addMesh(group, new THREE.TubeGeometry(curve, tubularSegments || 40, radius, 10, false), material);
      return { mesh, curve };
    }

    function addFinnedCylinder(group, radius, length, zPosition, material, finCount, finDepth) {
      const barrel = addMesh(group, new THREE.CylinderGeometry(radius, radius * 0.96, length, 48, 1, false), material, { x: 0, y: 0, z: zPosition }, { x: Math.PI / 2 });
      for (let i = 0; i < finCount; i++) {
        const z = zPosition - length * 0.42 + (length * 0.84 * i) / Math.max(1, finCount - 1);
        const fin = addMesh(group, new THREE.TorusGeometry(radius + 0.012, finDepth || 0.012, 6, 48), machinedMat, { x: 0, y: 0, z });
        fin.rotation.x = Math.PI / 2;
      }
      return barrel;
    }

    function createRoundedCoverShape() {
      const shape = new THREE.Shape();
      shape.moveTo(-1.04, -0.12);
      shape.bezierCurveTo(-0.88, -0.25, -0.42, -0.28, 0.02, -0.27);
      shape.bezierCurveTo(0.43, -0.26, 0.69, -0.20, 0.83, -0.03);
      shape.bezierCurveTo(0.98, 0.14, 0.95, 0.31, 0.77, 0.39);
      shape.bezierCurveTo(0.50, 0.51, -0.18, 0.47, -0.62, 0.37);
      shape.bezierCurveTo(-0.98, 0.28, -1.16, 0.08, -1.04, -0.12);
      return shape;
    }

    // Rama hamowni, poprzeczne rolki i łoże osi
    const dynoFrameMat = new THREE.MeshStandardMaterial({ color: 0x273342, metalness: 0.86, roughness: 0.34 });
    const dynoRailMat = new THREE.MeshStandardMaterial({ color: 0x111923, metalness: 0.68, roughness: 0.48 });
    const frameRailA = addMesh(scene, new THREE.BoxGeometry(3.55, 0.095, 0.13), dynoFrameMat, { x: -0.14, y: 0.04, z: 0.66 });
    const frameRailB = frameRailA.clone();
    frameRailB.position.z = -0.66;
    scene.add(frameRailB);
    for (let x = -1.55; x <= 1.25; x += 0.7) {
      addMesh(scene, new THREE.BoxGeometry(0.12, 0.09, 1.35), dynoRailMat, { x, y: 0.035, z: 0 });
    }
    const rollerHousing = addMesh(scene, new THREE.BoxGeometry(1.05, 0.18, 1.22), dynoRailMat, { x: -1.02, y: 0.08, z: 0 });
    rollerHousing.position.y = -0.015;
    dynoRollerMat.color.setHex(0x8192a5);
    dynoRollerMat.metalness = 0.92;
    dynoRollerMat.roughness = 0.2;
    const rollerAccentMat = new THREE.MeshStandardMaterial({ color: 0x2d3b4b, metalness: 0.88, roughness: 0.3 });
    const dynoRoller1 = new THREE.Group();
    const dynoRoller2 = new THREE.Group();
    function buildRoller(group, x) {
      group.position.set(x, 0.19, 0);
      const drum = addMesh(group, new THREE.CylinderGeometry(0.16, 0.16, 1.12, 40), dynoRollerMat, null, { x: Math.PI / 2 });
      drum.castShadow = true;
      for (let i = 0; i < 9; i++) {
        const ring = addMesh(group, new THREE.TorusGeometry(0.16, 0.008, 6, 40), rollerAccentMat, { x: 0, y: 0, z: -0.48 + i * 0.12 });
        ring.rotation.x = Math.PI / 2;
      }
      const axle = addMesh(group, new THREE.CylinderGeometry(0.035, 0.035, 1.26, 16), boltMat, null, { x: Math.PI / 2 });
      axle.position.z = 0;
      scene.add(group);
    }
    buildRoller(dynoRoller1, -1.2);
    buildRoller(dynoRoller2, -0.72);

    // Główna bryła silnika jest niezależna od platformy i loadera GLB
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
    Object.values(partGroups).forEach((group) => rootAssembly.add(group));
    const gltfAssembly = new THREE.Group();
    gltfAssembly.name = 'OptionalGLTFModel';
    gltfAssembly.visible = false;
    rootAssembly.add(gltfAssembly);

    const xrayMaterials = [];
    function makeXRayCoverMaterial(hexColor, baseOpacity) {
      const material = new THREE.MeshPhysicalMaterial({
        color: hexColor,
        roughness: 0.28,
        metalness: 0.18,
        clearcoat: 0.72,
        transparent: true,
        opacity: baseOpacity === undefined ? 1 : baseOpacity,
        depthWrite: true
      });
      material.userData.solidOpacity = baseOpacity === undefined ? 1 : baseOpacity;
      xrayMaterials.push(material);
      return material;
    }

    const castAluMat = new THREE.MeshStandardMaterial({ color: 0xa2abb5, metalness: 0.75, roughness: 0.35 });
    const darkAluMat = new THREE.MeshStandardMaterial({ color: 0x3b4653, metalness: 0.76, roughness: 0.39 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe4e9ef, metalness: 0.93, roughness: 0.18 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.9, metalness: 0.03 });

    // Karter dzielony z widocznym deklem sprzęgła i gniazdami łożysk
    const crankcaseMain = addMesh(partGroups.crankcase, new THREE.ShapeGeometry(new THREE.Shape()), castAluMat);
    partGroups.crankcase.remove(crankcaseMain);
    const caseBody = addMesh(partGroups.crankcase, new THREE.CylinderGeometry(0.31, 0.34, 0.52, 48), castAluMat, { x: 0.02, y: 0.48, z: 0 }, { x: Math.PI / 2 });
    caseBody.scale.set(1.45, 0.94, 1.0);
    const caseRear = addMesh(partGroups.crankcase, new THREE.CylinderGeometry(0.28, 0.29, 0.5, 48), darkAluMat, { x: -0.88, y: 0.49, z: 0 }, { x: Math.PI / 2 });
    caseRear.scale.set(1.1, 0.9, 1);
    const caseBoss = addMesh(partGroups.crankcase, new THREE.CylinderGeometry(0.19, 0.21, 0.56, 36), castAluMat, { x: 0.17, y: 0.48, z: 0 }, { x: Math.PI / 2 });
    const transArm = addMesh(partGroups.crankcase, new THREE.BoxGeometry(1.22, 0.2, 0.32), darkAluMat, { x: -0.43, y: 0.48, z: -0.03 });
    transArm.rotation.z = -0.06;
    const caseRibMat = new THREE.MeshStandardMaterial({ color: 0x7f8a96, metalness: 0.84, roughness: 0.3 });
    for (let r = 0; r < 5; r++) {
      addMesh(partGroups.crankcase, new THREE.BoxGeometry(0.18, 0.26, 0.075), caseRibMat, { x: -0.65 + r * 0.16, y: 0.49, z: 0.27 });
    }
    addMesh(partGroups.crankcase, new THREE.CylinderGeometry(0.115, 0.13, 0.13, 32), darkAluMat, { x: 0.22, y: 0.48, z: 0.31 }, { x: Math.PI / 2 });

    // Uszczelki, dekiel i odlewane ucha montażowe
    const gasketMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 });
    const gasketShape = createRoundedCoverShape();
    const gasket = addMesh(partGroups.crankcase, new THREE.ExtrudeGeometry(gasketShape, { depth: 0.035, bevelEnabled: false, curveSegments: 12 }), gasketMat, { x: -0.28, y: 0.5, z: 0.2 });
    gasket.rotation.x = 0;
    for (const [x, y] of [[-0.93,0.42],[-0.63,0.32],[-0.12,0.29],[0.45,0.34],[0.62,0.52],[-0.72,0.68],[0.05,0.72]]) {
      addMesh(partGroups.crankcase, new THREE.CylinderGeometry(0.075,0.075,0.13,18), castAluMat, { x, y, z: 0.18 }, { x: Math.PI/2 });
    }

    // Tylne koło z szeroką oponą, felgą 5-ramienną i wentylowaną tarczą
    const wheelAxis = new THREE.Group();
    wheelAxis.position.set(-1.18, 0.62, -0.02);
    partGroups.wheel.add(wheelAxis);
    const tire = addMesh(wheelAxis, new THREE.TorusGeometry(0.4, 0.125, 22, 64), rubberMat);
    tire.castShadow = true;
    const tireInner = addMesh(wheelAxis, new THREE.TorusGeometry(0.285, 0.025, 10, 48), blackRubberMat, { z: 0.018 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.86, roughness: 0.24 });
    const rim = addMesh(wheelAxis, new THREE.CylinderGeometry(0.275, 0.275, 0.19, 48), rimMat, null, { x: Math.PI / 2 });
    for (let spokeIndex = 0; spokeIndex < 5; spokeIndex++) {
      const angle = (spokeIndex / 5) * Math.PI * 2;
      const spoke = addMesh(wheelAxis, new THREE.BoxGeometry(0.052, 0.35, 0.09), orangeMetalMat, { x: Math.cos(angle) * 0.14, y: Math.sin(angle) * 0.14, z: 0.015 });
      spoke.rotation.z = angle + 0.42;
      const spokeInset = addMesh(wheelAxis, new THREE.BoxGeometry(0.026, 0.29, 0.045), machinedMat, { x: Math.cos(angle) * 0.14, y: Math.sin(angle) * 0.14, z: 0.066 });
      spokeInset.rotation.z = angle + 0.42;
    }
    const hub = addMesh(wheelAxis, new THREE.CylinderGeometry(0.09, 0.09, 0.24, 32), machinedMat, null, { x: Math.PI / 2 });
    const brakeDisc = addMesh(wheelAxis, new THREE.CylinderGeometry(0.205, 0.205, 0.026, 48), chromeMat, { z: -0.15 }, { x: Math.PI / 2 });
    const discOuter = addMesh(wheelAxis, new THREE.TorusGeometry(0.187, 0.012, 8, 48), machinedMat, { z: -0.168 });
    discOuter.rotation.x = Math.PI / 2;
    for (let hole = 0; hole < 24; hole++) {
      const angle = hole * Math.PI * 2 / 24;
      const vent = addMesh(wheelAxis, new THREE.CylinderGeometry(0.009,0.009,0.03,8), darkCastMat,
        { x: Math.cos(angle) * 0.16, y: Math.sin(angle) * 0.16, z: -0.171 }, { x: Math.PI/2 });
      vent.rotation.z = angle;
    }
    const caliper = addMesh(wheelAxis, new THREE.BoxGeometry(0.13, 0.18, 0.10), orangeMetalMat, { x: 0.15, y: 0.15, z: -0.2 });
    caliper.rotation.z = -0.35;

    // Wał korbowy, przeciwciężary, sworzeń i tłok w osi cylindra
    const crankSpinGroup = new THREE.Group();
    crankSpinGroup.position.set(0.1, 0.48, 0);
    partGroups.crankshaft.add(crankSpinGroup);
    const crankWebMat = new THREE.MeshStandardMaterial({ color: 0x9ba7b3, metalness: 0.93, roughness: 0.2 });
    const crankInsertMat = new THREE.MeshStandardMaterial({ color: 0x38485a, metalness: 0.78, roughness: 0.28 });
    for (const z of [-0.12, 0.12]) {
      const web = addMesh(crankSpinGroup, new THREE.CylinderGeometry(0.19,0.19,0.045,40), crankWebMat, { z }, { x: Math.PI/2 });
      web.scale.y = 1.05;
      addMesh(crankSpinGroup, new THREE.TorusGeometry(0.13,0.025,8,40), machinedMat, { z: z + (z > 0 ? 0.03 : -0.03) });
    }
    addMesh(crankSpinGroup, new THREE.CylinderGeometry(0.04,0.04,0.36,20), chromeMat, null, { x: Math.PI/2 });
    addMesh(crankSpinGroup, new THREE.CylinderGeometry(0.065,0.065,0.16,20), crankInsertMat, { x: 0.1, y: 0.08, z: 0 });
    const conrod = addMesh(crankSpinGroup, new THREE.BoxGeometry(0.06,0.38,0.055), chromeMat, { x: 0.17, y: 0.16 });
    conrod.rotation.z = -0.48;
    const pistonMesh = addMesh(partGroups.crankshaft, new THREE.CylinderGeometry(0.105,0.105,0.17,28), machinedMat, { x: 0.53, y: 0.72, z: 0 }, { z: Math.PI/2 });

    // Wariator i sprzęgło z wentylacją, sprzęgło ma własny obiekt obrotu
    const frontVariator = new THREE.Group();
    frontVariator.position.set(0.12, 0.49, 0.33);
    partGroups.cvt.add(frontVariator);
    addMesh(frontVariator, new THREE.CylinderGeometry(0.19,0.19,0.085,40), machinedMat, null, { x: Math.PI/2 });
    const variatorFace = addMesh(frontVariator, new THREE.CylinderGeometry(0.2,0.2,0.028,40), castAluMat, { z: 0.058 }, { x: Math.PI/2 });
    const variatorHub = addMesh(frontVariator, new THREE.CylinderGeometry(0.065,0.065,0.11,24), boltMat, { z: 0.08 }, { x: Math.PI/2 });
    for (let fin = 0; fin < 12; fin++) {
      const angle = fin * Math.PI * 2 / 12;
      const blade = addMesh(frontVariator, new THREE.BoxGeometry(0.025,0.13,0.024), steelBlueMat, { x: Math.cos(angle)*0.115, y: Math.sin(angle)*0.115, z: 0.079 });
      blade.rotation.z = angle + 0.55;
    }

    const rearClutch = new THREE.Group();
    rearClutch.position.set(-0.92, 0.51, 0.33);
    partGroups.cvt.add(rearClutch);
    const torquePulley = addMesh(rearClutch, new THREE.CylinderGeometry(0.19,0.19,0.075,40), castAluMat, { z: -0.025 }, { x: Math.PI/2 });
    const clutchBellMat = new THREE.MeshStandardMaterial({ color: 0x718096, metalness: 0.9, roughness: 0.23 });
    const clutchBell = addMesh(rearClutch, new THREE.CylinderGeometry(0.17,0.17,0.09,48), clutchBellMat, { z: 0.055 }, { x: Math.PI/2 });
    for (let hole = 0; hole < 18; hole++) {
      const angle = hole * Math.PI * 2 / 18;
      const vent = addMesh(rearClutch, new THREE.CylinderGeometry(0.011,0.011,0.096,8), darkCastMat,
        { x: Math.cos(angle)*0.13, y: Math.sin(angle)*0.13, z: 0.105 }, { x: Math.PI/2 });
      vent.rotation.z = angle;
    }
    const clutchBellOuter = addMesh(rearClutch, new THREE.TorusGeometry(0.158,0.008,6,48), machinedMat, { z: 0.105 });
    clutchBellOuter.rotation.x = Math.PI/2;
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.12,0.69,0.38), new THREE.Vector3(-0.35,0.70,0.38),
      new THREE.Vector3(-0.91,0.69,0.38), new THREE.Vector3(-1.11,0.51,0.38),
      new THREE.Vector3(-0.91,0.33,0.38), new THREE.Vector3(-0.32,0.34,0.38),
      new THREE.Vector3(0.12,0.35,0.38)
    ], true);
    const intactBeltMesh = addMesh(partGroups.cvt, new THREE.TubeGeometry(beltCurve, 64, 0.032, 10, true),
      new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.84, metalness: 0.02 }));
    const snappedBeltGroup = new THREE.Group();
    for (let k = 0; k < 8; k++) {
      const strip = addMesh(snappedBeltGroup, new THREE.BoxGeometry(0.32,0.025,0.035),
        new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.9 }),
        { x: -0.25 + (k - 3.5) * 0.16, y: 0.46 + (k % 2) * 0.13, z: 0.39 });
      strip.rotation.z = (k - 3.5) * 0.31;
    }
    snappedBeltGroup.visible = false;
    partGroups.cvt.add(snappedBeltGroup);

    // Pokrywa CVT w kształcie łezki — osobny materiał z płynnym przejściem X-Ray
    const cvtCoverMat = makeXRayCoverMaterial(0x263344, 0.98);
    const cvtCoverShape = createRoundedCoverShape();
    const cvtOuterCover = addMesh(partGroups.plastics,
      new THREE.ExtrudeGeometry(cvtCoverShape, { depth: 0.095, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.045, bevelThickness: 0.035, curveSegments: 16 }),
      cvtCoverMat, { x: -0.28, y: 0.5, z: 0.42 });
    cvtOuterCover.rotation.x = 0;
    const coverRibs = new THREE.Group();
    partGroups.plastics.add(coverRibs);
    for (let rib = 0; rib < 6; rib++) {
      addMesh(coverRibs, new THREE.BoxGeometry(0.08,0.31,0.035),
        new THREE.MeshStandardMaterial({ color: 0x465466, metalness: 0.74, roughness: 0.34 }),
        { x: -0.78 + rib * 0.24, y: 0.51, z: 0.54 });
    }
    for (const [x, y] of [[-1.17,0.48],[-0.92,0.29],[-0.52,0.25],[-0.06,0.25],[0.38,0.32],[0.62,0.52],[0.34,0.72],[-0.25,0.75],[-0.83,0.69]]) {
      const bolt = addMesh(partGroups.plastics, new THREE.CylinderGeometry(0.018,0.018,0.04,10), boltMat, { x, y, z: 0.56 }, { x: Math.PI/2 });
      addMesh(partGroups.plastics, new THREE.TorusGeometry(0.022,0.004,5,12), steelBlueMat, { x, y, z: 0.582 }).rotation.x = Math.PI/2;
    }
    const kickStarter = new THREE.Group();
    kickStarter.position.set(-0.02,0.67,0.55);
    kickStarter.rotation.z = 0.35;
    partGroups.plastics.add(kickStarter);
    addMesh(kickStarter, new THREE.CylinderGeometry(0.025,0.025,0.34,12), chromeMat, { y: 0.14 }, { z: -0.24 });
    addMesh(kickStarter, new THREE.BoxGeometry(0.17,0.055,0.075), blackRubberMat, { x: -0.075, y: 0.31 });

    
    // Minarelli Horizontal LC — detaliczna warstwa OEM (wizualizacja referencyjna).
    // Elementy są osobną grupą, aby można je było włączać/wyłączać bez wpływu na symulator.
    // Wymiary są proporcjami wizualnymi, nie dokumentacją wymiarową Yamaha.
    const minarelliOemGroup = new THREE.Group();
    minarelliOemGroup.name = 'Minarelli_Horizontal_LC_OEM_Detail';
    minarelliOemGroup.visible = false;
    partGroups.cylinder.add(minarelliOemGroup);
    const lcDark = new THREE.MeshStandardMaterial({ color:0x28313b, metalness:0.72, roughness:0.4 });
    const lcAlu = new THREE.MeshStandardMaterial({ color:0x9ca8b3, metalness:0.86, roughness:0.27 });
    const lcMachined = new THREE.MeshStandardMaterial({ color:0xd9e0e6, metalness:0.93, roughness:0.18 });
    const lcRubber = new THREE.MeshStandardMaterial({ color:0x11151b, roughness:0.88 });
    const lcCoolant = new THREE.MeshStandardMaterial({ color:0x286a83, metalness:0.34, roughness:0.3 });
    const lcFastener = new THREE.MeshStandardMaterial({ color:0xaeb8c2, metalness:0.96, roughness:0.16 });
    const lcSeal = new THREE.MeshStandardMaterial({ color:0x171b21, roughness:0.9 });

    // Korpus cylindra LC: tuleja, płaszcz wodny, kołnierze i gniazda szpilek.
    const lcCylinder = addMesh(minarelliOemGroup,
      new THREE.CylinderGeometry(0.205,0.215,0.40,64,1,false), lcDark,
      {x:0.38,y:0.66,z:0.01},{x:Math.PI/2});
    const lcLiner = addMesh(minarelliOemGroup,
      new THREE.CylinderGeometry(0.155,0.155,0.415,48,1,true), lcMachined,
      {x:0.38,y:0.66,z:0.015},{x:Math.PI/2});
    const lcWaterJacket = addMesh(minarelliOemGroup,
      new THREE.CylinderGeometry(0.244,0.244,0.30,64,1,true), lcAlu,
      {x:0.38,y:0.66,z:0.18},{x:Math.PI/2});
    const lcTopFlange = addMesh(minarelliOemGroup,
      new THREE.CylinderGeometry(0.254,0.254,0.045,64), lcMachined,
      {x:0.38,y:0.66,z:0.365},{x:Math.PI/2});
    const lcHead = addMesh(minarelliOemGroup,
      new THREE.CylinderGeometry(0.257,0.247,0.12,64), lcAlu,
      {x:0.38,y:0.66,z:0.445},{x:Math.PI/2});
    // Kołnierz głowicy i kanał wodny obwodowy.
    addMesh(minarelliOemGroup,new THREE.TorusGeometry(0.235,0.012,8,64),lcSeal,
      {x:0.38,y:0.66,z:0.405},{x:Math.PI/2});
    addMesh(minarelliOemGroup,new THREE.TorusGeometry(0.249,0.008,8,64),lcCoolant,
      {x:0.38,y:0.66,z:0.48},{x:Math.PI/2});
    // Króćce płaszcza wodnego i obejmy.
    const lcUpperOutlet=addTube(minarelliOemGroup,
      [[0.38,0.84,0.18],[0.38,0.99,0.18],[0.46,1.08,0.15],[0.58,1.08,0.12]],0.035,lcAlu,24);
    const lcLowerInlet=addTube(minarelliOemGroup,
      [[0.38,0.48,0.18],[0.38,0.34,0.18],[0.48,0.27,0.13],[0.62,0.27,0.10]],0.032,lcAlu,24);
    addTube(minarelliOemGroup,
      [[0.58,1.08,0.12],[0.72,1.09,0.10],[0.84,1.02,0.08]],0.024,lcRubber,22);
    addTube(minarelliOemGroup,
      [[0.62,0.27,0.10],[0.78,0.24,0.05],[0.90,0.30,0.03]],0.024,lcRubber,22);
    for(const p of [[0.56,1.08,0.12],[0.72,0.24,0.05]]){
      const clamp=addMesh(minarelliOemGroup,new THREE.TorusGeometry(0.028,0.006,6,20),lcFastener,{x:p[0],y:p[1],z:p[2]});
      clamp.rotation.x=Math.PI/2;
    }
    // Górny mostek głowicy i punkty mocowania.
    for(const [x,y] of [[0.20,0.48],[0.56,0.48],[0.20,0.84],[0.56,0.84]]){
      addMesh(minarelliOemGroup,new THREE.CylinderGeometry(0.026,0.026,0.06,12),lcFastener,
        {x,y,z:0.50},{x:Math.PI/2});
      addMesh(minarelliOemGroup,new THREE.TorusGeometry(0.027,0.004,5,16),lcMachined,
        {x,y,z:0.535},{x:Math.PI/2});
    }
    // Dekiel/kołnierz pompy wody z sześcioma śrubami obwodowymi.
    const waterPump= new THREE.Group();
    waterPump.name='Minarelli_LC_water_pump_cover';
    waterPump.position.set(-0.02,0.48,0.30);
    minarelliOemGroup.add(waterPump);
    addMesh(waterPump,new THREE.CylinderGeometry(0.105,0.105,0.045,48),lcAlu,null,{x:Math.PI/2});
    addMesh(waterPump,new THREE.TorusGeometry(0.092,0.008,8,48),lcMachined,null,{x:Math.PI/2});
    for(let n=0;n<6;n++){
      const a=n*Math.PI/3;
      addMesh(waterPump,new THREE.CylinderGeometry(0.012,0.012,0.025,8),lcFastener,
        {x:Math.cos(a)*0.084,y:Math.sin(a)*0.084,z:0.032},{x:Math.PI/2});
    }
    // Obejmy szpilek, nakrętki i podkładki — cztery naroża cylindra.
    for(const [x,y] of [[0.17,0.45],[0.59,0.45],[0.17,0.87],[0.59,0.87]]){
      const stud=addMesh(minarelliOemGroup,new THREE.CylinderGeometry(0.012,0.012,0.34,12),lcMachined,
        {x,y,z:0.28},{x:Math.PI/2});
      addMesh(minarelliOemGroup,new THREE.CylinderGeometry(0.023,0.023,0.025,6),lcFastener,
        {x,y,z:0.49},{x:Math.PI/2});
      addMesh(minarelliOemGroup,new THREE.TorusGeometry(0.023,0.004,5,16),lcAlu,
        {x,y,z:0.507},{x:Math.PI/2});
    }
    // Dekiel i uszczelka połączenia połówek karteru — detal nakładany na odlew.
    const splitSeam=addTube(minarelliOemGroup,
      [[-0.98,0.34,0.275],[-0.76,0.25,0.29],[-0.30,0.23,0.30],[0.18,0.24,0.30],
       [0.48,0.38,0.30],[0.50,0.70,0.30],[0.26,0.84,0.30],[-0.28,0.82,0.30],
       [-0.78,0.73,0.29],[-0.98,0.34,0.275]],0.008,lcSeal,64);
    // Śruby dekla CVT: łby imbusowe i podkładki.
    for(const [x,y] of [[-0.91,0.42],[-0.62,0.29],[-0.22,0.25],[0.18,0.30],[0.42,0.48],[0.27,0.75],[-0.30,0.78],[-0.72,0.68]]){
      addMesh(minarelliOemGroup,new THREE.CylinderGeometry(0.018,0.018,0.018,6),lcFastener,
        {x,y,z:0.322},{x:Math.PI/2});
      addMesh(minarelliOemGroup,new THREE.TorusGeometry(0.019,0.003,5,16),lcMachined,
        {x,y,z:0.333},{x:Math.PI/2});
    }
    // Zaślepki i żebra odlewu; nieregularne żebra zastępują uproszczone klocki.
    for(let n=0;n<7;n++){
      const rib=addMesh(minarelliOemGroup,new THREE.BoxGeometry(0.23,0.018,0.035),lcAlu,
        {x:-0.68+n*0.17,y:0.49+Math.sin(n*0.6)*0.045,z:-0.20});
      rib.rotation.z=-0.08+Math.sin(n*0.6)*0.04;
    }
    // Gumowe mocowanie zespołu napędowego i tuleja osi.
    addMesh(minarelliOemGroup,new THREE.CylinderGeometry(0.065,0.065,0.22,32),lcRubber,
      {x:-0.85,y:0.38,z:-0.18},{x:Math.PI/2});
    addMesh(minarelliOemGroup,new THREE.CylinderGeometry(0.034,0.034,0.24,24),lcMachined,
      {x:-0.85,y:0.38,z:-0.18},{x:Math.PI/2});

    // Bazowa scena pozostaje fallbackiem dla innych silników; OEM detail włączany tylko dla Minarelli LC.
    const minarelliOemParts = [minarelliOemGroup];

// Cylinder poziomo ku przodowi: żeliwo / aluminium, płaszcz LC, kanały i głowica
    const cylBodyMat = new THREE.MeshStandardMaterial({ color: 0x38414d, metalness: 0.76, roughness: 0.34 });
    const cylHeadMat = new THREE.MeshStandardMaterial({ color: 0xaab4be, metalness: 0.86, roughness: 0.24 });
    const waterJacketMat = new THREE.MeshStandardMaterial({ color: 0x9aaebd, metalness: 0.76, roughness: 0.26 });
    const cylGroupInner = new THREE.Group();
    cylGroupInner.position.set(0.38,0.66,0);
    cylGroupInner.rotation.z = Math.PI / 2;
    partGroups.cylinder.add(cylGroupInner);
    addMesh(cylGroupInner, new THREE.CylinderGeometry(0.2,0.205,0.43,48), cylBodyMat, null, { x: Math.PI/2 });
    addFinnedCylinder(cylGroupInner,0.238,0.28,0.25,cylHeadMat,11,0.012);
    const lcJacket = addMesh(cylGroupInner, new THREE.CylinderGeometry(0.225,0.225,0.18,40), waterJacketMat, { z: 0.31 }, { x: Math.PI/2 });
    lcJacket.visible = false;
    const headFlange = addMesh(cylGroupInner, new THREE.CylinderGeometry(0.255,0.25,0.08,48), machinedMat, { z: 0.43 }, { x: Math.PI/2 });
    const headFace = addMesh(cylGroupInner, new THREE.CylinderGeometry(0.24,0.24,0.115,48), cylHeadMat, { z: 0.5 }, { x: Math.PI/2 });
    for (const [x,y] of [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]]) {
      addMesh(cylGroupInner, new THREE.CylinderGeometry(0.023,0.023,0.57,12), boltMat, { x,y,z: 0.22 }, { x: Math.PI/2 });
    }
    const plugCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.04 });
    const sparkPlug = addMesh(cylGroupInner, new THREE.CylinderGeometry(0.035,0.035,0.16,16), plugCeramicMat, { x: 0, y: 0.05, z: 0.62 });
    sparkPlug.rotation.x = Math.PI / 2;
    const plugBoot = addMesh(cylGroupInner, new THREE.CylinderGeometry(0.046,0.05,0.13,16), redBootMat, { x: 0, y:0.05, z:0.74 });
    plugBoot.rotation.x = Math.PI / 2;
    const plugLeadMat = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.7 });
    addTube(cylGroupInner, [[0,0.05,0.8],[0.1,0.12,0.9],[0.27,0.18,0.94],[0.42,0.15,0.96]], 0.018, plugLeadMat, 20);
    const portGlowMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.82, roughness: 0.26, emissive: 0x64748b, emissiveIntensity: 0 });
    const portGlowGroup = new THREE.Group();
    partGroups.cylinder.add(portGlowGroup);
    addMesh(portGlowGroup, new THREE.CylinderGeometry(0.12,0.13,0.11,32), portGlowMat, { x:0.11, y:0.48, z:0.19 }, { x:Math.PI/2 });
    portGlowGroup.visible = false;

    // Gaźnik, króciec ssący, airbox i filtry sportowe
    const carbBodyMesh = addMesh(partGroups.carburetor, new THREE.CylinderGeometry(0.105,0.11,0.24,32), machinedMat, { x:0.18, y:0.92, z:0.03 });
    carbBodyMesh.rotation.z = Math.PI/2;
    const carbTop = addMesh(partGroups.carburetor, new THREE.CylinderGeometry(0.065,0.065,0.13,24), darkAluMat, { x:0.18,y:1.08,z:0.03 });
    const carbBowl = addMesh(partGroups.carburetor, new THREE.SphereGeometry(0.11,24,16), castAluMat, { x:0.18,y:0.8,z:0.03 });
    carbBowl.scale.y = 0.62;
    const carbBowlBolt = addMesh(partGroups.carburetor, new THREE.CylinderGeometry(0.024,0.024,0.035,8), boltMat, { x:0.18,y:0.74,z:0.03 });
    const throttleCableMat = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.78 });
    addTube(partGroups.carburetor, [[0.18,1.14,0.03],[0.19,1.27,0.02],[0.27,1.31,-0.03],[0.42,1.28,-0.06]], 0.013, throttleCableMat, 20);
    const intakeRubberMat = new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.92 });
    addTube(partGroups.carburetor, [[0.12,0.76,0],[0.13,0.88,0.02],[0.18,0.94,0.03]], 0.07, intakeRubberMat, 18);
    const stockAirboxMesh = addMesh(partGroups.carburetor, new THREE.SphereGeometry(0.23,28,20), rubberMat, { x:-0.24,y:0.93,z:0.14 });
    stockAirboxMesh.scale.set(1.42,0.82,0.92);
    const filterMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.18, roughness: 0.82 });
    const racingPodFilterMesh = addMesh(partGroups.carburetor, new THREE.CylinderGeometry(0.115,0.15,0.25,24), filterMat, { x:-0.06,y:1.05,z:0.1 });
    racingPodFilterMesh.rotation.z = Math.PI/2 - 0.28;
    racingPodFilterMesh.visible = false;
    const filterCage = addMesh(partGroups.carburetor, new THREE.TorusGeometry(0.13,0.012,6,28), machinedMat, { x:-0.06,y:1.05,z:0.1 });
    filterCage.rotation.x = Math.PI/2;
    filterCage.visible = false;

    // Kolektor i segmentowy dyfuzor spawany; stinger i tłumik są osobnymi elementami
    const boxExhaustGrp = new THREE.Group();
    partGroups.exhaust.add(boxExhaustGrp);
    const exhaustSteelMat = new THREE.MeshStandardMaterial({ color: 0x343b43, metalness: 0.84, roughness: 0.38 });
    const boxHeader = addTube(boxExhaustGrp, [[0.55,0.53,-0.18],[0.46,0.36,-0.28],[0.2,0.28,-0.38],[-0.2,0.3,-0.4]], 0.042, exhaustSteelMat, 28);
    const boxCan = addMesh(boxExhaustGrp, new THREE.BoxGeometry(0.68,0.27,0.2), blackRubberMat, { x:-0.56,y:0.43,z:-0.42 });
    boxCan.rotation.z = -0.12;
    const stockTail = addTube(boxExhaustGrp, [[-0.9,0.43,-0.42],[-1.12,0.49,-0.41],[-1.2,0.58,-0.4]], 0.035, exhaustSteelMat, 18);

    const expansionSteelMat = new THREE.MeshStandardMaterial({ color:0xb8a17d, metalness:0.91, roughness:0.24 });
    const silencerProfile = [
      new THREE.Vector2(0,0), new THREE.Vector2(0.052,0), new THREE.Vector2(0.07,0.035),
      new THREE.Vector2(0.082,0.11), new THREE.Vector2(0.082,0.37), new THREE.Vector2(0.068,0.44),
      new THREE.Vector2(0.05,0.47), new THREE.Vector2(0,0.47)
    ];
    const silencerCanGeometry = new THREE.LatheGeometry(silencerProfile, 32);
    const heatTintMat = new THREE.MeshStandardMaterial({ color:0x9a6b45, metalness:0.94, roughness:0.22 });
    const weldMat = new THREE.MeshStandardMaterial({ color:0x66717c, metalness:0.9, roughness:0.2 });
    const silencerCarbonMat = new THREE.MeshStandardMaterial({ color:0x1f2937, metalness:0.36, roughness:0.34 });
    function buildExpansionChamberGroup(raceLevel) {
      const group = new THREE.Group();
      const p = [[0.55,0.53,-0.18],[0.38,0.22,-0.34],[-0.06,0.16,-0.43],[-0.55,0.24,-0.45],[-0.92,0.5,-0.42],[-1.08,0.73,-0.38]];
      const curve = new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(v[0],v[1],v[2])));
      const radii = raceLevel ? [0.045,0.11,0.18,0.2,0.115,0.038] : [0.04,0.095,0.15,0.165,0.10,0.036];
      const rings = 34;
      const points = curve.getPoints(rings);
      for (let i = 0; i < rings; i++) {
        const t = i / rings;
        const radiusIndex = t * (radii.length - 1);
        const base = Math.floor(radiusIndex);
        const blend = radiusIndex - base;
        const radius = THREE.MathUtils.lerp(radii[Math.min(base,radii.length-1)], radii[Math.min(base+1,radii.length-1)], blend);
        const tangent = curve.getTangent(t).normalize();
        const segmentLength = points[i].distanceTo(points[i+1]);
        const segment = addMesh(group,
          new THREE.CylinderGeometry(radius + 0.005, radius, segmentLength + 0.008, 24, 1, false),
          expansionSteelMat);
        segment.position.copy(points[i]).add(points[i+1]).multiplyScalar(0.5);
        segment.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), tangent);
        const weld = addMesh(group, new THREE.TorusGeometry(radius,0.005,5,24), weldMat, points[i].toArray ? null : null);
        weld.position.copy(points[i]);
        weld.quaternion.copy(segment.quaternion);
      }
      const stingerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.03,0.61,-0.38),new THREE.Vector3(-1.08,0.79,-0.34),new THREE.Vector3(-1.1,0.91,-0.31)
      ]);
      addMesh(group,new THREE.TubeGeometry(stingerCurve,20,raceLevel?0.035:0.029,12,false),expansionSteelMat);
      const silencer = addMesh(group,silencerCanGeometry,silencerCarbonMat,{ x:-1.12,y:0.74,z:-0.31 },{ z:-Math.PI / 2 - 0.28 });
      const cap = addMesh(group,new THREE.CylinderGeometry(0.054,0.054,0.035,24),machinedMat,{ x:-1.2,y:1.18,z:-0.31 },{ z:-0.28 });
      return group;
    }
    const sportChamberGrp = buildExpansionChamberGroup(false);
    sportChamberGrp.visible = false;
    partGroups.exhaust.add(sportChamberGrp);
    const raceChamberGrp = buildExpansionChamberGroup(true);
    raceChamberGrp.visible = false;
    partGroups.exhaust.add(raceChamberGrp);

    // Drobne śruby karteru, opaski przewodów, wspornik i amortyzator tylnego zawieszenia
    const shockGroup = new THREE.Group();
    shockGroup.position.set(-0.88,0.91,0.22);
    shockGroup.rotation.z = -0.28;
    partGroups.crankcase.add(shockGroup);
    addCylinderBetween(shockGroup,{x:0,y:-0.31,z:0},{x:0,y:0.31,z:0},0.024,chromeMat,12);
    const springMat = new THREE.MeshStandardMaterial({ color:0xd946ef, metalness:0.62, roughness:0.32 });
    const spring = addMesh(shockGroup,new THREE.CylinderGeometry(0.067,0.067,0.42,16),springMat);
    for (let i=0;i<8;i++){
      const ring=addMesh(shockGroup,new THREE.TorusGeometry(0.069,0.009,5,24),springMat,{y:-0.18+i*0.052});
    }
    const pumpBody = addMesh(partGroups.crankcase,new THREE.CylinderGeometry(0.12,0.14,0.12,28),darkAluMat,{x:0.32,y:0.47,z:-0.31},{x:Math.PI/2});
    const pumpPulley = addMesh(partGroups.crankcase,new THREE.CylinderGeometry(0.06,0.06,0.09,20),machinedMat,{x:0.32,y:0.47,z:-0.39},{x:Math.PI/2});
    const coolantHoseMat = new THREE.MeshStandardMaterial({color:0x273b4d,roughness:0.72});
    addTube(partGroups.crankcase,[[0.32,0.56,-0.32],[0.38,0.72,-0.37],[0.45,0.84,-0.4],[0.55,0.88,-0.4]],0.035,coolantHoseMat,24);
    addTube(partGroups.crankcase,[[0.32,0.38,-0.32],[0.42,0.27,-0.37],[0.62,0.24,-0.4]],0.035,coolantHoseMat,24);

    // Wnętrza kanałów świeżo frezowanych widoczne w X-Ray po obróbce
    const portingMaterial = new THREE.MeshStandardMaterial({ color:0xd5dce2, metalness:0.9, roughness:0.2, emissive:0x334155, emissiveIntensity:0 });
    const portingGroup = new THREE.Group();
    partGroups.crankcase.add(portingGroup);
    for (let port = 0; port < 3; port++) {
      const channel = addMesh(portingGroup,new THREE.CylinderGeometry(0.05,0.065,0.18,24),portingMaterial,
        {x:0.25+port*0.09,y:0.54+port*0.035,z:0.22},{x:Math.PI/2});
      channel.rotation.z = (port-1)*0.2;
    }
    portingGroup.visible = false;

    const snappedBeltMat = new THREE.MeshStandardMaterial({ color:0x11151b, roughness:0.92 });

    // Zdejmowane panele boczne oraz osłona górna kontrolowane przez X-Ray
    const fairingMat = makeXRayCoverMaterial(0x151d29, 0.96);
    const fairingAccentMat = makeXRayCoverMaterial(0xb94a16, 0.94);
    const sideFairingShape = createRoundedCoverShape();
    const sideFairingNear = addMesh(partGroups.plastics,
      new THREE.ExtrudeGeometry(sideFairingShape, { depth:0.045, bevelEnabled:true, bevelSegments:2, bevelSize:0.025, bevelThickness:0.02, curveSegments:12 }),
      fairingMat, { x:-0.31, y:0.93, z:0.48 });
    sideFairingNear.scale.set(0.82,0.64,0.78);
    const sideFairingFar = sideFairingNear.clone();
    sideFairingFar.position.z = -0.5;
    partGroups.plastics.add(sideFairingFar);
    const fairingAccent = addMesh(partGroups.plastics,new THREE.BoxGeometry(1.05,0.045,0.055),fairingAccentMat,{x:-0.28,y:1.04,z:0.54});
    fairingAccent.rotation.z = 0.12;

    // Opcjonalny model GLB ma własny węzeł, nie zastępuje części sterowanych przez konfigurator
    let loadedGlbEngineId = null;
    async function tryLoadOptionalGlb(engineId) {
      if (loadedGlbEngineId === engineId) return;
      loadedGlbEngineId = engineId;
      try {
        const response = await fetch('./garage3d/models/manifest.json', { cache:'no-store' });
        if (!response.ok || disposed) return;
        const manifest = await response.json();
        const glbUrl = manifest && manifest.models && manifest.models[engineId];
        if (typeof glbUrl !== 'string' || !glbUrl.toLowerCase().endsWith('.glb')) return;
        const loader = new GLTFLoader();
        loader.load(glbUrl, (gltf) => {
          if (disposed || !gltf || !gltf.scene) return;
          gltfAssembly.clear();
          gltfAssembly.add(gltf.scene);
          gltfAssembly.visible = true;
        }, undefined, () => {
          gltfAssembly.visible = false;
        });
      } catch (_) {
        gltfAssembly.visible = false;
      }
    }

    // Pula cząstek dymu dla awarii mechanicznych
    const smokePuffs = [];
    const smokeGeo = new THREE.SphereGeometry(0.075, 12, 10);
    for (let puffIndex = 0; puffIndex < 20; puffIndex++) {
      const smokeMaterial = new THREE.MeshBasicMaterial({ color:0x64748b, transparent:true, opacity:0, depthWrite:false });
      const puff = new THREE.Mesh(smokeGeo, smokeMaterial);
      puff.visible = false;
      scene.add(puff);
      smokePuffs.push({ mesh:puff, mat:smokeMaterial, life:0, maxLife:1, vx:0, vy:0, vz:0 });
    }
    // Stan animacji, X-Ray i przejść wizualnych
    let xrayActive = false;
    let damagedPartKey = null;
    let failureCode = null;
    let currentRpm = 0;
    let engineRunning = false;
    let disposed = false;
    let rafId = 0;
    let smokeTimer = 0;
    let coverFadeTarget = 1;
    let coverFadeValue = 1;
    let currentSimResult = null;
    const failurePulseMaterials = new Set();

    function setXRay(enabled) {
      xrayActive = Boolean(enabled);
      coverFadeTarget = xrayActive ? 0 : 1;
      xrayMaterials.forEach((material) => {
        material.transparent = true;
        material.depthWrite = !xrayActive;
        material.needsUpdate = true;
      });
      portingGroup.visible = Boolean(xrayActive && currentSimResult &&
        (currentSimResult.setup && (currentSimResult.setup.porting || currentSimResult.setup.bigBore)));
    }

    function applyFailureEmissive(group, enabled, intensity) {
      if (!group) return;
      group.traverse((object) => {
        if (!object.isMesh) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if (!material || !material.emissive) return;
          if (enabled) {
            material.emissive.setHex(0xef2929);
            material.emissiveIntensity = intensity;
            failurePulseMaterials.add(material);
          } else if (failurePulseMaterials.has(material)) {
            material.emissive.setHex(0x000000);
            material.emissiveIntensity = 0;
            failurePulseMaterials.delete(material);
          }
        });
      });
    }

    // Synchronizacja modelu z konfiguracją — bez odpinania grup awarii i animacji
    function applySetupVisuals(simResult) {
      if (!simResult || !simResult.parts) return;
      currentSimResult = simResult;
      tryLoadOptionalGlb(simResult.engine.id);

      const { cylinder, carburetor, exhaust } = simResult.parts;
      const isMinarelliLC = simResult.engine.id === 'minarelli_horiz_lc';
      minarelliOemGroup.visible = isMinarelliLC;
      // Model OEM Minarelli LC pozostaje oddzielną warstwą, aby pozostałe rodziny silników
      // zachowały dotychczasową geometrię. X-Ray steruje widocznością przez nadrzędną grupę.
      const isBigBlock = simResult.engine.id === 'piaggio_bigblock_180';
      const scale = isBigBlock ? 1.24 : (cylinder.cc > 80 ? 1.14 : 1.0);
      cylGroupInner.scale.setScalar(scale);

      const tierColors = {
        stock: { body: 0x343b43, head: 0x657484, alloy: false },
        budget: { body: 0x252a30, head: 0x9ca3af, alloy: false },
        sport: { body: 0x303a46, head: 0xcbd5e1, alloy: false },
        midrace: { body: 0xc5cbd1, head: 0xe2e8f0, alloy: true },
        s6: { body: 0xd1d5db, head: 0xf97316, alloy: true },
        malossi: { body: 0xd1d5db, head: 0xdc2626, alloy: true },
        polini: { body: 0x1d4ed8, head: 0x2563eb, alloy: true },
        '2fast': { body: 0xe2e8f0, head: 0x0284c7, alloy: true }
      };
      const tier = tierColors[cylinder.visualTier] || tierColors.stock;
      cylBodyMat.color.setHex(tier.body);
      cylHeadMat.color.setHex(tier.head);
      waterJacketMat.color.setHex(tier.alloy ? 0xbec9d3 : 0x627586);
      lcJacket.visible = String(simResult.engine.cooling || '').toUpperCase().includes('LC') ||
        String(simResult.engine.cooling || '').toLowerCase().includes('ciecz');
      const boreScale = cylinder.cc >= 100 ? 1.12 : (cylinder.cc >= 70 ? 1.06 : 1);
      cylGroupInner.scale.set(scale * boreScale, scale * boreScale, scale * boreScale);

      // Odczyt wariantu żeliwo / aluminium z metadanych aktualnie wybranego cylindra
      const materialLabel = String(cylinder.name || cylinder.label || cylinder.brand || '').toLowerCase();
      if (/airsal|stage6|malossi|2fast|aluminium|aluminum/.test(materialLabel) || tier.alloy) {
        cylBodyMat.color.setHex(0xc5cbd1);
        cylHeadMat.color.setHex(tier.head);
      }

      const carbScale = 0.85 + Math.min(0.65, (carburetor.sizeMm - 12) * 0.03);
      carbBodyMesh.scale.set(carbScale, carbScale, carbScale);
      carbTop.scale.set(carbScale, 1, carbScale);
      carbBowl.scale.set(carbScale, carbScale, carbScale);
      const isRaceCarb = carburetor.sizeMm > 12;
      stockAirboxMesh.visible = !isRaceCarb;
      racingPodFilterMesh.visible = isRaceCarb;
      filterCage.visible = isRaceCarb;

      boxExhaustGrp.visible = exhaust.visualStyle === 'box';
      sportChamberGrp.visible = exhaust.visualStyle === 'chamber';
      raceChamberGrp.visible = exhaust.visualStyle === 'race_chamber';
      if (exhaust.visualStyle === 'box') {
        exhaustSteelMat.color.setHex(0x343b43);
      }
      if (xrayActive) {
        portingGroup.visible = Boolean(simResult.setup &&
          (simResult.setup.porting || simResult.setup.bigBore ||
           Number(simResult.setup.portingCost || 0) > 0));
      }
    }

    function setDamagedPart(partKey, failCode) {
      damagedPartKey = partKey || null;
      failureCode = failCode || null;

      const beltSnapped = failureCode === 'CVT_BELT_SNAP';
      intactBeltMesh.visible = !beltSnapped;
      snappedBeltGroup.visible = beltSnapped;
      clutchBellMat.color.setHex(failureCode === 'CLUTCH_BELL_BURN' ? 0x7e22ce : 0x718096);
      clutchBellMat.emissive.setHex(failureCode === 'CLUTCH_BELL_BURN' ? 0x31205f : 0x000000);
      clutchBellMat.emissiveIntensity = failureCode === 'CLUTCH_BELL_BURN' ? 0.45 : 0;
      if (damagedPartKey && (damagedPartKey === 'crankshaft' || damagedPartKey === 'cvt') && !xrayActive) {
        setXRay(true);
      }
      Object.values(partGroups).forEach((group) => applyFailureEmissive(group, false, 0));
      failurePulseMaterials.clear();
      if (damagedPartKey && partGroups[damagedPartKey]) applyFailureEmissive(partGroups[damagedPartKey], true, 0.65);
      if (damagedPartKey === 'crankshaft') applyFailureEmissive(partGroups.cylinder, true, 0.65);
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

      if (engineRunning && currentRpm > 100) {
        const crankAngularSpeed = (currentRpm / 60) * Math.PI * 2;
        crankSpinGroup.rotation.z -= crankAngularSpeed * dt;
        frontVariator.rotation.z -= crankAngularSpeed * dt;
        rearClutch.rotation.z -= crankAngularSpeed * 0.42 * dt;
        wheelAxis.rotation.z -= crankAngularSpeed * 0.11 * dt;
        dynoRoller1.rotation.z += crankAngularSpeed * 0.11 * dt;
        dynoRoller2.rotation.z += crankAngularSpeed * 0.11 * dt;
        const reciprocation = Math.sin(pulseClock * currentRpm * Math.PI / 30) * 0.045;
        pistonMesh.position.x = 0.53 + reciprocation;
        rootAssembly.position.y = Math.sin(pulseClock * (18 + currentRpm / 95)) * (0.0012 + currentRpm / 15000 * 0.004);
        rootAssembly.rotation.z = Math.sin(pulseClock * 8) * (0.0007 + currentRpm / 18000 * 0.0025);
      } else {
        rootAssembly.position.y *= 0.82;
        rootAssembly.rotation.z *= 0.82;
      }

      coverFadeValue += (coverFadeTarget - coverFadeValue) * Math.min(1, dt * 5.2);
      cvtCoverMat.opacity = coverFadeValue * cvtCoverMat.userData.solidOpacity;
      cvtCoverMat.depthWrite = coverFadeValue > 0.9;
      cvtCoverMat.needsUpdate = true;
      fairingMat.opacity = coverFadeValue * fairingMat.userData.solidOpacity;
      fairingAccentMat.opacity = coverFadeValue * fairingAccentMat.userData.solidOpacity;
      kickStarter.visible = coverFadeValue > 0.06;
      coverRibs.visible = coverFadeValue > 0.06;
      cvtOuterCover.visible = coverFadeValue > 0.015;
      portingGroup.visible = Boolean(xrayActive && currentSimResult && currentSimResult.setup &&
        (currentSimResult.setup.porting || currentSimResult.setup.bigBore ||
         Number(currentSimResult.setup.portingCost || 0) > 0));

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
              ? new THREE.Vector3(-0.52, 0.56, 0.42)
              : (damagedPartKey === 'crankshaft' ? new THREE.Vector3(0.12, 0.56, 0.0) : new THREE.Vector3(0.45, 0.70, 0.0));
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
        camera.position.set(3.35, 2.15, 3.55);
        controls.target.set(-0.12, 0.69, -0.02);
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

