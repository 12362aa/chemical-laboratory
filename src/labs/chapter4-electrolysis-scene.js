import * as THREE from '../../vendor/three/build/three.module.min.js';

const vec = (x, y, z) => new THREE.Vector3(x, y, z);
const addMesh = (parent, geometry, material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};
const cable = (scene, material, points, radius = .035) => {
  const curve = new THREE.CatmullRomCurve3(points.map(point => vec(...point)));
  addMesh(scene, new THREE.TubeGeometry(curve, 64, radius, 10, false), material);
  return curve;
};

/** A qualitative, locally rendered model of the CuCl2 electrolysis apparatus. */
export function mountElectrolysisScene(canvas) {
  let renderer;
  try {
    const context = canvas.getContext('webgl2', {alpha: false, antialias: true, preserveDrawingBuffer: false});
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({canvas, context, antialias: true});
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d2dcda');
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 40);
  camera.position.set(5.7, 4.15, 8.5);
  camera.lookAt(.5, 1.12, 0);

  const standard = (color, metalness = .05, roughness = .42) =>
    new THREE.MeshStandardMaterial({color, metalness, roughness});
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#e6f9fc', roughness: .12, transmission: .87, thickness: .08,
    ior: 1.46, transparent: true, opacity: .33, side: THREE.DoubleSide, depthWrite: false,
  });
  const glassEdge = new THREE.MeshStandardMaterial({color: '#edfaff', metalness: .12, roughness: .16});
  const liquid = new THREE.MeshPhysicalMaterial({
    color: '#4a9bc0', roughness: .23, transparent: true, opacity: .58,
    clearcoat: .95, side: THREE.DoubleSide, depthWrite: false,
  });
  const graphite = standard('#343a40', .24, .55);
  const copper = standard('#be7446', .68, .3);
  const steel = standard('#aeb9bb', .78, .28);
  const darkSteel = standard('#38484c', .7, .33);
  const benchMaterial = standard('#667674', .04, .78);
  const wallMaterial = standard('#d9e2df', .02, .9);
  const positiveWire = standard('#a83e34', .13, .38);
  const negativeWire = standard('#282f34', .14, .34);
  const particleMaterials = [
    new THREE.MeshStandardMaterial({color: '#76b7dc', roughness: .3, metalness: .04}),
    new THREE.MeshStandardMaterial({color: '#9d84bb', roughness: .32, metalness: .03}),
  ];
  const gasMaterial = new THREE.MeshPhysicalMaterial({
    color: '#f4f6e9', transparent: true, opacity: .72, roughness: .12,
    clearcoat: 1, depthWrite: false,
  });

  const wall = addMesh(scene, new THREE.BoxGeometry(16, 7, .12), wallMaterial, 0, 3.1, -2.8);
  wall.receiveShadow = true;
  for (let x = -6; x <= 6; x += 1.35) {
    addMesh(scene, new THREE.BoxGeometry(.014, 6.6, .012), standard('#becbc8', 0, .9), x, 3.1, -2.72);
  }
  const tabletop = addMesh(scene, new THREE.BoxGeometry(12, .2, 8), benchMaterial, 0, -.11, 0);
  tabletop.receiveShadow = true;

  const key = new THREE.DirectionalLight('#fff0d7', 3.4);
  key.position.set(-3.7, 6.2, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(768, 768);
  Object.assign(key.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5});
  const fill = new THREE.HemisphereLight('#edf7ff', '#53635e', 1.8);
  scene.add(key, fill);

  // Open glass cell, with a low meniscus and visible rim highlights.
  const vessel = addMesh(scene, new THREE.CylinderGeometry(1.34, 1.22, 1.94, 64, 1, true), glass, -.48, 1.05, 0);
  vessel.castShadow = true;
  addMesh(scene, new THREE.CylinderGeometry(1.22, 1.22, .055, 64), glassEdge, -.48, .09, 0);
  const rim = addMesh(scene, new THREE.TorusGeometry(1.34, .047, 12, 72), glassEdge, -.48, 2.02, 0);
  rim.rotation.x = Math.PI / 2;
  const baseRim = addMesh(scene, new THREE.TorusGeometry(1.24, .022, 8, 72), glassEdge, -.48, .16, 0);
  baseRim.rotation.x = Math.PI / 2;
  addMesh(scene, new THREE.CylinderGeometry(1.19, 1.08, 1.05, 64, 1, true), liquid, -.48, .69, 0);
  addMesh(scene, new THREE.CylinderGeometry(1.08, 1.08, .035, 64), liquid, -.48, .18, 0);
  // A narrow white arc catches light on the front of the glass.
  const glassHighlight = addMesh(scene, new THREE.BoxGeometry(.035, 1.48, .018), glassEdge, -1.68, .98, .87);
  glassHighlight.material.transparent = true;
  glassHighlight.material.opacity = .65;

  // A pair of graphite electrodes hangs independently into the solution.
  const electrodeY = 1.25;
  const electrodeHeight = 1.64;
  const anodeX = -.91;
  const cathodeX = -.05;
  for (const x of [anodeX, cathodeX]) {
    addMesh(scene, new THREE.BoxGeometry(.17, electrodeHeight, .42), graphite, x, electrodeY, .12).castShadow = true;
    addMesh(scene, new THREE.BoxGeometry(.205, .09, .47), steel, x, 2.13, .12).castShadow = true;
    // Individual support clamps make the immersed plates read as held apparatus.
    addMesh(scene, new THREE.BoxGeometry(.23, .06, .16), darkSteel, x, 2.22, -.17);
  }

  // Red positive lead reaches the anode; black negative lead reaches the cathode.
  const supply = addMesh(scene, new THREE.BoxGeometry(1.35, .76, .92), steel, 2.28, .38, -.25);
  supply.castShadow = true;
  addMesh(scene, new THREE.BoxGeometry(1.16, .18, .035), darkSteel, 2.28, .55, .22);
  addMesh(scene, new THREE.BoxGeometry(.41, .2, .025), standard('#a8d2c1', .06, .22), 2.28, .55, .245);
  for (const [x, material] of [[1.92, positiveWire], [2.63, negativeWire]]) {
    addMesh(scene, new THREE.CylinderGeometry(.075, .075, .09, 24), material, x, .76, .14);
    addMesh(scene, new THREE.SphereGeometry(.09, 20, 12), material, x, .82, .14);
  }
  const positivePath = cable(scene, positiveWire, [[1.92,.83,.14],[1.5,1.14,.22],[1.0,2.48,.38],[-.9,2.48,.38],[anodeX,2.225,.12]], .035);
  const negativePath = cable(scene, negativeWire, [[2.63,.83,.14],[2.38,1.2,.28],[1.8,2.54,.42],[-.04,2.54,.42],[cathodeX,2.225,.12]], .035);
  // Terminal rings sit on the electrode tops so each lead has a visible endpoint.
  for (const x of [anodeX, cathodeX]) {
    addMesh(scene, new THREE.CylinderGeometry(.13, .13, .035, 24), steel, x, 2.205, .12);
    addMesh(scene, new THREE.CylinderGeometry(.05, .05, .095, 18), x === anodeX ? positiveWire : negativeWire, x, 2.26, .12);
  }

  // Small solution labels are part of the apparatus, not values inferred from color.
  const tagMaterial = standard('#edf1ea', .02, .57);
  const tag = addMesh(scene, new THREE.BoxGeometry(.82, .36, .045), tagMaterial, .57, 1.15, .45);
  tag.rotation.y = -.12;
  const makeTextPlate = (lines, width, height, x, y, z) => {
    const source = document.createElement('canvas');
    source.width = 768;
    source.height = 256;
    const context = source.getContext('2d');
    context.fillStyle = '#edf1ea';
    context.fillRect(0, 0, source.width, source.height);
    context.strokeStyle = '#81928c';
    context.lineWidth = 5;
    context.strokeRect(3, 3, source.width - 6, source.height - 6);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.direction = 'ltr';
    context.font = '700 78px Arial, sans-serif';
    context.fillStyle = '#283c45';
    context.fillText(lines[0], source.width / 2, 86, source.width - 48);
    context.direction = 'rtl';
    context.font = '700 58px Arial, sans-serif';
    context.fillText(lines[1], source.width / 2, 194, source.width - 48);
    const texture = new THREE.CanvasTexture(source);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, depthTest: false, transparent: true, toneMapped: false,
    }));
    sprite.name = `apparatus-label-${lines[0]}`;
    sprite.renderOrder = 20;
    sprite.position.set(x, y, z);
    sprite.scale.set(width, height, 1);
    scene.add(sprite);
    return sprite;
  };
  const solutionLabel = makeTextPlate(['CuCl₂ (aq)', 'محلول مائي'], .96, .39, .57, 1.15, .52);
  const chlorineLabel = makeTextPlate(['Cl₂', 'غاز عند الأنود'], .94, .36, -1.58, 2.3, .72);

  addMesh(scene, new THREE.BoxGeometry(.12, .24, .055), darkSteel, 2.72, .39, .27);
  const switchHandle = addMesh(scene, new THREE.CylinderGeometry(.027, .035, .24, 16), steel, 2.72, .41, .31);
  switchHandle.rotation.z = -.42;
  const indicatorMaterial = new THREE.MeshStandardMaterial({color: '#52645b', emissive: '#18201c', emissiveIntensity: .35, roughness: .24});
  const indicator = addMesh(scene, new THREE.SphereGeometry(.048, 20, 14), indicatorMaterial, 1.93, .55, .28);
  const electronMaterial = new THREE.MeshStandardMaterial({color: '#e7c76f', emissive: '#92752e', emissiveIntensity: .45, roughness: .3});
  const electrons = Array.from({length: 6}, () => addMesh(scene, new THREE.SphereGeometry(.035, 14, 10), electronMaterial));

  const ions = [];
  for (let i = 0; i < 18; i++) {
    const positive = i % 2 === 0;
    const mesh = addMesh(scene, new THREE.SphereGeometry(positive ? .052 : .045, 16, 12), particleMaterials[positive ? 0 : 1]);
    ions.push({mesh, positive, index: i});
  }
  const bubbles = [];
  for (let i = 0; i < 10; i++) {
    const bubble = addMesh(scene, new THREE.SphereGeometry(.066 + (i % 3) * .012, 18, 12), gasMaterial);
    bubbles.push({mesh: bubble, index: i});
  }
  const deposit = addMesh(scene, new THREE.BoxGeometry(.026, electrodeHeight * .72, .39), copper, cathodeX - .1, 1.15, .34);
  deposit.castShadow = true;

  // Keep the last state so a resize while the experiment is paused does not
  // leave the WebGL drawing buffer cleared. `renderer.setSize` clears the
  // buffer; rendering only from the animation loop would otherwise wait for
  // motion to resume and show a black canvas on narrow screens.
  let lastState = null, alive = true, lost = false;
  const onLost = event => {
    event?.preventDefault();
    if (!alive || lost) return;
    lost = true;
    canvas.dispatchEvent(new Event('electrolysis-render-unavailable'));
  };
  canvas.addEventListener('webglcontextlost', onLost);
  const resize = () => {
    if (!renderer || !alive || lost) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (lastState) render(lastState);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function render(state) {
    if (!renderer || !alive || lost) return false;
    if (renderer.getContext().isContextLost()) { onLost(); return false; }
    lastState = state;
    const active = Boolean(state.active && state.closed && state.progress < 1);
    const progress = Math.max(0, Math.min(1, Number(state.progress) || 0));
    // Use the same passed charge as the numeric Faraday reading. 19300 C is
    // the maximum selectable charge, used only to scale this enlarged layer.
    const chargeFraction = Math.max(0, Math.min(1, (Number(state.charge) || 0) * progress / 19300));
    canvas.dataset.chargeFraction = chargeFraction.toFixed(6);
    deposit.scale.x = .5 + chargeFraction * 3.4;
    deposit.visible = chargeFraction > 0;
    deposit.position.x = cathodeX - .11 - .026 * deposit.scale.x;
    for (const {mesh, positive, index} of ions) {
      const lane = index % 6;
      const baseY = .46 + Math.floor(index / 6) * .36;
      const movement = active ? ((state.phase * .22 + index * .113) % 1) * .42 : 0;
      const direction = positive ? 1 : -1;
      mesh.position.set(
        -.48 + (lane - 2.5) * .21 + direction * movement,
        baseY + Math.sin((state.phase * .8 + index) * 2) * (active ? .025 : 0),
        .37 + (index % 3) * .12,
      );
      mesh.visible = true;
    }
    for (const {mesh, index} of bubbles) {
      const rise = active ? (state.phase * .34 + index / bubbles.length) % 1 : 0;
      mesh.position.set(anodeX + Math.sin(index * 5.2) * .075, .38 + rise * 1.46, .31 + Math.cos(index * 3.4) * .075);
      mesh.visible = active;
      const size = .72 + Math.sin(rise * Math.PI) * .3;
      mesh.scale.setScalar(size);
    }
    // Electrons travel from the negative source terminal to the cathode and
    // from the anode back to the positive terminal; the dots are symbolic.
    for (let i = 0; i < electrons.length; i++) {
      const fraction = active ? (state.phase * .19 + i / electrons.length) % 1 : 0;
      const path = i % 2 === 0 ? negativePath : positivePath;
      const t = i % 2 === 0 ? fraction : 1 - fraction;
      electrons[i].position.copy(path.getPointAt(t));
      electrons[i].visible = active;
    }
    // The panel switch and indicator show whether the external circuit is closed.
    switchHandle.rotation.z = state.closed ? -.42 : .42;
    indicatorMaterial.emissive.set(state.closed ? '#4cd78a' : '#18201c');
    indicatorMaterial.color.set(state.closed ? '#b5ffe0' : '#52645b');
    renderer.render(scene, camera);
    return true;
  }

  function dispose() {
    if (!alive) return;
    alive = false;
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost', onLost);
    scene.traverse(object => {
      object.geometry?.dispose?.();
      const disposeMaterial = material => {
        material.map?.dispose?.();
        material.dispose?.();
      };
      if (Array.isArray(object.material)) object.material.forEach(disposeMaterial);
      else if (object.material) disposeMaterial(object.material);
    });
    renderer.dispose();
    renderer = null;
  }
  render({active: false, closed: false, progress: 0, phase: 0});
  return {render, dispose};
}
