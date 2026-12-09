import * as THREE from '../../vendor/three/build/three.module.min.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const material = (color, metalness = 0, roughness = .38) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });
const add = (scene, geometry, surface, position = [0, 0, 0]) => {
  const item = new THREE.Mesh(geometry, surface);
  item.position.set(...position);
  scene.add(item);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
};

function makeLiquidGeometry(height) {
  return new THREE.CylinderGeometry(.27, .29, Math.max(.018, height), 40, 1, false);
}

function normalizedColor(color, fallback = '#dbe9ec') {
  return /^#[\da-f]{6}$/i.test(color || '') ? color : fallback;
}

export function limewaterCloudiness({added, isGasSetup, cleared, response}) {
  if (!added || !isGasSetup) return 0;
  const extent = Math.max(0, Math.min(1, Number(response) || 0));
  return cleared ? 1 - extent : extent;
}

/**
 * A reusable teaching apparatus for the chapter's qualitative bench tests.
 * The frame is driven by the same sample/reagent result already used by the SVG
 * fallback, so this renderer contains no chemistry rules of its own.
 */
export function mountQualitativeScene(container) {
  const canvas = document.createElement('canvas');
  canvas.className = 'lab-render-3d';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'مجموعة أنابيب اختبار زجاجية على حامل مخبري؛ تتحرك القطرة ويتكون الراسب أو الغاز حسب العينة');
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true });
  if (!context) return null;
  container.replaceChildren(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#627270');
  const camera = new THREE.OrthographicCamera(-3.65, 3.65, 2.45, -2.45, .1, 35);
  camera.position.set(3.15, 3.15, 8.3);
  camera.lookAt(.2, 1.45, 0);

  const bench = material('#354442', .08, .58);
  const wall = material('#576966', 0, .9);
  const darkSteel = material('#334249', .76, .31);
  const steel = material('#aebabc', .8, .25);
  const rubber = material('#34454b', .08, .48);
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#effbff', roughness: .11, metalness: 0, transmission: .88,
    thickness: .055, ior: 1.46, transparent: true, opacity: .55,
    side: THREE.DoubleSide, depthWrite: false,
  });
  const glassEdge = new THREE.MeshStandardMaterial({
    color: '#d4e7e7', roughness: .19, metalness: .05,
  });
  const dropMaterial = new THREE.MeshPhysicalMaterial({
    color: '#bedce7', roughness: .08, transmission: .62, thickness: .08,
    clearcoat: 1, side: THREE.DoubleSide,
  });
  const flameMaterial = new THREE.MeshStandardMaterial({
    color: '#90d7f2', emissive: '#2588c5', emissiveIntensity: .75,
    roughness: .24, transparent: true, opacity: .86,
  });

  add(scene, new THREE.BoxGeometry(22, 8, .12), wall, [0, 3.3, -2.7]);
  const top = add(scene, new THREE.BoxGeometry(22, .22, 8), bench, [0, -.12, 0]);
  top.receiveShadow = true;
  const seam = material('#64726e', 0, .96);
  for (let x = -5; x <= 5; x += 1.35) {
    add(scene, new THREE.BoxGeometry(.012, 5.4, .012), seam, [x, 2.66, -2.62]);
  }
  scene.add(new THREE.HemisphereLight('#e2efff', '#53615a', 1.8));
  const key = new THREE.DirectionalLight('#fff0d4', 3.4);
  key.position.set(-3.8, 6.8, 4.4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4 });
  scene.add(key);
  const fill = new THREE.DirectionalLight('#c9e5f2', 1.15);
  fill.position.set(4.5, 3, 3.5);
  scene.add(fill);

  // A weighted cast-iron foot, upright rod, clamp, and one glass reaction tube.
  const support = new THREE.Group();
  scene.add(support);
  add(support, new THREE.CylinderGeometry(.43, .49, .12, 40), darkSteel, [-1.03, .035, -.38]);
  add(support, new THREE.CylinderGeometry(.082, .095, 3.56, 28), steel, [-1.03, 1.84, -.38]);
  add(support, new THREE.BoxGeometry(.56, .15, .21), darkSteel, [-.38, 2.13, -.37]);
  add(support, new THREE.CylinderGeometry(.085, .085, .25, 24), steel, [-.13, 2.13, -.37]).rotation.z = Math.PI / 2;
  add(support, new THREE.TorusGeometry(.42, .035, 12, 48), steel, [.33, .43, -.15]).rotation.x = Math.PI / 2;
  add(support, new THREE.BoxGeometry(.1, .3, .1), darkSteel, [.33, .62, -.15]);

  const tubeX = .33;
  const tube = new THREE.Group();
  tube.position.set(tubeX, .43, -.15);
  scene.add(tube);
  const tubeProfile = [
    [0, .02], [.245, .02], [.27, .06], [.27, 2.15], [.29, 2.2],
    [.23, 2.2], [.23, .16], [.18, .08], [0, .08],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(tubeProfile, 56), glass);
  tube.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.259, .028, 12, 56), glassEdge);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 2.18;
  tube.add(rim);
  const liquidMaterial = new THREE.MeshPhysicalMaterial({
    color: '#c7dce2', roughness: .12, transmission: .35, thickness: .12,
    transparent: true, opacity: .76, clearcoat: .9,
  });
  const liquid = new THREE.Mesh(makeLiquidGeometry(.68), liquidMaterial);
  liquid.position.y = .47;
  tube.add(liquid);
  const meniscus = new THREE.Mesh(new THREE.TorusGeometry(.258, .012, 9, 48), dropMaterial);
  meniscus.rotation.x = Math.PI / 2;
  meniscus.position.y = .81;
  tube.add(meniscus);

  const stopper = new THREE.Group();
  tube.add(stopper);
  add(stopper, new THREE.CylinderGeometry(.22, .255, .19, 32), rubber, [0, 2.2, 0]);
  add(stopper, new THREE.CylinderGeometry(.035, .045, .21, 18), steel, [.15, 2.3, 0]);
  const detectorPaper = add(scene, new THREE.BoxGeometry(.42, .075, .012), material('#f3efe5', 0, .85), [1.04, 2.52, -.12]);

  const precipitate = new THREE.Group();
  tube.add(precipitate);
  for (let i = 0; i < 33; i++) {
    const angle = i * 2.399;
    const ring = .035 + (i % 6) * .036;
    const grain = add(precipitate,
      new THREE.SphereGeometry(.023 + (i % 4) * .007, 12, 9),
      material('#dedbd0', 0, .52),
      [Math.cos(angle) * ring, .1 + (i % 5) * .019, Math.sin(angle) * ring]);
    grain.castShadow = false;
  }
  const suspension = new THREE.Group();
  tube.add(suspension);
  const sulfurMaterial = material('#e2ca55', 0, .45);
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.399;
    const radius = .1 + (i % 4) * .032;
    const fleck = add(suspension,
      new THREE.SphereGeometry(.012 + (i % 3) * .004, 10, 8), sulfurMaterial,
      [Math.cos(angle) * radius, .36 + (i % 6) * .105, Math.sin(angle) * radius]);
    fleck.castShadow = false;
  }

  const bubbles = [];
  for (let i = 0; i < 12; i++) {
    const bubble = add(tube, new THREE.SphereGeometry(.026 + (i % 3) * .009, 14, 10), dropMaterial);
    bubbles.push(bubble);
  }

  // A capped dropper is held above the mouth; its pipette lowers only while
  // the chosen reagent is being added to the sample.
  const pipette = new THREE.Group();
  scene.add(pipette);
  const stem = add(pipette, new THREE.CylinderGeometry(.034, .025, 1.12, 18), glass, [tubeX, 3.08, -.12]);
  stem.rotation.z = -.05;
  add(pipette, new THREE.SphereGeometry(.105, 24, 18), rubber, [tubeX, 3.72, -.12]).scale.set(.84, 1.15, .84);
  const tip = add(pipette, new THREE.ConeGeometry(.024, .2, 20), glassEdge, [tubeX, 2.5, -.12]);
  tip.rotation.z = Math.PI;
  const fallingDrop = add(pipette, new THREE.SphereGeometry(.057, 22, 16), dropMaterial, [tubeX, 2.36, -.12]);

  const flame = add(scene, new THREE.ConeGeometry(.22, .74, 28, 1, true), flameMaterial, [1.24, .53, .18]);
  const flameGlow = new THREE.PointLight('#64b9ef', 0, 2.8, 2);
  flameGlow.position.set(1.24, .82, .18);
  scene.add(flameGlow);
  const burner = new THREE.Group();
  scene.add(burner);
  add(burner, new THREE.CylinderGeometry(.25, .28, .12, 28), darkSteel, [1.24, .06, .18]);
  add(burner, new THREE.CylinderGeometry(.1, .16, .45, 24), steel, [1.24, .34, .18]);
  const wireLoop = new THREE.Group();
  scene.add(wireLoop);
  const wireStart = v(-.42, 1.76, .18), wireEnd = v(1.24, 1.0, .18);
  const wireAxis = wireEnd.clone().sub(wireStart);
  const loopHandle = add(wireLoop, new THREE.CylinderGeometry(.018, .018, wireAxis.length(), 14), steel,
    wireStart.clone().lerp(wireEnd, .5).toArray());
  loopHandle.quaternion.setFromUnitVectors(v(0, 1, 0), wireAxis.clone().normalize());
  const loop = add(wireLoop, new THREE.TorusGeometry(.075, .013, 10, 28), steel, wireEnd.toArray());
  loop.position.z += .015;
  const salt = add(wireLoop, new THREE.SphereGeometry(.035, 16, 12), material('#f2efe7', 0, .8), wireEnd.toArray());

  // Limewater receiver and connecting hose are exposed only for the excess-CO2 test.
  const receiver = new THREE.Group();
  scene.add(receiver);
  receiver.position.set(1.95, .05, -.08);
  const vialProfile = [[0,.02],[.25,.02],[.28,.08],[.28,1.2],[.24,1.2],[.24,.17],[0,.17]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const vial = new THREE.Mesh(new THREE.LatheGeometry(vialProfile, 48), glass);
  vial.position.y = .15;
  receiver.add(vial);
  const limewaterMaterial = new THREE.MeshPhysicalMaterial({
    color: '#ede8d7', roughness: .18, transparent: true, opacity: .72, clearcoat: .8,
  });
  const clearLimewaterColor = new THREE.Color('#f1eee1');
  const cloudyLimewaterColor = new THREE.Color('#c9c7bb');
  const limewater = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, .48, 40), limewaterMaterial);
  limewater.position.y = .44;
  receiver.add(limewater);
  const limewaterCloudMaterial = new THREE.MeshStandardMaterial({
    color: '#ddd6c5', roughness: .82, transparent: true, opacity: .88,
  });
  const limewaterCloudParticles = Array.from({length: 28}, (_, index) => {
    const particle = add(receiver, new THREE.SphereGeometry(.011 + index % 3 * .002, 10, 8), limewaterCloudMaterial);
    particle.castShadow = false;
    particle.receiveShadow = false;
    return {particle, index};
  });
  const receiverBubbles = [];
  for (let i = 0; i < 8; i++) {
    receiverBubbles.push(add(receiver, new THREE.SphereGeometry(.025, 12, 10), dropMaterial));
  }
  const hosePoints = [v(tubeX, 2.42, -.12), v(tubeX, 2.78, -.7), v(1.25, 2.83, -.7), v(1.38, 2.25, -.35), v(1.84, .45, -.08)];
  const hoseCurve = new THREE.CatmullRomCurve3(hosePoints);
  const hose = add(scene, new THREE.TubeGeometry(hoseCurve, 64, .045, 10, false), material('#889a99', .15, .32));
  const receiverTop = new THREE.Mesh(new THREE.TorusGeometry(.26, .025, 10, 40), glassEdge);
  receiverTop.position.set(1.95, 1.4, -.08);
  receiverTop.rotation.x = Math.PI / 2;
  scene.add(receiverTop);

  const resize = new ResizeObserver(() => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  });
  resize.observe(canvas);

  let disposed = false;
  function render(frame) {
    if (disposed) return false;
    const added = Boolean(frame.added);
    const phase = Math.max(0, Math.min(1, Number(frame.phase) || 0));
    const clock = Number(frame.clock) || 0;
    const response = added ? Math.max(0, Math.min(1, (phase - .18) / .82)) : 0;
    const isFlame = Boolean(frame.flame);
    const isGasSetup = Boolean(frame.gasClears);
    const reagentColor = normalizedColor(frame.reagentColor);
    const productColor = normalizedColor(frame.productColor, reagentColor);

    liquidMaterial.color.set(added && frame.fade ? reagentColor : '#cfdee2');
    liquid.scale.y = Math.max(.12, .36 + (added && frame.fade ? response * .18 : 0));
    liquid.position.y = .2 + liquid.scale.y * .5;
    meniscus.position.y = .2 + liquid.scale.y;
    const solidAmount = frame.dissolving ? 1 - response : response;
    support.visible = !isFlame;
    tube.visible = !isFlame;
    stopper.visible = Boolean(added && frame.closed && !isFlame);
    detectorPaper.visible = Boolean(added && frame.detector && response > 0);
    if (detectorPaper.visible) detectorPaper.material.color.set(normalizedColor(frame.detectorColor, '#718d58'));
    precipitate.visible = Boolean(added && frame.precipitate && !frame.sulfurSuspension && solidAmount > .025);
    precipitate.children.forEach((grain, i) => {
      const target = added && frame.precipitate ? Math.max(0, Math.min(1, solidAmount * 1.8 - i / 42)) : 0;
      grain.visible = target > .025;
      grain.scale.setScalar(Math.max(.001, target));
      grain.material.color.set(productColor);
    });
    suspension.visible = Boolean(added && frame.sulfurSuspension && response > 0);
    suspension.children.forEach((fleck, i) => {
      const age = (clock * .16 + i / suspension.children.length) % 1;
      fleck.visible = suspension.visible && age < response;
      fleck.position.y = .3 + age * .68;
      fleck.position.x = Math.sin(i * 2.3 + clock * .42) * (.05 + (i % 4) * .025);
      fleck.position.z = Math.cos(i * 1.8 + clock * .3) * (.055 + (i % 3) * .02);
    });
    const bubblesOn = added && Boolean(frame.gas);
    bubbles.forEach((bubble, i) => {
      bubble.visible = bubblesOn;
      const age = (clock * .34 + i / bubbles.length) % 1;
      bubble.position.set(Math.sin(i * 2.13 + age * 5) * .13, .24 + age * 1.35, Math.cos(i * 1.3) * .12);
      bubble.scale.setScalar(.35 + age * .75);
    });

    pipette.position.y = added && phase < .3 ? -.38 * (phase / .3) : 0;
    fallingDrop.visible = added && phase < .45;
    if (fallingDrop.visible) {
      const age = Math.min(1, phase / .45);
      fallingDrop.position.y = 2.36 - age * 1.25;
      fallingDrop.scale.setScalar(1 - age * .45);
    }
    const flameColor = normalizedColor(frame.flameColor, '#c65d42');
    flameMaterial.color.set(flameColor);
    flameMaterial.emissive.set(flameColor);
    salt.material.color.set(added && response > .1 ? flameColor : '#f2efe7');
    wireLoop.visible = isFlame;
    wireLoop.position.x = added ? .07 * Math.sin(response * Math.PI * .5) : 0;
    flame.visible = isFlame && added && response > 0;
    flame.scale.y = flame.visible ? response * (.9 + Math.sin(clock * 11) * .08) : .001;
    flame.position.y = .54 + Math.sin(clock * 13) * .035;
    flameGlow.intensity = flame.visible ? 1.25 * response : 0;
    burner.visible = isFlame;

    hose.visible = isGasSetup;
    receiver.visible = isGasSetup;
    receiverTop.visible = isGasSetup;
    const clouding = limewaterCloudiness({
      added, isGasSetup, cleared: Boolean(frame.cleared), response,
    });
    limewaterMaterial.color.copy(clearLimewaterColor).lerp(cloudyLimewaterColor, clouding);
    limewaterMaterial.opacity = .68 + clouding * .24;
    limewaterCloudParticles.forEach(({particle, index}) => {
      const drift = clock * .18 + index * 1.73;
      particle.position.set(
        Math.sin(index * 2.41 + drift) * .15,
        .23 + (index % 7) * .061 + Math.sin(drift * .7) * .012,
        Math.cos(index * 1.91 + drift * .8) * .13,
      );
      particle.visible = clouding > .035;
      particle.scale.setScalar(Math.max(.001, clouding * (.62 + index % 4 * .12)));
    });
    receiverBubbles.forEach((bubble, i) => {
      bubble.visible = added && isGasSetup && Boolean(frame.gas);
      const age = (clock * .31 + i / receiverBubbles.length) % 1;
      bubble.position.set(Math.sin(i * 2.2) * .12, .2 + age * .48, Math.cos(i) * .1);
    });

    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
    return true;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    resize.disconnect();
    scene.traverse(item => {
      item.geometry?.dispose();
      if (Array.isArray(item.material)) item.material.forEach(surface => surface.dispose());
      else item.material?.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  return { render, dispose };
}
