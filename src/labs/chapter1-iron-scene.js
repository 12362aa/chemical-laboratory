import * as THREE from '../../vendor/three/build/three.module.min.js';

const clamp01 = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
const originalColors = { FeO: '#242c33', Fe2O3: '#b5533d', Fe3O4: '#242c33', 'Fe(OH)3': '#a94f36' };

/** Render decisions only: state.reacted is the controller's persistent result. */
export function ironFrameState({ reaction = {}, oxide = false, state = {}, progress = 1, time = 0 } = {}) {
  const id = reaction.id || '', requiresHeat = oxide ? /°C|تسخين|ساخن|أعلى/.test(reaction.conditions || '') : Boolean(reaction.needsHeat);
  const dissolves = oxide ? ['acid2', 'acid3', 'acid4'].includes(id) : ['hcl', 'dilute', 'concentrated'].includes(id);
  const precipitate = oxide && id === 'precipitate';
  const passive = !oxide && id === 'passive';
  const beaker = dissolves || precipitate || passive;
  const gasFeed = !oxide ? ['air', 'steam', 'chlorine'].includes(id) : /partial|full|low|oxidize/.test(id);
  const reacted = Boolean(state.reacted);
  const fraction = reacted ? state.animateReaction ? clamp01(progress) : 1 : 0;
  const gas = reacted && (!requiresHeat || state.heated) && typeof reaction.gas === 'string' ? reaction.gas : '';
  const inlet = !gasFeed ? '' : !oxide ? { air: 'هواء', steam: 'H₂O بخار', chlorine: 'Cl₂' }[id] : id.startsWith('oxidize') ? 'هواء' : reaction.equation?.includes('H2') ? 'H₂' : 'CO';
  return {
    id, oxide: Boolean(oxide), beaker, dissolves, precipitate, passive,
    reacted, fraction, requiresHeat,
    heated: Boolean(state.heated), added: Boolean(state.added),
    sourceColor: originalColors[oxide ? reaction.from : 'Fe'] || '#b6bac1',
    productColor: reaction.color || '#8895a0',
    solidFraction: precipitate ? 0 : dissolves && reacted ? 1 - fraction : 1,
    precipitateFraction: precipitate && reacted ? fraction : 0,
    protectiveLayer: passive && reacted && !state.removed,
    scratched: passive && reacted && Boolean(state.removed),
    inlet, inletFlow: Boolean(gasFeed && state.added),
    gas, gasFlow: Boolean(gas),
    sulfurAdded: !oxide && id === 'sulfur' && Boolean(state.added),
    time: Number.isFinite(time) ? Math.max(0, time) : 0,
    additionProgress: state.added ? clamp01(progress) : 0,
  };
}

