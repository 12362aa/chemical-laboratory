import * as THREE from '../../vendor/three/build/three.module.min.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const mesh = (scene, geometry, material, x = 0, y = 0, z = 0) => {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  scene.add(item);
  return item;
};
const tube = (scene, points, radius, material, segments = 72) => {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => v(x, y, z)));
  mesh(scene, new THREE.TubeGeometry(curve, segments, radius, 12, false), material);
  return curve;
};

/**
 * A teaching-only fraction of the inverted collector shown as water displaced.
 * It is deliberately dimensionless: the source provides no calibrated gas volume.
 */
export function methaneDisplacement(progress, amount) {
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  const n = Number.isFinite(amount) ? Math.max(0, Math.min(1, amount)) : 0;
  return p * n;
}

export function mountMethaneBench(canvas) {
  const context = canvas.getContext('webgl2', {alpha: false, antialias: true, preserveDrawingBuffer: false});
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({canvas, context, antialias: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#677578');
  const camera = new THREE.OrthographicCamera(-3.35, 3.35, 2.58, -2.58, .1, 30);
  camera.position.set(3.4, 3.15, 8.8);
  camera.lookAt(.12, 1.27, 0);

  const standard = (color, metalness = .05, roughness = .4) =>
    new THREE.MeshStandardMaterial({color, metalness, roughness});
  const steel = standard('#aeb9bb', .78, .27);
  const darkSteel = standard('#39494e', .72, .3);
  const bench = standard('#47595a', .05, .76);
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#e6fbff', roughness: .1, transmission: .94, thickness: .035,
    ior: 1.46, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.1,
  });
  const glassEdge = new THREE.MeshPhysicalMaterial({
    color: '#b8e0e5', roughness: .18, transparent: true, opacity: .78, depthWrite: false,
  });
  const liquid = new THREE.MeshPhysicalMaterial({
    color: '#70b7d0', roughness: .22, metalness: .02, transparent: true,
    opacity: .38, clearcoat: .95, depthWrite: false, side: THREE.DoubleSide,
  });
  const gasMaterial = new THREE.MeshPhysicalMaterial({
    color: '#f5fdff', transparent: true, roughness: .12, metalness: .06,
    opacity: .78, clearcoat: 1, depthWrite: false,
  });
  const flameMaterial = new THREE.MeshStandardMaterial({
    color: '#79c7ed', emissive: '#3e9de2', emissiveIntensity: .8,
    transparent: true, opacity: .82, roughness: .24,
  });
  const burnerGlow = new THREE.PointLight('#58a9ed', 0, 2.5, 2);
  burnerGlow.position.set(-1.13, .78, .18);
  scene.add(burnerGlow);

  const wall = mesh(scene, new THREE.BoxGeometry(20, 8, .12), standard('#536668', 0, .87), 0, 3.2, -2.6);
  wall.receiveShadow = true;
  const slab = mesh(scene, new THREE.BoxGeometry(20, .22, 8), bench, 0, -.12, 0);
  slab.receiveShadow = true;
  mesh(scene, new THREE.BoxGeometry(1.7, .038, 1.45), standard('#bdc4c2', .3, .48), -.62, .04, 0);

  const key = new THREE.DirectionalLight('#fff0d6', 3.1);
  key.position.set(-3.8, 6.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5});
  const fill = new THREE.HemisphereLight('#dfedff', '#526766', 1.75);
  scene.add(key, fill);

  // Ring stand, clamp and burner anchor the heated tube as laboratory equipment.
  mesh(scene, new THREE.CylinderGeometry(.52, .58, .13, 48), darkSteel, -2.08, .03, -.3).castShadow = true;
  mesh(scene, new THREE.CylinderGeometry(.12, .16, .76, 32), steel, -2.08, .46, -.3).castShadow = true;
  mesh(scene, new THREE.CylinderGeometry(.37, .08, .14, 32), darkSteel, -1.17, .39, .1).castShadow = true;
  mesh(scene, new THREE.ConeGeometry(.105, .46, 24, 1, true), flameMaterial, -1.17, .72, .1);
  const flameTip = mesh(scene, new THREE.ConeGeometry(.052, .28, 20, 1, true), standard('#d5eeff', 0, .22), -1.17, .93, .1);

  // Horizontal hard-glass test tube: closed end over heat, stopper at the mouth.
  const testTube = new THREE.Group();
  testTube.position.set(-.62, 1.4, .04);
  testTube.rotation.z = -1.42;
  scene.add(testTube);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.205, .19, 1.7, 40, 1, true), glass);
  testTube.add(body);
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(.19, 32, 18), glass);
  bottom.scale.y = .62;
  bottom.position.y = -.79;
  testTube.add(bottom);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.202, .023, 10, 40), glassEdge);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = .84;
  testTube.add(lip);
  const stopper = mesh(testTube, new THREE.CylinderGeometry(.12, .145, .15, 28), standard('#343437', 0, .7), 0, .81, 0);
  // Pale, granular dry charge (its particles are illustrative, not measured).
  const chargeMaterial = standard('#b9a78e', .02, .85);
  for (let i = 0; i < 23; i++) {
    const x = ((i * 37) % 17) / 100 - .08;
    const y = -.43 + ((i * 19) % 39) / 100;
    const z = ((i * 13) % 15) / 100 - .07;
    const grain = mesh(testTube, new THREE.IcosahedronGeometry(.026 + (i % 3) * .008, 1), chargeMaterial, x, y, z);
    grain.scale.set(1.2, .7, .8);
  }
  // Clamp jaws cradle the tube; no extra vessel or thermal measurement is implied.
  mesh(scene, new THREE.BoxGeometry(.48, .12, .15), darkSteel, -.52, 1.6, -.12);
  mesh(scene, new THREE.BoxGeometry(.13, .48, .13), steel, -.3, 1.71, -.12);
  tube(scene, [[-.31,1.94,-.12],[-.02,2.1,-.12],[.16,2.02,-.12]], .035, steel, 28);

  // Trough and inverted gas jar, partly immersed in water.
  const basin = mesh(scene, new THREE.BoxGeometry(2.55, .67, 1.35), glassEdge, 1.18, .55, .03);
  basin.material = new THREE.MeshPhysicalMaterial({color:'#d8f0f2',roughness:.17,transmission:.68,thickness:.035,side:THREE.DoubleSide,transparent:true,opacity:.32,depthWrite:false});
  const basinWater = mesh(scene, new THREE.BoxGeometry(2.4, .42, 1.22), liquid, 1.18, .49, .04);
  const waterSurface = mesh(scene, new THREE.PlaneGeometry(2.36, 1.18), new THREE.MeshPhysicalMaterial({color:'#81c5d9',roughness:.16,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide}), 1.18, .72, .04);
  waterSurface.rotation.x = -Math.PI / 2;
  const jarX = 1.88, jarZ = .08, jarBottom = .62, jarTop = 2.42;
  const jar = new THREE.Group();
  jar.position.set(jarX, jarBottom, jarZ);
  scene.add(jar);
  const jarBody = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, jarTop - jarBottom, 40, 1, true), glass);
  jarBody.position.y = (jarTop - jarBottom) / 2;
  jar.add(jarBody);
  const closedTop = new THREE.Mesh(new THREE.SphereGeometry(.34, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glass);
  closedTop.position.y = jarTop - jarBottom;
  jar.add(closedTop);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.34, .022, 10, 48), glassEdge);
  rim.rotation.x = Math.PI / 2;
  jar.add(rim);

  const internalWater = mesh(scene, new THREE.CylinderGeometry(.315, .315, 1, 40), liquid, jarX, jarTop - jarBottom / 2, jarZ);
  internalWater.userData.baseY = jarBottom;
  const interfaceRing = new THREE.Mesh(new THREE.TorusGeometry(.318, .014, 8, 40), new THREE.MeshBasicMaterial({color:'#b8e7f0',transparent:true,opacity:.85}));
  interfaceRing.rotation.x = Math.PI / 2;
  scene.add(interfaceRing);

  const gasPath = tube(scene, [
    [-.04,1.59,.04],[.22,1.59,.04],[.45,1.56,.04],[.5,1.3,.04],
    [.5,.58,.35],[1.05,.58,.35],[1.48,.58,.2],[1.66,.61,.1],
  ], .046, glassEdge, 96);
  const pathGlow = tube(scene, [
    [-.04,1.59,.045],[.22,1.59,.045],[.45,1.56,.045],[.5,1.3,.045],
    [.5,.58,.355],[1.05,.58,.355],[1.48,.58,.205],[1.66,.61,.105],
  ], .013, new THREE.MeshBasicMaterial({color:'#e8fbff',transparent:true,opacity:.55}), 96);
  pathGlow.renderOrder = 2;

  const gasParticles = Array.from({length: 17}, (_, i) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.025 + (i % 4) * .006, 16, 10), gasMaterial);
    bead.castShadow = true;
    scene.add(bead);
    return bead;
  });
  const inJarBubbles = Array.from({length: 7}, (_, i) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.022 + (i % 3) * .008, 16, 10), gasMaterial);
    scene.add(bead);
    return bead;
  });

  let lastFrame;
  let lost = false;
  const onLost = event => { event.preventDefault(); lost = true; canvas.dispatchEvent(new Event('methane-render-unavailable')); };
  canvas.addEventListener('webglcontextlost', onLost);
  const size = new ResizeObserver(() => { if (lastFrame) render(lastFrame); });
  size.observe(canvas);

  function render(frame) {
    if (lost) return false;
    lastFrame = frame;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return true;
    const ratio = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      renderer.setSize(width, height, false);
      const halfHeight = width < 700 ? 3.25 : 2.55;
      const halfWidth = halfHeight * width / height;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.updateProjectionMatrix();
    }
    const time = Number.isFinite(frame.time) ? frame.time : 0;
    const progress = Number.isFinite(frame.progress) ? THREE.MathUtils.clamp(frame.progress, 0, 1) : 0;
    const displacement = methaneDisplacement(progress, frame.amount);
    const heating = Boolean(frame.active);
    flameMaterial.opacity = heating ? .68 + .1 * Math.sin(time * 5.3) : .015;
    flameMaterial.emissiveIntensity = heating ? .8 + .23 * Math.sin(time * 7) : 0;
    flameTip.visible = heating;
    flameTip.scale.y = heating ? .75 + .18 * Math.sin(time * 5.6) : .01;
    burnerGlow.intensity = heating ? .65 + .18 * Math.sin(time * 5.4) : 0;
    burnerGlow.position.y = .66 + .12 * Math.sin(time * 6);
    // Gas displacement is marked as symbolic; no mL scale is derived from the book.
    const insideLevel = THREE.MathUtils.lerp(jarTop - .12, jarBottom + .04, displacement);
    const insideHeight = Math.max(.045, insideLevel - jarBottom);
    internalWater.scale.y = insideHeight;
    internalWater.position.y = jarBottom + insideHeight / 2;
    interfaceRing.position.y = insideLevel;
    const visibleCount = Math.ceil(displacement * gasParticles.length);
    for (const [i, bead] of gasParticles.entries()) {
      const phase = (time * .13 + i / gasParticles.length) % 1;
      const visible = heating && progress > .015 && i < Math.max(1, visibleCount);
      bead.visible = visible;
      if (!visible) continue;
      bead.position.copy(gasPath.getPointAt(phase));
    }
    for (const [i, bead] of inJarBubbles.entries()) {
      const phase = (time * .1 + i / inJarBubbles.length) % 1;
      bead.visible = heating && displacement > .06 && phase < displacement;
      if (!bead.visible) continue;
      bead.position.set(jarX + .12 * Math.sin(i * 2.4 + time), jarBottom + .08 + phase * Math.max(.2, insideLevel - jarBottom), jarZ + .13 * Math.cos(i * 2.1));
    }
    canvas.dataset.heating = String(heating);
    canvas.dataset.displacement = displacement.toFixed(3);
    canvas.dataset.interface = insideLevel.toFixed(3);
    canvas.dataset.time = time.toFixed(3);
    renderer.render(scene, camera);
    return true;
  }

  function dispose() {
    size.disconnect();
    canvas.removeEventListener('webglcontextlost', onLost);
    const geometries = new Set(), materials = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) materials.add(object.material);
    });
    geometries.forEach(item => item.dispose());
    materials.forEach(item => item.dispose());
    renderer.dispose();
    if (!lost) renderer.forceContextLoss();
  }
  return {render, dispose};
}
