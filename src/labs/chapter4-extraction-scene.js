import * as THREE from '../../vendor/three/build/three.module.min.js';
import {depositedMass} from '../chemistry/chapter4.js';
const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
const nonnegative=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;

export function extractionFrameState(s={}){
 const ready=Boolean(s.molten),Q=ready?nonnegative(s.charge)*clamp(s.progress):0;
 const stored=Math.min(Q,nonnegative(s.tappedCharge));
 const target=Math.min(Q-stored,nonnegative(s.drainTarget));
 const drain=clamp(s.drainProgress),transfer=target*clamp((drain-.12)/.76);
 const receiverCharge=stored+transfer,remainingCharge=Math.max(0,Q-receiverCharge);
 return{ready,Q,mass:depositedMass(Q,27,3),receiverMass:depositedMass(receiverCharge,27,3),remainingMass:depositedMass(remainingCharge,27,3),receiverCharge,remainingCharge,
  progress:clamp(s.progress),productFraction:Q/96500,remainingFraction:remainingCharge/96500,receiverFraction:receiverCharge/96500,
  working:ready&&nonnegative(s.charge)>0&&Boolean(s.active&&s.closed)&&clamp(s.progress)<1,
  pouring:ready&&Boolean(s.draining)&&target>0&&drain>.12&&drain<.88,
  valve:ready&&target>0&&s.draining?drain<.12?drain/.12:drain<.88?1:(1-drain)/.12:0,
  phase:Number.isFinite(s.phase)?Math.max(0,s.phase):0};
}

