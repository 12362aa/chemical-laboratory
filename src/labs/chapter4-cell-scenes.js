import * as THREE from '../../vendor/three/build/three.module.min.js';
import {finiteDaniellTransfer,depositedMass} from '../chemistry/chapter4.js';

const clamp=v=>Math.max(0,Math.min(1,v));
const vector=p=>new THREE.Vector3(...p);

/** Local, qualitative apparatus models. Amounts come from the lesson's chemistry. */
export function mountCellScene(canvas,type){
 let renderer;
 try{const context=canvas.getContext('webgl2',{antialias:true});if(!context)return null;renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});}catch{return null;}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#dfe6e2');
 const camera=new THREE.PerspectiveCamera(34,1,.1,45);camera.position.set(5.2,4.1,9.6);camera.lookAt(0,1.1,0);
 const mat=(color,metalness=.05,roughness=.42)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const steel=mat('#b0bdc0',.58,.28),dark=mat('#30464e',.3,.4),red=mat('#b93f32',.05,.35),black=mat('#252b31',.05,.38),cu=mat('#c47c4b',.52,.26),zn=mat('#a8b4bd',.5,.3),silver=mat('#e0e5e5',.52,.2);
 const glass=new THREE.MeshPhysicalMaterial({color:'#effcff',roughness:.09,transmission:.86,thickness:.06,ior:1.46,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false});
 const edge=new THREE.MeshStandardMaterial({color:'#eaf8f8',roughness:.15,metalness:.18,transparent:true,opacity:.78});
 const add=(parent,geometry,material,x=0,y=0,z=0)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
 const box=(parent,w,h,d,material,x,y,z=0)=>add(parent,new THREE.BoxGeometry(w,h,d),material,x,y,z);
 const ball=(parent,r,material,x=0,y=0,z=0)=>add(parent,new THREE.SphereGeometry(r,16,12),material,x,y,z);
 const tube=(parent,points,radius,material)=>{const curve=new THREE.CatmullRomCurve3(points.map(vector));add(parent,new THREE.TubeGeometry(curve,72,radius,12,false),material);return curve;};
 const text=(parent,value,x,y,z,width=1.3,height=.28)=>{
  const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='#f3f6eedd';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#97aca6';ctx.lineWidth=4;ctx.strokeRect(2,2,508,108);ctx.fillStyle='#263e42';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,256,58,485);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,transparent:true,toneMapped:false}));sprite.renderOrder=20;sprite.position.set(x,y,z);sprite.scale.set(width,height,1);parent.add(sprite);return sprite;
 };
 function beaker(parent,x=0,z=0,r=.86,height=1.8,color='#5aabcf'){
  const group=new THREE.Group();group.position.set(x,0,z);parent.add(group);
  add(group,new THREE.CylinderGeometry(r,r*.91,height,64,1,true),glass,0,height/2+.1);
  add(group,new THREE.CylinderGeometry(r*.91,r*.91,.045,64),edge,0,.1);
  for(const[y,rr,thick]of[[height+.1,r,.035],[.14,r*.92,.018]]){const rim=add(group,new THREE.TorusGeometry(rr,thick,10,64),edge,0,y);rim.rotation.x=Math.PI/2;}
  const liquid=new THREE.MeshPhysicalMaterial({color,roughness:.25,transparent:true,opacity:.43,side:THREE.DoubleSide,depthWrite:false,clearcoat:.9});
  const solution=add(group,new THREE.CylinderGeometry(r*.94,r*.86,height*.65,64),liquid,0,.16+height*.325);
  // Graduations and long reflections make the vessel's front surface legible.
  for(let i=0;i<5;i++){const mark=box(group,.12+(i%2?.04:0),.013,.012,mat('#5e7883',0,.8),r*.48,.44+i*.23,r*.8);mark.rotation.y=.15;}
  const highlight=box(group,.025,height*.72,.014,edge,-r*.58,height*.53,r*.77);highlight.rotation.z=-.035;
  return {group,liquid,solution};
 }
 const tabletop=box(scene,13,.2,8,mat('#70827e',.03,.8),0,-.11);tabletop.receiveShadow=true;
 const wall=box(scene,16,7,.1,mat('#dce6e0',0,.9),0,3.3,-3.1);wall.receiveShadow=true;
 for(let x=-7;x<8;x+=1.4)box(scene,.015,6,.014,mat('#c2d0c7',0,.9),x,3.1,-3.03);
 const key=new THREE.DirectionalLight('#fff3dd',3.6);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5});
 const fill=new THREE.DirectionalLight('#cfe9ff',1.5);fill.position.set(5,3,-2);scene.add(key,fill,new THREE.HemisphereLight('#f1fbff','#59695f',2));
 const particleMats=[mat('#80b1d1',.1,.3),mat('#b39cbd',.1,.3),mat('#efd079',.1,.3)];
 const system=new THREE.Group();scene.add(system);
 let apparatus;

 function makeDaniell(){
  const split=new THREE.Group();system.add(split);
  const left=beaker(split,-1.35,0,.85,1.85,'#bddce0'),right=beaker(split,1.35,0,.85,1.85,'#3498c9');
  const zinc=box(split,.24,1.9,.58,zn,-1.7,1.38,.02),copper=box(split,.22,1.9,.58,cu,1.7,1.38,.02);zinc.castShadow=copper.castShadow=true;
  const bridge=new THREE.Group();split.add(bridge);
  const bridgeCurve=tube(bridge,[[-.94,1.04,0],[-.94,2.1,0],[-.72,2.4,0],[.72,2.4,0],[.94,2.1,0],[.94,1.04,0]],.105,glass);
  tube(bridge,[[-.94,1.04,0],[-.94,2.1,0],[-.72,2.4,0],[.72,2.4,0],[.94,2.1,0],[.94,1.04,0]],.055,new THREE.MeshStandardMaterial({color:'#c2b4d1',transparent:true,opacity:.55,roughness:.45}));
  for(const x of[-.94,.94])add(bridge,new THREE.CylinderGeometry(.11,.11,.12,24),mat('#bbaa8f',0,.9),x,1.02);
  text(bridge,'Na₂SO₄',0,2.65,0,1.2,.27);
  const meter=box(split,1.45,.65,.55,dark,0,.47,1.35);meter.castShadow=true;
  box(split,1.2,.34,.025,mat('#d4e5cd',0,.45),0,.54,1.645);text(split,'E° 1.10 V',0,.55,1.68,1.08,.24);
  const leftLead=tube(split,[[-1.7,2.36,.02],[-2.0,2.75,-.15],[-1.4,2.92,-1.1],[-1.05,.48,-.9],[-1.05,.22,-.65]],.035,black);
  tube(split,[[-.65,.22,-.65],[-.55,.2,.4],[-.55,.72,1.35]],.035,black);
  const rightLead=tube(split,[[.55,.72,1.35],[.75,1.05,.6],[1.4,2.92,-1.1],[2.0,2.75,-.15],[1.7,2.36,.02]],.035,red);
  for(const[x,m]of[[-1.7,black],[1.7,red]])box(split,.32,.12,.67,m,x,2.36,.02);
  const switchBase=box(split,.56,.09,.3,dark,-.85,.13,-.65),switchArm=new THREE.Group();switchArm.position.set(-1.05,.22,-.65);split.add(switchArm);box(switchArm,.4,.035,.06,cu,.2,0);switchBase.castShadow=true;
  for(const x of[-1.05,-.65])ball(split,.045,cu,x,.22,-.65);
  text(split,'Zn −',-1.65,2.55,.25,.74,.25);text(split,'Cu +',1.74,2.55,.25,.74,.25);
  text(split,'محلول ملح الخارصين',-1.35,.35,1.05,1.55,.27);text(split,'محلول CuSO₄',1.35,.35,1.05,1.5,.27);
  const bridgeIons=Array.from({length:8},(_,i)=>({mesh:ball(bridge,.045,particleMats[i%2]),index:i}));
  const electrons=Array.from({length:10},(_,i)=>({mesh:ball(split,.035,particleMats[2]),curve:i%2?rightLead:leftLead,index:i}));
  const ions=Array.from({length:20},(_,i)=>({mesh:ball(split,.045,particleMats[i%2]),index:i}));
  const direct=new THREE.Group();system.add(direct);const single=beaker(direct,0,0,1.2,2.05,'#3498c9');
  const directZinc=box(direct,.3,2.1,.64,zn,0,1.5,0),deposit=box(direct,.06,1.15,.7,cu,-.17,1.06,.03);directZinc.castShadow=deposit.castShadow=true;
  text(direct,'Zn في CuSO₄',0,2.85,0,1.8,.3);text(direct,'Cu يترسب على Zn',0,.34,1.4,2.3,.3);
  const directIons=Array.from({length:16},(_,i)=>({mesh:ball(direct,.047,particleMats[i%2]),index:i}));
  return{split,left,right,zinc,copper,bridge,bridgeCurve,bridgeIons,electrons,ions,switchArm,direct,single,directZinc,deposit,directIons};
 }

 function makePlating(){
  camera.position.set(4.5,3.7,8.1);camera.lookAt(.3,1.13,0);
  const cell=beaker(system,-.75,0,1.45,2.25,'#c6e6e9');
  const objectMaterial=mat('#817a65',.12,.7),pot=new THREE.Group();pot.position.set(-1.16,.35,.13);system.add(pot);
  const points=[[.13,0],[.36,.04],[.53,.18],[.57,.41],[.51,.65],[.34,.78],[.28,.82]].map(([x,y])=>new THREE.Vector2(x,y));
  const body=add(pot,new THREE.LatheGeometry(points,64),objectMaterial,0,.04);body.castShadow=true;
  const lid=add(pot,new THREE.SphereGeometry(.35,48,20,0,Math.PI*2,0,Math.PI/2),objectMaterial,0,.84);lid.scale.y=.38;lid.castShadow=true;
  ball(pot,.075,objectMaterial,0,1.03,0);
  const spoutCurve=new THREE.CatmullRomCurve3([[-.42,.45,0],[-.64,.53,0],[-.78,.77,0],[-.91,.87,0]].map(vector));
  const spout=add(pot,new THREE.TubeGeometry(spoutCurve,40,.09,20,false),objectMaterial);spout.castShadow=true;
  add(pot,new THREE.CylinderGeometry(.09,.07,.05,20),dark,-.92,.89,0).rotation.z=-.5;
  const handle=add(pot,new THREE.TorusGeometry(.35,.055,16,64,Math.PI*1.4),objectMaterial,.49,.51,0);handle.rotation.z=-Math.PI*.7;handle.scale.x=.8;handle.castShadow=true;
  const silverPlate=box(system,.18,1.92,.48,silver,-.05,1.44,0);silverPlate.castShadow=true;
  // A clip suspends the body in the electrolyte, independent of its spout.
  const hanger=tube(system,[[-1.16,1.25,.13],[-1.16,2.58,.13],[-1.55,2.58,.13]],.035,steel);
  box(system,.28,.12,.22,steel,-1.16,1.31,.13);
  const supply=box(system,1.45,.75,.8,dark,2.0,.4,-.3);supply.castShadow=true;
  box(system,.72,.28,.03,mat('#d8e8d0',0,.5),1.85,.52,.12);text(system,'مصدر DC',1.83,.53,.15,.68,.19);
  const leftLead=new THREE.Group(),rightLead=new THREE.Group();system.add(leftLead,rightLead);
  const potWire=tube(leftLead,[[1.65,.82,-.1],[1.3,1.36,.35],[.4,2.75,.42],[-1.16,2.75,.42],[-1.16,2.58,.13]],.035,black);
  const plateWire=tube(rightLead,[[2.4,.82,-.1],[2.3,1.45,.32],[1,2.9,.35],[-.05,2.9,.35],[-.05,2.42,0]],.035,red);
  const leftTerminal=ball(system,.075,black,1.65,.82,-.1),rightTerminal=ball(system,.075,red,2.4,.82,-.1);
  const negLabel=text(system,'−',1.62,1.06,-.1,.25,.25),posLabel=text(system,'+',2.43,1.06,-.1,.25,.25);
  const electrons=Array.from({length:8},(_,i)=>({mesh:ball(system,.035,particleMats[2]),curve:i%2?plateWire:potWire,index:i}));
  const ions=Array.from({length:14},(_,i)=>({mesh:ball(system,.04,particleMats[1]),index:i}));
  text(system,'AgNO₃',-.75,.28,1.62,1.1,.3);text(system,'إبريق',-1.3,1.8,.75,.8,.25);text(system,'Ag',.07,2.52,.14,.5,.25);
  return{cell,objectMaterial,pot,silverPlate,leftLead,rightLead,leftTerminal,rightTerminal,negLabel,posLabel,electrons,ions};
 }
 apparatus=type==='daniell-cell'?makeDaniell():makePlating();
 let lastState=null,alive=true,lost=false;
 const onLost=event=>{event?.preventDefault();if(!alive||lost)return;lost=true;canvas.dispatchEvent(new Event('cell-render-unavailable'));};
 canvas.addEventListener('webglcontextlost',onLost);
 function render(s){
  if(!renderer||!alive||lost)return false;if(renderer.getContext().isContextLost()){onLost();return false;}lastState=s;
  const phase=Number(s.phase)||0;
  if(type==='daniell-cell'){
   const a=apparatus,direct=s.mode==='direct',q=finiteDaniellTransfer(+s.zinc,+s.copper,Math.min(+s.zinc,+s.copper)*s.progress),working=s.active&&(direct||s.closed&&s.bridge&&(s.bridgeLift??0)<.05)&&!q.stopped;
   a.split.visible=!direct;a.direct.visible=direct;
   a.zinc.scale.x=Math.max(.1,q.zincLeft/s.zinc);a.copper.scale.x=1+q.copperDeposited*1.8;
   a.right.liquid.opacity=.13+.43*q.copperIonLeft/s.copper;a.single.liquid.opacity=a.right.liquid.opacity;
   a.bridge.position.y=(s.bridgeLift??(s.bridge?0:1))*1.25;a.switchArm.rotation.z=s.closed?0:.7;
   for(const{mesh,index}of a.bridgeIons){const p=(phase*.12+index/8)%1;mesh.position.copy(a.bridgeCurve.getPointAt(index%2?p:1-p));mesh.visible=working&&!direct;}
   for(const{mesh,curve,index}of a.electrons){mesh.position.copy(curve.getPointAt((phase*.17+index/10)%1));mesh.visible=working&&!direct;}
   for(const{mesh,index}of a.ions){const right=index>=10,x=right?1.35:-1.35;mesh.position.set(x+.55*Math.sin(index*3.1+phase*.4),.4+(index%4)*.23,.28+.3*Math.cos(index*4.2+phase*.4));mesh.visible=!right||index%2||index%10<Math.ceil(q.copperIonLeft/s.copper*10);}
   a.directZinc.scale.x=Math.max(.12,q.zincLeft/s.zinc);a.deposit.visible=q.copperDeposited>0;a.deposit.scale.x=.5+q.copperDeposited*6;a.deposit.position.x=-.15*a.directZinc.scale.x-.03*a.deposit.scale.x;
   for(const{mesh,index}of a.directIons){mesh.position.set(.8*Math.sin(index*2.2+phase*.35),.4+(index%4)*.27,.32+.5*Math.cos(index*4.3+phase*.35));mesh.visible=index%2||index<Math.ceil(q.copperIonLeft/s.copper*16);}
   canvas.dataset.mode=s.mode;canvas.dataset.bridge=s.bridge?'inserted':'lifted';canvas.dataset.transfer=q.transfer.toFixed(6);canvas.dataset.working=String(working);
  }else{
   const a=apparatus,correct=s.polarity==='correct',valid=s.clean&&correct,Q=valid?s.charge*s.progress:0,mass=depositedMass(Q,107.88,1),working=s.active&&s.closed&&valid&&s.progress<1,coat=clamp(Q/9650);
   a.objectMaterial.color.copy(new THREE.Color(s.clean?'#98a9ae':'#776d55').lerp(new THREE.Color('#f2f4ef'),clamp(coat*2)));
   a.objectMaterial.metalness=s.clean?.5:.1;a.objectMaterial.roughness=s.clean?.36-coat*.2:.8;
   a.silverPlate.scale.x=1-coat*.6;
   a.leftLead.traverse(o=>{if(o.isMesh)o.material=correct?black:red});a.rightLead.traverse(o=>{if(o.isMesh)o.material=correct?red:black});a.leftTerminal.material=correct?black:red;a.rightTerminal.material=correct?red:black;
   a.negLabel.position.x=correct?1.62:2.43;a.posLabel.position.x=correct?2.43:1.62;
   for(const{mesh,curve,index}of a.electrons){const p=(phase*.18+index/8)%1;mesh.position.copy(curve.getPointAt(index%2?1-p:p));mesh.visible=working;}
   for(const{mesh,index}of a.ions){const p=(phase*.15+index/14)%1;mesh.position.set(working?-.1-p*.95:-.72+.65*Math.sin(index*2.1),.55+(index%4)*.18,.36+.22*Math.cos(index*3.4+phase*.3));mesh.visible=true;}
   canvas.dataset.polarity=s.polarity;canvas.dataset.clean=String(s.clean);canvas.dataset.mass=mass.toFixed(6);canvas.dataset.working=String(working);
  }
  renderer.render(scene,camera);return true;
 }
 const resize=()=>{if(!renderer||!alive||lost)return;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=w/h>1.4?1.18:1;camera.updateProjectionMatrix();if(lastState)render(lastState);};
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 return{render,dispose(){if(!alive)return;alive=false;observer.disconnect();canvas.removeEventListener('webglcontextlost',onLost);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);if(m.map)textures.add(m.map);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer?.dispose();renderer=null;}};
}
