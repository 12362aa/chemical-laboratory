import * as THREE from '../../vendor/three/build/three.module.min.js';

const METHODS = new Set(['oxygen', 'open', 'electric']);
const clamp01 = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

/** A symbolic, non-quantitative frame for the three steelmaking routes. */
export function steelmakingFrameState(stage, phase, method) {
  const index = Number.isInteger(stage) ? Math.max(0, Math.min(3, stage)) : 0;
  const progress = clamp01(phase);
  const route = METHODS.has(method) ? method : 'oxygen';
  return {
    method: route,
    stage: index,
    progress,
    impurityRetention: index === 0 ? 1 : index === 1 ? 1 - progress : 0,
    additionProgress: index === 2 ? progress : index > 2 ? 1 : 0,
    productionProgress: index === 3 ? progress : 0,
  };
}

/**
 * Mount a local 3D teaching model of the three named steelmaking methods.
 * Geometry, particle counts, and motion are illustrative only; no industrial
 * temperatures, quantities, compositions, or rates are encoded.
 */
export function mountSteelmakingScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(document.documentElement.dataset.theme === 'dark' ? '#1c292f' : '#dce5e4');
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 45);
  camera.position.set(6.4, 6.1, 9.5);
  camera.lookAt(0, 2.05, 0);

  const mat = (color, metalness = .1, roughness = .42, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const steel = mat('#84939a', .72, .28);
  const steelLight = mat('#c2cdd0', .68, .22);
  const steelDark = mat('#35444b', .48, .36);
  const refractory = mat('#4c3430', .08, .82);
  const refractoryHot = mat('#71433a', .12, .75);
  const hotMetal = new THREE.MeshStandardMaterial({
    color: '#f27731', emissive: '#e44a15', emissiveIntensity: .42,
    metalness: .25, roughness: .25,
  });
  const warmMetal = new THREE.MeshStandardMaterial({
    color: '#f2a94c', emissive: '#c94c13', emissiveIntensity: .23,
    metalness: .18, roughness: .34,
  });
  const impurityMat = mat('#282c2d', .08, .9);
  const additionMat = mat('#d4b779', .5, .32);
  const oxygenMat = new THREE.MeshStandardMaterial({
    color: '#eff8ff', emissive: '#81d8ff', emissiveIntensity: .65,
    transparent: true, opacity: .38, roughness: .18, depthWrite: false,
  });
  const arcMat = new THREE.MeshBasicMaterial({ color: '#fff2bc' });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ecf9f9', roughness: .16, metalness: .12,
    transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false,
  });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const box = (parent, w, h, d, material, x, y, z = 0) =>
    add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
  const ball = (parent, r, material, x = 0, y = 0, z = 0) =>
    add(parent, new THREE.SphereGeometry(r, 18, 12), material, x, y, z);
  const cylinder = (parent, top, bottom, height, material, x = 0, y = 0, z = 0, sides = 48) =>
    add(parent, new THREE.CylinderGeometry(top, bottom, height, sides), material, x, y, z);
  const viewAzimuth = Math.atan2(9.5, 6.4);
  const cutawayWidth = 1.45;
  const cutawayStart = viewAzimuth + cutawayWidth / 2;
  const cutawayLength = Math.PI * 2 - cutawayWidth;
  const tube = (parent, points, radius, material, segments = 48) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return add(parent, new THREE.TubeGeometry(curve, segments, radius, 10, false), material);
  };
  const text = (parent, value, x, y, z, width = 1.8, height = .32) => {
    const label = document.createElement('canvas');
    label.width = 640;
    label.height = 112;
    const context = label.getContext('2d');
    context.fillStyle = '#f4f7f2ee';
    context.fillRect(0, 0, label.width, label.height);
    context.strokeStyle = '#91a49d';
    context.lineWidth = 4;
    context.strokeRect(2, 2, label.width - 4, label.height - 4);
    context.fillStyle = '#27393b';
    context.font = 'bold 40px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(value, label.width / 2, label.height / 2, label.width - 30);
    const texture = new THREE.CanvasTexture(label);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, toneMapped: false }));
    sprite.renderOrder = 20;
    sprite.position.set(x, y, z);
    sprite.scale.set(width, height, 1);
    parent.add(sprite);
    return sprite;
  };

  // A restrained foundry environment gives the apparatus scale and contact shadows.
  const floor = box(scene, 14, .18, 8, mat('#687873', .04, .82), 0, -.12, 0);
  floor.receiveShadow = true;
  const backWall = box(scene, 15, 6, .12, mat('#d8e1de', 0, .95), 0, 2.9, -3.2);
  backWall.receiveShadow = true;
  for (let x = -6.5; x <= 6.5; x += 1.3) box(scene, .014, 5.2, .014, mat('#bdcbc6', 0, .95), x, 2.75, -3.11);
  const keyLight = new THREE.DirectionalLight('#fff0d3', 3.4);
  keyLight.position.set(-4, 7, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  Object.assign(keyLight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  const fillLight = new THREE.DirectionalLight('#cce7f4', 1.5);
  fillLight.position.set(5, 4, -3);
  scene.add(keyLight, fillLight, new THREE.HemisphereLight('#effaff', '#5b635b', 1.8));

  const routes = new Map();
  const makeVessel = (parent, withLance) => {
    const apparatus = new THREE.Group();
    parent.add(apparatus);

    const frame = new THREE.Group();
    apparatus.add(frame);
    for (const x of [-2.05, 2.05]) {
      const leg = box(frame, .22, 2.25, .24, steelDark, x, 1.05, -.02);
      leg.castShadow = true;
      box(frame, .9, .15, .72, steelDark, x, .1, .06).rotation.z = x < 0 ? -.08 : .08;
      cylinder(frame, .4, .4, .26, steelDark, x * .82, 1.78, .18, 56).rotation.z = Math.PI / 2;
      cylinder(frame, .26, .26, .3, steelLight, x * .82, 1.78, .18, 48).rotation.z = Math.PI / 2;
    }
    const vesselPivot = new THREE.Group();
    vesselPivot.position.set(0, 1.78, 0);
    apparatus.add(vesselPivot);
    const shell = new THREE.Group();
    shell.position.y = -1.25;
    vesselPivot.add(shell);

    const vesselProfile = [
      new THREE.Vector2(.72, .04), new THREE.Vector2(.98, .18), new THREE.Vector2(1.23, .52),
      new THREE.Vector2(1.38, 1.12), new THREE.Vector2(1.29, 1.78), new THREE.Vector2(.98, 2.34),
    ];
    // Leave a front-facing section open so the bath and particles remain visible
    // instead of being hidden behind a complete opaque vessel wall.
    const outer = add(shell, new THREE.LatheGeometry(vesselProfile, 64, cutawayStart, cutawayLength), steel);
    outer.castShadow = true;
    outer.receiveShadow = true;
    const innerProfile = [
      new THREE.Vector2(.68, .10), new THREE.Vector2(.91, .27), new THREE.Vector2(1.16, .58),
      new THREE.Vector2(1.29, 1.13), new THREE.Vector2(1.2, 1.75), new THREE.Vector2(.91, 2.29),
    ];
    const lining = add(shell, new THREE.LatheGeometry(innerProfile, 64, cutawayStart, cutawayLength), refractory);
    lining.material.side = THREE.DoubleSide;
    const mouth = add(shell, new THREE.TorusGeometry(.97, .11, 16, 72), steelLight, 0, 2.31, 0);
    mouth.rotation.x = Math.PI / 2;
    const bath = cylinder(shell, .98, .82, .38, hotMetal, 0, .34, 0, 64);
    bath.castShadow = true;
    const glow = add(shell, new THREE.CylinderGeometry(.78, .88, .035, 64), warmMetal, 0, .55, 0);
    const bathRipple = add(shell, new THREE.TorusGeometry(.63, .024, 8, 56), warmMetal, 0, .55, 0);
    bathRipple.rotation.x = Math.PI / 2;
    for (const angle of [0, Math.PI, Math.PI * 1.5]) {
      const rib = box(shell, .09, 1.1, .11, steelDark, Math.cos(angle) * 1.22, 1.08, Math.sin(angle) * 1.22);
      rib.rotation.y = -angle;
    }

    const impurity = Array.from({ length: 18 }, (_, i) => {
      const particle = ball(shell, .034 + (i % 3) * .006, impurityMat,
        Math.sin(i * 9.13) * .72, .55 + (i % 4) * .09, Math.cos(i * 6.47) * .69);
      return { mesh: particle, index: i };
    });
    const additions = Array.from({ length: 11 }, (_, i) => {
      const piece = add(shell, new THREE.DodecahedronGeometry(.08 + (i % 2) * .018, 0), additionMat,
        -.55 + (i % 4) * .33, 2.8 + (i % 3) * .1, -.16 + (i % 2) * .32);
      piece.rotation.set(i * .32, i * .61, i * .17);
      piece.visible = false;
      return { mesh: piece, index: i };
    });

    const receivingPot = new THREE.Group();
    apparatus.add(receivingPot);
    receivingPot.position.set(1.35, .1, 1.65);
    cylinder(receivingPot, .62, .53, .75, steel, 0, .39, 0, 48);
    const potLip = add(receivingPot, new THREE.TorusGeometry(.59, .07, 12, 48), steelLight, 0, .78, 0);
    potLip.rotation.x = Math.PI / 2;
    const potBath = cylinder(receivingPot, .53, .48, .09, hotMetal, 0, .77, 0, 48);
    potBath.visible = false;

    let lance = null, oxygen = null, oxygenParticles = [];
    if (withLance) {
      lance = new THREE.Group();
      apparatus.add(lance);
      lance.position.set(0, 4.18, .05);
      const stem = cylinder(lance, .095, .12, 2.28, steelLight, 0, 0, 0, 32);
      stem.castShadow = true;
      cylinder(lance, .17, .11, .22, steelDark, 0, -1.08, 0, 32);
      const nozzle = cylinder(lance, .24, .14, .18, steelLight, 0, -1.28, 0, 32);
      nozzle.rotation.x = Math.PI;
      oxygen = cylinder(lance, .03, .19, 1.86, oxygenMat, 0, -2.28, 0, 24);
      oxygen.visible = false;
      oxygenParticles = Array.from({ length: 12 }, (_, index) => {
        const particle = ball(lance, .04 + (index % 3) * .012, oxygenMat,
          Math.sin(index * 3.7) * .09, -1.5 - index * .13, Math.cos(index * 2.9) * .09);
        particle.visible = false;
        return { mesh: particle, index };
      });
      text(lance, 'O₂', .47, -.95, .1, .5, .26);
    }
    text(apparatus, withLance ? 'محول أكسجيني' : 'وعاء صهر', 2.45, 4.15, -.4, 1.8, .32);
    return { apparatus, vesselPivot, shell, bath, glow, bathRipple, impurity, additions, receivingPot, potBath, lance, oxygen, oxygenParticles };
  };

  const oxygenRoute = new THREE.Group();
  scene.add(oxygenRoute);
  const oxygenApparatus = makeVessel(oxygenRoute, true);
  routes.set('oxygen', oxygenRoute);

  const openRoute = new THREE.Group();
  scene.add(openRoute);
  const open = new THREE.Group();
  open.position.y = .45;
  openRoute.add(open);
  const openBase = box(open, 3.5, 1.15, 2.65, refractory, 0, .72, 0);
  openBase.castShadow = true;
  openBase.receiveShadow = true;
  const openBed = box(open, 3.18, .19, 2.32, refractoryHot, 0, 1.38, 0);
  const hearthBath = cylinder(open, 1.36, 1.22, .22, hotMetal, 0, 1.55, .02, 64);
  hearthBath.rotation.x = Math.PI / 2;
  const roof = box(open, 3.65, .28, 2.7, steelLight, 0, 2.66, -.08);
  roof.castShadow = true;
  for (const x of [-1.45, 1.45]) {
    const port = cylinder(open, .23, .32, .65, steelDark, x, 2.2, .45, 36);
    port.rotation.z = x < 0 ? .2 : -.2;
    const flame = add(open, new THREE.ConeGeometry(.18, .74, 18), warmMetal, x, 1.88, .45);
    flame.rotation.z = x < 0 ? .25 : -.25;
  }
  const openImpurity = Array.from({ length: 18 }, (_, i) => ({
    mesh: ball(open, .033 + (i % 2) * .008, impurityMat, Math.sin(i * 9.13) * 1.05, 1.72, Math.cos(i * 6.47) * .82), index: i,
  }));
  const openAdditions = Array.from({ length: 11 }, (_, i) => {
    const piece = add(open, new THREE.DodecahedronGeometry(.08 + (i % 2) * .018, 0), additionMat,
      -.55 + (i % 4) * .33, 3.32 + (i % 3) * .1, -.16 + (i % 2) * .32);
    piece.visible = false;
    return { mesh: piece, index: i };
  });
  const openPot = new THREE.Group();
  openPot.position.set(2.25, .1, 1.9);
  openRoute.add(openPot);
  cylinder(openPot, .62, .53, .75, steel, 0, .39, 0, 48);
  const openPotBath = cylinder(openPot, .53, .48, .09, hotMetal, 0, .77, 0, 48);
  openPotBath.visible = false;
  text(open, 'فرن مفتوح', 0, 3.45, -1.1, 2.05, .32);
  const openRouteState = { open, hearthBath, openImpurity, openAdditions, openPotBath };
  routes.set('open', openRoute);

  const electricRoute = new THREE.Group();
  scene.add(electricRoute);
  const electric = new THREE.Group();
  electric.position.y = .2;
  electricRoute.add(electric);
  const eFrame = new THREE.Group();
  electric.add(eFrame);
  for (const x of [-1.9, 1.9]) {
    const leg = box(eFrame, .28, 2.1, .3, steelDark, x, .98, -.1);
    leg.castShadow = true;
    const brace = box(eFrame, .3, .95, .3, steelLight, x, 2.15, -.1);
    brace.rotation.z = x < 0 ? -.2 : .2;
  }
  const eShell = new THREE.Group();
  eShell.position.set(0, .9, 0);
  electric.add(eShell);
  const eBody = add(eShell, new THREE.LatheGeometry([
    new THREE.Vector2(.78, .05), new THREE.Vector2(1.04, .18), new THREE.Vector2(1.31, .55),
    new THREE.Vector2(1.38, 1.35), new THREE.Vector2(1.18, 1.95),
  ], 64, cutawayStart, cutawayLength), steel);
  eBody.castShadow = true;
  const eLining = add(eShell, new THREE.LatheGeometry([
    new THREE.Vector2(.72, .12), new THREE.Vector2(.98, .27), new THREE.Vector2(1.22, .62),
    new THREE.Vector2(1.29, 1.33), new THREE.Vector2(1.09, 1.9),
  ], 64, cutawayStart, cutawayLength), refractory);
  eLining.material.side = THREE.DoubleSide;
  const eMouth = add(eShell, new THREE.TorusGeometry(1.17, .1, 14, 64), steelLight, 0, 1.94, 0);
  eMouth.rotation.x = Math.PI / 2;
  const eBath = cylinder(eShell, 1.03, .88, .34, hotMetal, 0, .36, 0, 64);
  eBath.castShadow = true;
  const electrodes = [-.68, 0, .68].map((x, i) => {
    const electrodeGroup = new THREE.Group();
    electric.add(electrodeGroup);
    electrodeGroup.position.set(x, 3.45, .08);
    const graphite = cylinder(electrodeGroup, .13, .15, 2.18, steelDark, 0, 0, 0, 28);
    graphite.castShadow = true;
    const tip = cylinder(electrodeGroup, .16, .13, .18, steelLight, 0, -1.08, 0, 28);
    const arc = add(electrodeGroup, new THREE.ConeGeometry(.075, .88, 12), arcMat, 0, -1.48, 0);
    arc.rotation.x = Math.PI;
    return { group: electrodeGroup, arc, index: i };
  });
  const eImpurity = Array.from({ length: 18 }, (_, i) => ({
    mesh: ball(eShell, .034 + (i % 2) * .008, impurityMat, Math.sin(i * 9.13) * .72, .55 + (i % 4) * .09, Math.cos(i * 6.47) * .69), index: i,
  }));
  const eAdditions = Array.from({ length: 11 }, (_, i) => {
    const piece = add(eShell, new THREE.DodecahedronGeometry(.08 + (i % 2) * .018, 0), additionMat,
      -.55 + (i % 4) * .33, 2.55 + (i % 3) * .1, -.16 + (i % 2) * .32);
    piece.visible = false;
    return { mesh: piece, index: i };
  });
  const ePot = new THREE.Group();
  ePot.position.set(1.65, .1, 1.65);
  electric.add(ePot);
  cylinder(ePot, .62, .53, .75, steel, 0, .39, 0, 48);
  const ePotBath = cylinder(ePot, .53, .48, .09, hotMetal, 0, .77, 0, 48);
  ePotBath.visible = false;
  text(electric, 'فرن كهربي', 2.4, 3.75, -.4, 1.65, .3);
  const electricRouteState = { electric, eShell, eBath, electrodes, eImpurity, eAdditions, ePotBath };
  routes.set('electric', electricRoute);

  let lastState = null;
  let alive = true;

  const moveParticles = (items, state, time, routeOffset = 0) => {
    for (const { mesh, index } of items) {
      const baseX = Math.sin(index * 9.13) * .72;
      const baseZ = Math.cos(index * 6.47) * .69;
      const lift = state.stage === 1 ? (1 - state.impurityRetention) * (1.05 + (index % 4) * .21) : 0;
      const opacity = state.stage === 1 ? Math.max(.04, state.impurityRetention) : state.stage === 0 ? 1 : 0;
      mesh.position.set(baseX + .035 * Math.sin(time * .8 + index), .55 + (index % 4) * .09 + lift + .025 * Math.sin(time + index) + routeOffset, baseZ);
      mesh.visible = opacity > .06;
      if (mesh.material.transparent) mesh.material.opacity = opacity;
      mesh.scale.setScalar(state.stage === 1 ? .35 + .65 * state.impurityRetention : 1);
    }
  };
  const moveAdditions = (items, state, time, bottom = .55, top = 2.8) => {
    for (const { mesh, index } of items) {
      const visible = state.stage >= 2;
      const flight = state.stage === 2 ? state.progress : 1;
      const localPhase = state.stage > 2 ? 1 : clamp01(flight + (index % 5) * .025 + Math.sin(time * .25 + index) * .012);
      mesh.position.y = visible ? top - Math.min(1, localPhase) * (top - bottom) : top;
      mesh.position.x = -.55 + (index % 4) * .33 + .035 * Math.sin(time * .6 + index);
      mesh.rotation.x += visible ? .008 : 0;
      mesh.rotation.z += visible ? .006 : 0;
      mesh.visible = visible && (state.stage > 2 || localPhase < .92);
    }
  };

  function render(rawState, phase = 1, time = 0) {
    if (!renderer || !alive || renderer.getContext().isContextLost()) return false;
    lastState = { ...rawState, phase, time };
    const state = steelmakingFrameState(rawState?.stage, phase, rawState?.steelMethod);
    for (const [method, route] of routes) route.visible = method === state.method;

    const warming = state.stage === 1 ? state.progress : 0;
    if (state.method === 'oxygen') {
      const a = oxygenApparatus;
      a.vesselPivot.rotation.z = state.productionProgress * .44;
      a.bath.material = hotMetal;
      a.glow.material = warmMetal;
      a.bath.scale.y = 1 + warming * .05;
      a.bathRipple.scale.setScalar(.92 + .05 * Math.sin(time * 1.6));
      a.lance.position.y = 4.18 - warming * .18;
      a.oxygen.visible = state.stage === 1 && state.progress > .02;
      a.oxygen.scale.y = .55 + warming * .6;
      a.oxygen.material.opacity = .22 + warming * .22;
      for (const { mesh, index } of a.oxygenParticles) {
        mesh.visible = state.stage === 1 && state.progress > .02;
        mesh.position.y = -1.45 - ((time * 1.45 + index * .19) % 1.58);
        mesh.scale.setScalar(.72 + .28 * Math.abs(Math.sin(time * 2 + index)));
      }
      moveParticles(a.impurity, state, time);
      moveAdditions(a.additions, state, time, .48, 2.8);
      a.potBath.visible = state.stage === 3 && state.productionProgress > .15;
      a.potBath.material = hotMetal;
      a.apparatus.position.y = 0;
    } else if (state.method === 'open') {
      const a = openRouteState;
      a.hearthBath.material = hotMetal;
      a.hearthBath.scale.z = 1 + warming * .03;
      a.hearthBath.material.emissiveIntensity = .25 + warming * .5 + .08 * Math.sin(time * 1.7);
      moveParticles(a.openImpurity, state, time, .08);
      moveAdditions(a.openAdditions, state, time, 1.7, 3.45);
      a.openPotBath.visible = state.stage === 3 && state.productionProgress > .15;
      for (const flame of open.children.filter(item => item.geometry?.type === 'ConeGeometry')) {
        flame.scale.y = .85 + warming * .42 + .06 * Math.sin(time * 3 + flame.position.x);
        flame.material = state.stage === 1 ? warmMetal : refractoryHot;
      }
    } else {
      const a = electricRouteState;
      a.eBath.material = hotMetal;
      a.eBath.material.emissiveIntensity = .26 + warming * .7 + .1 * Math.sin(time * 2.3);
      moveParticles(a.eImpurity, state, time, .05);
      moveAdditions(a.eAdditions, state, time, .55, 2.55);
      a.ePotBath.visible = state.stage === 3 && state.productionProgress > .15;
      for (const { group, arc, index } of a.electrodes) {
        group.position.y = 3.45 - warming * (.2 + index * .035);
        const flicker = .72 + .28 * Math.abs(Math.sin(time * (8.5 + index) + index * 2.1));
        arc.visible = state.stage === 1 && state.progress > .02;
        arc.scale.set(1, flicker * (1 + warming * .25), 1);
      }
    }

    canvas.dataset.method = state.method;
    canvas.dataset.stage = String(state.stage);
    canvas.dataset.impurityRetention = state.impurityRetention.toFixed(3);
    canvas.dataset.additionProgress = state.additionProgress.toFixed(3);
    canvas.dataset.productionProgress = state.productionProgress.toFixed(3);
    scene.background.set(document.documentElement.dataset.theme === 'dark' ? '#1c292f' : '#dce5e4');
    renderer.render(scene, camera);
    return true;
  }

  const resize = () => {
    if (!renderer || !alive) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.zoom = width / height > 1.4 ? 1.08 : .94;
    camera.updateProjectionMatrix();
    if (lastState) render(lastState, lastState.phase, lastState.time);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    render,
    dispose() {
      if (!alive) return;
      alive = false;
      observer.disconnect();
      const geometries = new Set();
      const materials = new Set();
      const textures = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) {
          materials.add(material);
          if (material.map) textures.add(material.map);
        }
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      textures.forEach(texture => texture.dispose());
      renderer?.dispose();
      renderer = null;
    },
  };
}
