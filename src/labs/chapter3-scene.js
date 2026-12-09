import * as THREE from '../../vendor/three/build/three.module.min.js';

const v=(x,y,z)=>new THREE.Vector3(x,y,z);
const mat=(color,metalness=.02,roughness=.36,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
const liquidMat=(color,opacity=.52)=>new THREE.MeshPhysicalMaterial({color,transparent:true,opacity,roughness:.18,clearcoat:.8,side:THREE.DoubleSide,depthWrite:false});

/** Reveal the canvas before measuring it, then draw its first visible frame. */
export function renderSceneAfterReveal(stage,device,state){
  const wasHidden=stage.hidden;
  stage.hidden=false;
  if(wasHidden)device.resize();
  return device.render(state);
}

/** Locally rendered equilibrium/rate apparatus. Physical dimensions and motion are illustrative. */
export function mountChapter3Scene(canvas,type){
  let renderer;
  try{const context=canvas.getContext('webgl2',{antialias:true,alpha:false});if(!context)return null;renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});}catch{return null;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#dce5e4');
  const camera=new THREE.PerspectiveCamera(34,1,.1,45);
  camera.position.set(5.1,3.7,8);camera.lookAt(0,1.2,0);
  const add=(geometry,material,parent=scene)=>{const mesh=new THREE.Mesh(geometry,material);parent.add(mesh);return mesh;};
  const glass=new THREE.MeshPhysicalMaterial({color:'#eaf8fa',roughness:.1,transmission:.82,thickness:.09,ior:1.46,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false});
  const edge=mat('#e8f5f6',.2,.16),steel=mat('#aebcc0',.72,.28),rubber=mat('#394348',.03,.84),wood=mat('#6b7774',.02,.8);
  add(new THREE.BoxGeometry(14,.2,9),wood).position.set(0,-.1,0);
  add(new THREE.BoxGeometry(14,6,.12),mat('#e5ecea',0,.9)).position.set(0,3,-2.85);
  const key=new THREE.DirectionalLight('#fff0db',3.6);key.position.set(-3.8,6,4);key.castShadow=true;key.shadow.mapSize.set(768,768);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6});
  scene.add(key,new THREE.HemisphereLight('#e6f5ff','#55615c',2));const fill=new THREE.DirectionalLight('#d8eaff',1.6);fill.position.set(5,3,-1);scene.add(fill);
  const droplets=[],bubbles=[],particles=[],zincTubes=[],ice=[];let apparatus=[],thermalGas,bathLiquid,reactionLiquid,reactionDrop;
  const keep=mesh=>{apparatus.push(mesh);return mesh;};
  const torus=(r,t,x,y,z,material=edge)=>{const m=keep(add(new THREE.TorusGeometry(r,t,12,72),material));m.rotation.x=Math.PI/2;m.position.set(x,y,z);return m;};
  const makeWaterCell=()=>{
    const x=-.15;
    const jar=keep(add(new THREE.CylinderGeometry(1.2,1.1,2.05,64,1,true),glass));jar.position.set(x,1.12,0);jar.castShadow=true;
    keep(add(new THREE.CylinderGeometry(1.1,1.1,.05,64),glass)).position.set(x,.12,0);
    torus(1.2,.042,x,2.17,0,edge);
    const water=keep(add(new THREE.CylinderGeometry(1.08,1.04,.7,64,1,true),liquidMat('#86c7de',.54)));water.position.set(x,.62,0);
    const surface=keep(add(new THREE.CircleGeometry(1.08,64),liquidMat('#b4e2ed',.44)));surface.position.set(x,.97,0);surface.rotation.x=-Math.PI/2;
    keep(add(new THREE.CylinderGeometry(1.04,1.04,.035,64),liquidMat('#86c7de',.54))).position.set(x,.27,0);
    const lid=keep(add(new THREE.CylinderGeometry(1.34,1.34,.16,64),steel));lid.position.set(x,2.29,0);lid.castShadow=true;
    const neck=keep(add(new THREE.CylinderGeometry(.29,.33,.24,48),glass));neck.position.set(x,2.47,0);
    keep(add(new THREE.CylinderGeometry(.31,.31,.06,48),rubber)).position.set(x,2.62,0);
    const shine=keep(add(new THREE.BoxGeometry(.035,1.55,.02),edge));shine.position.set(-1.18,1.18,.56);shine.material.transparent=true;shine.material.opacity=.7;
    for(let i=0;i<18;i++){const m=add(new THREE.SphereGeometry(.058,16,12),mat(i%2?'#89b5c5':'#759fb1',0,.25));particles.push({mesh:m,index:i});}
    // Symbolic vapor path: molecules crossing the same interface in both directions.
    for(let i=0;i<6;i++){const m=add(new THREE.SphereGeometry(.048,14,10),mat(i%2?'#78b6cf':'#4f95b6',0,.22));droplets.push({mesh:m,index:i});}
    camera.position.set(4.5,3.35,7.7);camera.lookAt(0,1.3,0);
  };
  const makeCollisionBench=()=>{
    const rack=keep(add(new THREE.BoxGeometry(3.7,.16,1.25),wood));rack.position.set(0,.63,0);rack.receiveShadow=true;
    for(const x of [-1.55,-.55,.55,1.55]){const foot=keep(add(new THREE.CylinderGeometry(.07,.1,.65,24),steel));foot.position.set(x,.28,0);}
    for(let j=0;j<2;j++){
      const x=j?1.03:-1.03;
      const tube=keep(add(new THREE.CylinderGeometry(.48,.44,2.8,48,1,true),glass));tube.position.set(x,2.13,0);tube.castShadow=true;
      keep(add(new THREE.CylinderGeometry(.45,.45,.04,48),glass)).position.set(x,.73,0);torus(.48,.028,x,3.54,0,edge);
      const acid=keep(add(new THREE.CylinderGeometry(.44,.42,1,48,1,true),liquidMat('#a4d5e2',.34)));
      const acidBase=keep(add(new THREE.CylinderGeometry(.42,.42,.03,48),liquidMat('#a4d5e2',.34)));acidBase.position.set(x,.83,0);
      const acidSurface=keep(add(new THREE.CircleGeometry(.44,48),liquidMat('#d7edf2',.42)));acidSurface.rotation.x=-Math.PI/2;
      const zinc=new THREE.Group();zinc.position.set(x,.87,0);scene.add(zinc);
      if(!j){const chunk=add(new THREE.BoxGeometry(.46,.25,.32),steel,zinc);chunk.position.set(0,.17,.03);chunk.rotation.set(.18,.25,.16);chunk.castShadow=true;}
      else for(let n=0;n<28;n++){const grain=add(new THREE.IcosahedronGeometry(.057+(n%3)*.009,1),steel,zinc);grain.position.set(((n*17)%67-33)/100,(n*23%16)/100,((n*13)%39-19)/100);grain.castShadow=true;}
      const pipette=keep(add(new THREE.CylinderGeometry(.055,.027,.55,24),glass));pipette.position.set(x,3.88,0);
      const bulb=keep(add(new THREE.SphereGeometry(.12,24,16),rubber));bulb.position.set(x,4.22,0);bulb.scale.y=1.45;
      const drop=keep(add(new THREE.SphereGeometry(.042,16,12),liquidMat('#c8e8ef',.72)));drop.scale.y=1.6;
      zincTubes.push({acid,acidBase,acidSurface,zinc,x,powder:Boolean(j),drop});
      for(let n=0;n<(j?35:14);n++){const mesh=add(new THREE.SphereGeometry(.039+(n%3)*.009,16,12),new THREE.MeshPhysicalMaterial({color:'#f8fdff',transparent:true,opacity:.68,roughness:.08,clearcoat:1,depthWrite:false}));bubbles.push({mesh,tube:x,index:n,powder:Boolean(j)});}
    }
    // Both pipettes and liquid levels are matched; no absolute volume is inferred.
    camera.position.set(2.9,3.8,9.4);camera.lookAt(0,2,0);
  };
  const makeThermalFlask=()=>{
    bathLiquid=keep(add(new THREE.BoxGeometry(3.1,.92,2.5),liquidMat('#b4d7df',.23)));bathLiquid.position.set(0,.58,0);
    for(const x of [-1.6,1.6]){const wall=keep(add(new THREE.BoxGeometry(.05,1.2,2.6),glass));wall.position.set(x,.66,0);}
    for(const z of [-1.3,1.3]){const wall=keep(add(new THREE.BoxGeometry(3.25,1.2,.05),glass));wall.position.set(0,.66,z);const rail=keep(add(new THREE.BoxGeometry(3.35,.075,.08),steel));rail.position.set(0,1.27,z);}
    const profile=[[0,.19],[.42,.2],[.7,.34],[.88,.61],[.9,.92],[.77,1.2],[.52,1.45],[.25,1.65],[.24,2.22]].map(([x,y])=>new THREE.Vector2(x,y));
    const flask=keep(add(new THREE.LatheGeometry(profile,72),glass));flask.castShadow=true;
    thermalGas=keep(add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(p.x*.96,p.y+.01)),64),liquidMat('#a85c47',.25)));
    torus(.24,.025,0,2.22,0,edge);
    keep(add(new THREE.CylinderGeometry(.255,.25,.13,48),rubber)).position.set(0,2.28,0);
    for(let i=0;i<16;i++){const d=add(new THREE.SphereGeometry(.039,16,12),mat(i%2?'#a46a55':'#e4dfd9',0,.2));particles.push({mesh:d,index:i});}
    for(let i=0;i<6;i++){const cool=keep(add(new THREE.BoxGeometry(.28,.24,.28),liquidMat('#eaf6f5',.8)));cool.position.set(-1.1+(i%3)*1.05,1.04,i<3?.93:-.93);cool.rotation.y=i*.7;ice.push(cool);}
    camera.position.set(5.6,4.1,8);camera.lookAt(0,1.42,0);
  };
  const makeReactionBeaker=()=>{
    const bx=-1.15;
    const beaker=keep(add(new THREE.CylinderGeometry(.92,.78,1.95,56,1,true),glass));beaker.position.set(bx,1.12,0);beaker.castShadow=true;torus(.92,.034,bx,2.1,0);
    reactionLiquid=liquidMat('#af3e47',.62);const red=keep(add(new THREE.CylinderGeometry(.82,.72,1.02,56,1,true),reactionLiquid));red.position.set(bx,.7,0);
    keep(add(new THREE.CylinderGeometry(.72,.72,.025,56),reactionLiquid)).position.set(bx,.19,0);
    const surface=keep(add(new THREE.CircleGeometry(.82,56),reactionLiquid));surface.rotation.x=-Math.PI/2;surface.position.set(bx,1.21,0);
    const pipette=keep(add(new THREE.CylinderGeometry(.07,.045,.78,24),glass));pipette.position.set(bx+.28,2.82,0);pipette.rotation.z=-.2;
    const top=keep(add(new THREE.SphereGeometry(.14,24,16),rubber));top.position.set(bx+.36,3.28,0);top.scale.y=1.3;
    reactionDrop=keep(add(new THREE.SphereGeometry(.065,24,18),liquidMat('#d6bd70',.8)));reactionDrop.scale.set(.65,1.3,.65);
    for(let i=0;i<24;i++){const p=add(new THREE.SphereGeometry(.07,16,12),mat('#a6252e',0,.23));particles.push({mesh:p,index:i});}
    camera.position.set(4.3,3.6,8);camera.lookAt(-.1,1.22,0);
  };
  if(type==='dynamic-equilibrium')makeWaterCell();
  else if(type==='collision-surface')makeCollisionBench();
  else if(type==='thermal-catalyst'){
    makeThermalFlask();
  }else if(type==='mass-action')makeReactionBeaker();


  const current={active:false,phase:0,stage:0,system:'water',mode:'flask',bath:'room',concentration:1,actionAge:2,added:0,colorAdded:0,light:false,shade:0,catalyst:false};
  let alive=true,lost=false;
  const onLost=event=>{event?.preventDefault();if(!alive||lost)return;lost=true;canvas.dispatchEvent(new Event('chapter3-render-unavailable'));};
  canvas.addEventListener('webglcontextlost',onLost);
  function render(state){
    if(!renderer||!alive||lost)return false;if(renderer.getContext().isContextLost()){onLost();return false;}
    Object.assign(current,state);
    const active=Boolean(state.active),progress=Math.max(0,Math.min(1,Number(state.stage)||0)),time=Number(state.phase)||0;
    if(type==='dynamic-equilibrium'){
      const water=state.system==='water';for(const mesh of apparatus)mesh.visible=water;
      for(const {mesh,index} of particles){const a=(index/particles.length),inLiquid=index%3===0;mesh.visible=water&&(inLiquid||index/particles.length<progress);mesh.position.set(-.15+Math.sin(a*31+time*.7)*.78,inLiquid?.38+Math.abs(Math.sin(a*24+time))* .48:1.03+Math.abs(Math.sin(a*29+time*1.17))*.92,Math.cos(a*19+time*.4)*.68);}
      for(const {mesh,index} of droplets){const t=(time*.23+index/6)%1,condensing=index%2===0;mesh.position.set(-.15+Math.sin(index*7)*.65,condensing?2.13-t*1.55:.55+t*1.52,Math.cos(index*5)*.64);mesh.visible=water&&active&&(!condensing||index/6<progress);}
      canvas.setAttribute('aria-label','خلية زجاجية محكمة فيها ماء وبخار؛ جزيئات تعبر السطح في الاتجاهين، مع استمرار التبادل عند الاتزان. الحركة رمزية وليست مقياسًا للضغط أو الزمن.');
    }
    if(type==='collision-surface'){
      const fill=active?Math.max(.02,Math.min(1,state.actionAge)):0,concentration=Math.max(1,Math.min(3,Number(state.concentration)||1));
      const consumption=Math.max(0,(progress-.12)/.88);
      for(const tube of zincTubes){const height=1.36*fill;tube.acid.visible=tube.acidBase.visible=tube.acidSurface.visible=active;tube.acid.scale.y=Math.max(.01,height);tube.acid.position.set(tube.x,.83+height/2,0);tube.acidSurface.position.set(tube.x,.83+height,0);tube.zinc.scale.setScalar(Math.max(.02,1-consumption*(tube.powder?1.45:1)));tube.zinc.visible=consumption*(tube.powder?1.45:1)<1;tube.drop.visible=active&&state.actionAge<1;tube.drop.position.set(tube.x,3.55-((state.actionAge*2)%1)*1.3,0);}
      let visiblePiece=0,visiblePowder=0;
      for(const {mesh,tube,index,powder} of bubbles){const rise=(time*.42+index/(powder?35:14))%1;mesh.visible=active&&state.actionAge>.55&&index<(powder?12:4)*concentration&&consumption*(powder?1.45:1)<1;mesh.position.set(tube+(powder?Math.sin(index*3)*.29:.14*Math.sin(index*7)),.97+rise*Math.max(.01,1.36*fill-.17),.02+Math.cos(index*5)*.17);mesh.scale.setScalar(.65+rise*.8);if(mesh.visible){if(powder)visiblePowder++;else visiblePiece++;}}
      canvas.dataset.pieceBubbles=String(visiblePiece);canvas.dataset.powderBubbles=String(visiblePowder);canvas.dataset.liquidLevel=(.83+1.36*fill).toFixed(3);
      canvas.setAttribute('aria-label','أنبوبان متساويان فيهما محلول حمض الهيدروكلوريك؛ قطعة خارصين مقابل مسحوق بالكتلة نفسها، والفقاعات الرمزية تنشأ من سطح التلامس.');
    }
    if(type==='thermal-catalyst'){
      if(state.mode==='flask'){
        const target=state.bath==='cold'?.08:state.bath==='hot'?.88:.47,ratio=Number(state.display??target);
        thermalGas.material.opacity=.03+ratio*.5;thermalGas.material.color.set('#9c412b');
        for(const {mesh,index} of particles){const a=index/particles.length*Math.PI*2;mesh.position.set(Math.cos(a+time*.37)*(.25+index%3*.11),.52+Math.abs(Math.sin(index+time*.62))*.72,Math.sin(a+time*.28)*(.26+index%3*.08));}
        bathLiquid.material.color.set(state.bath==='cold'?'#a6d9ec':state.bath==='hot'?'#d7a493':'#b9d5dc');ice.forEach(m=>m.visible=state.bath==='cold');canvas.dataset.gasShade=ratio.toFixed(3);canvas.dataset.bath=state.bath;
      }
      canvas.setAttribute('aria-label',state.mode==='flask'?'دورق زجاجي مغلق فيه اتزان NO2 البني المحمر وN2O4 عديم اللون، موضوع في حمام خارجي للتبريد أو التسخين.':state.mode==='barrier'?'مخطط طاقة مجسم نوعي؛ مسار الحفاز أقل حاجزًا ويحافظ على مستويي الطرفين.':'لوح AgBr وحاجب ومصدر ضوء؛ الاسوداد الرمزي يزداد عند فتح الضوء.');
    }
    if(type==='mass-action'){
      reactionDrop.position.set(-1.1,2.38-Math.max(0,Number(state.actionAge)||0)*1.17,0);reactionDrop.visible=state.actionAge<1;
      const redness=Math.min(1,(Number(state.colorAdded)||0)/5);reactionLiquid.color.lerpColors(new THREE.Color('#ac5960'),new THREE.Color('#8f0712'),redness);canvas.dataset.redness=redness.toFixed(3);
      for(const {mesh,index}of particles){const a=index/particles.length*Math.PI*2;mesh.position.set(-1.15+Math.cos(a+time*.4)*(.25+index%3*.12),.48+(index%7)*.08+Math.sin(time*.7+index)*.025,Math.sin(a+time*.3)*(.35+index%2*.12));}
      canvas.setAttribute('aria-label',state.mode==='constant'?'دورق مزيج اتزان H2 وI2 وHI، إلى جواره عرض قراءات التركيز المعطاة.':'قطارة تضيف FeCl3 إلى خليط اتزان الثيوسيانات؛ يزداد اللون الأحمر الدموي نوعيًا مع بقاء ثابت الاتزان للحرارة نفسها.');
    }
    canvas.dataset.phase=time.toFixed(3);canvas.dataset.stage=progress.toFixed(3);renderer.render(scene,camera);return true;
  }
  const target=type==='collision-surface'?v(0,2.05,0):type==='mass-action'?v(-1.05,1.62,0):v(0,1.3,0),viewDirection=camera.position.clone().sub(target).normalize();
  const resize=()=>{if(!renderer||!alive||lost)return;const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;const fitWidth=type==='collision-surface'?3.9:type==='thermal-catalyst'?3.8:3.2,fitHeight=type==='collision-surface'?4.9:type==='mass-action'?3.65:3.3,distance=Math.max(fitHeight/2,fitWidth/(2*camera.aspect))/Math.tan(camera.fov*Math.PI/360);camera.position.copy(viewDirection.clone().multiplyScalar(distance).add(target));camera.lookAt(target);camera.updateProjectionMatrix();render(current);};
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  function dispose(){if(!alive)return;alive=false;observer.disconnect();canvas.removeEventListener('webglcontextlost',onLost);scene.traverse(object=>{object.geometry?.dispose?.();if(Array.isArray(object.material))object.material.forEach(m=>m.dispose?.());else object.material?.dispose?.();});renderer?.dispose();renderer=null;}
  return {render,resize,dispose};
}
