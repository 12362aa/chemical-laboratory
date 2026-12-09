import * as THREE from '../../vendor/three/build/three.module.min.js';

const KINDS = new Set(['pure', 'interstitial', 'substitution', 'compound']);
const clamp01 = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
const smooth = value => { const q = clamp01(value); return q * q * (3 - 2 * q); };

/**
 * An illustrative strike, not a force, hardness, time or displacement measurement.
 * Contact precedes slip; the end state is independent of the animation clock.
 * PDF 19–20 support qualitative layer slip, interstitial/substitutional examples,
 * and Fe3C composition. They do not supply a cementite crystal structure.
 */
export function alloyFrameState({kind = 'pure', hammer = false, progress = 0} = {}) {
  kind = KINDS.has(kind) ? kind : 'pure';
  const active = Boolean(hammer), p = active ? clamp01(progress) : 0;
  const slipProgress = active ? smooth((p - .44) / .20) : 0;
  const hammerDrop = !active ? 0 : p < .42 ? smooth(p / .42) : p <= .64 ? 1 : 1 - smooth((p - .64) / .26);
  const isComposition = kind === 'compound';
  // These drawing proportions communicate a qualitative comparison only.
  const slip = slipProgress * ({pure: 1, interstitial: .18, substitution: .22, compound: 0}[kind]);
  const deformation = slipProgress * ({pure: .22, interstitial: .045, substitution: .055, compound: 0}[kind]);
  return {
    kind, active, progress: p,
    phase: !active ? 'ready' : p < .42 ? 'descending' : p <= .64 ? 'contact' : p < .90 ? 'rebound' : 'settled',
    hammerDrop, contact: active && p >= .42 && p <= .64,
    contactOccurred: active && p >= .42, slipProgress, slip, deformation, isComposition,
  };
}

