import * as THREE from '../../vendor/three/build/three.module.min.js';
import {dissolutionState} from '../chemistry/chapter3.js';

export const SOLUBILITY_SALTS = Object.freeze({
  silver: {formula: 'Ag₂SO₄', ksp: 1.0976e-5, coefficients: [2, 1], ions: ['Ag⁺', 'SO₄²⁻']},
  chloride: {formula: 'AgCl', ksp: 1.7e-10, coefficients: [1, 1], ions: ['Ag⁺', 'Cl⁻']},
  barium: {formula: 'BaSO₄', ksp: 1.1e-10, coefficients: [1, 1], ions: ['Ba²⁺', 'SO₄²⁻']},
});
const bound = (value, min, max, fallback) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const smooth = value => { const q = bound(value, 0, 1, 0); return q * q * (3 - 2 * q); };

/**
 * A spoon unit is scaled to each salt's molar solubility, not a measured mass.
 * The chemistry stays in dissolutionState. Only arrival and visual settling are
 * delayed here: an addition cannot dissolve extra solid before it reaches water.
 */
export function solubilityFrameState(state = {}) {
  const salt = SOLUBILITY_SALTS[state.salt] ? state.salt : 'silver', spec = SOLUBILITY_SALTS[salt];
  const volume = bound(Number(state.volume), 1, 3, 1), addedUnits = bound(Number(state.addedUnits), 0, 4, .5);
  const target = dissolutionState(0, volume, spec.ksp, spec.coefficients), saturation = target.saturation;
  const from = state.solubilityFrom;
  const actionAge = bound(Number(state.actionAge), 0, 3, 3);
  const transitioning = Boolean(from && ['water', 'crystal', 'amount', 'volume'].includes(state.actionKind) && actionAge < 2.4);
  const previousVolume = transitioning ? bound(Number(from.volume), 1, 3, volume) : volume;
  const previousUnits = transitioning ? bound(Number(from.addedUnits), 0, 4, addedUnits) : addedUnits;
  const previousDissolved = transitioning && Number.isFinite(from.dissolvedMoles)
    ? Math.max(0, from.dissolvedMoles) : dissolutionState(previousUnits * saturation, previousVolume, spec.ksp, spec.coefficients).dissolvedMoles;
  // Delivery has three distinct visual stages: travel to the beaker, rising
  // water / landing crystals, then the concentration-driven dissolution.
  const arrival = transitioning ? smooth((actionAge - .45) / .55) : 1;
  const settling = transitioning ? smooth((actionAge - 1.0) / 1.4) : 1;
  const displayedVolume = previousVolume + (volume - previousVolume) * arrival;
  const displayedUnits = previousUnits + (addedUnits - previousUnits) * arrival;
  const totalMoles = displayedUnits * saturation;
  const equilibrium = dissolutionState(totalMoles, displayedVolume, spec.ksp, spec.coefficients);
  const initialDissolved = Math.min(totalMoles, previousDissolved);
  const dissolvedMoles = Math.max(0, Math.min(equilibrium.dissolvedMoles, initialDissolved + (equilibrium.dissolvedMoles - initialDissolved) * settling));
  const solidMoles = Math.max(0, totalMoles - dissolvedMoles), dissolved = dissolvedMoles / displayedVolume;
  const solidUnits = solidMoles / saturation;
  const saturated = dissolved >= saturation * (1 - 1e-9);
  const exchange = saturated && solidUnits > 1e-8 && !transitioning;
  const waterAction = transitioning && state.actionKind === 'water' && volume > previousVolume;
  const crystalAction = transitioning && state.actionKind === 'crystal' && addedUnits > previousUnits;
  const pouring = waterAction && actionAge < 1;
  const fallingCrystals = crystalAction && actionAge < 1 && arrival < 1;
  const phase = !transitioning ? 'settled'
    : waterAction ? actionAge < .45 ? 'water-arriving' : actionAge < 1 ? 'water-level-rising' : 'dissolving'
    : crystalAction ? actionAge < .45 ? 'crystals-descending' : actionAge < 1 ? 'crystals-landing' : 'dissolving'
    : actionAge < 1 ? 'material-arriving' : 'dissolving';
  const time = bound(Number(state.phase), 0, 1e8, 0);
  return {
    salt, spec, volume, addedUnits, actionAge, transitioning, arrival, settling, time, phase,
    displayedVolume, displayedUnits, totalMoles, dissolvedMoles, solidMoles, solidUnits, dissolved,
    saturation, ions: spec.coefficients.map(n => n * dissolved), saturated, exchange, pouring, fallingCrystals,
    waterLevel: .26 + .57 * displayedVolume,
    dropProgress: bound(actionAge / .45, 0, 1, 1),
    crystalProgress: actionAge < .45 ? smooth(actionAge / .45) * .45 : .45 + .55 * arrival,
    arrivingUnits: Math.max(0, addedUnits - previousUnits),
    outwardCount: exchange ? spec.coefficients.reduce((sum, n) => sum + n, 0) * 2 : 0,
    inwardCount: exchange ? spec.coefficients.reduce((sum, n) => sum + n, 0) * 2 : 0,
    exchangeIons: exchange ? spec.coefficients.map(n => n * 2) : spec.coefficients.map(() => 0),
  };
}

