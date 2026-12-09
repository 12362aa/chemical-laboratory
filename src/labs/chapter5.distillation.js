import * as THREE from '../../vendor/three/build/three.module.min.js';

const clamp=value=>Math.max(0,Math.min(1,Number.isFinite(value)?value:0));
export function distillationFrameFromState(state={}){
 const progress=state.active?clamp(state.progress):0;
 const heated=Boolean(state.active&&progress>.025);
 const cooling=state.cooling!==false;
 const vapor=heated&&progress<1?clamp((progress-.08)/.3):0;
 const collection=cooling?clamp((progress-.38)/.62):0;
 const converted=clamp((progress-.45)/.42);
 const permanganate=state.condition==='permanganate';
 const start=permanganate?new THREE.Color('#784aa0'):new THREE.Color('#c48035');
 const finish=permanganate?new THREE.Color('#b0c7cc'):new THREE.Color('#578764');
 return {progress,heated,vapor,cooling,collection,converted,condition:permanganate?'permanganate':'dichromate',color:'#'+start.lerp(finish,converted).getHexString(),time:Number.isFinite(state.motionTime)?Math.max(0,state.motionTime):0};
}

/** A local teaching model; the distillation products and movement are symbolic, not a yield or a measured rate. */
export function mountDistillationBench(canvas,onContextLost=()=>{}){
 let renderer,context;
 try{context=canvas.getContext('webgl2',{antialias:true,alpha:false});if(!context)return null;renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});}catch{return null;}
 renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.4));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.localClippingEnabled=true;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4.4,4.4,3.55,-3.55,.1,50);scene.background=new THREE.Color('#dbe5df');
 const mat=(color,metalness=.04,roughness=.42,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
 const metal=mat('#aebbc0',.74,.26),darkMetal=mat('#42515a',.63,.32),rubber=mat('#283339',.03,.65),benchMat=mat('#66766f',.02,.8),glass=new THREE.MeshPhysicalMaterial({color:'#e8f8fb',roughness:.1,transmission:.83,thickness:.07,ior:1.46,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,clearcoat:1}),glassEdge=mat('#b5d3da',.24,.19,{transparent:true,opacity:.7}),water=new THREE.MeshPhysicalMaterial({color:'#78bbce',roughness:.21,transparent:true,opacity:.31,side:THREE.DoubleSide,depthWrite:false}),mixture=mat('#c07b37',.06,.28,{transparent:true,opacity:.79}),bathMat=new THREE.MeshPhysicalMaterial({color:'#8dc9d9',roughness:.24,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}),dropMat=new THREE.MeshPhysicalMaterial({color:'#d9f0f4',roughness:.08,transparent:true,opacity:.86,clearcoat:1,depthWrite:false}),vaporMat=mat('#e5d6bc',0,.18,{transparent:true,opacity:.72,emissive:'#b49c79',emissiveIntensity:.16,depthWrite:false});
 const add=(parent,geometry,material,x=0,y=0,z=0)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;},box=(parent,w,h,d,m,x,y,z=0)=>add(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z),ball=(parent,r,m,x=0,y=0,z=0)=>add(parent,new THREE.SphereGeometry(r,18,12),m,x,y,z),cyl=(parent,t,b,h,m,x=0,y=0,z=0)=>add(parent,new THREE.CylinderGeometry(t,b,h,40),m,x,y,z);
 const tube=(parent,points,r,m,segments=72)=>{const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));const mesh=add(parent,new THREE.TubeGeometry(curve,segments,r,12,false),m);return {mesh,curve};};
 const ring=(parent,r,t,m,x,y,z=0)=>{const o=add(parent,new THREE.TorusGeometry(r,t,12,56),m,x,y,z);o.rotation.x=Math.PI/2;return o;};
 const label=(value,x,y,z,w=1.55,h=.25)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#f1f5eee8';ctx.fillRect(0,0,512,96);ctx.fillStyle='#20373c';ctx.font='bold 38px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,256,48,490);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,toneMapped:false}));sprite.position.set(x,y,z);sprite.scale.set(w,h,1);sprite.renderOrder=20;scene.add(sprite);return sprite;};

 const top=box(scene,11,.18,5.5,benchMat,0,-.12,0);top.receiveShadow=true;const wall=box(scene,13,9,.1,mat('#d9e4df',0,.92),0,3.8,-2.4);wall.receiveShadow=true;for(let x=-6;x<=6;x+=1.2)box(scene,.012,8,.01,mat('#b7c8c1',0,.95),x,3.6,-2.33);
 const key=new THREE.DirectionalLight('#fff1d8',3.4);key.position.set(-3.8,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-5});const fill=new THREE.DirectionalLight('#c7eaff',1.4);fill.position.set(5,4,-2);scene.add(key,fill,new THREE.HemisphereLight('#effaff','#53625d',1.8));

 // Source flask rests in a water bath on a separate tripod and gentle heater.
 const bathGroup=new THREE.Group();bathGroup.position.set(-2.15,.04,.35);scene.add(bathGroup);box(bathGroup,2.22,.16,1.65,darkMetal,0,.17);box(bathGroup,2.08,.08,1.51,metal,0,.29);box(bathGroup,2.02,.9,1.43,bathMat,0,.8);box(bathGroup,1.96,.045,1.36,water,0,1.25);for(const x of[-.8,.8])tube(bathGroup,[[x,.34,-.52],[x*1.18,.05,-.58]],.045,metal);
 const heater=box(bathGroup,1.82,.065,1.28,mat('#69574f',.1,.4,{emissive:'#be4d24',emissiveIntensity:0}),0,.24);const heaterLamp=ball(bathGroup,.045,new THREE.MeshBasicMaterial({color:'#567476'}),.7,.16,.84);
 const source=new THREE.Group();source.position.set(-2.15,0,.35);scene.add(source);
 const sourceProfile=[[0,.93],[.43,.93],[.62,1.02],[.81,1.23],[.9,1.58],[.82,1.92],[.6,2.18],[.22,2.34],[.17,2.39],[.17,2.98],[.205,3.02],[.205,3.08],[.125,3.08],[.125,2.98],[.13,2.36],[0,2.34]].map(([r,y])=>new THREE.Vector2(r,y));
 const sourceBody=add(source,new THREE.LatheGeometry(sourceProfile,64),glass);sourceBody.castShadow=true;ring(source,.19,.018,glassEdge,0,3.04);
 const sourceTop=new THREE.Plane(new THREE.Vector3(0,-1,0),1.48);mixture.clippingPlanes=[sourceTop];const sourceLiquid=ball(source,.79,mixture,0,1.62);sourceLiquid.scale.y=.73;
 const bathClamp=tube(scene,[[-3.25,.15,-.15],[-3.25,2.7,-.15],[-2.45,2.7,-.05],[-2.15,2.48,.2]],.045,metal);box(scene,.45,.16,.32,darkMetal,-2.48,2.69,-.05);
 label('دورق الأكسدة',-2.15,3.43,.15,1.7,.27);label('حمام مائي',-2.15,.35,1.32,1.4,.24);

 // Distillation head and one continuous glass bore; vapor follows this exact curve.
 const borePoints=[[-2.15,3.04,.35],[-2.15,3.28,.35],[-1.75,3.34,.35],[-1.42,3.32,.35],[-.88,3.04,.35],[.18,2.55,.35],[1.12,2.12,.35],[1.78,1.92,.35],[2.03,1.84,.35],[2.32,1.72,.35],[2.55,1.69,.35]];
 // Per-part opacity must not change the shared flask glass, rims, or bath water.
 // Each clone remains attached to its mesh and is released by scene disposal.
 const bore=tube(scene,borePoints,.055,glassEdge.clone());bore.mesh.material.transparent=true;bore.mesh.material.opacity=.78;
 const inner=tube(scene,borePoints,.019,glass.clone());inner.mesh.material.opacity=.85;
 const jacketPoints=[[-.84,3.09,.35],[-.5,2.91,.35],[.2,2.57,.35],[1.05,2.18,.35],[1.78,1.96,.35]];
 const jacket=tube(scene,jacketPoints,.29,glass.clone());jacket.mesh.material.transparent=true;jacket.mesh.material.opacity=.24;jacket.mesh.material.depthWrite=false;
 const coolant=tube(scene,jacketPoints,.205,water.clone());coolant.mesh.material.opacity=.36;coolant.mesh.material.depthWrite=false;
 const adapterStart=tube(scene,[[-2.15,3.08,.35],[-2.15,3.28,.35],[-1.75,3.34,.35],[-1.42,3.32,.35]],.12,glass.clone());adapterStart.mesh.material.transparent=true;adapterStart.mesh.material.opacity=.56;
 // Cooling-water ports and flow are distinct from the reaction mixture.
 const portIn=tube(scene,[[1.55,1.72,.35],[1.55,1.16,.35],[1.27,1.01,.35],[1.05,1.01,.35]],.052,glassEdge);const portOut=tube(scene,[[-.62,3.19,.35],[-.62,3.72,.35],[-.88,3.86,.35],[-1.1,3.86,.35]],.052,glassEdge);
 const hoseIn=tube(scene,[[1.05,1.01,.35],[.72,.82,.35],[.48,.82,.35]],.075,rubber),hoseOut=tube(scene,[[-1.1,3.86,.35],[-1.43,4.05,.35],[-1.7,4.05,.35]],.075,rubber);
 const coolantPath=tube(scene,[[1.05,1.01,.35],[1.55,1.18,.35],[1.55,1.72,.35],[1.4,2.05,.35],[.7,2.4,.35],[0,2.73,.35],[-.62,3.19,.35],[-.62,3.72,.35],[-1.1,3.86,.35]],.016,new THREE.MeshBasicMaterial({color:'#80dbfa'}));
 const inLabel=label('ماء تبريد يدخل من الأسفل',1.2,.66,.55,2,.24),outLabel=label('ماء يخرج من الطرف الأعلى',-1.13,4.33,.3,2.1,.24),condenserLabel=label('مكثف مائي',.38,3.55,-.1,1.45,.25);
 for(const y of[1.8,3.35]){tube(scene,[[-1.03,y,-.5],[-1.03,y,.35],[-.45,y,.35]],.035,metal);ring(scene,.29,.035,metal,-.45,y,.35);}

 // The receiver neck meets the terminal of the vapor path and collects droplets.
 const receiver=new THREE.Group();receiver.position.set(2.75,0,.35);scene.add(receiver);
 const recProfile=[[0,.12],[.48,.12],[.64,.25],[.69,.53],[.61,.81],[.4,1.06],[.17,1.18],[.16,1.7],[.19,1.74],[.19,1.8],[.11,1.8],[.11,1.72],[.11,1.15],[0,1.12]].map(([r,y])=>new THREE.Vector2(r,y));
 const recBody=add(receiver,new THREE.LatheGeometry(recProfile,64),glass);recBody.castShadow=true;ring(receiver,.17,.018,glassEdge,0,1.75);
 tube(scene,[[2.55,1.69,.35],[2.67,1.69,.35],[2.75,1.69,.35],[2.75,1.64,.35]],.042,glassEdge);
 const productTop=new THREE.Plane(new THREE.Vector3(0,-1,0),.14),productMat=water.clone();productMat.opacity=.65;productMat.clippingPlanes=[productTop];const productLiquid=ball(receiver,.6,productMat,0,.55);productLiquid.scale.y=.7;productLiquid.visible=false;
 const productSurface=cyl(receiver,.4,.4,.009,productMat.clone(),0,.3);productSurface.material.clippingPlanes=[];productSurface.visible=false;
 const sourceSurface=cyl(source,.75,.75,.009,mixture.clone(),0,1.48);sourceSurface.material.clippingPlanes=[];
 const ripples=Array.from({length:3},()=>ring(receiver,.16,.009,glassEdge.clone(),0,.32));
 for(const x of[2.25,3.23])tube(scene,[[x,.08,-.08],[x,.42,-.08],[x,.48,.35]],.035,metal);tube(scene,[[2.15,.46,-.08],[3.34,.46,-.08]],.045,metal);label('وعاء استقبال الناتج',2.75,-.09,1.22,2,.24);
 const sourceBubbles=Array.from({length:9},(_,i)=>({mesh:ball(source,.022+(i%3)*.006,dropMat.clone()),i}));
 const vapor=Array.from({length:12},(_,i)=>({mesh:ball(scene,.039+(i%3)*.01,vaporMat),i}));
 const condensed=Array.from({length:7},(_,i)=>({mesh:ball(scene,.024+(i%3)*.008,dropMat),i}));
 const coolantDots=Array.from({length:14},(_,i)=>({mesh:ball(scene,.023,new THREE.MeshBasicMaterial({color:'#a5e5f2'})),i}));
 const bead=label('CH₃CHO',2.76,1.03,.9,1.05,.24);bead.visible=false;
 const liquidLight=new THREE.PointLight('#8fe0ef',0,2.4,2);liquidLight.position.set(2.7,.35,.5);scene.add(liquidLight);

 let alive=true,lost=false,lastFrame=null;
 const contextLost=event=>{event.preventDefault();lost=true;onContextLost();};canvas.addEventListener('webglcontextlost',contextLost);
 const observer=new ResizeObserver(()=>{if(lastFrame)render(lastFrame);});observer.observe(canvas);
 function render(raw){if(!alive||lost)return false;lastFrame={...raw};const frame=distillationFrameFromState(raw),time=frame.time;
  scene.background.set(document.documentElement.dataset.theme==='dark'?'#263941':'#dbe5df');
  mixture.color.set(frame.color);sourceSurface.material.color.set(frame.color);sourceLiquid.visible=true;sourceTop.constant=1.48-.13*frame.collection;sourceSurface.position.y=sourceTop.constant;sourceSurface.scale.setScalar(Math.sqrt(Math.max(.05,1-((sourceTop.constant-1.62)/(.79*.73))**2)));
  heater.material.emissiveIntensity=frame.heated?.8+.08*Math.sin(time*4):0;heaterLamp.material.color.set(frame.heated?'#f7a54c':'#567476');
  vapor.forEach(({mesh,i})=>{const u=(time*.12+i/vapor.length)%1;mesh.visible=frame.vapor>.02&&u<frame.vapor;mesh.position.copy(bore.curve.getPointAt(u));mesh.scale.setScalar(.64+.16*Math.sin(time*3+i));});
  sourceBubbles.forEach(({mesh,i})=>{const u=(time*.7+i/sourceBubbles.length)%1;mesh.visible=frame.heated;mesh.position.set(.35*Math.sin(i*2.4),1.1+u*.24,.3*Math.cos(i*2.4));mesh.material.opacity=.65*Math.sin(u*Math.PI);});
  condensed.forEach(({mesh,i})=>{const u=(time*.19+i/condensed.length)%1;mesh.visible=frame.collection>.01&&frame.progress<1;if(u<.74)mesh.position.copy(bore.curve.getPointAt(.61+u/.74*.39));else mesh.position.set(2.75,1.64-(u-.74)/.26*(1.64-productTop.constant),.35);mesh.scale.set(.85,1.35,.85);});
  const fill=frame.collection*.55;productTop.constant=.14+fill;productLiquid.visible=fill>.001;productSurface.visible=fill>.001;productSurface.position.y=productTop.constant;const surfaceRadius=.6*Math.sqrt(Math.max(0,1-((productTop.constant-.55)/.42)**2));productSurface.scale.set(surfaceRadius/.4,1,surfaceRadius/.4);bead.visible=frame.collection>.45;
  ripples.forEach((r,i)=>{const ripple=(time*.5+i/3)%1;r.visible=fill>.02;r.position.y=productTop.constant+.009;r.scale.setScalar((.42+ripple*.8)*surfaceRadius/.6);r.material.opacity=.65*(1-ripple);});liquidLight.intensity=fill>.04?.35:0;
  coolant.mesh.visible=frame.cooling;coolantPath.mesh.visible=frame.cooling;coolantDots.forEach(({mesh,i})=>{mesh.visible=frame.cooling;const u=(time*.25+i/coolantDots.length)%1;mesh.position.copy(coolantPath.curve.getPointAt(u));mesh.scale.setScalar(.65+.2*Math.sin(time*4+i));});
  const narrow=canvas.clientWidth<580;for(const item of[outLabel,inLabel,condenserLabel])item.visible=!narrow;
  const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);renderer.setSize(width,height,false);const aspect=width/height,halfWidth=Math.max(4.15,3.02*aspect),halfHeight=halfWidth/aspect;camera.top=halfHeight;camera.bottom=-halfHeight;camera.left=-halfWidth;camera.right=halfWidth;camera.position.set(0,2.08,12);camera.lookAt(0,2.08,0);camera.updateProjectionMatrix();
  canvas.dataset.progress=frame.progress.toFixed(3);canvas.dataset.vapor=frame.vapor.toFixed(3);canvas.dataset.collection=frame.collection.toFixed(3);canvas.dataset.converted=frame.converted.toFixed(3);canvas.dataset.condition=frame.condition;canvas.dataset.coolant=String(frame.cooling);canvas.dataset.coolantPath='separate';canvas.dataset.sourcePath='continuous';canvas.dataset.productFill=fill.toFixed(3);canvas.dataset.frame=time.toFixed(3);renderer.render(scene,camera);return true;
 }
 render({active:false,progress:0,condition:'correct',motionTime:0});
 return{render,dispose(){if(!alive)return;alive=false;observer.disconnect();canvas.removeEventListener('webglcontextlost',contextLost);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const value of Object.values(m))if(value?.isTexture)textures.add(value);}});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());renderer?.dispose();renderer=null;}};
}
