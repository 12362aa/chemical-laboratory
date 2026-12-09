import * as THREE from '../../vendor/three/build/three.module.min.js';

const clamp=value=>Math.max(0,Math.min(1,value));
const ease=value=>{const p=clamp(value);return p*p*(3-2*p);};
const point=values=>new THREE.Vector3(...values);

/** Original apparatus; positions and visual amounts explain the sequence, not measured rates. */
export function mountGravimetryScene(container,{fallback}={}){
 const canvas=document.createElement('canvas');
 canvas.className='gravimetry-canvas';
 canvas.setAttribute('role','img');
 canvas.setAttribute('aria-label','منضدة تحليل كتلي: ميزان وبوتقة خزفية وحامل تسخين وقمع ترشيح؛ تنتقل العينة بين الأجهزة قبل اعتماد كتلتها');
 let renderer;
 try {const context=canvas.getContext('webgl2',{antialias:true,alpha:false});if(!context)return null;renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});}catch{return null;}
 const style=document.createElement('style');
 style.textContent='.gravimetry-canvas{display:block;width:100%;height:470px;max-width:100%;border-radius:10px}@media(max-width:600px){.gravimetry-canvas{height:365px}}';
 container.replaceChildren(style,canvas);
 renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.1,50);
 const target=new THREE.Vector3(0,1.65,0),direction=new THREE.Vector3(1.8,2.9,10.8).normalize();
 const mat=(color,metalness=0,roughness=.45,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
 const steel=mat('#b6c5c7',.72,.26),dark=mat('#344850',.45,.36),rubber=mat('#293438',.03,.68),ceramic=mat('#f2e9d6',.05,.3),paperMat=mat('#e5dfce',0,.9,{side:THREE.DoubleSide}),white=mat('#fff9e9',0,.82);
 const glass=new THREE.MeshPhysicalMaterial({color:'#e7f6f7',roughness:.11,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,clearcoat:1});
 const glassEdge=mat('#bed5da',.14,.2,{transparent:true,opacity:.66});
 const liquid=mat('#a6cfde',.03,.2,{transparent:true,opacity:.57,depthWrite:false});
 const streamMat=mat('#b6dcea',.02,.22,{transparent:true,opacity:.78});
 const flameMat=new THREE.MeshBasicMaterial({color:'#62bfff',transparent:true,opacity:.74,depthWrite:false});
 const flameCore=new THREE.MeshBasicMaterial({color:'#d6f3ff',transparent:true,opacity:.86,depthWrite:false});
 const vaporMat=mat('#dce8e8',0,.8,{transparent:true,opacity:.36,depthWrite:false});
 const add=(parent,geometry,material,x=0,y=0,z=0)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
 const box=(parent,w,h,d,m,x,y,z=0)=>add(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cylinder=(parent,t,b,h,m,x=0,y=0,z=0)=>add(parent,new THREE.CylinderGeometry(t,b,h,48),m,x,y,z);
 const torus=(parent,r,t,m,x,y,z=0)=>{const mesh=add(parent,new THREE.TorusGeometry(r,t,10,56),m,x,y,z);mesh.rotation.x=Math.PI/2;return mesh;};
 const ball=(parent,r,m,x=0,y=0,z=0)=>add(parent,new THREE.SphereGeometry(r,16,10),m,x,y,z);
 const tube=(parent,points,r,m)=>{const curve=new THREE.CatmullRomCurve3(points.map(point));const mesh=add(parent,new THREE.TubeGeometry(curve,40,r,10,false),m);return {mesh,curve};};
 function label(value,x,y,z,w=1.8,h=.28){
  const c=document.createElement('canvas');c.width=640;c.height=112;
  const ctx=c.getContext('2d');ctx.fillStyle='#edf3eee8';ctx.fillRect(0,0,640,112);ctx.strokeStyle='#9baea6';ctx.lineWidth=3;ctx.strokeRect(1,1,638,110);ctx.fillStyle='#263e42';ctx.font='bold 40px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,320,56,612);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,toneMapped:false}));sprite.renderOrder=20;sprite.position.set(x,y,z);sprite.scale.set(w,h,1);scene.add(sprite);return {sprite,texture,canvas:c,context:ctx,value};
 }
 function updateLabel(item,value){if(item.value===value)return;item.value=value;const ctx=item.context;ctx.clearRect(0,0,640,112);ctx.fillStyle='#e0edce';ctx.fillRect(0,0,640,112);ctx.fillStyle='#1d3431';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,320,56,610);item.texture.needsUpdate=true;}

 const bench=box(scene,12,.2,6,mat('#647a73',.02,.79),0,-.11);bench.receiveShadow=true;
 const wall=box(scene,30,15,.1,mat('#d7e3dc',0,.93),0,5.9,-2.4);wall.receiveShadow=true;
 for(let x=-14;x<=14;x+=1.2)box(scene,.013,14,.012,mat('#b9cbc0',0,.96),x,5.8,-2.34);
 const key=new THREE.DirectionalLight('#fff1da',3.2);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:5,bottom:-5});
 const fill=new THREE.DirectionalLight('#c6e7ff',1.2);fill.position.set(5,4,-1);scene.add(key,fill,new THREE.HemisphereLight('#f2fbff','#59665b',1.8));

 // The balance remains a separate, unheated station.
 const balance=new THREE.Group();balance.position.set(-2.9,0,.35);scene.add(balance);
 const balanceBody=box(balance,1.95,.35,1.42,dark,0,.25);balanceBody.castShadow=true;
 box(balance,1.81,.08,1.28,steel,0,.46);box(balance,1.35,.24,.035,mat('#bfd4b1',0,.55),0,.28,.724);
 for(const x of[-.72,.72])for(const z of[-.43,.43])cylinder(balance,.075,.09,.12,rubber,x,.07,z);
 cylinder(balance,.58,.58,.07,steel,0,.54);cylinder(balance,.12,.16,.08,dark,0,.48);
 // Three transparent draught shield walls, a front handle, and a real metal pan.
 for(const x of[-.88,.88])box(balance,.025,1.35,1.25,glass,x,1.16,0);
 box(balance,1.78,1.35,.025,glass,0,1.16,-.61);
 for(const x of[-.89,.89])for(const z of[-.62,.62])box(balance,.035,1.36,.035,steel,x,1.17,z);
 box(balance,1.82,.035,1.3,steel,0,1.86);label('ميزان العينة فقط',-2.9,2.16,.35,1.8,.27);
 const screen=label('2.6903 g',-2.9,.27,1.11,1.29,.22);
 label('بعد تصفير البوتقة',-2.9,.07,1.2,1.65,.22);

 const heater=new THREE.Group();heater.position.set(.05,0,0);scene.add(heater);
 cylinder(heater,.31,.38,.11,dark,0,.08,.1);cylinder(heater,.11,.12,.6,steel,0,.42,.1);cylinder(heater,.14,.13,.07,dark,0,.74,.1);
 tube(heater,[[.15,.16,.1],[.45,.13,.1],[.62,.1,-.4],[1.1,.08,-.55]],.055,rubber);
 torus(heater,.6,.045,steel,0,1.6,.1);
 tube(heater,[[-.38,1.62,-.12],[.38,1.62,-.12],[0,1.62,.52],[-.38,1.62,-.12]],.025,ceramic);
 for(const angle of[0,Math.PI*2/3,Math.PI*4/3])tube(heater,[[Math.cos(angle)*.52,1.58,Math.sin(angle)*.52+.1],[Math.cos(angle)*.66,.1,Math.sin(angle)*.66+.1]],.036,steel);
 const flame=new THREE.Group();heater.add(flame);flame.position.set(0,.77,.1);
 const fOuter=add(flame,new THREE.ConeGeometry(.16,.75,24),flameMat,0,.34);const fInner=add(flame,new THREE.ConeGeometry(.075,.42,24),flameCore,0,.2);
 const glow=new THREE.PointLight('#82c8ff',0,3,2);glow.position.set(0,1.1,.1);heater.add(glow);
 label('التسخين خارج الميزان',.05,.22,1.15,2,.27);
 const cooling=label('تبريد قبل الوزن',.05,2.62,0,1.65,.26);cooling.sprite.visible=false;

 const crucible=new THREE.Group();scene.add(crucible);
 const profile=[[.28,.02],[.34,.05],[.43,.31],[.48,.5],[.47,.54],[.42,.54],[.38,.34],[.29,.12],[0,.12]].map(([x,y])=>new THREE.Vector2(x,y));
 const cBody=add(crucible,new THREE.LatheGeometry(profile,64),ceramic);cBody.castShadow=true;cBody.receiveShadow=true;
 torus(crucible,.45,.025,ceramic,0,.535);
 const sampleLayer=cylinder(crucible,.33,.28,.055,white,0,.15);
 const sampleGrains=Array.from({length:22},(_,i)=>{const a=i*2.399;const mesh=ball(crucible,.022+(i%3)*.008,white,Math.cos(a)*(.08+i%5*.048),.19+(i%3)*.014,Math.sin(a)*(.08+i%5*.048));return mesh;});
 const lid=add(scene,new THREE.SphereGeometry(.47,40,16,0,Math.PI*2,0,Math.PI/2),ceramic,-.68,.12,-.4);lid.scale.y=.18;ball(scene,.05,ceramic,-.68,.23,-.4);
 const vapor=Array.from({length:14},(_,i)=>({mesh:ball(scene,.045+(i%3)*.012,vaporMat.clone()),i}));

 const filterStation=new THREE.Group();filterStation.position.set(2.4,0,-.05);scene.add(filterStation);
 box(filterStation,1.8,.12,1.3,dark,0,.08);cylinder(filterStation,.045,.045,3,steel,.75,1.61,-.32);
 tube(filterStation,[[.75,2.15,-.32],[.75,2.15,.1],[0,2.15,.1]],.045,steel);torus(filterStation,.49,.035,steel,0,2.16,.1);
 // A hollow glass funnel and folded ashless filter, separate from the receiver below.
 add(filterStation,new THREE.CylinderGeometry(.64,.09,.72,56,1,true),glass,0,2.28,.1);torus(filterStation,.64,.028,glassEdge,0,2.64,.1);
 add(filterStation,new THREE.CylinderGeometry(.085,.065,.62,32,1,true),glass,0,1.62,.1);
 const filterPaper=add(filterStation,new THREE.CylinderGeometry(.57,.06,.63,48,1,true),paperMat,0,2.3,.1);
 const folds=new THREE.Group();filterStation.add(folds);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;tube(folds,[[Math.cos(a)*.055,1.99,Math.sin(a)*.055+.1],[Math.cos(a)*.57,2.615,Math.sin(a)*.57+.1]],.008,mat('#d4cbb9',0,.92));}
 const cake=cylinder(filterStation,.29,.07,.13,white,0,2.1,.1);
 // Flask body drawn as a continuous profile, so the filtrate has a separate destination.
 const receiver=new THREE.Group();filterStation.add(receiver);
 const rProfile=[[.56,.08],[.67,.15],[.68,.25],[.58,.48],[.18,1],[.18,1.21]].map(([x,y])=>new THREE.Vector2(x,y));
 add(receiver,new THREE.LatheGeometry(rProfile,64),glass,0,0,.1);torus(receiver,.18,.022,glassEdge,0,1.21,.1);cylinder(receiver,.56,.56,.025,glassEdge,0,.085,.1);
 const receiverLiquid=cylinder(receiver,.48,.57,.45,liquid,0,.32,.1);
 const receiverSurface=cylinder(receiver,.48,.48,.015,liquid,0,.55,.1);
 const drops=Array.from({length:3},(_,i)=>({mesh:ball(filterStation,.035,streamMat),i}));
 label('الراشح منفصل عن الراسب',2.45,.07,1.1,2.18,.26);
 const paperLabel=label('ورق عديم الرماد',2.55,2.9,-.15,1.7,.25);

 const source=new THREE.Group();scene.add(source);
 add(source,new THREE.CylinderGeometry(.39,.35,.9,48,1,true),glass,0,.45);torus(source,.39,.022,glassEdge,0,.9);cylinder(source,.35,.35,.025,glassEdge,0,.025);
 const sourceLiquid=cylinder(source,.34,.31,.62,liquid,0,.35);
 const sourceSolid=new THREE.Group();source.add(sourceSolid);
 for(let i=0;i<24;i++){const a=i*2.399;ball(sourceSolid,.025+(i%3)*.007,white,Math.cos(a)*(.06+i%5*.05),.09+(i%4)*.03,Math.sin(a)*(.06+i%5*.05));}
 for(let i=0;i<4;i++)box(source,.08+(i%2)*.04,.013,.012,dark,.22,.2+i*.16,.29);
 const pour=tube(scene,[[2.03,3.21,-.05],[2.19,2.97,-.02],[2.36,2.68,.04],[2.4,2.49,.05]],.032,streamMat);
 const pourBeads=Array.from({length:5},(_,i)=>({mesh:ball(scene,.033,streamMat),i}));
 const pipette=new THREE.Group();scene.add(pipette);pipette.position.set(2.1,2.8,.25);
 cylinder(pipette,.065,.035,.5,glass,0,0);const bulb=ball(pipette,.11,rubber,0,.33);bulb.scale.y=1.4;
 const reagentDrop=ball(scene,.05,streamMat);reagentDrop.scale.set(.7,1.4,.7);
 const burningPaper=new THREE.Group();crucible.add(burningPaper);
 const paperSheet=add(burningPaper,new THREE.ConeGeometry(.35,.43,7,1,true),paperMat,0,.42);paperSheet.rotation.x=Math.PI;
 const paperTip=add(burningPaper,new THREE.ConeGeometry(.2,.28,5,1,true),paperMat,.12,.45);paperTip.rotation.set(.18,0,.4);
 const carriedPaper=new THREE.Group();scene.add(carriedPaper);
 const carriedSheet=add(carriedPaper,new THREE.ConeGeometry(.38,.38,7,1,true),paperMat);carriedSheet.rotation.x=Math.PI;
 cylinder(carriedPaper,.2,.06,.1,white,0,-.08);

 let alive=true,lost=false,lastFrame=null,lastClock=0,lastMarkup='',cameraMode='';
 const fitCamera=(mode,frame=lastFrame,position=null)=>{
  const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight),hydrate=mode!=='precipitation';camera.aspect=width/height;
  let fitHeight=hydrate?3.85:4.8,fitWidth=hydrate?6.4:9.15;target.set(hydrate?-1.35:0,hydrate?1.38:1.72,0);
  // On a narrow screen the active station fills the viewport; readings describe the full sequence below.
  if(width<600&&frame){
   const filter=!hydrate&&frame.stage<=2;
   target.set(filter?2.13:position?.x??-2.9,filter?1.85:1.28,filter?0:.14);
   fitHeight=filter?4.1:3.2;fitWidth=filter?3.6:3.25;
  }
  const distance=Math.max(fitHeight/2,fitWidth/(2*camera.aspect))/Math.tan(camera.fov*Math.PI/360);camera.position.copy(direction.clone().multiplyScalar(distance).add(target));camera.lookAt(target);camera.updateProjectionMatrix();cameraMode=mode;
 };
 const writeFallback=()=>{if(!lastFrame||!fallback)return;const markup=fallback(lastFrame,lastClock);if(markup!==lastMarkup){container.innerHTML=markup;lastMarkup=markup;}};
 const lose=event=>{event.preventDefault();lost=true;writeFallback();};canvas.addEventListener('webglcontextlost',lose);
 function render(frame,clock=0){
  if(!alive)return false;lastFrame=frame;lastClock=clock;
  if(lost||renderer.getContext().isContextLost()){lost=true;writeFallback();return true;}
  const {mode,stage,progress:p}=frame,hydrate=mode==='hydrate';
  if(cameraMode!==mode)fitCamera(mode);
  const balancePosition=new THREE.Vector3(-2.9,.59,.35),hotPosition=new THREE.Vector3(.05,1.64,.1);
  let position=balancePosition.clone();
  if(hydrate){if([1,3].includes(stage))position.lerp(hotPosition,ease(p/.33));else if([2,4].includes(stage))position.copy(hotPosition).lerp(balancePosition,ease((p-.62)/.36));}
  else if(stage===3)position.copy(balancePosition).lerp(hotPosition,ease(p/.26));
  else if(stage===4)position.copy(hotPosition).lerp(balancePosition,ease((p-.62)/.36));
  if(canvas.clientWidth<600)fitCamera(mode,frame,position);
  crucible.position.copy(position);crucible.rotation.z=Math.sin(p*Math.PI)*.035*(frame.cooling?0:1);
  const inCrucible=hydrate||stage>3||stage===3&&p>=.34;
  sampleLayer.visible=inCrucible;sampleGrains.forEach(mesh=>mesh.visible=inCrucible);
  sampleLayer.scale.y=hydrate&&stage>0?.75:1;
  flame.visible=frame.heating;flame.scale.set(1+.045*Math.sin(clock*15),.91+.12*Math.sin(clock*11),1+.04*Math.cos(clock*13));fOuter.rotation.z=.035*Math.sin(clock*7);fInner.rotation.z=.035*Math.cos(clock*9);glow.intensity=frame.heating?.65:0;
  cooling.sprite.visible=frame.cooling;
  vapor.forEach(({mesh,i})=>{const age=(clock*.24+i/14)%1;mesh.visible=hydrate&&stage===1&&frame.heating;mesh.position.set(position.x+Math.sin(i*2.3+age*3)*(.1+age*.2),position.y+.56+age*.72,position.z+Math.cos(i*3.4)*(.1+age*.15));mesh.scale.set((.4+age*2)*1.8,.4+age*1.6,.4+age*1.6);mesh.material.opacity=Math.sin(age*Math.PI)*.18;});
  updateLabel(screen,frame.readout);
  const narrow=canvas.clientWidth<600,filterFocus=!hydrate&&stage<=2,balanceFocus=!filterFocus&&position.x<-1.4;
  for(const item of[screen])item.sprite.visible=!narrow||balanceFocus;
  scene.children.filter(o=>o.isSprite&&o!==screen.sprite&&o!==paperLabel.sprite&&o!==cooling.sprite).forEach(o=>{const atBalance=o.position.x<-1.5,atFilter=o.position.x>1.5;o.visible=!narrow||(filterFocus?atFilter:balanceFocus?atBalance:!atBalance&&!atFilter);});
  filterStation.visible=!hydrate;paperLabel.sprite.visible=!hydrate&&(!narrow||filterFocus);source.visible=!hydrate&&stage<=2;pipette.visible=!hydrate&&stage<=1;reagentDrop.visible=frame.dropping;
  if(frame.dropping)reagentDrop.position.set(1.2,1.42-clamp((p-.03)/.21)*.75,.8);
  if(!hydrate&&stage<=1){source.position.set(1.2,0,.8);source.rotation.z=0;pipette.position.set(1.2,1.68,.8);}
  else{const putDown=ease((p-.82)/.18);source.position.set(1.1-.28*putDown,2.8*(1-putDown),-.05);source.rotation.z=frame.pouring?-.7:0;}
  sourceLiquid.visible=frame.sourceRemaining>.015;sourceLiquid.scale.y=Math.max(.001,frame.sourceRemaining);sourceLiquid.position.y=.04+.31*frame.sourceRemaining;
  sourceSolid.visible=!hydrate&&frame.precipitation>0&&stage<=2;
  sourceSolid.children.forEach((mesh,i)=>{mesh.scale.setScalar(stage===2?frame.sourceRemaining:Math.max(.001,frame.precipitation*1.8-i/22));mesh.position.y=.08+(1-frame.precipitation)*(.2+i%4*.08);});
  pour.mesh.visible=frame.pouring;
  pourBeads.forEach(({mesh,i})=>{mesh.visible=frame.pouring;mesh.position.copy(pour.curve.getPointAt((clock*1.1+i/5)%1));});
  drops.forEach(({mesh,i})=>{mesh.visible=frame.pouring;mesh.position.set(0,1.31-((clock*1.2+i/3)%1)*.22,.1);mesh.scale.set(.8,1.2,.8);});
  filterPaper.visible=folds.visible=stage<3;cake.visible=stage===2&&frame.filterLoad>.01;cake.scale.setScalar(Math.max(.001,frame.filterLoad));
  receiverLiquid.visible=receiverSurface.visible=frame.receiverFill>.015;receiverLiquid.scale.y=Math.max(.001,frame.receiverFill);receiverLiquid.position.y=.1+.225*frame.receiverFill;receiverSurface.position.y=.1+.45*frame.receiverFill;
  burningPaper.visible=!hydrate&&stage===3&&frame.paperRemaining>.015;burningPaper.scale.setScalar(Math.max(.001,frame.paperRemaining));
  burningPaper.visible=burningPaper.visible&&p>=.34;
  carriedPaper.visible=!hydrate&&stage===3&&p<.34;
  const carry=ease(p/.34);carriedPaper.position.set(2.4+(position.x-2.4)*carry,2.35+(position.y+.35-2.35)*carry+.35*Math.sin(carry*Math.PI),.05+(position.z-.05)*carry);
  // The paper itself chars and disappears; no ash is added to the white precipitate.
  paperMat.color.set(stage===3&&frame.paperRemaining<.65?'#5a4937':'#e5dfce');
  canvas.dataset.mode=mode;canvas.dataset.stage=String(stage);canvas.dataset.progress=p.toFixed(3);canvas.dataset.clock=clock.toFixed(3);canvas.dataset.pouring=String(frame.pouring);canvas.dataset.heating=String(frame.heating);canvas.dataset.paperRemaining=frame.paperRemaining.toFixed(3);canvas.dataset.readout=frame.readout;canvas.dataset.receiverFill=frame.receiverFill.toFixed(3);canvas.dataset.readyToWeigh=String(frame.readyToWeigh);
  scene.background=new THREE.Color(document.documentElement.dataset.theme==='dark'?'#21322f':'#dce7df');
  renderer.render(scene,camera);return true;
 }
 const resize=()=>{if(!alive)return;if(lost){writeFallback();return;}const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);renderer.setSize(width,height,false);fitCamera(lastFrame?.mode||'hydrate');if(lastFrame)render(lastFrame,lastClock);};
 const observer=new ResizeObserver(resize);observer.observe(container);resize();
 const themeObserver=new MutationObserver(()=>{if(lastFrame&&alive)render(lastFrame,lastClock);});themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 return{render,dispose(){if(!alive)return;alive=false;observer.disconnect();themeObserver.disconnect();canvas.removeEventListener('webglcontextlost',lose);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);if(m.map)textures.add(m.map);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer?.dispose();renderer=null;}};
}