/** The fallback uses the very same arrival, water level and equilibrium state. */
export function solubilityFallbackBody(state, portrait = false) {
  const f=solubilityFrameState(state),level=350-(55+(f.displayedVolume-1)*49),solid=Math.min(30,f.solidUnits*12);
  const text=(x,y,value,size=21)=>`<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${size}px" direction="rtl" unicode-bidi="isolate">${value}</text>`;
  let content=`<defs><linearGradient id="sol-glass"><stop stop-color="#9bbdca" stop-opacity=".5"/><stop offset=".17" stop-color="#fff" stop-opacity=".2"/><stop offset=".85" stop-color="#b6d8df" stop-opacity=".15"/><stop offset="1" stop-color="#9bbdca" stop-opacity=".65"/></linearGradient><radialGradient id="sol-blue"><stop stop-color="#d9f5ff"/><stop offset=".4" stop-color="#6eaccb"/><stop offset="1" stop-color="#376581"/></radialGradient><radialGradient id="sol-purple"><stop stop-color="#f3e4fa"/><stop offset=".4" stop-color="#bb91ca"/><stop offset="1" stop-color="#785487"/></radialGradient></defs>`;
  let beaker=`${text(225,28,f.spec.formula+' — كأس الذوبان',24)}<path d="M90 130V346Q90 361 107 361H343Q360 361 360 346V130" fill="url(#sol-glass)" stroke="#7d9caa" stroke-width="3"/><path d="M97 ${level}H353V344Q353 354 340 354H110Q97 354 97 344Z" fill="#8ec9dd" fill-opacity=".35"/><ellipse cx="225" cy="${level}" rx="128" ry="8" fill="#d6eff3" fill-opacity=".65"/>`;
  for(let i=0;i<7;i++)beaker+=`<path d="M${i%2?325:313} ${337-i*28}H341" stroke="#6a8b9e" stroke-width="2"/>`;
  for(let i=0;i<30;i++)if(solid>i){const q=Math.min(1,solid-i),x=121+(i*37)%195,y=344-(i%3)*9;beaker+=`<path d="M${x-7*q} ${y+3*q}l${4*q} ${-12*q}l${12*q} ${3*q}l${-3*q} ${12*q}Z" fill="#e7e0ce" stroke="#ad9e7b"/>`;}
  for(let i=0;i<Math.round(f.dissolved/f.saturation*26);i++){const x=113+((i*43+Math.sin(f.time*.4+i)*10)%220),y=level+18+((i*31+f.time*8)%(Math.max(10,329-level-18)));beaker+=`<circle cx="${x}" cy="${y}" r="4" fill="url(#sol-${i%3?'blue':'purple'})"/>`;}
  beaker+=`<g><rect x="15" y="42" width="48" height="83" rx="12" fill="#e5edeb" stroke="#829eaa" stroke-width="2"/><path d="M38 42V23H73L144 104" fill="none" stroke="#a8bfca" stroke-width="7"/>${text(39,89,'ماء',17)}</g><path d="M306 86l91 -16l4 10l-91 17Z" fill="#9aafb9"/><ellipse cx="296" cy="98" rx="26" ry="9" fill="#c9d6dc" stroke="#829aa5"/>`;
  if(f.pouring){const q=f.actionAge<.45?f.dropProgress:(f.actionAge*2)%1,y=105+(level-105)*q;beaker+=`<path d="M144 ${y-5}q-7 11 0 15q7-4 0-15" fill="#75b9d3"/>`;}
  if(f.fallingCrystals)for(let i=0;i<5;i++){const y=107+(level-107)*f.crystalProgress;beaker+=`<path d="M${287+i*5} ${y}l4 -5l6 3l-2 7Z" fill="#e5ddc7" stroke="#a39474"/>`;}
  beaker+=text(225,397,'حجم الماء '+f.displayedVolume.toFixed(2)+' L',23);
  let detail=`${text(225,28,'تكبير مفاهيمي عند سطح البلورة',23)}<rect x="7" y="46" width="436" height="352" rx="15" fill="var(--panel,#fff)" fill-opacity=".4" stroke="#8ca4ad"/>`;
  if(f.solidUnits>1e-8)for(let i=0;i<18;i++)detail+=`<circle cx="${87+i%6*38}" cy="${278+Math.floor(i/6)*30}" r="16" fill="url(#sol-${i%3?'blue':'purple'})"/>`;
  for(let i=0;i<Math.round(f.dissolved/f.saturation*11);i++)detail+=`<circle cx="${55+(i*71)%340}" cy="${90+(i*43)%105}" r="9" fill="url(#sol-${i%3?'blue':'purple'})"/>`;
  if(f.exchange){const species=i=>i%f.spec.coefficients.reduce((sum,n)=>sum+n,0)<f.spec.coefficients[0]?'blue':'purple';for(let i=0;i<f.outwardCount;i++){const q=(f.time*.2+i/f.outwardCount)%1,paint=`url(#sol-${species(i)})`;detail+=`<circle cx="115" cy="${270-q*100}" r="8" fill="${paint}"/><circle cx="335" cy="${170+q*100}" r="8" fill="${paint}"/>`;}detail+=`<path d="M145 246V177l-9 14m9-14l9 14M305 177v69l-9-14m9 14l9-14" stroke="#66989b" stroke-width="3" fill="none"/>`+text(225,366,'ذوبان ↑      ↓ ترسيب متوازن',22);}
  else detail+=text(225,366,f.transitioning?'وصول المادة ثم ذوبان تدريجي':f.solidUnits?'بلورات قبل استقرار المحلول':f.saturated?'تركيز مشبع دون صلب باقٍ':'كل الملح ذائب؛ لا سطح بلورة',20);
  detail+=text(225,432,f.spec.ions[0]+' أزرق   '+f.spec.ions[1]+' بنفسجي',21);
  return content+`<g data-solubility-frame data-salt="${f.salt}" data-volume="${f.displayedVolume.toFixed(4)}" data-water-level="${f.waterLevel.toFixed(4)}" data-solid-units="${f.solidUnits.toFixed(6)}" data-dissolved="${f.dissolved.toPrecision(9)}" data-exchange="${f.exchange}" data-outward="${f.outwardCount}" data-inward="${f.inwardCount}" data-outward-ions="${f.exchangeIons.join(',')}" data-inward-ions="${f.exchangeIons.join(',')}" data-arrival="${f.arrival.toFixed(4)}" data-settling="${f.settling.toFixed(4)}" data-stage="${f.phase}" data-phase="${f.time.toFixed(3)}">`+(portrait?`<g>${beaker}</g><g transform="translate(0 440)">${detail}</g>`:`<g>${beaker}</g><g transform="translate(460 0)">${detail}</g>`)+`</g>`;
}

