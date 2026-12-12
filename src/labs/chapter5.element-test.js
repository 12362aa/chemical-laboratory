import * as THREE from '../../vendor/three/build/three.module.min.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const add = (scene, geometry, material, x=0, y=0, z=0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
};
const tube = (scene, points, radius, material) => {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => v(x, y, z)));
  add(scene, new THREE.TubeGeometry(curve, 64, radius, 12, false), material);
  return curve;
};

// These thresholds are steps of the symbolic display, not measured reaction times.
// A pre-wetted water detector cannot establish the source of H2O; it does not
// prevent the separately produced CO2 from reaching the limewater detector.
export function elementTestObservations(frame={}) {
  const active=Boolean(frame.active),wet=frame.mode==='wet';
  const value=Number(frame.progress);
  const progress=active&&Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;
  const sulfateBlue=wet||progress>.38,limewaterCloudy=progress>.65;
  return {active,wet,progress,gasVisible:progress>.08,sulfateBlue,limewaterCloudy,
    hydrogenEvidenceValid:!wet&&sulfateBlue,carbonEvidenceValid:limewaterCloudy};
}

/** A teaching model of the C/H evidence train; gas and particle counts are symbolic. */
export function mountElementTestBench(canvas) {
  const context = canvas.getContext('webgl2', {alpha: false, antialias: true, preserveDrawingBuffer: false});
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({canvas, context, antialias: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#5b6b6d');
  const camera = new THREE.OrthographicCamera(-4.8, 4.8, 3.5, -3.5, .1, 30);
  camera.position.set(5.5, 4.2, 9.2);
  camera.lookAt(.2, 1.35, 0);
  const steel = c => new THREE.MeshStandardMaterial({color:c, metalness:.75, roughness:.3});
  const glass = new THREE.MeshPhysicalMaterial({color:'#e8fbff', transmission:.94, thickness:.05, roughness:.12, transparent:true, opacity:.72, side:THREE.DoubleSide, depthWrite:false});
  const edge = new THREE.MeshPhysicalMaterial({color:'#b8e4ec', transparent:true, opacity:.8, roughness:.2});
  const water = new THREE.MeshPhysicalMaterial({color:'#9bc8d8', transparent:true, opacity:.5, roughness:.2, side:THREE.DoubleSide});
  const white = new THREE.MeshStandardMaterial({color:'#f6f1dc', roughness:.6});
  const copper = new THREE.MeshStandardMaterial({color:'#9d5f3f', metalness:.65, roughness:.34});
  const dark = steel('#384a52');
  const bench = steel('#526467');
  add(scene,new THREE.BoxGeometry(18,.2,7),bench,0,-.1,0).receiveShadow=true;
  add(scene,new THREE.BoxGeometry(18,7,.12),new THREE.MeshStandardMaterial({color:'#4a5c60',roughness:.9}),0,3,-2.8);
  const key = new THREE.DirectionalLight('#fff0d5',3.2); key.position.set(-4,7,5); key.castShadow=true; scene.add(key);
  scene.add(new THREE.HemisphereLight('#dcefff','#526466',1.8));
  const apparatus=new THREE.Group();scene.add(apparatus);
  // Stand and heated hard-glass combustion tube.
  add(apparatus,new THREE.CylinderGeometry(.5,.55,.13,32),dark,-3.65,.05,-.35).castShadow=true;
  add(apparatus,new THREE.CylinderGeometry(.1,.13,3.8,24),steel('#aeb9ba'),-3.65,1.95,-.35).castShadow=true;
  add(apparatus,new THREE.BoxGeometry(1.45,.14,.2),dark,-2.98,1.8,-.35);
  const combustionTube = add(apparatus,new THREE.CylinderGeometry(.22,.22,2.5,32,1,true),glass,-2.04,2.18,-.35);
  combustionTube.rotation.z=Math.PI/2;
  add(apparatus,new THREE.SphereGeometry(.22,24,12),glass,-3.29,2.18,-.35);
  add(apparatus,new THREE.TorusGeometry(.22,.018,10,32),edge,-.79,2.18,-.35).rotation.y=Math.PI/2;
  const stopper=new THREE.MeshStandardMaterial({color:'#9b8068',roughness:.85});
  add(apparatus,new THREE.CylinderGeometry(.21,.21,.13,28),stopper,-.79,2.18,-.35).rotation.z=Math.PI/2;
  // The upright cones start at the burner nozzle; their tips point toward the tube.
  add(apparatus,new THREE.CylinderGeometry(.36,.4,.14,32),dark,-2.05,.13,-.35);
  add(apparatus,new THREE.CylinderGeometry(.065,.075,.9,24),steel('#afbcc0'),-2.05,.64,-.35);
  add(apparatus,new THREE.CylinderGeometry(.11,.11,.12,24),dark,-2.05,1.08,-.35);
  const flame=new THREE.Group();flame.position.set(-2.05,1.14,-.35);apparatus.add(flame);
  const flameMaterial=new THREE.MeshStandardMaterial({color:'#84ccf0',emissive:'#3f9fe0',emissiveIntensity:.8,transparent:true,opacity:.8,depthWrite:false});
  add(flame,new THREE.ConeGeometry(.18,.82,24,1,true),flameMaterial,0,.41,0);
  add(flame,new THREE.ConeGeometry(.095,.46,24,1,true),new THREE.MeshStandardMaterial({color:'#cef5ff',emissive:'#78c7ff',emissiveIntensity:1,transparent:true,opacity:.85,depthWrite:false}),0,.23,0);
  const grains=Array.from({length:15},(_,i)=>{
    const material=new THREE.MeshStandardMaterial({color:i%3===0?'#695b4e':'#353b3d',metalness:i%3===0?.08:.22,roughness:.78});
    const particle=add(apparatus,new THREE.IcosahedronGeometry(.075+(i%3)*.014,1),material,-3.05+(i%8)*.28,2.18+((i*7)%3-.8)*.055,-.35+((i*5)%3-.8)*.055);
    particle.castShadow=true;
    return {particle,threshold:.08+i/15*.48};
  });
  const drying = add(apparatus,new THREE.CylinderGeometry(.25,.25,1.25,32,1,true),glass,.35,2.18,-.35); drying.rotation.z=Math.PI/2;
  for(const x of [-.275,.975])add(apparatus,new THREE.TorusGeometry(.25,.02,10,32),edge,x,2.18,-.35).rotation.y=Math.PI/2;
  const dryingSolid = add(apparatus,new THREE.CylinderGeometry(.21,.21,.4,28),white,.35,2.18,-.35); dryingSolid.rotation.z=Math.PI/2;
  add(apparatus,new THREE.CylinderGeometry(.65,.68,1.1,40),glass,2.7,.58,-.35);
  add(apparatus,new THREE.CylinderGeometry(.59,.59,.5,40),water,2.7,.55,-.35);
  add(apparatus,new THREE.TorusGeometry(.65,.025,10,40),edge,2.7,1.13,-.35).rotation.x=Math.PI/2;
  const limeTop=add(apparatus,new THREE.CylinderGeometry(.59,.59,.03,40),water,2.7,.82,-.35);
  const pipeGlass=new THREE.MeshPhysicalMaterial({color:'#badce5',transparent:true,opacity:.58,roughness:.19,side:THREE.DoubleSide,depthWrite:false});
  tube(apparatus,[[-.73,2.18,-.35],[-.5,2.18,-.35],[-.275,2.18,-.35]],.075,pipeGlass);
  const outletPoints=[[.975,2.18,-.35],[1.7,2.18,-.35],[2.4,2.18,-.35],[2.67,2.04,-.35],[2.7,1.6,-.35],[2.7,1.05,-.35],[2.7,.4,-.35]];
  tube(apparatus,outletPoints,.075,pipeGlass);
  // Follow the same connected glass route, including the widened sulfate chamber.
  const route=new THREE.CatmullRomCurve3([[-.73,2.18,-.35],[-.275,2.18,-.35],[.35,2.18,-.35],...outletPoints].map(([x,y,z])=>v(x,y,z)));
  const gas=Array.from({length:18},()=>add(apparatus,new THREE.SphereGeometry(.037,12,8),new THREE.MeshPhysicalMaterial({color:'#f2fdff',transparent:true,opacity:.82}),0,0,0));
  const bubbles=Array.from({length:12},()=>add(apparatus,new THREE.SphereGeometry(.045,12,8),new THREE.MeshPhysicalMaterial({color:'#e9fbff',transparent:true,opacity:.7}),0,0,0));
  const bounds=new THREE.Box3().setFromObject(apparatus),center=bounds.getCenter(new THREE.Vector3());
  camera.position.copy(center).add(v(5.5,3.3,9.2));camera.lookAt(center);camera.updateMatrixWorld();
  const corners=[];
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])corners.push(v(x,y,z));
  const cameraBounds=new THREE.Box3().setFromPoints(corners.map(point=>point.clone().applyMatrix4(camera.matrixWorldInverse)));
  function fitCamera(aspect){
    const halfX=(cameraBounds.max.x-cameraBounds.min.x)*.56,halfY=(cameraBounds.max.y-cameraBounds.min.y)*.56;
    const height=Math.max(halfY,halfX/aspect),width=height*aspect;
    camera.left=-width;camera.right=width;camera.top=height;camera.bottom=-height;camera.updateProjectionMatrix();
  }
  let lost=false,lastFrame=null;
  const onLost=e=>{e.preventDefault();lost=true;canvas.dispatchEvent(new Event('element-test-render-unavailable'));};
  canvas.addEventListener('webglcontextlost',onLost);
  const size=new ResizeObserver(()=>{if(lastFrame)render(lastFrame);}); size.observe(canvas);
  function render(frame={}) {
    if(lost)return false; lastFrame=frame;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return true;
    const ratio=renderer.getPixelRatio(); if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){renderer.setSize(w,h,false);fitCamera(w/h);}
    const evidence=elementTestObservations(frame);
    const p=evidence.progress,t=Number(frame.time)||0,active=evidence.active;
    const heating=active&&p<1;
    flame.visible=heating; canvas.dataset.heating=String(flame.visible); flame.scale.y=heating?.9+.1*Math.sin(t*5):.01;
    for(const {particle,threshold} of grains){
      const reduced=THREE.MathUtils.clamp((p-threshold)/.22,0,1);
      particle.material.color.set('#353b3d').lerp(new THREE.Color('#a45f3b'),reduced);
      particle.material.metalness=.2+.48*reduced;
    }
    gas.forEach((bead,i)=>{const q=(t*.17+i/gas.length)%1; bead.visible=evidence.gasVisible&&q<Math.min(1,p*1.25); if(bead.visible)bead.position.copy(route.getPointAt(q));});
    const cloud=evidence.limewaterCloudy; limeTop.material.color.set(cloud?'#f0eee0':'#9bc8d8'); limeTop.material.opacity=cloud?.7:.45;
    bubbles.forEach((bead,i)=>{const q=(t*.5+i/bubbles.length)%1;bead.visible=cloud&&q<.92;if(bead.visible)bead.position.set(2.7+(i%4)*.08-.12,.42+q*.36,-.35+(i%3)*.06-.06);});
    dryingSolid.material.color.set(evidence.sulfateBlue?'#4c97d1':'#f6f1dc');
    canvas.dataset.sulfateBlue=String(evidence.sulfateBlue); canvas.dataset.limewaterCloudy=String(cloud);
    canvas.dataset.hydrogenEvidenceValid=String(evidence.hydrogenEvidenceValid); canvas.dataset.carbonEvidenceValid=String(evidence.carbonEvidenceValid);
    canvas.dataset.gasParticles=String(gas.filter(bead=>bead.visible).length); canvas.dataset.limewaterBubbles=String(bubbles.filter(bead=>bead.visible).length);
    canvas.dataset.deliverySubmerged=String(outletPoints.at(-1)[1]<.82);
    canvas.dataset.apparatusFits=String(corners.every(point=>{const p=point.clone().project(camera);return Math.abs(p.x)<=1&&Math.abs(p.y)<=1;}));
    canvas.dataset.frame=t.toFixed(3);
    renderer.render(scene,camera); return true;
  }
  function dispose(){size.disconnect();canvas.removeEventListener('webglcontextlost',onLost);const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());renderer.dispose();if(!lost)renderer.forceContextLoss();}
  return {render,dispose};
}