export function mountExtractionScene(canvas){
 let renderer;try{const context=canvas.getContext('webgl2',{antialias:true,alpha:false});if(!context)return null;renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});}catch{return null;}
 renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4,4,3,-3,.1,40);
 const mat=(color,metalness=.05,roughness=.65,more={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...more});
 const shell=mat('#728384',.75,.38),carbon=mat('#303a3c',.12,.93),brick=mat('#ae967c',.01,.92),silver=mat('#d8e0e2',.88,.24),red=mat('#9c3e36',.12,.45),black=mat('#253439',.15,.5),bathMat=mat('#697e85',.05,.65),solidBathMat=mat('#cbc7b7',.01,.98),porcelain=mat('#ddd7c8',.01,.86);
 const add=(g,geo,m,x=0,y=0,z=0)=>{const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;};
 const box=(g,w,h,d,m,x=0,y=0,z=0)=>add(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const pipe=(g,pts,r,m)=>{const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return{path,mesh:add(g,new THREE.TubeGeometry(path,40,r,10,false),m)};};
 const floor=box(scene,15,.14,10,mat('#879893',.01,.9),0,-.13);floor.receiveShadow=true;
 const key=new THREE.DirectionalLight('#fff2de',4.3);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(768,768);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-4});scene.add(key,new THREE.HemisphereLight('#f2fbff','#60736a',1.8));
 const fill=new THREE.DirectionalLight('#d3e8ff',1.6);fill.position.set(4,3,-4);scene.add(fill);
 const furnace=new THREE.Group();scene.add(furnace);furnace.position.x=-.6;
 box(furnace,4.1,.23,2.15,shell,0,.34);
 box(furnace,3.95,.15,2.05,carbon,0,.54);
 box(furnace,4.1,1.45,.17,shell,0,1.15,-1.04);
 box(furnace,3.9,1.32,.12,brick,0,1.15,-.9);
 box(furnace,3.65,1.18,.08,carbon,0,1.15,-.79);
 for(const side of [-1,1]){box(furnace,.22,1.45,2.15,shell,side*1.96,1.15);box(furnace,.15,1.31,1.95,brick,side*1.78,1.15);box(furnace,.12,1.16,1.8,carbon,side*1.64,1.15);}
 for(const x of [-1.6,1.6])for(const z of [-.75,.75])box(furnace,.16,.26,.18,shell,x,.1,z);
 // Front wall removed so the two distinct layers are visible in section.
 const bath=box(furnace,3.1,.67,1.64,bathMat,0,1.09,.05);
 const metal=box(furnace,3.1,.3,1.64,silver,0,.72,.05);
 const rods=[];for(const x of [-1.05,0,1.05]){
  const rod=add(furnace,new THREE.CylinderGeometry(.17,.17,1.55,24),carbon,x,1.92,0);rods.push(rod);add(furnace,new THREE.CylinderGeometry(.085,.085,.33,20),shell,x,2.84,0);
 }
 box(furnace,2.6,.14,.14,shell,0,3.01,0);
 const source=new THREE.Group();scene.add(source);source.position.set(-2.8,.65,-1.85);
 box(source,1.05,.77,.65,shell,0,.39);box(source,.76,.38,.025,black,0,.44,.34);
 box(source,.2,.08,.04,red,-.26,.82,.23);box(source,.2,.08,.04,black,.26,.82,.23);
 const plus=box(source,.1,.025,.02,red,-.2,.48,.36);box(source,.025,.1,.02,red,-.2,.48,.36);
 box(source,.1,.025,.02,silver,.2,.48,.36);
 pipe(scene,[[-3.05,1.5,-1.62],[-3.05,3.3,-1.1],[-.6,3.3,-.7],[-.6,3.01,0]],.035,red);
 pipe(scene,[[-2.55,1.5,-1.62],[-3.35,1.2,-.9],[-2.58,.54,.7]],.038,black);
 const spout=pipe(scene,[[1.04,.63,.3],[1.66,.63,.3],[1.9,.43,.3],[1.9,.36,.3]],.11,shell);
 const tap=new THREE.Group();scene.add(tap);tap.position.set(1.55,.63,.3);box(tap,.43,.06,.06,red,0,.21);add(tap,new THREE.CylinderGeometry(.045,.045,.21,14),shell,0,.1);
 const receiver=new THREE.Group();scene.add(receiver);receiver.position.set(1.95,.01,.3);
 add(receiver,new THREE.CylinderGeometry(.52,.36,.4,40,1,true),porcelain,0,.21);
 add(receiver,new THREE.CylinderGeometry(.36,.36,.035,32),porcelain,0,.025);
 const receiverMetal=add(receiver,new THREE.CylinderGeometry(.46,.35,.27,40),silver,0,.17);
 const streamPath=new THREE.CatmullRomCurve3([[1.9,.36,.3],[1.92,.28,.3],[1.95,.14,.3]].map(p=>new THREE.Vector3(...p)));
 const stream=add(scene,new THREE.TubeGeometry(streamPath,24,.055,10,false),silver);
 const streamDrops=Array.from({length:6},()=>add(scene,new THREE.SphereGeometry(.055,12,8),silver));
 const gasMat=mat('#d4e4e6',.01,.35,{transparent:true,opacity:.65});
 const bubbles=Array.from({length:24},(_,i)=>add(furnace,new THREE.SphereGeometry(.036,12,8),gasMat));
 const ions=Array.from({length:18},(_,i)=>add(furnace,new THREE.SphereGeometry(.03,12,8),mat(i%2?'#c2b4d4':'#a5c9d8')));
 let alive=true,lost=false,lastState=null;
 const setCamera=()=>{const a=Math.max(.1,canvas.clientWidth/Math.max(1,canvas.clientHeight)),mobile=a<1,h=Math.max(2.1,(mobile?3.3:3.9)/a);camera.position.set(mobile?2.2:4.2,3.55,8.2);camera.lookAt(-.3,1.5,0);camera.left=-h*a;camera.right=h*a;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();};
 function render(s={}){
  if(!alive||lost||!renderer||renderer.getContext().isContextLost())return false;lastState={...s};const f=extractionFrameState(s);
  bath.material=f.ready?bathMat:solidBathMat;metal.visible=f.remainingCharge>1e-8;
  const depth=f.remainingCharge>0?.52*Math.sqrt(clamp(f.remainingFraction)):0;metal.scale.y=Math.max(.001,depth/.3);metal.position.y=.62+depth*.5;
  bath.position.y=.62+depth+.335;
  rods.forEach(r=>{r.scale.y=1-f.productFraction*.2;r.position.y=1.92+f.productFraction*.15;});
  const receiverDepth=.27*Math.sqrt(clamp(f.receiverFraction));receiverMetal.visible=f.receiverCharge>1e-8;receiverMetal.scale.y=Math.max(.001,receiverDepth/.27);receiverMetal.position.y=.05+receiverDepth/2;
  stream.visible=f.pouring;tap.rotation.y=f.valve*Math.PI/2;
  streamDrops.forEach((drop,i)=>{drop.visible=f.pouring;drop.position.copy(streamPath.getPointAt((f.phase*.9+i/streamDrops.length)%1));drop.scale.set(.7,1.3,.7);});
  bubbles.forEach((b,i)=>{const q=(f.phase*.25+i/bubbles.length)%1;b.visible=f.working;b.position.set([-1.05,0,1.05][i%3]+Math.sin(i*2.4)*.16,1.17+q*1.1,Math.cos(i*2.4)*.18);b.scale.setScalar(.75+q*.45);});
  ions.forEach((b,i)=>{const q=(f.phase*.16+i/ions.length)%1;b.visible=f.working;b.position.set(-1.4+i%6*.53,i%2?1.1+q*.34:1.38-q*.5,(i%3-1)*.44);});
  Object.assign(canvas.dataset,{ready:String(f.ready),charge:f.Q.toFixed(3),productMass:f.mass.toFixed(6),remainingMass:f.remainingMass.toFixed(6),receiverMass:f.receiverMass.toFixed(6),pouring:String(f.pouring),valve:f.valve.toFixed(3),working:String(f.working),frame:f.phase.toFixed(3)});
  scene.background=new THREE.Color(document.documentElement.dataset.theme==='dark'?'#1e3033':'#dce6e2');renderer.render(scene,camera);return true;
 }
 const onLost=e=>{e.preventDefault();lost=true;canvas.dispatchEvent(new Event('extraction-render-unavailable'));};canvas.addEventListener('webglcontextlost',onLost);
 const resize=()=>{if(!alive||lost||!renderer)return;renderer.setSize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight),false);setCamera();if(lastState)render(lastState);};const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 const theme=new MutationObserver(()=>{if(lastState)render(lastState);});theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 return{render,dispose(){if(!alive)return;alive=false;observer.disconnect();theme.disconnect();canvas.removeEventListener('webglcontextlost',onLost);const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());renderer.dispose();renderer=null;}};
}
