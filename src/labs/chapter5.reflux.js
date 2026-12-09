import * as THREE from '../../vendor/three/build/three.module.min.js';

const axisX = .14;
const axisZ = .12;
const liquidY = .94;
const jacketBottom = 2.18;
const jacketTop = 4.23;

const steelMaterial = color => new THREE.MeshStandardMaterial({color, metalness: .78, roughness: .31});
const matte = color => new THREE.MeshStandardMaterial({color, roughness: .69});
const position = (x, y, z) => new THREE.Vector3(x, y, z);
const part = (parent, geo, material, x, y, z) => {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};
const block = (parent, material, x, y, z, w, h, d) =>
  part(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
const glassProfile = (parent, material, profile, x = axisX, z = axisZ) =>
  part(parent, new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 56), material, x, 0, z);
const collar = (parent, material, x, y, z, radius, wall) => {
  const rim = part(parent, new THREE.TorusGeometry(radius, wall, 10, 48), material, x, y, z);
  rim.rotation.x = Math.PI / 2;
  return rim;
};
const through = (parent, material, coordinates, radius) => {
  const points = coordinates.map(v => position(...v));
  const line = points.length === 2 ? new THREE.LineCurve3(...points) : new THREE.CatmullRomCurve3(points);
  part(parent, new THREE.TubeGeometry(line, points.length * 8, radius, 14, false), material, 0, 0, 0);
  return line;
};

function studio(scene, renderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color('#6d7e7c');
  const panel = new THREE.MeshBasicMaterial({color: '#fcfdf5'});
  const blue = new THREE.MeshBasicMaterial({color: '#a9cfdf'});
  block(env, panel, -2.7, 2.4, 3.2, 1.25, 5.7, .05);
  block(env, blue, 2.6, 2.2, 2.5, .7, 4.8, .05);
  block(env, panel, 0, 5.9, 0, 5.3, .06, 3.4);
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(env, .065);
  env.traverse(object => object.geometry?.dispose());
  panel.dispose();
  blue.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.background = new THREE.Color('#5a696c');

  const rearWall = matte('#536568');
  const seam = matte('#49585b');
  block(scene, rearWall, 0, 3, -2.3, 28, 8, .1);
  for (let x = -6; x <= 6; x += 1.3) block(scene, seam, x, 3, -2.24, .013, 8, .009);
  for (let y = .18; y < 6; y += 1.3) block(scene, seam, 0, y, -2.24, 28, .013, .009);

  const worktop = block(scene, matte('#66716e'), 0, -.113, 0, 25, .22, 14);
  worktop.receiveShadow = true;
  const key = new THREE.DirectionalLight('#fff1d9', 3.1);
  key.position.set(-3.8, 6.4, 3.8);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4});
  key.shadow.normalBias = .018;
  const fill = new THREE.HemisphereLight('#dbedfd', '#627574', 1.65);
  scene.add(key, fill);
  return environment;
}

function heatingBench(scene, steel, darkSteel, polymer, lamp) {
  const standX = -1.04;
  block(scene, darkSteel, standX, .064, -.42, 1.13, .127, 1.2).castShadow = true;
  block(scene, steel, standX, .13, -.42, 1.11, .024, 1.18);
  through(scene, steel, [[standX, .14, -.61], [standX, 4.43, -.61]], .048);
  for (const y of [1.84, 3.36]) {
    block(scene, darkSteel, standX, y, -.61, .24, .19, .23);
    through(scene, steel, [[standX, y, -.61], [-.49, y, -.6], [-.18, y, -.25], [axisX, y, axisZ-.16]], .04);
    through(scene, steel, [[standX-.17, y, -.54], [standX-.32, y, -.47]], .022);
    part(scene, new THREE.SphereGeometry(.042, 18, 10), polymer, standX-.33, y, -.46);
    collar(scene, polymer, axisX, y, axisZ, y > 2 ? .215 : .146, .035);
  }
  block(scene, darkSteel, axisX, .163, axisZ, 1.66, .28, 1.32).castShadow = true;
  block(scene, steel, axisX, .315, axisZ, 1.53, .05, 1.25);
  block(scene, polymer, axisX-.24, .168, axisZ+.668, .59, .155, .02);
  const knob = part(scene, new THREE.CylinderGeometry(.072, .083, .075, 24), darkSteel, axisX+.5, .163, axisZ+.69);
  knob.rotation.x = Math.PI / 2;
  block(scene, steel, axisX+.501, .194, axisZ+.733, .013, .046, .008);
  part(scene, new THREE.SphereGeometry(.023, 18, 12), lamp, axisX-.438, .162, axisZ+.69);
  for (const x of [axisX-.58, axisX+.58]) {
    part(scene, new THREE.CylinderGeometry(.12, .114, .056, 18), polymer, x, .033, axisZ+.42);
  }
}

