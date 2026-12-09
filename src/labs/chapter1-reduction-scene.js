import * as THREE from '../../vendor/three/build/three.module.min.js';

const bounded = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

/** Symbolic process state. Progress is a display fraction, never process time. */
export function reductionFrameState(frame = {}) {
  const route = frame.route === 'midrex' ? 'midrex' : 'blast';
  const stage = Number.isInteger(frame.stage) ? Math.max(0, Math.min(3, frame.stage)) : 0;
  const progress = bounded(frame.progress);
  const direct = route === 'midrex';
  return {
    route, stage, progress,
    time: Number.isFinite(frame.time) ? Math.max(0, frame.time) : 0,
    coke: !direct,
    gasInShaft: direct ? stage >= 2 : stage >= 1,
    gas: direct ? ['', 'CO + H₂', 'CO + H₂', 'CO₂ + H₂O'][stage] : ['', 'CO₂', 'CO', 'CO₂'][stage],
    inletGas: direct ? stage >= 2 ? 'CO + H₂' : stage === 1 ? 'CH₄ + CO₂ + H₂O' : '' : stage >= 1 ? 'هواء' : '',
    exhaustGas: stage === 3 ? direct ? 'CO₂ + H₂O' : 'CO₂' : '',
    reduction: stage === 3 ? progress : 0,
    moltenIron: false,
    solidIron: stage === 3 && progress > 0,
    internalCombustion: !direct && stage >= 1,
    reforming: direct && stage >= 1,
  };
}

/**
 * A cutaway teaching apparatus: geometric dimensions, gas beads and motion are
 * illustrative. Midrex has a separate gas-preparation vessel and solid product;
 * it intentionally has neither coke nor an internal flame. Both routes show
 * solid Fe, following the phase label in the governing book's equation.
 */
