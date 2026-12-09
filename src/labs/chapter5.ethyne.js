import * as THREE from '../../vendor/three/build/three.module.min.js';

const vector = (x, y, z) => new THREE.Vector3(x, y, z);

/** Visual fraction only; it is not a measured gas volume or chemical yield. */
export function ethyneCollectionFraction(progress, amount, carbideConsumedFraction = 1) {
  const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const n = Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0;
  const consumed = Number.isFinite(carbideConsumedFraction) ? Math.min(1, Math.max(0, carbideConsumedFraction)) : 0;
  return p * n * consumed;
}

/** Symbolic particles in motion reflect the fraction of carbide that can react. */
export function ethyneFlowParticleCount(particleCount, carbideConsumedFraction = 1) {
  const total = Number.isFinite(particleCount) ? Math.max(0, Math.floor(particleCount)) : 0;
  const consumed = Number.isFinite(carbideConsumedFraction) ? Math.min(1, Math.max(0, carbideConsumedFraction)) : 0;
  return Math.ceil(total * consumed);
}

/** Remaining H₂O per mole CaC₂ in the symbolic funnel model (0–4 range). */
export function ethyneRemainingWaterRatio(waterRatio, carbideConsumedFraction, progress) {
  const water = Number.isFinite(waterRatio) ? Math.min(4, Math.max(0, waterRatio)) : 0;
  const consumed = Number.isFinite(carbideConsumedFraction) ? Math.min(1, Math.max(0, carbideConsumedFraction)) : 0;
  const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  return Math.max(0, water - 2 * consumed * p);
}

/** Symbolic number of carbide grains still visible in the flask. */
export function ethyneVisibleCarbideGrains(progress, amount, grainCount, carbideConsumedFraction = 1) {
  const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const n = Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0;
  const count = Number.isFinite(grainCount) ? Math.max(0, Math.floor(grainCount)) : 0;
  const consumed = Number.isFinite(carbideConsumedFraction) ? Math.min(1, Math.max(0, carbideConsumedFraction)) : 0;
  const remainingFraction = n === 0 ? 0 : 1 - p * consumed;
  return Math.ceil(remainingFraction * count);
}