/** Geometric apparatus and motion are teaching illustrations, not measured data. */
export function mountIronScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3.3, 3.3, 2.6, -2.6, .1, 40);
  const mat = (color, metalness = .04, roughness = .5, more = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...more });
  const steel = mat('#bac5c8', .78, .24), black = mat('#384b52', .55, .34);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#dceaf0', metalness: 0, roughness: .15, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false });
  const glassEdge = mat('#c3e0e9', .08, .2, { transparent: true, opacity: .72 });
  const clearLiquid = new THREE.MeshPhysicalMaterial({ color: '#dbe7ec', transparent: true, opacity: .15, roughness: .15, side: THREE.DoubleSide, depthWrite: false });
  const white = mat('#eeeade', .03, .68);
  const sourceMat = mat('#b6bac1', .65, .38), productMat = mat('#242c33', .08, .78);
  const gasMat = mat('#d8edf1', .04, .28, { transparent: true, opacity: .8, emissive: '#9abec6', emissiveIntensity: .18 });
  const precipitateMat = mat('#a94f36', .01, .87);
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const box = (parent, w, h, d, material, x, y, z = 0) => add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
  const pipe = (parent, points, r, material) => {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return { path, mesh: add(parent, new THREE.TubeGeometry(path, 40, r, 10, false), material) };
  };
  const ring = (parent, radius, thick, material, x, y, z, horizontal = true) => { const mesh = add(parent, new THREE.TorusGeometry(radius, thick, 8, 48), material, x, y, z); if (horizontal) mesh.rotation.x = Math.PI / 2; return mesh; };
  const floor = box(scene, 13, .14, 9, mat('#879795', .02, .78), 0, -.15); floor.receiveShadow = true;
  const key = new THREE.DirectionalLight('#fff2df', 4); key.position.set(-3, 7, 5); key.castShadow = true; key.shadow.mapSize.set(768, 768);
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 5, bottom: -3 });
  const fill = new THREE.DirectionalLight('#dbeeff', 2); fill.position.set(4, 3, -4);
  scene.add(key, fill, new THREE.HemisphereLight('#f1fbff', '#69766b', 1.5));
  const makeBurner = (parent, x, y, z) => {
    const group = new THREE.Group(); parent.add(group); group.position.set(x, y, z);
    add(group, new THREE.CylinderGeometry(.28, .33, .1, 32), black, 0, .05).castShadow = true;
    add(group, new THREE.CylinderGeometry(.085, .1, .5, 24), steel, 0, .34);
    const flame = add(group, new THREE.ConeGeometry(.11, .58, 20, 1, true), mat('#6db9ed', .01, .4, { emissive: '#228bd6', emissiveIntensity: .9, transparent: true, opacity: .8, depthWrite: false }), 0, .89);
    const inner = add(group, new THREE.ConeGeometry(.047, .32, 16, 1, true), mat('#c2eaff', .01, .4, { emissive: '#6ac9f0', emissiveIntensity: 1, transparent: true, opacity: .85, depthWrite: false }), 0, .78);
    return { group, flame, inner };
  };

  // Open beaker on a mesh support: liquids remain transparent, never assigned
  // a catalog salt color. The solid and the actual brown hydroxide carry color.
  const beaker = new THREE.Group(); scene.add(beaker);
  const liquidVessel = add(beaker, new THREE.CylinderGeometry(.78, .78, 1.65, 56, 1, true), glass, 0, 1.77);
  add(beaker, new THREE.CylinderGeometry(.78, .78, .035, 56), glass, 0, .96);
  ring(beaker, .78, .025, glassEdge, 0, 2.595, 0);
  ring(beaker, .77, .023, glassEdge, 0, .96, 0);
  pipe(beaker, [[.75, 2.6, .08], [.86, 2.6, .08], [.91, 2.56, .08]], .023, glassEdge);
  const liquid = add(beaker, new THREE.CylinderGeometry(.73, .73, .66, 48), clearLiquid, 0, 1.31);
  ring(beaker, .73, .013, glassEdge, 0, 1.64, 0);
  const calibration = new THREE.Group(); beaker.add(calibration);
  for (let i = 0; i < 7; i++) box(calibration, i % 2 ? .12 : .21, .012, .012, glassEdge, .35, 1.25 + i * .15, .7);
  const platform = box(beaker, 1.95, .055, 1.75, black, 0, .89); platform.castShadow = true;
  for (const x of [-.68, .68]) for (const z of [-.55, .55]) {
    const leg = box(beaker, .055, .86, .055, steel, x, .43, z); leg.rotation.z = -x * .18;
  }
  const beakerBurner = makeBurner(beaker, 0, 0, 0);
  const beakerSolids = new THREE.Group(); beaker.add(beakerSolids);
  const chunkGeo = new THREE.DodecahedronGeometry(.17, 1);
  for (let i = 0; i < 11; i++) {
    const chunk = add(beakerSolids, chunkGeo, sourceMat, Math.sin(i * 2.4) * (.14 + i % 3 * .12), 1.065 + i % 3 * .05, Math.cos(i * 2.4) * (.14 + i % 3 * .12));
    chunk.rotation.set(i * .7, i * .29, i * .6); chunk.scale.set(1.4, .5, 1); chunk.castShadow = true;
  }
  const protectiveMat = mat('#53636c', .45, .52);
  const protective = new THREE.Group(); beaker.add(protective);
  for (const chunk of beakerSolids.children) {
    const skin = add(protective, chunkGeo, protectiveMat, chunk.position.x, chunk.position.y, chunk.position.z); skin.rotation.copy(chunk.rotation); skin.scale.copy(chunk.scale).multiplyScalar(1.055);
  }
  const scratch = pipe(beaker, [[-.38, 1.22, .26], [-.2, 1.18, .22], [.05, 1.18, .2], [.32, 1.19, .23]], .016, steel).mesh;
  const scratchTool = box(beaker, .045, .045, 1.24, steel, .48, 1.72, .5); scratchTool.rotation.x = -.48;
  const precipitateBed = add(beaker, new THREE.CylinderGeometry(.67, .64, .2, 48), precipitateMat, 0, 1.08);
  const precipitateParticles = Array.from({ length: 60 }, (_, i) => {
    const particle = add(beaker, new THREE.SphereGeometry(.025 + i % 3 * .012, 8, 6), precipitateMat);
    return { particle, angle: i * 2.4, radius: .1 + i % 7 * .075, height: 1.12 + i % 9 * .055 };
  });
  const dropper = new THREE.Group(); beaker.add(dropper); dropper.position.set(.12, 3.11, .02);
  add(dropper, new THREE.SphereGeometry(.16, 24, 16), black, 0, .2).scale.set(.88, 1.25, .88);
  add(dropper, new THREE.CylinderGeometry(.057, .042, .6, 20), glass, 0, -.2);
  add(dropper, new THREE.ConeGeometry(.045, .14, 20, 1, true), glass, 0, -.57).rotation.z = Math.PI;
  const drops = Array.from({ length: 3 }, () => add(beaker, new THREE.SphereGeometry(.035, 12, 8), gasMat));
  const beakerBubbles = Array.from({ length: 20 }, () => add(beaker, new THREE.SphereGeometry(.026, 10, 8), gasMat));

  // Horizontal hard-glass tube, two clamps, sample boat, connected inlet/outlet.
  const tube = new THREE.Group(); scene.add(tube);
  for (const x of [-1.08, 1.08]) {
    add(tube, new THREE.CylinderGeometry(.25, .3, .1, 24), black, x, .05, -.32).castShadow = true;
    add(tube, new THREE.CylinderGeometry(.045, .045, 2.3, 20), steel, x, 1.2, -.32);
    box(tube, .12, .1, .65, black, x, 1.63, -.05);
    ring(tube, .31, .035, steel, x, 1.63, 0, false).rotation.y = Math.PI / 2;
  }
  const hardTube = add(tube, new THREE.CylinderGeometry(.285, .285, 3.4, 48, 1, true), glass, 0, 1.63, 0); hardTube.rotation.z = Math.PI / 2;
  for (const x of [-1.7, 1.7]) {
    const edge = ring(tube, .285, .025, glassEdge, x, 1.63, 0, false); edge.rotation.y = Math.PI / 2;
    add(tube, new THREE.CylinderGeometry(.26, .26, .13, 32), black, x, 1.63, 0).rotation.z = Math.PI / 2;
  }
  const boat = add(tube, new THREE.SphereGeometry(.65, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white, 0, 1.55, 0); boat.scale.set(1.3, .16, .35);
  const tubeParticles = [];
  const powderGeo = new THREE.DodecahedronGeometry(.055, 0);
  for (let i = 0; i < 45; i++) {
    const chunk = add(tube, powderGeo, sourceMat, -.62 + i % 15 * .087, 1.46 + Math.floor(i / 15) * .04, (i % 3 - 1) * .065);
    chunk.rotation.set(i, i * .4, i * .7); chunk.castShadow = true; tubeParticles.push(chunk);
  }
  const sulfurMat = mat('#d8c351', .02, .82);
  const sulfur = Array.from({ length: 15 }, (_, i) => add(tube, powderGeo, sulfurMat, -.55 + i * .075, 1.52, (i % 3 - 1) * .07));
  const inlet = pipe(tube, [[-2.5, .62, .05], [-2.18, .62, .05], [-2.1, 1.63, 0], [-1.7, 1.63, 0]], .065, glassEdge);
  const outlet = pipe(tube, [[1.7, 1.63, 0], [2.18, 1.63, 0], [2.38, 1.95, 0], [2.5, 2.16, 0]], .065, glassEdge);
  const inletBeads = Array.from({ length: 12 }, () => add(tube, new THREE.SphereGeometry(.031, 10, 8), gasMat));
  const outletBeads = Array.from({ length: 10 }, () => add(tube, new THREE.SphereGeometry(.034, 10, 8), gasMat));
  const shaftBeads = Array.from({ length: 17 }, () => add(tube, new THREE.SphereGeometry(.026, 10, 8), gasMat));
  const tubeBurner = makeBurner(tube, 0, 0, 0);

  let alive = true, lost = false, lastFrame = null, lastBeaker = null;
  const onLost = event => { event.preventDefault(); lost = true; canvas.dispatchEvent(new Event('iron-render-unavailable')); };
  canvas.addEventListener('webglcontextlost', onLost);
  function setCamera(isBeaker) {
    if (isBeaker) { camera.position.set(3.1, 3.8, 7.8); camera.lookAt(0, 1.65, 0); }
    else { camera.position.set(2.8, 3.1, 8.8); camera.lookAt(0, 1.25, 0); }
    const aspect = Math.max(.1, canvas.clientWidth / Math.max(1, canvas.clientHeight));
    const half = isBeaker ? Math.max(2.04, 1.75 / aspect) : Math.max(1.85, 2.8 / aspect);
    camera.left = -half * aspect; camera.right = half * aspect; camera.top = half; camera.bottom = -half; camera.updateProjectionMatrix();
  }
  function render(raw = {}) {
    if (!alive || !renderer || lost || renderer.getContext().isContextLost()) return false;
    lastFrame = { ...raw, state: { ...raw.state } };
    const s = ironFrameState(raw);
    beaker.visible = s.beaker; tube.visible = !s.beaker;
    if (lastBeaker !== s.beaker) { setCamera(s.beaker); lastBeaker = s.beaker; }
    sourceMat.color.set(s.sourceColor); productMat.color.set(s.productColor);
    const transformed = s.reacted && !s.dissolves && !s.precipitate && !s.passive;
    sourceMat.metalness = s.oxide ? .08 : .65;
    if (transformed) sourceMat.color.lerp(new THREE.Color(s.productColor), s.fraction);
    beakerSolids.visible = !s.precipitate && s.solidFraction > .001;
    beakerSolids.scale.setScalar(Math.cbrt(Math.max(.001, s.solidFraction)));
    // Keep shrinking material resting near the beaker bottom, not suspended.
    beakerSolids.position.y = 1.05 * (1 - beakerSolids.scale.y);
    protective.visible = s.protectiveLayer; scratch.visible = s.scratched; scratchTool.visible = s.scratched;
    precipitateBed.visible = s.precipitate && s.precipitateFraction > .02; precipitateBed.scale.y = Math.max(.02, s.precipitateFraction);
    precipitateBed.position.y = .99 + .1 * s.precipitateFraction;
    for (const { particle, angle, radius, height } of precipitateParticles) {
      particle.visible = s.precipitate && s.precipitateFraction > .01 && s.precipitateFraction < .98;
      particle.position.set(Math.sin(angle) * radius, height + (1 - s.fraction) * .38 - s.fraction * .19, Math.cos(angle) * radius);
      particle.scale.setScalar(Math.min(1, s.precipitateFraction * 3));
    }
    dropper.visible = s.beaker;
    drops.forEach((drop, i) => { const q = (s.time * .85 + i / drops.length) % 1; drop.visible = s.beaker && s.added && s.additionProgress < .98; drop.position.set(.12, 2.53 - q * .88, .02); drop.scale.set(1, 1.5, 1); });
    beakerBubbles.forEach((bubble, i) => { const q = (s.time * .43 + i / beakerBubbles.length) % 1; bubble.visible = s.beaker && s.gasFlow; bubble.position.set(Math.sin(i * 2.4) * .42, 1.1 + q * .65, Math.cos(i * 2.4) * .42); bubble.scale.setScalar(.7 + q * .5); });
    for (const [i, chunk] of tubeParticles.entries()) chunk.material = s.reacted && i / tubeParticles.length < s.fraction ? productMat : sourceMat;
    sulfur.forEach((piece, i) => { piece.visible = s.sulfurAdded && (!s.reacted || s.fraction < .97); piece.position.y = 1.48 + (s.reacted ? .12 * (1 - s.fraction) : .05); piece.scale.setScalar(s.reacted ? 1 - s.fraction : 1); });
    inlet.mesh.visible = s.inletFlow || Boolean(s.inlet); // Empty inlet remains a physical connection before gas is admitted.
    inletBeads.forEach((bead, i) => { bead.visible = s.inletFlow; bead.position.copy(inlet.path.getPointAt((s.time * .18 + i / inletBeads.length) % 1)); });
    outletBeads.forEach((bead, i) => { bead.visible = s.gasFlow; bead.position.copy(outlet.path.getPointAt((s.time * .24 + i / outletBeads.length) % 1)); });
    shaftBeads.forEach((bead, i) => { const q = (s.time * .2 + i / shaftBeads.length) % 1; bead.visible = s.inletFlow || s.gasFlow; bead.position.set(-1.6 + q * 3.2, 1.72 + Math.sin(i * 2.4) * .07, Math.cos(i * 2.4) * .08); });
    for (const burner of [beakerBurner, tubeBurner]) {
      burner.flame.visible = s.heated; burner.inner.visible = s.heated;
      burner.flame.scale.y = .92 + .07 * Math.sin(s.time * 9);
      burner.inner.scale.y = .9 + .08 * Math.sin(s.time * 8.2);
    }
    canvas.dataset.reaction = s.id; canvas.dataset.apparatus = s.beaker ? 'beaker' : 'tube';
    canvas.dataset.reacted = String(s.reacted); canvas.dataset.solidFraction = s.solidFraction.toFixed(3);
    canvas.dataset.precipitateFraction = s.precipitateFraction.toFixed(3); canvas.dataset.protectiveLayer = String(s.protectiveLayer); canvas.dataset.scratched = String(s.scratched);
    canvas.dataset.inletGas = s.inlet; canvas.dataset.outletGas = s.gas; canvas.dataset.inletFlow = String(s.inletFlow); canvas.dataset.gasFlow = String(s.gasFlow);
    canvas.dataset.frame = s.time.toFixed(3); canvas.dataset.productFraction = s.fraction.toFixed(3);
    canvas.dataset.heated=String(s.heated);
    scene.background = new THREE.Color(document.documentElement.dataset.theme === 'dark' ? '#1e2d32' : '#dce6e2');
    renderer.render(scene, camera); return true;
  }
  const resize = () => {
    if (!alive || !renderer || lost) return;
    renderer.setSize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight), false);
    setCamera(lastBeaker ?? false); if (lastFrame) render(lastFrame);
  };
  const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
  // A paused apparatus must follow a theme switch without advancing its clock.
  const themeObserver = new MutationObserver(() => { if (alive && !lost && lastFrame) render(lastFrame); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return { render, dispose() {
    if (!alive) return; alive = false; observer.disconnect(); themeObserver.disconnect(); canvas.removeEventListener('webglcontextlost', onLost);
    const geometries = new Set(), materials = new Set(); scene.traverse(object => { if (object.geometry) geometries.add(object.geometry); for (const m of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) materials.add(m); });
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); renderer.dispose(); renderer = null;
  } };
}