/** Local metallurgy apparatus plus a separate, explicitly conceptual atom inset. */
export function mountAlloyScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    const context = canvas.getContext('webgl2', {antialias: true, alpha: false});
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({canvas, context, antialias: true, alpha: false});
  } catch { return null; }
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.autoClear = false;

  const apparatus = new THREE.Scene(), inset = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 40);
  camera.position.set(5.3, 4.1, 8); camera.lookAt(0, 2.25, 0);
  const atomCamera = new THREE.OrthographicCamera(-3.2, 3.2, 2.6, -2.6, .1, 20);
  atomCamera.position.set(0, 0, 8); atomCamera.lookAt(0, 0, 0);
  const materials = new Set(), geometries = new Set(), textures = new Set();
  let environmentTarget = null;
  const material = (color, metalness = 0, roughness = .5, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({color, metalness, roughness, ...extra}); materials.add(m); return m;
  };
  const add = (parent, geometry, mat, x = 0, y = 0, z = 0) => {
    geometries.add(geometry); const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  const box = (parent, w, h, d, mat, x = 0, y = 0, z = 0) => add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const cylinder = (parent, r1, r2, height, mat, x, y, z = 0) => add(parent, new THREE.CylinderGeometry(r1, r2, height, 36), mat, x, y, z);
  const roundedBox = (w, h, d, radius = .045) => {
    const shape = new THREE.Shape();
    const x = -w / 2 + radius, y = -h / 2 + radius, iw = w - radius * 2, ih = h - radius * 2;
    shape.moveTo(x, y); shape.lineTo(x + iw, y); shape.lineTo(x + iw, y + ih); shape.lineTo(x, y + ih); shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {depth: d - radius * 2, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: radius, bevelThickness: radius});
    geometry.translate(0, 0, -d / 2 + radius); return geometry;
  };
  const steel = material('#788a93', .82, .27), brightSteel = material('#bac8cd', .8, .23);
  const darkSteel = material('#394950', .7, .38), baseMat = material('#526065', .48, .5);
  const wood = material('#a17145', .02, .72), woodDark = material('#795234', .02, .8);
  const specimenMaterial = material('#bcc6c9', .84, .26);
  const benchMat = material('#7b8987', .05, .8), wallMat = material('#d9e1df', 0, .95);
  // A tiny procedural studio environment gives metal broad reflections without
  // a network image, a copied photograph, or a polished-plastic appearance.
  const reflectionCanvas = document.createElement('canvas'); reflectionCanvas.width = 512; reflectionCanvas.height = 256;
  const reflectionContext = reflectionCanvas.getContext('2d');
  const gradient = reflectionContext.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#d6e5ef'); gradient.addColorStop(.42, '#b8c6cc'); gradient.addColorStop(.52, '#f8f7ef'); gradient.addColorStop(.62, '#6d7c83'); gradient.addColorStop(1, '#435259');
  reflectionContext.fillStyle = gradient; reflectionContext.fillRect(0, 0, 512, 256);
  reflectionContext.fillStyle = '#fff9e9'; reflectionContext.fillRect(50, 45, 90, 85);
  reflectionContext.fillStyle = '#d5eaf4'; reflectionContext.fillRect(330, 25, 110, 100);
  const reflection = new THREE.CanvasTexture(reflectionCanvas); reflection.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer); environmentTarget = pmrem.fromEquirectangular(reflection);
  apparatus.environment = environmentTarget.texture; reflection.dispose(); pmrem.dispose();
  for (const m of [steel, brightSteel, darkSteel, baseMat, specimenMaterial]) m.envMapIntensity = .75;

  const floor = box(apparatus, 9, .2, 6, benchMat, 0, -.14, 0); floor.receiveShadow = true;
  const wall = box(apparatus, 10, 6, .15, wallMat, 0, 2.9, -2.4); wall.receiveShadow = true;
  for (let i = 0; i < 5; i++) box(apparatus, 8.7, .012, .012, baseMat, 0, .5 + i * .9, -2.31);
  const plinth = box(apparatus, 3.2, .18, 2.05, woodDark, 0, .02, 0); plinth.receiveShadow = true;
  // A recognisable forged anvil: broad feet, waist, flat face and tapered horn.
  const anvil = new THREE.Group(); apparatus.add(anvil);
  box(anvil, 2.25, .23, 1.27, darkSteel, 0, .23, 0).castShadow = true;
  const foot = add(anvil, roundedBox(1.8, .4, 1.05, .06), baseMat, 0, .47, 0); foot.castShadow = true;
  const waist = add(anvil, roundedBox(.91, .73, .68, .09), darkSteel, .08, .94, 0); waist.castShadow = true;
  box(anvil, 1.78, .25, .96, steel, 0, 1.32, 0).castShadow = true;
  const face = add(anvil, roundedBox(2.04, .14, 1.02, .025), brightSteel, 0, 1.445, 0); face.castShadow = true; face.receiveShadow = true;
  const horn = add(anvil, new THREE.ConeGeometry(.39, 1.25, 48), steel, -1.6, 1.28, 0); horn.rotation.z = Math.PI / 2; horn.scale.z = 1.15; horn.castShadow = true;
  const heel = box(anvil, .53, .19, .83, steel, 1.2, 1.4, 0); heel.castShadow = true;
  // A dark hardy-hole inset and fasteners make the face read as a working tool.
  box(anvil, .14, .008, .15, darkSteel, .72, 1.519, -.19);
  for (const x of [-.82, .82]) for (const z of [-.46, .46]) {
    cylinder(anvil, .075, .075, .05, brightSteel, x, .37, z).castShadow = true;
  }
  const specimen = new THREE.Group(); specimen.position.set(0, 1.52, .10); apparatus.add(specimen);
  const metalPiece = add(specimen, roundedBox(1.03, .40, .68, .035), specimenMaterial, 0, .2, 0);
  metalPiece.castShadow = true; metalPiece.receiveShadow = true;
  // Subtle machining lines use geometry rather than a remote image or texture.
  const scratches = new THREE.Group(); specimen.add(scratches);
  for (let i = 0; i < 9; i++) box(scratches, .73, .003, .003, steel, -.04, .401, -.24 + i * .057);

  const hammer = new THREE.Group(); apparatus.add(hammer);
  const head = add(hammer, roundedBox(.89, .48, .6, .06), steel); head.castShadow = true;
  const strikingFace = box(hammer, .72, .035, .48, brightSteel, 0, -.235, 0); strikingFace.castShadow = true;
  const handle = cylinder(hammer, .085, .105, 1.45, wood, 0, .84); handle.castShadow = true;
  for (let i = 0; i < 6; i++) {
    const grain = cylinder(hammer, .088, .09, .014, woodDark, 0, .40 + i * .18); grain.rotation.z = .07;
  }
  const cap = box(hammer, .18, .07, .18, woodDark, 0, 1.59, 0); cap.castShadow = true;
  cylinder(hammer, .1, .1, .18, darkSteel, 0, .27);
  const key = new THREE.DirectionalLight('#fff0d7', 4.0); key.position.set(-3.5, 7, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, {left: -4, right: 4, top: 5, bottom: -4});
  key.shadow.normalBias = .025; key.shadow.bias = -.0003;
  const fill = new THREE.DirectionalLight('#d2eaff', 2.0); fill.position.set(4, 3.5, -2);
  apparatus.add(key, fill, new THREE.HemisphereLight('#f2faff', '#52615d', 1.7));

  const fe = material('#a8c0cf', .62, .24), cr = material('#72bca9', .42, .26), carbon = material('#d6a250', .25, .35);
  const atomGeometry = new THREE.SphereGeometry(.225, 28, 20), smallGeometry = new THREE.SphereGeometry(.09, 24, 16);
  const grid = new THREE.Group(), composition = new THREE.Group(); inset.add(grid, composition);
  const atoms = [], interstitials = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
    const x = -1.58 + col * .57 + (row % 2) * .22, y = .88 - row * .58;
    const ball = add(grid, atomGeometry, fe, x, y, 0); atoms.push({ball, row, col, x});
    if (row < 3 && col < 5 && (row + col) % 2 === 0) {
      const atom = add(grid, smallGeometry, carbon, x + .28, y - .28, .14); interstitials.push({ball: atom, row, x: x + .28});
    }
  }
  // The slip plane and direction belong to the schematic panel, never the metal.
  const planeGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.15, .01, -.22), new THREE.Vector3(2.15, .01, -.22)]); geometries.add(planeGeometry);
  const planeMaterial = new THREE.LineDashedMaterial({color: '#7b929d', dashSize: .10, gapSize: .07, transparent: true, opacity: .6}); materials.add(planeMaterial);
  const plane = new THREE.Line(planeGeometry, planeMaterial); plane.computeLineDistances(); grid.add(plane);
  const arrowMaterial = material('#c47842', .1, .6);
  const slipArrow = new THREE.Group(); grid.add(slipArrow); slipArrow.position.set(-1.45, 1.27, .12);
  const shaft = box(slipArrow, 1.1, .035, .035, arrowMaterial, .55, 0, 0);
  const arrowHead = add(slipArrow, new THREE.ConeGeometry(.085, .23, 20), arrowMaterial, 1.12, 0, 0); arrowHead.rotation.z = -Math.PI / 2;

  // Isolated composition clusters intentionally avoid a repeating crystal lattice.
  for (const [cx, cy] of [[-1.05, .53], [1.05, -.53]]) {
    add(composition, smallGeometry, carbon, cx, cy, .25).scale.setScalar(1.38);
    for (const angle of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) {
      const x = cx + Math.cos(angle) * .56, y = cy + Math.sin(angle) * .56;
      const a = new THREE.Vector3(cx, cy, 0), b = new THREE.Vector3(x, y, 0), delta = b.clone().sub(a);
      const bond = add(composition, new THREE.CylinderGeometry(.025, .025, delta.length(), 12), baseMat, (cx + x) / 2, (cy + y) / 2, 0);
      bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
      add(composition, atomGeometry, fe, x, y, .12);
    }
  }
  inset.add(new THREE.HemisphereLight('#f7fbff', '#6b7881', 2.5));
  const atomLight = new THREE.DirectionalLight('#fff5dd', 3); atomLight.position.set(-3, 4, 5); inset.add(atomLight);
  const labels = [];
  function label(value, y, width = 4.2, fontSize = 38) {
    const image = document.createElement('canvas'); image.width = 1024; image.height = 136;
    const context = image.getContext('2d');
    const texture = new THREE.CanvasTexture(image); texture.colorSpace = THREE.SRGBColorSpace; textures.add(texture);
    const mat = new THREE.SpriteMaterial({map: texture, depthTest: false, toneMapped: false}); materials.add(mat);
    const sprite = new THREE.Sprite(mat); sprite.position.set(0, y, 1); sprite.scale.set(width, width * 136 / 1024, 1); sprite.renderOrder = 5; inset.add(sprite);
    const item = {context, texture, sprite, value, fontSize}; labels.push(item); return item;
  }
  const title = label('تكبير مفاهيمي للطبقات', 1.85, 4.7, 48);
  const caption = label('نموذج نوعي؛ الذرات والمسافات غير مقيسة', -1.88, 4.9, 37);
  const legend = label('Fe حديد', -1.46, 4.5, 39);
  function paintLabels(dark, kind, stacked) {
    for (const item of labels) {
      const {context, texture, value, fontSize} = item; context.clearRect(0, 0, 1024, 136);
      context.fillStyle = dark ? '#e6f0f2' : '#2a424d'; context.textAlign = 'center'; context.textBaseline = 'middle';
      context.font = `bold ${fontSize * (stacked ? 1.6 : 1)}px Arial`; context.direction = 'rtl';
      if (item === legend) {
        const keys = [{value: 'حديد Fe', color: '#a8c0cf'}];
        if (kind === 'substitution') keys.push({value: 'كروم Cr', color: '#72bca9'});
        if (kind === 'interstitial' || kind === 'compound') keys.push({value: 'كربون C', color: '#d6a250'});
        keys.forEach((key, index) => {
          const x = keys.length === 1 ? 512 : index === 0 ? 755 : 280;
          context.fillStyle = key.color; context.beginPath(); context.arc(x + 100, 68, stacked ? 17 : 13, 0, Math.PI * 2); context.fill();
          context.strokeStyle = dark ? '#d9e4e7' : '#4b6877'; context.lineWidth = 2; context.stroke();
          context.fillStyle = dark ? '#e6f0f2' : '#2a424d'; context.fillText(key.value, x - 24, 68, 290);
        });
      } else context.fillText(value, 512, 68, 990);
      texture.needsUpdate = true;
    }
  }
  let alive = true, lost = false, lastFrame = null, currentTheme = '', lastKind = '', lastStacked = null, width = 1, height = 1;
  function unavailable(event) {
    event?.preventDefault(); if (lost || !alive) return; lost = true;
    canvas.dispatchEvent(new Event('alloy-render-unavailable'));
  }
  canvas.addEventListener('webglcontextlost', unavailable);
  const drawViewport = (scene, viewCamera, x, y, w, h) => {
    renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.clear(); renderer.render(scene, viewCamera);
  };
  function render(frame = {}) {
    if (!alive || !renderer || lost) return false;
    if (renderer.getContext().isContextLost()) { unavailable(); return false; }
    lastFrame = {...frame}; const state = alloyFrameState(frame);
    metalPiece.scale.set(1 + state.deformation * .48, 1 - state.deformation, 1 + state.deformation * .22);
    metalPiece.position.set(state.slip * .045, .2 * (1 - state.deformation), 0);
    scratches.scale.set(1 + state.deformation * .48, 1, 1 + state.deformation * .22); scratches.position.y = -.4 * state.deformation;
    const specimenTop = 1.92 - .4 * state.deformation;
    const contactCenter = specimenTop + .2525;
    hammer.position.set(0, 3.35 + (contactCenter - 3.35) * state.hammerDrop, .10);
    grid.visible = !state.isComposition; composition.visible = state.isComposition;
    for (const {ball, row, col, x} of atoms) {
      ball.position.x = x + (row < 2 ? .65 * state.slip : 0);
      ball.material = state.kind === 'substitution' && (row * 6 + col) % 7 === 2 ? cr : fe;
    }
    for (const {ball, row, x} of interstitials) {
      ball.visible = state.kind === 'interstitial'; ball.position.x = x + (row < 1 ? .65 : row === 1 ? .32 : 0) * state.slip;
    }
    slipArrow.visible = state.slip > .015; shaft.scale.x = Math.max(.1, state.slip); shaft.position.x = .55 * Math.max(.1, state.slip); arrowHead.position.x = 1.1 * Math.max(.1, state.slip);
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', dark = theme === 'dark', stacked = width < 600;
    if (theme !== currentTheme || state.kind !== lastKind || stacked !== lastStacked) {
      currentTheme = theme; lastKind = state.kind; lastStacked = stacked;
      apparatus.background = new THREE.Color(dark ? '#1d2b31' : '#dce5e2'); inset.background = new THREE.Color(dark ? '#253740' : '#eaf0ef');
      benchMat.color.set(dark ? '#465855' : '#7b8987'); wallMat.color.set(dark ? '#34474b' : '#d9e1df');
      title.value = state.isComposition ? 'Fe₃C — نموذج تركيب كيميائي' : 'تكبير مفاهيمي للطبقات';
      caption.value = state.isComposition ? 'ثلاث ذرات حديد لكل كربون؛ ليست شبكة بلورية' : 'حجوم وانزلاق رمزيان للمقارنة';
      paintLabels(dark, state.kind, stacked);
    }
    const gap = 4;
    const deviceW = stacked ? width : Math.floor(width * .53), deviceH = stacked ? Math.floor(height * .53) : height;
    const atomW = stacked ? width : width - deviceW - gap, atomH = stacked ? height - deviceH - gap : height;
    const deviceAspect = deviceW / deviceH, halfHeight = Math.max(2.95, 2.6 / deviceAspect);
    camera.left = -halfHeight * deviceAspect; camera.right = halfHeight * deviceAspect; camera.top = halfHeight; camera.bottom = -halfHeight; camera.updateProjectionMatrix();
    const atomAspect = atomW / atomH, atomHalfHeight = Math.max(2.18, 2.65 / atomAspect);
    atomCamera.left = -atomHalfHeight * atomAspect; atomCamera.right = atomHalfHeight * atomAspect; atomCamera.top = atomHalfHeight; atomCamera.bottom = -atomHalfHeight; atomCamera.updateProjectionMatrix();
    renderer.setScissorTest(false); renderer.setClearColor(dark ? '#50656b' : '#b1c1bf'); renderer.clear(); renderer.setScissorTest(true);
    drawViewport(apparatus, camera, 0, stacked ? height - deviceH : 0, deviceW, deviceH);
    drawViewport(inset, atomCamera, stacked ? 0 : deviceW + gap, 0, atomW, atomH); renderer.setScissorTest(false);
    canvas.dataset.kind = state.kind; canvas.dataset.phase = state.phase; canvas.dataset.contact = String(state.contact);
    canvas.dataset.hammerDrop = state.hammerDrop.toFixed(4); canvas.dataset.slip = state.slip.toFixed(4);
    canvas.dataset.progress = state.progress.toFixed(4); canvas.dataset.composition = String(state.isComposition);
    canvas.dataset.specimenTop = specimenTop.toFixed(4); canvas.dataset.hammerBottom = (hammer.position.y - .2525).toFixed(4);
    canvas.dataset.layout = stacked ? 'stacked' : 'side-by-side'; return true;
  }
  const resize = () => {
    if (!alive || !renderer || lost) return;
    width = Math.max(1, canvas.clientWidth); height = Math.max(1, canvas.clientHeight); renderer.setSize(width, height, false);
    if (lastFrame) render(lastFrame);
  };
  const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
  const themeObserver = new MutationObserver(() => { if (lastFrame) render(lastFrame); });
  themeObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  return {
    render,
    dispose() {
      if (!alive) return; alive = false; observer.disconnect(); themeObserver.disconnect(); canvas.removeEventListener('webglcontextlost', unavailable);
      geometries.forEach(geometry => geometry.dispose()); materials.forEach(mat => mat.dispose()); textures.forEach(texture => texture.dispose()); environmentTarget?.dispose();
      renderer.dispose(); renderer = null;
    },
  };
}