export function mountEthyneBench(canvas) {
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
  scene.background = new THREE.Color('#687779');
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 50);
  camera.position.set(7.2, 5.5, 10.8);
  camera.lookAt(-.05, 1.55, .05);

  const standard = (color, metalness = .08, roughness = .48) =>
    new THREE.MeshStandardMaterial({color, metalness, roughness});
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#e4f6f8', roughness: .12, transmission: .9, thickness: .055,
    ior: 1.46, transparent: true, opacity: .37, side: THREE.DoubleSide, depthWrite: false,
  });
  const glassEdge = new THREE.MeshStandardMaterial({color: '#effbfc', metalness: .13, roughness: .18});
  const steel = standard('#aebdc1', .76, .27);
  const darkSteel = standard('#40515a', .68, .34);
  const rubber = standard('#30363a', .08, .66);
  const tabletopMaterial = standard('#63736e', .04, .76);
  const wallMaterial = standard('#aebbb5', .02, .92);
  const water = new THREE.MeshPhysicalMaterial({
    color: '#69aeca', roughness: .22, transparent: true, opacity: .6,
    clearcoat: .92, side: THREE.DoubleSide, depthWrite: false,
  });
  const wash = new THREE.MeshPhysicalMaterial({
    color: '#68a9c1', roughness: .2, transparent: true, opacity: .68,
    clearcoat: .8, side: THREE.DoubleSide, depthWrite: false,
  });
  const gasMaterial = new THREE.MeshPhysicalMaterial({
    color: '#f2ffff', transparent: true, opacity: .84, roughness: .12,
    clearcoat: 1, depthWrite: false,
  });
  const impurityMaterial = new THREE.MeshStandardMaterial({color: '#9d7968', roughness: .68});
  const calciumCarbide = standard('#777b72', .08, .79);
  const limeResidue = standard('#e5e3d8', .02, .78);

  const add = (parent, geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const box = (parent, material, x, y, z, width, height, depth) =>
    add(parent, new THREE.BoxGeometry(width, height, depth), material, x, y, z);
  const lathe = (parent, material, profile, x, y, z) =>
    add(parent, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 48), material, x, y, z);
  const ring = (parent, material, x, y, z, radius, tube = .018) => {
    const mesh = add(parent, new THREE.TorusGeometry(radius, tube, 10, 48), material, x, y, z);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  const tube = (parent, material, points, radius = .035) => {
    const curve = new THREE.CatmullRomCurve3(points.map(point => vector(...point)));
    add(parent, new THREE.TubeGeometry(curve, 72, radius, 10, false), material, 0, 0, 0);
    return curve;
  };

  box(scene, wallMaterial, 0, 2.45, -2.6, 15, 5.4, .14).receiveShadow = true;
  const bench = box(scene, tabletopMaterial, 0, -.12, 0, 11, .22, 6);
  bench.receiveShadow = true;
  for (let x = -6; x <= 6; x += 1.5) {
    box(scene, standard('#d2dbd5', 0, .88), x, 2.4, -2.51, .012, 5.15, .014);
  }

  const key = new THREE.DirectionalLight('#fff0d7', 3.2);
  key.position.set(-4.2, 7.2, 5.6);
  key.castShadow = true;
  key.shadow.mapSize.set(768, 768);
  Object.assign(key.shadow.camera, {left: -6, right: 6, top: 6, bottom: -5});
  scene.add(key, new THREE.HemisphereLight('#edf7ff', '#465552', 1.75));

  // A two-neck reaction flask holds calcium carbide; water is added dropwise.
  const flaskX = -2.72;
  lathe(scene, glass, [
    [0,.22],[.39,.22],[.53,.27],[.62,.48],[.61,.78],[.49,1.04],
    [.28,1.2],[.13,1.25],[.13,1.68],[.16,1.7],[.16,1.74],[.09,1.74],
    [.09,1.25],[.25,1.19],[.45,1.02],[.56,.77],[.57,.49],[.48,.3],[.38,.26],[0,.26],
  ], flaskX, 0, 0);
  const neck = add(scene, new THREE.CylinderGeometry(.13, .14, .51, 36, 1, true), glass, flaskX, 1.48, 0);
  neck.castShadow = true;
  ring(scene, glassEdge, flaskX, 1.75, 0, .14, .018);
  add(scene, new THREE.CylinderGeometry(.085, .085, .075, 24), rubber, flaskX, 1.79, 0);

  const grains = Array.from({length: 14}, (_, i) => {
    const rock = add(scene, new THREE.IcosahedronGeometry(.105 + (i % 3) * .018, 1), calciumCarbide,
      flaskX - .28 + (i % 5) * .14, .48 + Math.floor(i / 5) * .095, -.2 + (i % 3) * .16);
    rock.rotation.set(i * .37, i * .71, i * .22);
    rock.castShadow = true;
    return rock;
  });
  const residue = add(scene, new THREE.CylinderGeometry(.43, .47, .15, 40), limeResidue, flaskX, .36, 0);
  // A separate side arm carries gas away while the dropping funnel occupies
  // the flask's upper neck.
  tube(scene, glassEdge, [[flaskX+.43,1.02,.08],[flaskX+.71,1.04,.1],[flaskX+.9,1.16,.13]], .075);

  // A glass thistle funnel and its support make the dropwise addition legible.
  const standX = -3.72;
  box(scene, darkSteel, standX, .055, -.24, .76, .11, .74);
  box(scene, steel, standX, .125, -.24, .69, .025, .66);
  const rod = add(scene, new THREE.CylinderGeometry(.038, .046, 3.55, 20), steel, standX, 1.91, -.33);
  rod.castShadow = true;
  box(scene, darkSteel, standX, 2.6, -.33, .22, .18, .22);
  tube(scene, steel, [[standX,2.6,-.33],[-3.23,2.6,-.25],[flaskX,2.5,-.07]], .035);
  box(scene, darkSteel, standX, 1.43, -.33, .22, .16, .22);
  tube(scene, steel, [[standX,1.43,-.33],[-3.15,1.43,-.15],[flaskX,1.57,0]], .035);
  lathe(scene, glass, [
    [0,2.02],[.075,2.02],[.086,2.28],[.34,2.68],[.43,2.91],[.43,2.98],
    [.39,3.0],[.37,2.9],[.29,2.7],[.055,2.3],[.055,2.03],[0,2.03],
  ], flaskX, 0, 0);
  const funnelWater = add(scene, new THREE.CylinderGeometry(.25, .08, .46, 36), water, flaskX, 2.66, 0);
  ring(scene, glassEdge, flaskX, 2.97, 0, .42, .015);
  const tapBody = add(scene, new THREE.CylinderGeometry(.067,.067,.1,20), steel, flaskX, 2.12, .04);
  tapBody.rotation.z = Math.PI / 2;
  const tapHandle = add(scene, new THREE.BoxGeometry(.28,.04,.04), darkSteel, flaskX, 2.12, .04);
  tapHandle.rotation.z = .2;
  const drops = Array.from({length: 5}, () => add(scene, new THREE.SphereGeometry(.055,16,12), water, flaskX, 2.02, .02));

  // The gas-washing bottle contains the acidified copper-sulfate wash.
  const washX = -.28;
  lathe(scene, glass, [
    [0,.24],[.38,.24],[.48,.31],[.51,.42],[.51,1.18],[.19,1.2],[.18,1.72],
    [.21,1.75],[.21,1.79],[.12,1.79],[.12,1.2],[.42,1.17],[.44,.4],[.37,.3],[0,.3],
  ], washX, 0, .12);
  ring(scene, glassEdge, washX, 1.78, .12, .19, .016);
  add(scene, new THREE.CylinderGeometry(.43,.43,.64,40), wash, washX, .72, .12);
  const washSurface = add(scene, new THREE.CircleGeometry(.425,40), wash, washX, 1.045, .12);
  washSurface.rotation.x = -Math.PI / 2;
  add(scene, new THREE.CylinderGeometry(.105,.12,.78,24,1,true), glass, washX-.06, 1.16, .12);
  add(scene, new THREE.CylinderGeometry(.08,.09,.28,22,1,true), glass, washX+.1, 1.48, .12);

  const gasLine = standard('#93aeb1', .2, .28);
  const rawPath = tube(scene, gasLine, [
    [flaskX+.86,1.16,.13],[flaskX+1.08,1.8,.14],[-1.45,2.02,.2],[-.72,1.92,.22],
    [washX-.06,1.55,.12],[washX-.06,.43,.12],
  ], .032);
  const cleanPath = tube(scene, gasLine, [
    [washX+.1,1.62,.12],[.18,1.98,.22],[.82,2.02,.32],[1.75,2.02,.42],
    [2.38,1.82,.48],[2.56,.55,.48],[2.58,.68,.48],[2.58,1.22,.48],
  ], .032);
  // Metal ferrules show where the flexible connections meet the glass necks.
  for (const [x,y,z] of [[flaskX+.85,1.17,.13],[washX,1.78,.12],[2.56,.55,.48]]) {
    const ferrule = add(scene, new THREE.TorusGeometry(.085,.014,8,28), steel, x, y, z);
    ferrule.rotation.x = Math.PI / 2;
  }

  // A water trough and inverted gas jar collect acetylene by water displacement.
  const troughX = 2.58;
  box(scene, darkSteel, troughX, .24, .45, 2.15, .46, 1.55).castShadow = true;
  box(scene, glass, troughX, .52, .45, 2.05, .08, 1.46);
  box(scene, glassEdge, troughX, .555, .45, 1.96, .016, 1.38);
  box(scene, water, troughX, .57, .45, 1.9, .26, 1.32);
  const jarX = 2.58, jarZ = .45, jarMouth = .68, jarTop = 2.7, jarRadius = .42;
  const jarHeight = jarTop - jarMouth;
  const jar = add(scene, new THREE.CylinderGeometry(jarRadius, jarRadius, jarHeight, 48, 1, true), glass, jarX, (jarTop+jarMouth)/2, jarZ);
  jar.castShadow = true;
  const jarTopCap = add(scene, new THREE.CircleGeometry(jarRadius,48), glassEdge, jarX, jarTop, jarZ);
  jarTopCap.rotation.x = -Math.PI / 2;
  ring(scene, glassEdge, jarX, jarMouth, jarZ, jarRadius, .02);
  const jarWater = add(scene, new THREE.CylinderGeometry(jarRadius*.91, jarRadius*.91, 1, 40), water, jarX, jarMouth+.5, jarZ);
  const jarSurface = add(scene, new THREE.CircleGeometry(jarRadius*.91,40), water, jarX, jarMouth+1, jarZ);
  jarSurface.rotation.x = -Math.PI / 2;
  const interfaceRing = ring(scene, glassEdge, jarX, jarTop-.1, jarZ, jarRadius*.89, .012);
  box(scene, standard('#e9eee9', .02, .58), washX, 1.2, .69, .58, .22, .025);

  const rawParticles = Array.from({length: 11}, () => add(scene, new THREE.SphereGeometry(.036,14,10), gasMaterial, 0, 0, 0));
  const scrubberBubbles = Array.from({length: 9}, () => add(scene, new THREE.SphereGeometry(.034,14,10), gasMaterial, 0, 0, 0));
  const cleanParticles = Array.from({length: 13}, () => add(scene, new THREE.SphereGeometry(.036,14,10), gasMaterial, 0, 0, 0));
  const retainedImpurities = Array.from({length: 8}, (_, i) => add(scene, new THREE.SphereGeometry(.035+(i%2)*.012,12,8), impurityMaterial, 0, 0, 0));

  let lastFrame = {}, lost = false;
  const resize = () => {
    if (!renderer) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    render(lastFrame);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const onLost = event => {
    event.preventDefault();
    lost = true;
    canvas.dispatchEvent(new Event('ethyne-render-unavailable'));
  };
  canvas.addEventListener('webglcontextlost',onLost);

  function render(frame={}) {
    if (!renderer || lost || renderer.getContext().isContextLost()) return false;
    lastFrame = frame;
    const progress = THREE.MathUtils.clamp(Number(frame.progress)||0,0,1);
    const amount = THREE.MathUtils.clamp(Number(frame.amount)||0,0,1);
    const waterRatio = THREE.MathUtils.clamp(Number.isFinite(frame.waterRatio)?frame.waterRatio:2,0,4);
    const carbideConsumedFraction = THREE.MathUtils.clamp(Number.isFinite(frame.carbideConsumedFraction)?frame.carbideConsumedFraction:1,0,1);
    const time = Number.isFinite(frame.time)?frame.time:0;
    const producing = Boolean(frame.active)&&amount>0&&waterRatio>0&&progress<1;
    const collection = ethyneCollectionFraction(progress,amount,carbideConsumedFraction);
    const rawFlowCount=ethyneFlowParticleCount(rawParticles.length,carbideConsumedFraction);
    const scrubberFlowCount=ethyneFlowParticleCount(scrubberBubbles.length,carbideConsumedFraction);
    const cleanFlowCount=ethyneFlowParticleCount(cleanParticles.length,carbideConsumedFraction);
    const remainingWaterRatio=ethyneRemainingWaterRatio(waterRatio,carbideConsumedFraction,progress);
    const interfaceY = THREE.MathUtils.lerp(jarTop-.08,jarMouth+.08,collection);
    const waterHeight = Math.max(.04,interfaceY-jarMouth);
    jarWater.scale.y = waterHeight;
    jarWater.position.y = jarMouth+waterHeight/2;
    jarSurface.position.y = interfaceY;
    interfaceRing.position.y = interfaceY;
    const visibleGrains = ethyneVisibleCarbideGrains(progress,amount,grains.length,carbideConsumedFraction);
    grains.forEach((grain,i)=>{grain.visible=i<visibleGrains;});
    const reactedFraction = progress * carbideConsumedFraction;
    residue.visible = amount>0 && reactedFraction>.01;
    residue.scale.y = .75 + reactedFraction*.25;
    const dropFill = Math.min(1,remainingWaterRatio/4);
    funnelWater.visible = remainingWaterRatio>0;
    funnelWater.scale.y = dropFill;
    funnelWater.position.y = 2.43 + .23*dropFill;
    drops.forEach((drop,i)=>{
      const phase = (time*.62+i/drops.length)%1;
      drop.visible = producing&&remainingWaterRatio>0&&phase<.62;
      if (drop.visible) drop.position.set(flaskX+.02*Math.sin(i+time),2.05-phase*1.12,.02);
    });
    for (const [i,particle] of rawParticles.entries()) {
      const q=(time*.22+i/Math.max(1,rawFlowCount))%1;
      particle.visible=producing&&progress>.025&&i<rawFlowCount;
      if(particle.visible)particle.position.copy(rawPath.getPointAt(q));
    }
    for (const [i,bubble] of scrubberBubbles.entries()) {
      const q=(time*.36+i/Math.max(1,scrubberFlowCount))%1;
      bubble.visible=producing&&progress>.025&&i<scrubberFlowCount;
      if(bubble.visible)bubble.position.set(washX+.12*Math.sin(i*2.3+time),.42+q*.75,.12+.1*Math.cos(i*1.7));
    }
    for (const [i,particle] of cleanParticles.entries()) {
      const q=(time*.2+i/Math.max(1,cleanFlowCount))%1;
      particle.visible=producing&&progress>.07&&i<cleanFlowCount;
      if(particle.visible)particle.position.copy(cleanPath.getPointAt(q));
    }
    for (const [i,particle] of retainedImpurities.entries()) {
      particle.visible=producing&&progress>.12&&i<Math.ceil(progress*retainedImpurities.length);
      if(particle.visible)particle.position.set(washX-.22+(i%3)*.17,.4+Math.floor(i/3)*.13,.32+(i%2)*.06);
    }
    const particleCount=Math.min(cleanFlowCount,Math.ceil(collection*cleanParticles.length));
    cleanParticles.forEach((particle,i)=>{particle.visible=producing&&progress>.07&&i<particleCount;});
    canvas.dataset.active=String(Boolean(frame.active));
    canvas.dataset.producing=String(producing);
    canvas.dataset.collected=collection.toFixed(3);
    canvas.dataset.remainingCarbideGrains=String(visibleGrains);
    canvas.dataset.remainingWaterRatio=remainingWaterRatio.toFixed(3);
    canvas.dataset.flowParticles=producing?`${rawFlowCount}/${scrubberFlowCount}/${cleanFlowCount}`:'0/0/0';
    canvas.dataset.funnelWaterVisible=String(remainingWaterRatio>0);
    canvas.dataset.movingDrops=String(drops.reduce((count,drop)=>count+Number(drop.visible),0));
    canvas.dataset.frame=time.toFixed(3);
    renderer.render(scene,camera);
    return true;
  }

  function dispose() {
    if (!renderer) return;
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost',onLost);
    const geometries=new Set(),materials=new Set();
    scene.traverse(object=>{
      if(object.geometry)geometries.add(object.geometry);
      if(object.material){if(Array.isArray(object.material))object.material.forEach(material=>materials.add(material));else materials.add(object.material);}
    });
    geometries.forEach(geometry=>geometry.dispose());
    materials.forEach(material=>material.dispose());
    renderer.dispose();
    if(!lost)renderer.forceContextLoss();
    renderer=null;
  }

  render();
  return {render,dispose};
}
