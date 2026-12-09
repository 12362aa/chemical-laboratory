import * as THREE from '../../vendor/three/build/three.module.min.js';

const zeroLine = 4.55;
const scaleSpan = 2.12;
const buretteX = -.26;
const tipHeight = 1.91;
const flaskHeight = 1.29;
const pipetteRest = .94;

function material(color, roughness, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function shape(parent, geometry, surface, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function box(parent, width, height, depth, surface, x, y, z) {
  return shape(parent, new THREE.BoxGeometry(width, height, depth), surface, x, y, z);
}

function rod(parent, radius, a, b, surface) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const axis = end.clone().sub(start);
  const mesh = shape(parent, new THREE.CylinderGeometry(radius, radius, axis.length(), 24), surface);
  mesh.position.copy(start).lerp(end, .5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
  return mesh;
}

function lathe(parent, profile, surface, x = 0, z = 0) {
  const mesh = shape(parent, new THREE.LatheGeometry(
    profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 64
  ), surface, x, 0, z);
  return mesh;
}

function ring(parent, radius, tube, surface, x, y, z) {
  const mesh = shape(parent, new THREE.TorusGeometry(radius, tube, 12, 48), surface, x, y, z);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function scaleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#25332e';
  ctx.fillStyle = '#25332e';
  ctx.font = '600 23px Arial';
  ctx.textBaseline = 'middle';
  ctx.fillText('mL', 62, 14);
  for (let i = 0; i <= 50; i++) {
    const y = 38 + i * 19;
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(i % 5 ? 36 : 59, y);
    ctx.stroke();
    if (i % 10 === 0) ctx.fillText(String(i), 64, y);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function workbench(scene) {
  const slate = material('#344644', .48);
  const back = material('#717e78', .86);
  const desk = box(scene, 30, .19, 16, slate, 0, -.095, 0);
  desk.receiveShadow = true;
  box(scene, 30, 10, .14, back, 0, 4.8, -3.5);
  const tileJoint = material('#778780', .9);
  for (let i = -2; i <= 2; i++) box(scene, .012, 4.2, .015, tileJoint, i * 1.43, 2.1, -3.42);
  for (const y of [.16, 1.36, 2.56, 3.76]) box(scene, 18, .012, .015, tileJoint, 0, y, -3.42);
}

function configureLights(scene, renderer) {
  const reflectionStudio = new THREE.Scene();
  reflectionStudio.background = new THREE.Color('#58675f');
  const lightPanel = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const coolPanel = new THREE.MeshBasicMaterial({ color: '#a6d5e9' });
  box(reflectionStudio, 1.1, 5.2, .05, lightPanel, -1.7, 1.5, 2.6);
  box(reflectionStudio, .68, 4.8, .05, coolPanel, 2.15, 1.5, 1.9);
  box(reflectionStudio, 5, .09, 4.5, lightPanel, 0, 4.4, 0);
  const generator = new THREE.PMREMGenerator(renderer);
  const reflections = generator.fromScene(reflectionStudio, .055);
  reflectionStudio.traverse(object => object.geometry?.dispose());
  lightPanel.dispose();
  coolPanel.dispose();
  generator.dispose();
  scene.environment = reflections.texture;

  const key = new THREE.DirectionalLight('#fcf2db', 3.1);
  key.position.set(-3.4, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, { left: -4.3, right: 3.3, bottom: -4.2, top: 4.2 });
  key.shadow.bias = -.001;
  key.shadow.normalBias = .018;
  key.shadow.radius = 3;
  scene.add(key, new THREE.HemisphereLight('#c9e0eb', '#52635e', 2.05));
  return reflections;
}

function drawStand(scene, steel, ceramic) {
  const x = -1.19;
  const foot = box(scene, .62, .13, .89, ceramic, x, .064, -.22);
  foot.castShadow = true;
  box(scene, .59, .029, .86, steel, x, .135, -.22);
  rod(scene, .055, [x, .13, -.22], [x, 4.77, -.22], steel).castShadow = true;
  for (const y of [2.63, 3.97]) {
    box(scene, .26, .2, .23, ceramic, x, y, -.22);
    rod(scene, .037, [x, y, -.22], [buretteX, y, -.18], steel);
    rod(scene, .034, [buretteX, y, -.19], [buretteX, y, -.071], steel);
    ring(scene, .108, .028, steel, buretteX, y, 0);
    rod(scene, .024, [x, y, -.14], [x, y, .018], steel);
    shape(scene, new THREE.SphereGeometry(.045, 20, 12), ceramic, x, y, .018);
  }
}

function drawBurette(scene, glass, glaze, steel, ceramic) {
  lathe(scene, [
    [.013, tipHeight], [.03, 1.98], [.031, 2.16], [.055, 2.21],
    [.087, 2.29], [.095, 2.35], [.095, 4.68],
    [.107, 4.72], [.107, 4.76], [.078, 4.76], [.078, 2.35],
    [.036, 2.25], [.018, 2.16], [.018, 1.98], [.009, tipHeight]
  ], glass, buretteX);
  ring(scene, .095, .011, glaze, buretteX, 4.744, 0);
  const texture = scaleTexture();
  const graduation = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const scale = shape(scene, new THREE.PlaneGeometry(.322, scaleSpan * 1024 / 950), graduation,
    buretteX + .086, zeroLine - scaleSpan / 2 - .012, .098);
  scale.renderOrder = 7;
  rod(scene, .046, [buretteX - .078, 2.22, 0], [buretteX + .115, 2.22, 0], ceramic);
  const tap = new THREE.Group();
  tap.position.set(buretteX + .115, 2.22, 0);
  scene.add(tap);
  rod(tap, .044, [0, 0, 0], [.06, 0, 0], steel);
  rod(tap, .028, [.062, -.112, 0], [.062, .11, 0], ceramic);
  return { tap, texture };
}

function drawFlask(scene, glass, glaze) {
  const x = buretteX;
  lathe(scene, [
    [0, .083], [.41, .08], [.52, .093], [.568, .138],
    [.567, .185], [.164, .967], [.147, 1.028], [.147, flaskHeight],
    [.174, 1.305], [.174, 1.331], [.124, 1.331], [.124, 1.03],
    [.144, .959], [.54, .181], [.536, .145], [.46, .111], [0, .111]
  ], glass, x);
  ring(scene, .151, .017, glaze, x, 1.318, 0);
  ring(scene, .508, .010, glaze, x, .113, 0);
}

function drawPipette(scene, glass, glaze, rubber, liquid) {
  const group = new THREE.Group();
  scene.add(group);
  lathe(group, [
    [.013, 0], [.027, .115], [.03, .45], [.055, .56], [.098, .68],
    [.099, .84], [.054, 1.03], [.031, 1.1], [.031, 1.49], [.019, 1.49],
    [.019, 1.1], [.043, .99], [.08, .84], [.081, .68], [.037, .55], [.015, .44], [.01, .115], [.006, 0]
  ], glass);
  const bulb = shape(group, new THREE.SphereGeometry(.09, 32, 24), rubber, 0, 1.55);
  bulb.scale.y = 1.45;
  ring(group, .035, .006, glaze, 0, 1.197, 0);
  const solution = lathe(group, [[0, .11], [.01, .11], [.022, .44], [.043, .55], [.075, .68], [.077, .84], [.037, .99], [0, 1.06]], liquid);
  return { group, solution };
}

function drawPipetteRest(scene, steel, ceramic) {
  const z = .21;
  box(scene, .56, .08, .52, ceramic, pipetteRest, .04, z).castShadow = true;
  for (const x of [pipetteRest - .205, pipetteRest + .205]) {
    rod(scene, .023, [x, .08, z], [x, .61, z], steel);
  }
  box(scene, .46, .042, .12, ceramic, pipetteRest, .57, z - .085);
  ring(scene, .055, .009, steel, pipetteRest, .57, z);
  box(scene, .29, .066, .27, ceramic, pipetteRest, .117, z);
}

function flaskFill(height) {
  const rim = height > .164 ? .54 - (height - .164) * .5 : .53;
  return [[0, .11], [.46, .11], [.525, .13], [rim, height + .012], [rim - .035, height], [0, height]];
}

function ease(value) {
  return value * value * (3 - 2 * value);
}

// The simulation owns time and volumes. This scene only renders the supplied frame.
export function mountTitrationScene(container) {
  const canvas = document.createElement('canvas');
  canvas.className = 'lab-render-3d';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'جهاز معايرة ثلاثي الأبعاد، منسوب السحاحة والدورق يتغيران مع إضافة المحلول');
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true });
  if (!context) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#647573');
  const camera = new THREE.OrthographicCamera(-1.6, 1.6, 2.56, -2.56, .1, 40);
  camera.position.set(.8, 3.42, 10);
  camera.lookAt(-.12, 2.42, 0);
  workbench(scene);
  const reflections = configureLights(scene, renderer);
  const steel = material('#b3bbbf', .24, .83);
  const ceramic = material('#243035', .48, .23);
  const rubber = material('#823936', .63);
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#e2f3f3', metalness: 0, roughness: .11, transmission: .98,
    thickness: .055, ior: 1.46, reflectivity: .48, envMapIntensity: 1.55,
    side: THREE.DoubleSide, depthWrite: false,
  });
  const glaze = new THREE.MeshPhysicalMaterial({
    color: '#d6edec', metalness: 0, roughness: .18, transparent: true, opacity: .54,
  });
  const titrant = new THREE.MeshPhysicalMaterial({ color: '#a2b9ba', roughness: .15, clearcoat: .78 });
  const analyte = new THREE.MeshPhysicalMaterial({ color: '#bccbd1', roughness: .12, clearcoat: .8 });
  drawStand(scene, steel, ceramic);
  const burette = drawBurette(scene, glass, glaze, steel, ceramic);
  drawFlask(scene, glass, glaze);
  drawPipetteRest(scene, steel, ceramic);
  const pipette = drawPipette(scene, glass, glaze, rubber, titrant);

  const column = shape(scene, new THREE.CylinderGeometry(.073, .073, 1, 32), titrant, buretteX);
  const meniscus = lathe(scene, [[0, 0], [.042, .002], [.065, .009], [.073, .02]], glaze, buretteX);
  lathe(scene, [[.008, tipHeight], [.024, 2.02], [.029, 2.17], [.057, 2.27], [.072, 2.36], [0, 2.36]], titrant, buretteX);
  const flaskLiquid = lathe(scene, flaskFill(.18), analyte, buretteX);
  const dropGeometry = new THREE.SphereGeometry(.026, 18, 12);
  const drops = Array.from({ length: 4 }, () => shape(scene, dropGeometry, titrant, buretteX));
  const ripple = ring(scene, 1, .017, glaze, buretteX, .2, 0);
  const targetColor = new THREE.Color();
  let lastHeight = .18;
  let currentFrame;
  let lost = false;
  const markLost = event => { event.preventDefault(); lost = true; };
  canvas.addEventListener('webglcontextlost', markLost);
  container.append(canvas);
  const resize = new ResizeObserver(() => {
    if (!currentFrame || lost || !canvas.clientWidth || !canvas.clientHeight) return;
    render(currentFrame);
  });
  resize.observe(canvas);

  function render(frame) {
    if (lost) return false;
    currentFrame = frame;
    const { shown, fill, color, transfer, deliver, phase, dose, baseMl } = frame;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return true;
    const pixelRatio = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(width * pixelRatio) || canvas.height !== Math.floor(height * pixelRatio)) {
      renderer.setSize(width, height, false);
      const aspect = width / height;
      const halfHeight = Math.max(2.56, 1.6 / aspect);
      const halfWidth = halfHeight * aspect;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
    }

    const level = zeroLine - shown / 50 * scaleSpan;
    column.position.y = (level + 2.36) / 2;
    column.scale.y = Math.max(.001, level - 2.36);
    // The set of measured doses ends at the last graduation. The glass
    // below it still holds solution, even though no further dose is offered.
    meniscus.position.y = level;
    const flow = deliver ? Math.min(1, phase / .1, (1 - phase) / .12) : 0;
    burette.tap.rotation.x = ease(flow) * Math.PI / 2;

    const lift = transfer ? ease(Math.min(1, phase / .14, (1 - phase) / .14)) : 0;
    const reach = transfer ? ease(Math.max(0, Math.min(1, (phase - .12) / .16, (.9 - phase) / .12))) : 0;
    const settle = transfer ? ease(Math.max(0, Math.min(1, (phase - .25) / .07, (.79 - phase) / .06))) : 0;
    pipette.group.position.set(pipetteRest + (buretteX - pipetteRest) * reach, .15 + 1.57 * lift - .43 * settle, .21 * (1 - reach));
    pipette.group.rotation.z = -.19 * reach * (1 - settle);
    pipette.solution.visible = !fill || transfer && fill < .99;
    pipette.solution.scale.y = Math.max(.001, 1 - fill);

    const liquidVolume = baseMl * fill + shown;
    const liquidHeight = .125 + .36 * (1 - Math.pow(1 - Math.min(liquidVolume / 130, .8), 1 / 3)) * 2.8;
    flaskLiquid.visible = liquidVolume > .001;
    if (Math.abs(lastHeight - liquidHeight) > .00025) {
      flaskLiquid.geometry.dispose();
      flaskLiquid.geometry = new THREE.LatheGeometry(
        flaskFill(liquidHeight).map(([radius, y]) => new THREE.Vector2(radius, y)), 64
      );
      lastHeight = liquidHeight;
    }
    analyte.color.copy(targetColor.set(color));
    const release = transfer && fill > 0 && fill < 1;
    const dropCount = deliver ? Math.max(1, Math.min(6, Math.ceil(dose / .14))) : 4;
    for (let i = 0; i < drops.length; i++) {
      const progress = (phase - (release ? .30 : .10)) * (dropCount + 1) - i / drops.length;
      const fall = progress % 1;
      const drop = drops[i];
      drop.visible = (deliver || release) && progress > 0 && progress < dropCount && fall < .87;
      if (!drop.visible) continue;
      const elapsed = fall / .87;
      const origin = release ? flaskHeight : tipHeight;
      drop.position.y = origin - elapsed * elapsed * (origin - liquidHeight);
      drop.scale.set(1 - .18 * elapsed, 1 + .64 * elapsed, 1 - .18 * elapsed);
    }
    const expansion = (phase * (dropCount + 1)) % 1;
    ripple.visible = (deliver || release) && liquidVolume > 0 && expansion < .86;
    ripple.position.y = liquidHeight + .014;
    ripple.scale.setScalar(.06 + expansion * .31);
    renderer.render(scene, camera);
    return true;
  }

  function dispose() {
    resize.disconnect();
    canvas.removeEventListener('webglcontextlost', markLost);
    const geometries = new Set();
    const materials = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) materials.add(object.material);
    });
    geometries.forEach(object => object.dispose());
    materials.forEach(object => object.dispose());
    burette.texture.dispose();
    reflections.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  return { render, dispose };
}

