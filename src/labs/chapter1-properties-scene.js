import * as THREE from '../../vendor/three/build/three.module.min.js';

const clamp01 = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

/**
 * PDF 14–15: qualitative magnetic response and MnO2-catalysed H2O2
 * decomposition. Drawing progress and the motion clock are not reaction time,
 * rate, force, oxygen volume, or an amount of catalyst.
 */
export function propertiesFrameState({mode, state = {}, orbital = {}, progress = 1, time = 0} = {}) {
  mode = (mode || state.mode) === 'catalysis' ? 'catalysis' : 'magnetism';
  const p = clamp01(progress), catalyst = Boolean(state.catalyst), started = Boolean(state.started);
  const unpaired = Number.isFinite(orbital.unpaired) ? Math.max(0, Math.min(6, Math.floor(orbital.unpaired))) : 0;
  return {
    mode, progress: p, time: Number.isFinite(time) ? Math.max(0, time) : 0,
    catalyst, started,
    // The adapter marks only the addition action; later controls must not
    // replay the falling granules. The catalyst remains after the display settles.
    additionProgress: catalyst ? state.animateCatalyst ? p : 1 : 0,
    oxygen: mode === 'catalysis' && started,
    bubbleDensity: !started ? 'none' : catalyst ? 'more' : 'less',
    activationBarrier: catalyst ? 'lower' : 'higher',
    unpaired, magnet: Boolean(state.magnet),
    magneticResponse: !state.magnet ? 'off' : unpaired ? 'attraction' : 'weak-repulsion',
    // Preserve the existing controller's qualitative shift, without a force unit.
    magneticShift: state.magnet ? (unpaired ? Math.min(42, unpaired * 8) : -15) * p : 0,
  };
}