/** One local canvas: actual beaker and a separate magnified crystal interface. */
export function mountSolubilityScene(canvas) {
  if (!canvas) return null;
  let renderer;
  try {
    const context = canvas.getContext('webgl2', {antialias: true, alpha: false});
    if (!context) return null;
    renderer = new THREE.WebGLRenderer({canvas, context, antialias: true, alpha: false});
  } catch { return null; }
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.autoClear = false;
  const apparatus = new THREE.Scene(), magnified = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 2.6, -2.6, .1, 35); camera.position.set(5.3, 4.3, 8); camera.lookAt(-.25, 1.8, 0);
  const detailCamera = new THREE.OrthographicCamera(-2.6, 2.6, 2.5, -2.5, .1, 25); detailCamera.position.set(0, 0, 8);
  const geometries = new Set(), materials = new Set(), textures = new Set();
  const mat = (color, roughness = .4, metalness = 0, extra = {}) => { const m = new THREE.MeshStandardMaterial({color, roughness, metalness, ...extra}); materials.add(m); return m; };
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => { geometries.add(geometry); const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const box = (p,w,h,d,m,x,y,z=0) => add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const tube = (p, points, radius, material) => { const curve = new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))); return add(p,new THREE.TubeGeometry(curve,32,radius,12,false),material); };
  const glass = mat('#deeff2', .12, .03, {transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false});
  const glassEdge = mat('#b5d7de', .2, .1, {transparent: true, opacity: .65});
  const waterMat = mat('#a3d5e2', .18, .02, {transparent: true, opacity: .21, side: THREE.DoubleSide, depthWrite: false});
  const waterSurfaceMat = mat('#bfe8eb', .16, .05, {transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false});
  const steel = mat('#8fa5ad', .28, .68), darkSteel = mat('#455a63', .42, .45), polymer = mat('#e7eeeb', .65), benchMat = mat('#9caeaa', .85), wallMat = mat('#e0e8e5', .95);
  const crystalMat = mat('#e8e0cf', .3, .03), cation = mat('#539cc3', .26, .15), anion = mat('#b18ac4', .3, .1);
  const floor = box(apparatus,9,.14,6,benchMat,0,-.1,0); floor.receiveShadow=true;
  box(apparatus,10,6,.1,wallMat,0,2.8,-2.1);
  const matPad=box(apparatus,3.2,.06,2.7,polymer,0,.02,0);matPad.receiveShadow=true;
  const beaker=add(apparatus,new THREE.CylinderGeometry(1.12,1.06,2.65,72,1,true),glass,0,1.43,0);beaker.renderOrder=5;
  add(apparatus,new THREE.CylinderGeometry(1.06,1.06,.055,72),glassEdge,0,.13,0);
  for(const y of [.16,2.755]){const rim=add(apparatus,new THREE.TorusGeometry(y>2?1.12:1.06,.025,12,72),glassEdge,0,y,0);rim.rotation.x=Math.PI/2;}
  const water=add(apparatus,new THREE.CylinderGeometry(1.055,1.01,1,64,1,true),waterMat);
  const surface=add(apparatus,new THREE.CircleGeometry(1.055,64),waterSurfaceMat);surface.rotation.x=-Math.PI/2;surface.renderOrder=4;
  add(apparatus,new THREE.CircleGeometry(1.01,64),waterSurfaceMat,0,.18,0).rotation.x=-Math.PI/2;
  for(let i=0;i<7;i++){
    const y=.26+i*.285;const tick=box(apparatus,i%2?.14:.23,.018,.012,darkSteel,.61,y,.90);tick.rotation.y=-.4;
  }
  // Wash bottle is clamped on a stand; its nozzle ends above the open beaker.
  box(apparatus,.9,.11,.85,darkSteel,-2.03,.04,0);
  add(apparatus,new THREE.CylinderGeometry(.035,.035,3.65,24),steel,-2.25,1.88,-.1);
  box(apparatus,.65,.055,.07,steel,-1.97,3.1,-.1);
  const bottle=add(apparatus,new THREE.CylinderGeometry(.30,.32,.82,48),polymer,-1.68,3.02,0);bottle.castShadow=true;
  add(apparatus,new THREE.CylinderGeometry(.13,.13,.14,32),darkSteel,-1.68,3.50,0);
  tube(apparatus,[[-1.68,3.53,0],[-1.68,3.77,0],[-1.36,3.77,0],[-.67,3.18,0]],.035,polymer);
  const waterDrops=Array.from({length:6},()=>add(apparatus,new THREE.SphereGeometry(.035,16,12),waterSurfaceMat));
  const spoon=new THREE.Group();spoon.position.set(.6,3.1,0);spoon.rotation.z=-.13;apparatus.add(spoon);
  const bowl=add(spoon,new THREE.SphereGeometry(.30,32,16,0,Math.PI*2,0,Math.PI/2),steel);bowl.scale.set(1,.22,.7);bowl.rotation.z=Math.PI;
  const handle=box(spoon,1.20,.035,.12,steel,.83,.03,0);handle.rotation.z=.13;handle.castShadow=true;
  const incoming=Array.from({length:7},()=>add(apparatus,new THREE.DodecahedronGeometry(.045,0),crystalMat));
  const crystalGeometry=new THREE.DodecahedronGeometry(.10,0),crystals=[];
  for(let i=0;i<36;i++){
    const angle=i*2.399,r=.13+((i*17)%70)/100;
    const grain=add(apparatus,crystalGeometry,crystalMat,Math.cos(angle)*r,.23+(i%3)*.04,Math.sin(angle)*r);grain.rotation.set(i*.7,i*.2,i);grain.castShadow=true;crystals.push(grain);
  }
  const ionGeometry=new THREE.SphereGeometry(.037,16,12),ions=[];
  for(let i=0;i<36;i++)ions.push(add(apparatus,ionGeometry,i%3?cation:anion));
  const key=new THREE.DirectionalLight('#fff0d8',3.8);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:5,bottom:-4});key.shadow.normalBias=.025;
  const side=new THREE.DirectionalLight('#d3eafa',1.7);side.position.set(4,4,-3);apparatus.add(key,side,new THREE.HemisphereLight('#f5fbff','#69776c',1.9));

  // A cut surface, not a claimed crystal lattice. Colours identify ion species.
  const solidGroup=new THREE.Group();magnified.add(solidGroup);
  for(let i=0;i<18;i++){
    const node=add(solidGroup,new THREE.SphereGeometry(.15,24,16),i%3?cation:anion,-1.7+i%6*.31,-.84-Math.floor(i/6)*.30,0);node.scale.setScalar(1);
  }
  const detailIons=[];
  for(let i=0;i<12;i++)detailIons.push(add(magnified,new THREE.SphereGeometry(.09,24,18),i%3?cation:anion));
  const departing=[],returning=[];
  for(let i=0;i<6;i++){
    departing.push(add(magnified,new THREE.SphereGeometry(.105,24,18),cation));
    returning.push(add(magnified,new THREE.SphereGeometry(.105,24,18),cation));
  }
  magnified.add(new THREE.HemisphereLight('#f4faff','#66727e',2.8));const detailLight=new THREE.DirectionalLight('#fff4d8',2.6);detailLight.position.set(-3,4,5);magnified.add(detailLight);
  const arrowMat=mat('#ba7746',.5),reverseMat=mat('#4b8f93',.5);
  const arrow=(x,up,m)=>{const group=new THREE.Group();magnified.add(group);group.position.set(x,-.15,0);box(group,.032,.72,.032,m,0,0);const tip=add(group,new THREE.ConeGeometry(.09,.19,20),m,0,up?.46:-.46);if(!up)tip.rotation.z=Math.PI;return group;};
  const upArrow=arrow(-.95,true,arrowMat),downArrow=arrow(.95,false,reverseMat);
  const labels=[];
  const label=(parent,value,x,y,width=4.6,font=44)=>{
    const image=document.createElement('canvas');image.width=1024;image.height=128;const ctx=image.getContext('2d');
    const texture=new THREE.CanvasTexture(image);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
    const m=new THREE.SpriteMaterial({map:texture,depthTest:false,toneMapped:false});materials.add(m);const sprite=new THREE.Sprite(m);sprite.position.set(x,y,1.2);sprite.scale.set(width,width/8,1);sprite.renderOrder=10;parent.add(sprite);const entry={ctx,texture,value,font,sprite};labels.push(entry);return entry;
  };
  const detailTitle=label(magnified,'تكبير عند سطح البلورة',0,1.86,4.7,48);
  const exchangeLabel=label(magnified,'أضف ملحًا حتى تبقى بلورات',0,1.38,4.9,37);
  const ionKey=label(magnified,'Ag⁺     SO₄²⁻',0,-1.94,4.6,43);
  const directionLabel=label(magnified,'ذوبان ↑      ↓ ترسيب',0,.72,4.2,42);
  label(apparatus,'ماء',-1.68,3.04,.5,46);
  const volumeLabel=label(apparatus,'1 L',.65,1.05,.75,48);
  let alive=true,lost=false,last=null,width=1,height=1,lastLabel='',theme='';
  const unavailable=e=>{e?.preventDefault();if(!alive||lost)return;lost=true;canvas.dispatchEvent(new Event('solubility-render-unavailable'));};
  canvas.addEventListener('webglcontextlost',unavailable);
  const viewport=(scene,camera,x,y,w,h)=>{renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.clear();renderer.render(scene,camera);};
  function render(state={}){
    if(!renderer||!alive||lost)return false;if(renderer.getContext().isContextLost()){unavailable();return false;}
    last={...state,solubilityFrom:state.solubilityFrom?{...state.solubilityFrom}:null};const f=solubilityFrameState(state),stacked=width<600,dark=document.documentElement.dataset.theme==='dark';
    const depth=f.waterLevel-.18;water.scale.y=depth;water.position.y=.18+depth/2;surface.position.y=f.waterLevel;
    volumeLabel.value=f.displayedVolume.toFixed(2)+' L';volumeLabel.sprite.position.y=f.waterLevel+.13;
    waterDrops.forEach((d,i)=>{const q=f.actionAge<.45?f.dropProgress:(f.actionAge*2.2+i/6)%1;d.visible=f.pouring&&(f.actionAge<.45?i===0:true);d.position.set(-.67,3.16-(3.16-f.waterLevel)*q,0);d.scale.set(1,1.45,1);});
    incoming.forEach((d,i)=>{const q=f.crystalProgress;d.visible=f.fallingCrystals&&i<Math.min(7,f.arrivingUnits*7);d.position.set(.5+Math.sin(i*7)*.12,3.03-(3.03-f.waterLevel)*q+(i%3)*.035,Math.cos(i*5)*.12);});
    spoon.rotation.z=f.fallingCrystals?-.13-f.crystalProgress*.4:-.13;
    const visibleAmount=Math.min(36,f.solidUnits*13);
    crystals.forEach((g,i)=>{const scale=bound(visibleAmount-i,0,1,0);g.visible=scale>1e-5;g.scale.setScalar(Math.cbrt(scale));});
    const concentrationFraction=f.saturation?f.dissolved/f.saturation:0,count=Math.round(concentrationFraction*30);
    ions.forEach((ion,i)=>{ion.visible=i<count;const angle=i*2.399+f.time*.18;ion.position.set(Math.sin(angle)*(.25+i%4*.16),.32+((i*.138+f.time*.027)%.95)*Math.max(.05,f.waterLevel-.43),Math.cos(angle*.8)*(.23+i%3*.21));});
    solidGroup.visible=f.solidUnits>1e-8;solidGroup.scale.setScalar(Math.min(1,Math.cbrt(Math.max(0,f.solidUnits))));
    detailIons.forEach((ion,i)=>{ion.visible=i<Math.round(concentrationFraction*12);ion.material=i%3?cation:anion;ion.position.set(-1.9+(i*1.17)%3.8,.04+(i*.31)%1.15+Math.sin(f.time*.5+i)*.045,.12);});
    const species=i=>i%f.spec.coefficients.reduce((a,b)=>a+b,0)<f.spec.coefficients[0]?cation:anion;
    ions.forEach((ion,i)=>{ion.material=species(i);});detailIons.forEach((ion,i)=>{ion.material=species(i);});
    departing.forEach((ion,i)=>{const q=(f.time*.2+i/6)%1;ion.visible=f.exchange&&i<f.outwardCount;ion.material=species(i);ion.position.set(-1.28+Math.sin(q*Math.PI)*.15,-.75+q*1.25,.32);});
    returning.forEach((ion,i)=>{const q=(f.time*.2+i/6)%1;ion.visible=f.exchange&&i<f.inwardCount;ion.material=species(i);ion.position.set(1.28-Math.sin(q*Math.PI)*.15,.5-q*1.25,.32);});
    upArrow.visible=downArrow.visible=f.exchange;directionLabel.sprite.visible=f.exchange;
    const phaseMessage={
      'water-arriving':'تصل قطرات الماء إلى الكأس',
      'water-level-rising':'يرتفع منسوب الماء بعد الإضافة',
      'crystals-descending':'تهبط البلورات من الملعقة',
      'crystals-landing':'تصل البلورات إلى الماء',
      'material-arriving':'تصل الكمية الرمزية إلى الماء',
      dissolving:'ذوبان محسوب تدريجيًا',
    };
    exchangeLabel.value=f.transitioning?phaseMessage[f.phase]||'يستقر التركيز':f.exchange?'ذوبان وترسيب متوازنان ومستمران':f.saturated?'محلول مشبع دون بلورات باقية':'كل المذاب في المحلول؛ لا سطح بلورة';
    detailTitle.value=f.spec.formula+' — سطح بلورة توضيحي';ionKey.value=f.spec.ions[0]+'  أزرق     '+f.spec.ions[1]+'  بنفسجي';
    const labelKey=[dark,stacked,f.salt,exchangeLabel.value,volumeLabel.value].join('|');
    if(labelKey!==lastLabel){lastLabel=labelKey;for(const l of labels){l.ctx.clearRect(0,0,1024,128);l.ctx.fillStyle=dark?'#e8f1f3':'#294651';l.ctx.font=`bold ${l.font*(stacked&&l.sprite.parent===magnified?1.55:1)}px Arial`;l.ctx.textAlign='center';l.ctx.textBaseline='middle';l.ctx.direction='rtl';l.ctx.fillText(l.value,512,64,990);l.texture.needsUpdate=true;}}
    if(theme!==String(dark)){theme=String(dark);apparatus.background=new THREE.Color(dark?'#24363c':'#dce6e3');magnified.background=new THREE.Color(dark?'#20313b':'#edf3f2');benchMat.color.set(dark?'#536c68':'#9caeaa');wallMat.color.set(dark?'#3b5359':'#e0e8e5');}
    const gap=4,mainW=stacked?width:Math.floor(width*.55),mainH=stacked?Math.floor(height*.55):height,detailW=stacked?width:width-mainW-gap,detailH=stacked?height-mainH-gap:height;
    const a=mainW/mainH,h=Math.max(2.35,2.65/a);camera.left=-h*a;camera.right=h*a;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();
    const b=detailW/detailH,k=Math.max(2.2,2.6/b);detailCamera.left=-k*b;detailCamera.right=k*b;detailCamera.top=k;detailCamera.bottom=-k;detailCamera.updateProjectionMatrix();
    renderer.setScissorTest(false);renderer.setClearColor(dark?'#617b81':'#a2b6b6');renderer.clear();renderer.setScissorTest(true);
    viewport(apparatus,camera,0,stacked?height-mainH:0,mainW,mainH);viewport(magnified,detailCamera,stacked?0:mainW+gap,0,detailW,detailH);renderer.setScissorTest(false);
    Object.assign(canvas.dataset,{salt:f.salt,volume:f.displayedVolume.toFixed(4),targetVolume:String(f.volume),addedUnits:f.displayedUnits.toFixed(4),solidUnits:f.solidUnits.toFixed(6),dissolved:f.dissolved.toPrecision(9),waterLevel:f.waterLevel.toFixed(4),exchange:String(f.exchange),outward:String(f.outwardCount),inward:String(f.inwardCount),outwardIons:f.exchangeIons.join(','),inwardIons:f.exchangeIons.join(','),pouring:String(f.pouring),arrival:f.arrival.toFixed(4),settling:f.settling.toFixed(4),stage:f.phase,phase:f.time.toFixed(3),layout:stacked?'stacked':'side-by-side'});
    const phaseText=phaseMessage[f.phase]|| (f.exchange?'ذوبان وترسيب متوازنان عند سطح البلورة':f.saturated?'محلول مشبع':'محلول غير مشبع');
    canvas.setAttribute('aria-label',`${f.spec.formula} في كأس؛ حجم الماء ${f.displayedVolume.toFixed(2)} لتر. ${phaseText}. تكبير مفاهيمي، ألوان الأيونات رمزية.`);return true;
  }
  const resize=()=>{if(!alive||lost||!renderer)return;width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);renderer.setSize(width,height,false);if(last)render(last);};
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
  const themeObserver=new MutationObserver(()=>{if(last)render(last);});themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  return {render,resize,dispose(){if(!alive)return;alive=false;resizeObserver.disconnect();themeObserver.disconnect();canvas.removeEventListener('webglcontextlost',unavailable);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer?.dispose();renderer=null;}};
}