export function mountReductionFurnaceScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3.2, 3.2, 3.2, -3.2, .1, 40);
  camera.position.set(3.2, 4.1, 10);
  camera.lookAt(0, 2.25, 0);
  const material = (color, metalness = .1, roughness = .5, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const steel = material('#6d7d84', .76, .34);
  const bands = material('#b0bdc0', .72, .24);
  const darkSteel = material('#34454c', .65, .38);
  const brick = material('#98634d', .04, .88, { side: THREE.DoubleSide });
  const brickAlt = material('#704a3d', .02, .94);
  const ore = material('#954d37', .08, .87);
  const coke = material('#23292c', .12, .94);
  const producedIron = material('#91a0a4', .72, .56);
  const gasMat = material('#d5edf0', .05, .3, { transparent: true, opacity: .73, emissive: '#a2d5da', emissiveIntensity: .2 });
  const fireMat = material('#f5b35d', .04, .4, { transparent: true, opacity: .7, emissive: '#f56d19', emissiveIntensity: .6, depthWrite: false });
  const add = (parent, geometry, mat, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, mat); mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  const box = (parent, w, h, d, mat, x, y, z = 0) => add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const pipe = (parent, points, radius, mat) => {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return { mesh: add(parent, new THREE.TubeGeometry(path, 36, radius, 10, false), mat), path };
  };
  const floor = box(scene, 15, .14, 11, material('#73817e', .04, .78), 0, -.16);
  floor.receiveShadow = true;
  const key = new THREE.DirectionalLight('#fff2de', 3.8); key.position.set(-3, 7, 6); key.castShadow = true;
  key.shadow.mapSize.set(768, 768); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4 });
  const fill = new THREE.DirectionalLight('#e2f0ff', 1.8); fill.position.set(4, 4, -3);
  scene.add(key, fill, new THREE.HemisphereLight('#e3f5ff', '#5f6559', 1.7));
  const profile = [[.62, .18], [.93, .65], [1.08, 1.25], [.93, 2.1], [.73, 3.7], [.73, 4.08]];
  const radiusAt = y => {
    for (let i = 1; i < profile.length; i++) if (y <= profile[i][1]) {
      const a = profile[i - 1], b = profile[i]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
    }
    return profile.at(-1)[0];
  };
  const makeRoute = direct => {
    const group = new THREE.Group(); scene.add(group);
    const shaft = new THREE.Group(); group.add(shaft);
    const start = 1.03, arc = Math.PI * 2 - 2 * start;
    const shell = add(shaft, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r + .12, y)), 64, start, arc), steel);
    shell.material.side = THREE.DoubleSide; shell.castShadow = true;
    add(shaft, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 64, start, arc), brick);
    // Individual refractory courses remain visible inside the open front sector.
    for (let row = 0; row < 17; row++) {
      const y = .43 + row * .21, radius = radiusAt(y) - .035;
      for (let col = 0; col < 12; col++) {
        const angle = start + .08 + (col + (row % 2) * .45) * (arc - .22) / 12;
        const block = box(shaft, .25, .185, .075, (row + col) % 4 ? brick : brickAlt, Math.sin(angle) * radius, y, Math.cos(angle) * radius);
        block.rotation.y = angle;
      }
    }
    // Exposed cut edges show lining thickness without a front band hiding flow.
    for (const angle of [start, start + arc]) for (let i = 1; i < profile.length; i++) {
      const [ra, ya] = profile[i - 1], [rb, yb] = profile[i];
      const geom = new THREE.BufferGeometry();
      const a = new THREE.Vector3(Math.sin(angle) * ra, ya, Math.cos(angle) * ra);
      const b = new THREE.Vector3(Math.sin(angle) * rb, yb, Math.cos(angle) * rb);
      const c = new THREE.Vector3(Math.sin(angle) * (rb + .12), yb, Math.cos(angle) * (rb + .12));
      const d = new THREE.Vector3(Math.sin(angle) * (ra + .12), ya, Math.cos(angle) * (ra + .12));
      geom.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); geom.computeVertexNormals();
      add(shaft, geom, brick);
    }
    for (const y of [.4, 1.2, 2.2, 3.25, 4.03]) {
      const r = radiusAt(y) + .15;
      const points = Array.from({ length: 33 }, (_, i) => { const a = start + i / 32 * arc; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
      pipe(shaft, points, .038, bands);
    }
    for (const x of [-1.1, 1.1]) {
      box(group, .15, 1.6, .2, darkSteel, x, .74, -.5).castShadow = true;
      box(group, .55, .12, .65, darkSteel, x, -.025, -.5);
    }
    const hopper = add(group, new THREE.CylinderGeometry(.82, .48, .54, 48, 1, true), steel, 0, 4.3);
    hopper.material.side = THREE.DoubleSide;
    const collar = add(group, new THREE.TorusGeometry(.83, .045, 8, 48), bands, 0, 4.57); collar.rotation.x = Math.PI / 2;
    const burden = [];
    const rockGeometry = new THREE.DodecahedronGeometry(.15, 1);
    for (let row = 0; row < 9; row++) for (let col = 0; col < 8; col++) {
      const angle = col / 8 * Math.PI * 2 + row * .67, radius = col % 3 === 0 ? .18 : .49;
      const isCoke = !direct && row % 2 === 0;
      const mesh = add(group, rockGeometry, isCoke ? coke : ore, Math.sin(angle) * radius, .82 + row * .35, Math.cos(angle) * radius);
      mesh.rotation.set(row * .63, col * .87, row + col); mesh.scale.set(1.05 + col % 3 * .12, .85, 1);
      mesh.castShadow = true; burden.push({ mesh, row, isCoke, baseY: mesh.position.y });
    }
    const gasBeads = Array.from({ length: 25 }, (_, i) => add(group, new THREE.SphereGeometry(.035 + i % 3 * .008, 10, 8), gasMat));
    const outlet = pipe(group, [[-.38, 3.91, -.45], [-1.2, 4.15, -.45], [-1.45, 4.15, -.45], [-1.45, 4.8, -.45]], .09, darkSteel);
    const outletBeads = Array.from({ length: 8 }, () => add(group, new THREE.SphereGeometry(.045, 10, 8), gasMat));
    const feed = pipe(group, direct ? [[-2.15, 1.9, .05], [-1.7, 1.9, .05], [-1.48, .87, .05], [-.77, .87, .05]] : [[-2.15, .57, .1], [-1.35, .57, .1], [-.66, .57, .1]], .105, bands);
    const feedBeads = Array.from({ length: 10 }, () => add(group, new THREE.SphereGeometry(.048, 10, 8), gasMat));
    let reformer = null, reformerGlow = null;
    if (direct) {
      reformer = new THREE.Group(); group.add(reformer);
      const body = add(reformer, new THREE.CylinderGeometry(.35, .35, 1.85, 32), steel, -2.15, .98, .05); body.castShadow = true;
      add(reformer, new THREE.SphereGeometry(.35, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), steel, -2.15, 1.9, .05);
      reformerGlow = add(reformer, new THREE.CylinderGeometry(.357, .357, .78, 32, 1, true), material('#8e593a', .1, .5, { emissive: '#d16b27', emissiveIntensity: 0 }), -2.15, .95, .05);
      for (const y of [.3, .62, 1.3, 1.66]) { const ring = add(reformer, new THREE.TorusGeometry(.36, .025, 8, 32), darkSteel, -2.15, y, .05); ring.rotation.x = Math.PI / 2; }
      box(reformer, .85, .14, .8, darkSteel, -2.15, .02, .05);
      pipe(reformer, [[-2.75, .3, .05], [-2.5, .3, .05], [-2.5, .62, .05], [-2.15, .62, .05]], .065, bands);
    }
    const flame = [];
    if (!direct) for (let i = 0; i < 6; i++) {
      const mesh = add(group, new THREE.ConeGeometry(.11, .4, 12, 1, true), fireMat, -.55 + i * .22, .67, .12 - (i % 2) * .2);
      flame.push(mesh);
    }
    const baseProduct = new THREE.Group(); group.add(baseProduct);
    for (let i = 0; i < 18; i++) {
      const piece = add(baseProduct, new THREE.DodecahedronGeometry(.105, 1), producedIron, Math.sin(i * 2.4) * (.18 + i % 4 * .12), .28 + Math.floor(i / 8) * .11, Math.cos(i * 2.4) * (.18 + i % 4 * .12));
      piece.rotation.set(i * .8, i * .32, i * .7);
    }
    const productTray = box(group, direct ? 1.05 : .82, .14, .88, darkSteel, 1.34, .04, .62);
    const product = new THREE.Group(); group.add(product);
    const droplets = [];
    {
      const chute = box(group, .48, .1, 1.13, steel, .52, .32, .81); chute.rotation.z = -.22;
      for (let i = 0; i < 14; i++) {
        const piece = add(product, new THREE.DodecahedronGeometry(.105, 1), producedIron, 1.06 + i % 4 * .17, .17 + Math.floor(i / 4) * .11, .4 + i % 3 * .18);
        piece.rotation.set(i * .8, i * .32, i * .7);
      }
      for (let i = 0; i < 5; i++) droplets.push(add(group, new THREE.DodecahedronGeometry(.08, 1), producedIron));
    }
    return { group, burden, gasBeads, outlet, outletBeads, feed, feedBeads, flame, baseProduct, product, productTray, droplets, reformerGlow };
  };
  const routes = { blast: makeRoute(false), midrex: makeRoute(true) };
  let alive = true, lost = false, lastFrame = null;
  const onLost = event => { event.preventDefault(); lost = true; canvas.dispatchEvent(new Event('reduction-render-unavailable')); };
  canvas.addEventListener('webglcontextlost', onLost);
  function render(frame = {}) {
    if (!alive || !renderer || lost || renderer.getContext().isContextLost()) return false;
    lastFrame = { ...frame };
    const s = reductionFrameState(frame), a = routes[s.route];
    routes.blast.group.visible = s.route === 'blast'; routes.midrex.group.visible = s.route === 'midrex';
    for (const { mesh, row, isCoke, baseY } of a.burden) {
      mesh.position.y = baseY - (s.stage > 0 ? (s.time * .16) % .15 : 0);
      mesh.material = !isCoke && row <= 3 && s.reduction > row / 5 ? producedIron : isCoke ? coke : ore;
      mesh.visible = true;
    }
    a.gasBeads.forEach((mesh, i) => {
      const q = (s.time * .15 + i / a.gasBeads.length) % 1;
      mesh.visible = s.gasInShaft;
      mesh.position.set(Math.sin(i * 2.4) * .48, .62 + q * 3.2, .42 + Math.cos(i * 1.6) * .12);
    });
    a.feedBeads.forEach((mesh, i) => {
      mesh.visible = s.route === 'midrex' ? s.stage >= 2 : s.stage >= 1;
      mesh.position.copy(a.feed.path.getPointAt((s.time * .23 + i / a.feedBeads.length) % 1));
    });
    a.outletBeads.forEach((mesh, i) => { mesh.visible = s.gasInShaft; mesh.position.copy(a.outlet.path.getPointAt((s.time * .17 + i / a.outletBeads.length) % 1)); });
    for (const [i, mesh] of a.flame.entries()) { mesh.visible = s.internalCombustion; mesh.scale.y = .8 + .17 * Math.sin(s.time * 8 + i); }
    a.baseProduct.visible = s.solidIron;
    a.baseProduct.scale.setScalar(.55 + s.reduction * .45);
    if (a.reformerGlow) a.reformerGlow.material.emissiveIntensity = s.reforming ? .32 + .025 * Math.sin(s.time * 3) : 0;
    a.product.visible = s.reduction > .16;
    a.droplets.forEach((mesh, i) => { const q = (s.time * .45 + i / a.droplets.length) % 1; mesh.visible = s.solidIron && s.reduction > .16; mesh.position.set(.45 + q * .75, .48 - q * .26, .55 + q * .16); });
    canvas.dataset.route = s.route; canvas.dataset.stage = String(s.stage); canvas.dataset.gas = s.gas;
    canvas.dataset.inletGas = s.inletGas; canvas.dataset.exhaustGas = s.exhaustGas;
    canvas.dataset.gasInShaft = String(s.gasInShaft); canvas.dataset.coke = String(s.coke);
    canvas.dataset.internalCombustion = String(s.internalCombustion); canvas.dataset.moltenIron = String(s.moltenIron);
    canvas.dataset.solidIron = String(s.solidIron); canvas.dataset.reduction = s.reduction.toFixed(3); canvas.dataset.frame = s.time.toFixed(3);
    scene.background = new THREE.Color(document.documentElement.dataset.theme === 'dark' ? '#1e2b30' : '#dce5e2');
    renderer.render(scene, camera); return true;
  }
  const resize = () => {
    if (!alive || !renderer || lost) return;
    const width = Math.max(1, canvas.clientWidth), height = Math.max(1, canvas.clientHeight), aspect = width / height;
    renderer.setSize(width, height, false);
    const halfHeight = Math.max(2.95, 2.65 / aspect);
    camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect; camera.top = halfHeight; camera.bottom = -halfHeight; camera.updateProjectionMatrix();
    if (lastFrame) render(lastFrame);
  };
  const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
  return {
    render,
    dispose() {
      if (!alive) return; alive = false; observer.disconnect(); canvas.removeEventListener('webglcontextlost', onLost);
      const geometries = new Set(), materials = new Set();
      scene.traverse(object => { if (object.geometry) geometries.add(object.geometry); for (const mat of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) materials.add(mat); });
      geometries.forEach(geometry => geometry.dispose()); materials.forEach(mat => mat.dispose()); renderer.dispose(); renderer = null;
    },
  };
}