/** External-clock apparatus. The caller retains orbital boxes and energy graph. */
export function mountPropertiesScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    const context = canvas.getContext('webgl2', {antialias: true, alpha: false});
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({canvas, context, antialias: true, alpha: false});
  } catch { return null; }
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 40);
  const geometries = new Set(), materials = new Set(), textures = new Set();
  const mat = (color, metalness = 0, roughness = .5, extra = {}) => {
    const material = new THREE.MeshStandardMaterial({color, metalness, roughness, ...extra}); materials.add(material); return material;
  };
  const physical = options => { const material = new THREE.MeshPhysicalMaterial(options); materials.add(material); return material; };
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    geometries.add(geometry); const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  const box = (parent, w, h, d, material, x, y, z = 0) => add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
  const cylinder = (parent, r1, r2, h, material, x, y, z = 0) => add(parent, new THREE.CylinderGeometry(r1, r2, h, 48), material, x, y, z);
  const ring = (parent, r, thickness, material, x, y, z = 0) => {
    const mesh = add(parent, new THREE.TorusGeometry(r, thickness, 10, 64), material, x, y, z); mesh.rotation.x = Math.PI / 2; return mesh;
  };
  const steel = mat('#acbcc2', .82, .25), darkSteel = mat('#34484f', .7, .38);
  const porcelain = mat('#e8e6d9', .02, .62), copper = mat('#a3653f', .75, .3);
  const glass = physical({color: '#e1f2f7', roughness: .08, metalness: 0, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: .1});
  const glassEdge = mat('#c4e1ea', .1, .22, {transparent: true, opacity: .72});
  const liquidMat = physical({color: '#d8eaf0', roughness: .12, transparent: true, opacity: .19, depthWrite: false, side: THREE.DoubleSide});
  const catalystMat = mat('#2e3639', .08, .84), sampleMat = mat('#7e929a', .12, .73);
  const bubbleMat = physical({color: '#edfaff', roughness: .1, transparent: true, opacity: .53, metalness: 0, depthWrite: false, clearcoat: 1});
  const bubbleRimMat = mat('#b8dce7', .03, .25, {transparent: true, opacity: .58, depthWrite: false});
  const benchMat = mat('#849591', .03, .85), wallMat = mat('#d8e4e3', 0, .95);

  // Original procedural studio reflection; no external image or model assets.
  const studio = document.createElement('canvas'); studio.width = 512; studio.height = 256;
  const paint = studio.getContext('2d');
  const gradient = paint.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#d5e8f0'); gradient.addColorStop(.46, '#f7f7ed'); gradient.addColorStop(.58, '#7c8f95'); gradient.addColorStop(1, '#3b4c52');
  paint.fillStyle = gradient; paint.fillRect(0, 0, 512, 256);
  paint.fillStyle = '#fff9e9'; paint.fillRect(50, 30, 100, 115);
  paint.fillStyle = '#e4f4ff'; paint.fillRect(340, 10, 80, 140);
  const studioTexture = new THREE.CanvasTexture(studio); studioTexture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer), environment = pmrem.fromEquirectangular(studioTexture);
  scene.environment = environment.texture; pmrem.dispose(); studioTexture.dispose();
  const floor = box(scene, 10, .13, 7, benchMat, 0, -.12); floor.receiveShadow = true;
  const wall = box(scene, 11, 6, .1, wallMat, 0, 2.8, -2.7); wall.receiveShadow = true;
  const key = new THREE.DirectionalLight('#fff2dc', 3.8); key.position.set(-3.5, 6, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, {left: -4, right: 4, top: 5, bottom: -3}); key.shadow.normalBias = .018;
  const fill = new THREE.DirectionalLight('#d1ecff', 2.2); fill.position.set(4, 3.5, -2);
  scene.add(key, fill, new THREE.HemisphereLight('#f3fbff', '#66756d', 1.65));

  const makeLabel = (parent, value, width, x, y, z = .5) => {
    const image = document.createElement('canvas'); image.width = 512; image.height = 128;
    const ctx = image.getContext('2d'), texture = new THREE.CanvasTexture(image); texture.colorSpace = THREE.SRGBColorSpace; textures.add(texture);
    const material = new THREE.SpriteMaterial({map: texture, depthTest: false, toneMapped: false}); materials.add(material);
    const sprite = new THREE.Sprite(material); sprite.scale.set(width, width / 4, 1); sprite.position.set(x, y, z); sprite.renderOrder = 10; parent.add(sprite);
    return {sprite, texture, paint(dark) {ctx.clearRect(0, 0, 512, 128); ctx.font = 'bold 96px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = dark ? '#e4f1f4' : '#314b56'; ctx.fillText(value, 256, 64, 490); texture.needsUpdate = true;}};
  };

  // A thick, open-neck conical flask. The two wall profiles and top lip make
  // transparent glass readable without assigning an unverified solution colour.
  const catalysis = new THREE.Group(); scene.add(catalysis);
  box(catalysis, 2.55, .055, 2.2, porcelain, 0, -.015).receiveShadow = true;
  const profile = [[0, .10], [.62, .10], [.79, .14], [.88, .30], [.86, .62], [.35, 1.62], [.23, 1.82], [.23, 2.27], [.24, 2.30], [.207, 2.30], [.197, 2.27], [.197, 1.84], [.32, 1.64], [.83, .62], [.85, .30], [.76, .18], [.60, .15], [0, .15]].map(([r, y]) => new THREE.Vector2(r, y));
  add(catalysis, new THREE.LatheGeometry(profile, 80), glass);
  const silhouetteMat = mat('#8eabb9', .08, .36, {transparent: true, opacity: .65});
  for (const phi of [.378 - Math.PI / 2, .378 + Math.PI / 2]) {
    const contour = [[.62,.10],[.79,.14],[.88,.30],[.86,.62],[.35,1.62],[.23,1.82],[.23,2.27]];
    const curve = new THREE.CatmullRomCurve3(contour.map(([r,y]) => new THREE.Vector3(Math.sin(phi)*r,y,Math.cos(phi)*r)),false,'centripetal');
    add(catalysis, new THREE.TubeGeometry(curve, 64, .009, 8, false), silhouetteMat);
  }
  ring(catalysis, .223, .023, glassEdge, 0, 2.29);
  ring(catalysis, .80, .017, glassEdge, 0, .19);
  const waterProfile = [[0, .19], [.73, .19], [.816, .31], [.802, .61], [.62, .98], [0, .98]].map(([r, y]) => new THREE.Vector2(r, y));
  add(catalysis, new THREE.LatheGeometry(waterProfile, 64), liquidMat);
  ring(catalysis, .615, .009, glassEdge, 0, .98);
  for (let i = 0; i < 5; i++) box(catalysis, i % 2 ? .075 : .13, .009, .009, glassEdge, .22, .53 + i * .105, .70 - i * .062);
  // A metal spatula deposits symbolic granules through the open neck.
  const spatula = new THREE.Group(); catalysis.add(spatula); spatula.position.set(-.43, 2.80, 0); spatula.rotation.z = -.14;
  box(spatula, .80, .035, .105, steel, -.40, 0, 0).castShadow = true;
  const scoop = add(spatula, new THREE.SphereGeometry(.21, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel, .01, -.01, 0); scoop.scale.set(1.1, .22, .7); scoop.rotation.z = .1;
  const grains = Array.from({length: 24}, (_, i) => {
    const grain = add(catalysis, new THREE.DodecahedronGeometry(.025 + i % 3 * .006, 0), catalystMat); grain.rotation.set(i * .7, i, i * .23); grain.castShadow = true;
    return {grain, i, finalX: Math.sin(i * 2.4) * (.13 + i % 5 * .053), finalZ: Math.cos(i * 2.4) * (.13 + i % 5 * .053)};
  });
  const bubbles = Array.from({length: 28}, (_, i) => {
    const group = new THREE.Group(); catalysis.add(group);
    add(group, new THREE.SphereGeometry(.028 + i % 3 * .008, 16, 12), bubbleMat);
    const rim = add(group, new THREE.TorusGeometry(.028 + i % 3 * .008, .0035, 5, 20), bubbleRimMat); rim.rotation.y = .3;
    return {group, i};
  });
  const escaping = Array.from({length: 12}, (_, i) => add(catalysis, new THREE.SphereGeometry(.025 + i % 3 * .006, 14, 10), bubbleMat));
  const peroxideLabel = makeLabel(catalysis, 'H₂O₂', 1.0, -.95, 1.15, .4);
  const catalystLabel = makeLabel(catalysis, 'MnO₂', .84, -.98, 2.58, .1);
  const oxygenLabel = makeLabel(catalysis, 'O₂ ↑', .80, .72, 2.9, .1);

  // A suspended specimen is displaced toward a non-uniform electromagnet
  // field, or weakly away. Neither the scale nor displacement is a force reading.
  const magnetism = new THREE.Group(); scene.add(magnetism);
  box(magnetism, 3.7, .12, 2.1, darkSteel, .04, -.01).receiveShadow = true;
  cylinder(magnetism, .21, .26, .10, steel, -1.40, .10, -.30).castShadow = true;
  cylinder(magnetism, .038, .038, 3.10, steel, -1.40, 1.65, -.30).castShadow = true;
  box(magnetism, .88, .07, .08, steel, -1.01, 3.16, -.30).castShadow = true;
  cylinder(magnetism, .065, .065, .13, darkSteel, -.62, 3.11, -.30);
  box(magnetism, .39, 1.84, .72, steel, 1.20, 1.64, -.10).castShadow = true;
  box(magnetism, 1.15, .26, .72, steel, .75, 2.43, -.10).castShadow = true;
  box(magnetism, 1.15, .26, .72, steel, .75, .85, -.10).castShadow = true;
  const upperPoleMat = mat('#758992', .6, .33), lowerPoleMat = mat('#758992', .6, .33);
  box(magnetism, .40, .26, .76, upperPoleMat, .15, 2.17, -.10).castShadow = true;
  box(magnetism, .40, .26, .76, lowerPoleMat, .15, 1.12, -.10).castShadow = true;
  for (let i = 0; i < 17; i++) {
    const turn = ring(magnetism, .31, .032, copper, 1.20, 1.22 + i * .055, -.10); turn.scale.x = .84;
  }
  const sample = new THREE.Group(); magnetism.add(sample);
  cylinder(sample, .15, .15, .48, glass, 0, 0);
  cylinder(sample, .15, .15, .045, glassEdge, 0, -.24);
  ring(sample, .15, .012, glassEdge, 0, .24);
  const specimenGeo = new THREE.DodecahedronGeometry(.035, 0);
  for (let i = 0; i < 18; i++) add(sample, specimenGeo, sampleMat, Math.sin(i * 2.4) * .08, -.19 + i % 3 * .025, Math.cos(i * 2.4) * .08);
  const threadGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.62, 3.08, -.30), new THREE.Vector3(-.62, 1.9, 0)]); geometries.add(threadGeometry);
  const threadMat = new THREE.LineBasicMaterial({color: '#526d79'}); materials.add(threadMat);
  const thread = new THREE.Line(threadGeometry, threadMat); magnetism.add(thread);
  const field = new THREE.Group(); magnetism.add(field);
  const fieldMat = mat('#77b8ce', .05, .5, {transparent: true, opacity: .50});
  for (let x = 0; x < 3; x++) {
    cylinder(field, .007, .007, .62, fieldMat, .02 + x * .13, 1.64, .33);
    const arrow = add(field, new THREE.ConeGeometry(.035, .09, 12), fieldMat, .02 + x * .13, 1.53, .33); arrow.rotation.z = Math.PI;
  }
  const allLabels = [peroxideLabel, catalystLabel, oxygenLabel];
  let alive = true, lost = false, lastFrame = null, currentTheme = '';
  const unavailable = event => {event?.preventDefault(); if (!alive || lost) return; lost = true; canvas.dispatchEvent(new Event('properties-render-unavailable'));};
  canvas.addEventListener('webglcontextlost', unavailable);

  function render(frame = {}) {
    if (!alive || !renderer || lost) return false;
    if (renderer.getContext().isContextLost()) {unavailable(); return false;}
    lastFrame = {...frame, state: {...frame.state}, orbital: {...frame.orbital}};
    const s = propertiesFrameState(frame), isCatalysis = s.mode === 'catalysis';
    catalysis.visible = isCatalysis; magnetism.visible = !isCatalysis;
    const dark = document.documentElement.dataset.theme === 'dark';
    if (currentTheme !== String(dark)) {
      currentTheme = String(dark); scene.background = new THREE.Color(dark ? '#1e3036' : '#dce7e4');
      benchMat.color.set(dark ? '#475d59' : '#849591'); wallMat.color.set(dark ? '#2c444c' : '#d8e4e3');
      glassEdge.color.set(dark ? '#c4e1ea' : '#86a6b4'); silhouetteMat.color.set(dark ? '#bedce5' : '#8eabb9');
      threadMat.color.set(dark ? '#c7e0e8' : '#526d79'); allLabels.forEach(label => label.paint(dark));
    }
    spatula.rotation.z = s.catalyst && s.additionProgress < .85 ? -.14 - .45 * Math.sin(s.additionProgress * Math.PI) : -.14;
    for (const {grain, i, finalX, finalZ} of grains) {
      if (!s.catalyst) grain.position.set(-.43 + Math.sin(i * 2.4) * .10, 2.79 + i % 3 * .025, Math.cos(i * 2.4) * .065);
      else {
        const q = clamp01((s.additionProgress - i / grains.length * .26) / .74);
        // Travel first to the open neck, then fan out after entering the flask.
        const spread = clamp01((q - .68) / .32);
        grain.position.set((-.43 * (1 - Math.min(1, q * 3))) + finalX * spread, 2.81 + (.23 - 2.81) * q, finalZ * spread);
      }
    }
    for (const {group, i} of bubbles) {
      group.visible = s.oxygen && (s.bubbleDensity === 'more' || i < 9);
      const q = (s.time * .27 + i / bubbles.length) % 1;
      const radius = .16 + i % 5 * .085;
      group.position.set(Math.sin(i * 2.4) * radius, .28 + q * .69, Math.cos(i * 2.4) * radius);
      group.scale.setScalar(.64 + q * .65);
    }
    escaping.forEach((bubble, i) => {
      const q = (s.time * .22 + i / escaping.length) % 1;
      bubble.visible = s.oxygen && (s.bubbleDensity === 'more' || i < 4);
      bubble.position.set(q < .65 ? Math.sin(i * 2.4) * .065 : (q - .65) * .65, 1.0 + q * 2.15, Math.cos(i * 2.4) * .07);
      bubble.scale.setScalar(.8 + q * .45);
    });
    oxygenLabel.sprite.visible = s.oxygen;
    const sampleX = -.62 + s.magneticShift / 42 * .64;
    sample.position.set(sampleX, 1.62, 0);
    const positions = threadGeometry.attributes.position.array;
    positions[3] = sampleX; positions[4] = 1.88; positions[5] = 0; threadGeometry.attributes.position.needsUpdate = true; threadGeometry.computeBoundingSphere();
    upperPoleMat.color.set(s.magnet ? '#a26b5d' : '#758992'); lowerPoleMat.color.set(s.magnet ? '#597d97' : '#758992'); field.visible = s.magnet;
    const aspect = Math.max(.1, canvas.clientWidth / Math.max(1, canvas.clientHeight));
    if (isCatalysis) {camera.position.set(3.1, 3.0, 7.8); camera.lookAt(0, 1.49, 0);}
    else {camera.position.set(3.2, 3.4, 8.8); camera.lookAt(.02, 1.63, 0);}
    const half = isCatalysis ? Math.max(1.83, 1.43 / aspect) : Math.max(1.92, 2.03 / aspect);
    camera.left = -half * aspect; camera.right = half * aspect; camera.top = half; camera.bottom = -half; camera.updateProjectionMatrix();
    canvas.dataset.mode = s.mode; canvas.dataset.frame = s.time.toFixed(3); canvas.dataset.progress = s.progress.toFixed(3);
    canvas.dataset.catalyst = String(s.catalyst); canvas.dataset.additionProgress = s.additionProgress.toFixed(3);
    canvas.dataset.oxygen = String(s.oxygen); canvas.dataset.bubbleDensity = s.bubbleDensity;
    canvas.dataset.activationBarrier = s.activationBarrier; canvas.dataset.unpaired = String(s.unpaired);
    canvas.dataset.magneticResponse = s.magneticResponse; canvas.dataset.magneticShift = s.magneticShift.toFixed(3);
    renderer.render(scene, camera); return true;
  }
  const resize = () => {
    if (!alive || !renderer || lost) return;
    renderer.setSize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight), false); if (lastFrame) render(lastFrame);
  };
  const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
  const themeObserver = new MutationObserver(() => {if (lastFrame) render(lastFrame);});
  themeObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  return {render, dispose() {
    if (!alive) return; alive = false; observer.disconnect(); themeObserver.disconnect(); canvas.removeEventListener('webglcontextlost', unavailable);
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()); environment.dispose(); renderer.dispose(); renderer = null;
  }};
}