function glassware(scene, glass, edge, bath, mixture) {
  glassProfile(scene, glass, [
    [0,.34],[.50,.34],[.674,.357],[.714,.41],[.742,1.12],[.756,1.16],
    [.752,1.198],[.709,1.198],[.695,1.16],[.674,.438],[.646,.393],[0,.393]
  ]);
  collar(scene, edge, axisX, 1.183, axisZ, .732, .018);
  glassProfile(scene, bath, [
    [0,.398],[.646,.398],[.68,.432],[.695,1.049],[.666,1.041],[0,1.041]
  ]);

  glassProfile(scene, glass, [
    [0,.438],[.18,.451],[.36,.556],[.479,.723],[.493,.933],[.451,1.126],
    [.335,1.284],[.171,1.382],[.121,1.47],[.118,1.926],[.146,1.954],
    [.146,1.981],[.095,1.981],[.096,1.47],[.147,1.37],[.317,1.263],
    [.425,1.115],[.472,.931],[.456,.734],[.345,.575],[.17,.474],[0,.465]
  ]);
  glassProfile(scene, mixture, [
    [0,.467],[.162,.479],[.341,.579],[.451,.736],[.472,liquidY],[.442,liquidY-.009],[0,liquidY-.009]
  ]);
  collar(scene, edge, axisX, 1.967, axisZ, .13, .018);
  glassProfile(scene, glass, [
    [.103,1.902],[.108,2.12],[.108,4.37],[.122,4.393],[.122,4.431],
    [.084,4.431],[.084,2.12],[.083,1.902]
  ]);
  collar(scene, edge, axisX, 4.414, axisZ, .108, .014);
  for (const y of [2.09, 2.157]) collar(scene, edge, axisX, y, axisZ, .111, .006);
  glassProfile(scene, glass, [
    [.11,2.16],[.164,2.202],[.221,2.268],[.221,4.152],[.164,4.207],
    [.108,4.237],[.108,4.214],[.147,4.186],[.199,4.139],[.199,2.28],[.146,2.221],[.11,2.186]
  ]);
}

function coolCircuit(scene, glass, coolant, hose, steel) {
  const inlet = [
    [axisX+.198,2.47,axisZ], [.61,2.39,.15], [.9,2.43,.16],
    [1.19,2.25,.29], [1.63,1.76,.44], [2.28,1.68,.49]
  ];
  const outlet = [
    [axisX-.198,3.96,axisZ], [-.34,3.99,.15], [-.58,4.12,.28],
    [-.96,4.25,.48], [-1.5,4.16,.61], [-2.29,3.88,.65]
  ];
  const joints = [inlet, outlet];
  for (const points of joints) {
    through(scene, glass, points.slice(0, 3), .048);
    through(scene, hose, points.slice(2), .069);
    const [x, y, z] = points[2];
    const clip = collar(scene, steel, x, y, z, .067, .009);
    clip.rotation.set(0, Math.PI / 2, 0);
  }
  const coolantJacket = glassProfile(scene, coolant, [
    [.114,jacketBottom+.04],[.149,jacketBottom+.064],[.199,jacketBottom+.104],
    [.199,jacketTop-.105],[.15,jacketTop-.056],[.114,jacketTop-.025],
    [.113,jacketTop-.039],[.113,jacketBottom+.052],[.114,jacketBottom+.04]
  ]);
  const line = new THREE.CatmullRomCurve3([
    ...inlet.toReversed().map(v => position(...v)),
    position(axisX+.15, 2.61, axisZ+.041),
    position(axisX+.07, 3.06, axisZ+.138),
    position(axisX-.06, 3.64, axisZ+.145),
    ...outlet.map(v => position(...v))
  ]);
  return {line, coolantJacket};
}

function vaporTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  const haze = context.createRadialGradient(32, 32, 0, 32, 32, 31);
  haze.addColorStop(0, '#f4fbff');
  haze.addColorStop(.45, '#d6ecfaa8');
  haze.addColorStop(1, '#d6ecfa00');
  context.fillStyle = haze;
  context.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function mountRefluxBench(canvas) {
  const context = canvas.getContext('webgl2', {alpha: false, antialias: true, preserveDrawingBuffer: false});
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({canvas, context, antialias: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.65, 2.65, 2.45, -2.45, .1, 40);
  camera.position.set(1.86, 3.92, 10.5);
  camera.lookAt(-.053, 2.28, 0);

  const environment = studio(scene, renderer);
  const steel = steelMaterial('#b1babe');
  const darkSteel = steelMaterial('#566065');
  const polymer = matte('#242d33');
  const lamp = new THREE.MeshStandardMaterial({color: '#593536', emissive: '#e3673d'});
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ecfbfa', roughness: .13, transmission: .98, thickness: .041,
    ior: 1.46, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.33,
  });
  const edge = new THREE.MeshPhysicalMaterial({color: '#bae5e6', transparent: true, opacity: .63, depthWrite: false, roughness: .21});
  const solution = new THREE.MeshPhysicalMaterial({
    color: '#c2d7da', metalness: .05, roughness: .22, transparent: true, opacity: .73,
    clearcoat: .95, depthWrite: false,
  });
  const bath = new THREE.MeshPhysicalMaterial({
    color: '#9bd1df', transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false,
  });
  const coolingWater = new THREE.MeshPhysicalMaterial({
    color: '#74bdd1', transparent: true, opacity: .29, roughness: .41, side: THREE.DoubleSide, depthWrite: false,
  });
  const hose = new THREE.MeshPhysicalMaterial({color: '#36758e', roughness: .38, transparent: true, opacity: .74});
  heatingBench(scene, steel, darkSteel, polymer, lamp);
  glassware(scene, glass, edge, bath, solution);
  const coolant = coolCircuit(scene, glass, coolingWater, hose, steel);

  const sphere = new THREE.SphereGeometry(1, 18, 10);
  const bubbleMaterial = new THREE.MeshPhysicalMaterial({color: '#f4fbff', transparent: true, roughness: .15, opacity: .63, depthWrite: false});
  const liquidDrop = new THREE.MeshPhysicalMaterial({
    color: '#d9f0f3', transparent: true, roughness: .14, metalness: .14, clearcoat: 1, opacity: .91, depthWrite: false,
  });
  const coolingTracer = new THREE.MeshBasicMaterial({color: '#95e4ff', transparent: true, opacity: .83, depthWrite: false});
  const vaporMap = vaporTexture();
  const vaporMotes = Array.from({length: 13}, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: vaporMap, transparent: true, depthWrite: false}));
    scene.add(sprite);
    return sprite;
  });
  const bubbles = Array.from({length: 16}, () => part(scene, sphere, bubbleMaterial, 0, 0, 0));
  const coolantTracers = Array.from({length: 19}, () => part(scene, sphere, coolingTracer, 0, 0, 0));
  const condensate = Array.from({length: 7}, () => part(scene, sphere, liquidDrop, 0, 0, 0));
  const ripples = Array.from({length: 3}, () => {
    const material = new THREE.MeshBasicMaterial({color: '#ecffff', transparent: true, depthWrite: false});
    return collar(scene, material, axisX, liquidY+.012, axisZ, 1, .025);
  });

  let lastFrame;
  let lost = false;
  const contextLost = event => {
    event.preventDefault();
    lost = true;
    canvas.dispatchEvent(new Event('reflux-render-unavailable'));
  };
  canvas.addEventListener('webglcontextlost', contextLost);
  const size = new ResizeObserver(() => { if (lastFrame) render(lastFrame); });
  size.observe(canvas);

  function render(frame) {
    if (lost) return false;
    lastFrame = frame;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return true;
    const ratio = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(width*ratio) || canvas.height !== Math.floor(height*ratio)) {
      renderer.setSize(width, height, false);
      const halfWidth = Math.max(2.33, 2.45 * width / height);
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.updateProjectionMatrix();
    }

    const {heating, boiling, cooling, condensing, time, color} = frame;
    lamp.emissiveIntensity = heating ? 1.9 : .03;
    solution.color.set(color);
    coolant.coolantJacket.visible = cooling;
    for (const [i, bead] of coolantTracers.entries()) {
      bead.visible = cooling;
      if (!bead.visible) continue;
      const t = (time*.42+i/coolantTracers.length)%1;
      bead.position.copy(coolant.line.getPointAt(t));
      bead.scale.setScalar(.027 + .008*(i%3));
    }
    for (const [i, bead] of bubbles.entries()) {
      const phase = (time*(.72 + (i%4)*.16)+i*.431)%1;
      bead.visible = boiling && phase < .96;
      if (!bead.visible) continue;
      const a = i*2.399, dist = .07 + (i%6)*.048;
      bead.position.set(axisX+dist*Math.cos(a)+.023*Math.sin(time*4+i), .56+phase*.37,
        axisZ+dist*Math.sin(a));
      bead.scale.setScalar(.019 + (i%4)*.008 + .018*phase);
    }
    for (const [i, sprite] of vaporMotes.entries()) {
      const phase = (time*.51+i/vaporMotes.length)%1;
      const top = cooling ? 3.77 : 4.58;
      const y = liquidY+(top-liquidY)*phase;
      sprite.visible = boiling;
      if (!sprite.visible) continue;
      sprite.position.set(axisX + (y<1.37?.095:.024)*Math.sin(time*1.8+i*1.7), y, axisZ+.02);
      sprite.scale.set(y<1.37?.3:.142, .24, 1);
      sprite.material.opacity = Math.min(phase*7, (1-phase)*5, 1)*.66;
    }
    for (const [i, drop] of condensate.entries()) {
      const phase = (time*.61+i*.159)%1;
      const travel = phase < .69 ? .52*(phase/.69)**1.5 : .52+.48*((phase-.69)/.31)**2;
      drop.visible = condensing;
      if (!drop.visible) continue;
      drop.position.set(axisX + .05*Math.cos(i*2.399)*(1-travel*.45), 3.68-(3.68-liquidY)*travel,
        axisZ+.054*Math.sin(i*2.399));
      const radius = .012+.007*(i%3) + .012*phase;
      drop.scale.set(radius, radius*(1.1+phase*.76), radius);
    }
    for (const [i, ripple] of ripples.entries()) {
      const phase = (time*1.88+i/3)%1;
      ripple.visible = condensing && phase < .82;
      ripple.scale.setScalar(.05+phase*.23);
      ripple.material.opacity = .66*(1-phase);
    }

    canvas.dataset.coolant = String(cooling);
    canvas.dataset.boiling = String(boiling);
    canvas.dataset.condensing = String(condensing);
    canvas.dataset.frame = time.toFixed(3);
    renderer.render(scene,camera);
    return true;
  }

  function dispose() {
    size.disconnect();
    canvas.removeEventListener('webglcontextlost', contextLost);
    const geometries = new Set();
    const materials = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) materials.add(object.material);
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    vaporMap.dispose();
    environment.dispose();
    renderer.dispose();
    if (!lost) renderer.forceContextLoss();
  }

  return {render, dispose};
}
