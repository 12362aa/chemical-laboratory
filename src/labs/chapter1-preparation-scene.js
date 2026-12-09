import * as THREE from '../../vendor/three/build/three.module.min.js';

const clamp = n => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));

export function preparationIllustration(s,p,time,width,{svg,svgText,burner}){
 const mobile=width<600,color=s.prepOre==='FeCO3'?'#aaa18a':'#d0b85d';
 const chip=(x,y,r,c)=>`<path d="M${x-r} ${y-r*.3}l${r*.5} ${-r*.7} ${r} ${r*.12} ${r*.5} ${r*.85} ${-r*.45} ${r*.85} ${-r*.95} ${r*.15} ${-r*.6} ${-r*.65}Z" fill="${c}" stroke="#5e6d70" stroke-width="1.5"/><path d="M${x-r*.5} ${y-r*.7}l${r*.6} ${r*.5} ${r*.7} ${-r*.3}" fill="none" stroke="#fff" stroke-opacity=".35"/>`;
 const pieces=(count,size,x,y,c=color)=>Array.from({length:count},(_,i)=>chip(x+i%6*35+Math.sin(i*2.4)*6,y+Math.floor(i/6)*28,size+i%3,c)).join('');
 const frame='<path d="M90 294h460l28 24H70Z" fill="url(#ch12-metal)" stroke="#617580" stroke-width="2"/>';
 let device='';
 if(s.stage===0)device=frame+pieces(12,17,165,220)+pieces(6,7,165,265,'#737983');
 else if(s.stage===1){
  const jaw=385-Math.sin(Math.PI*p)*22;
  device=`<path d="M136 92v207m350-207v207M115 125h389" stroke="url(#ch12-metal)" stroke-width="12"/><path d="M168 55l80 45-18 26-82-43m288-28-80 45 18 26 82-43" fill="url(#ch12-metal)" stroke="#617580" stroke-width="2"/><path d="M240 105v104m${jaw} -104v104" stroke="#657c86" stroke-width="30"/>${Array.from({length:6},(_,i)=>`<path d="M252 ${114+i*16}h10m${jaw-23} 0h12" stroke="#384c55" stroke-width="6"/>`).join('')}${p<.93?pieces(4,13*(1-p*.75),277,134+p*62):''}${pieces(Math.ceil(24*p),6,211,249)}${frame}`;
 }else if(s.stage===2){
  device='<path d="M124 236h387v62H124Z" fill="#c2a17b" stroke="#8b7158" stroke-width="3"/><path d="M124 236V113h387v185" fill="none" stroke="#b99977" stroke-width="13"/>';
  for(let group=0;group<6;group++)for(let i=0;i<7;i++){const a=i*2.4,spread=1+(1-p)*1.7;device+=chip(214+group%3*101+Math.sin(a)*13*spread,183+Math.floor(group/3)*35+Math.cos(a)*9*spread,7,color);}
  device+=burner(309,343,time);
 }else if(s.stage===3){
  device='<path d="M111 145h350v21H111Z" fill="#42575f"/><path d="M130 166v102m310-102v102" stroke="url(#ch12-metal)" stroke-width="10"/><path d="M432 166l54 65m-54-65-13 65" fill="none" stroke="url(#ch12-metal)" stroke-width="7"/><path d="M361 267h80l13 27h-107Zm113 0h80l13 27h-107Z" fill="url(#ch12-metal)" stroke="#526c79"/>';
  for(let i=0;i<18;i++){const gangue=i%3===0,x=(147+i%6*47)*(1-p)+(gangue?489+i%3*15:375+i%3*15)*p,y=(123-Math.floor(i/6)*15)*(1-p)+(251-Math.floor(i/6)*8)*p;device+=chip(x,y,gangue?5:8,gangue?'#737983':color);}
 }else{
  device=`<path d="M142 116h365v184H142Z" fill="#baa184" stroke="#8d765c" stroke-width="13"/><path d="M166 143h317v131H166Z" fill="#4f4c49"/><path d="M176 255h296v16H176Z" fill="url(#ch12-metal)"/>${Array.from({length:18},(_,i)=>chip(194+i%6*47,233+Math.floor(i/6)*6,9,i/18<p?'#b5533d':color)).join('')}<path d="M65 216h78m264-99V78h150" fill="none" stroke="url(#ch12-metal)" stroke-width="13"/>${Array.from({length:7},(_,i)=>`<circle cx="${67+(time*31+i*10)%67}" cy="216" r="3" fill="#c5e2e8"/><circle cx="${417+(time*32+i*18)%132}" cy="78" r="3" fill="#dbe8ec"/>`).join('')}${burner(322,335,time)}`;
 }
 const labels=[['قطع خام متفاوتة الحجم','مع شوائب رمادية'],['فكان يتحركان؛ قطع أصغر','التكسير لا يغير الصيغة'],['دقائق تتجمع وتتماسك','بالمعالجة الحرارية'],['خام محتفظ به وشوائب منفصلة','تمثيل نوعي لنتيجة التركيز'],['الهواء يدخل؛ غاز التحميص يخرج',s.prepOre==='FeCO3'?'CO2 ناتج من السيدريت':'H2O بخار من الليمونيت']][s.stage];
 return svg(`${svgText(mobile?235:360,38,'تجهيز الخام قبل الاختزال',mobile?26:23)}<g transform="${mobile?'translate(12 98) scale(.72)':'translate(38 13)'}">${device}</g>${svgText(mobile?235:360,mobile?411:373,labels[0],mobile?23:19)}${svgText(mobile?235:360,mobile?450:409,labels[1],mobile?22:18)}`,'جهاز نوعي لتجهيز الخام بالتكسير والتلبيد وفصل الشوائب والتحميص في الهواء؛ أجزاؤه من رسم أصلي وليست تصميمًا صناعيًا',{width:mobile?470:720,height:mobile?500:440,bench:mobile?384:352});
}

// Progress describes an illustrated operation, never a time, yield or efficiency.
export function preparationFrameState({stage = 0, ore = 'FeCO3', progress = 1, time = 0} = {}) {
 const step = Number.isInteger(stage) ? Math.max(0, Math.min(4, stage)) : 0;
 const p = clamp(progress);
 return {stage:step, ore:ore === '2Fe2O3.3H2O' ? ore : 'FeCO3', progress:p,
  time:Number.isFinite(time) ? Math.max(0,time) : 0,
  fractured:step === 1 ? p : step > 1 ? 1 : 0,
  agglomerated:step === 2 ? p : step > 2 ? 1 : 0,
  separated:step === 3 ? p : step > 3 ? 1 : 0,
  roasted:step === 4 ? p : 0,
  gas:step === 4 ? ore === '2Fe2O3.3H2O' ? 'H₂O بخار' : 'CO₂' : '',
  activeHeat:step === 2 || step === 4,
 };
}

/** Original cutaway models; concentration shows separation without claiming a
 * particular machine works for both selected ores. No industrial design data. */
export function mountPreparationScene(canvas) {
 if (!canvas) return null;
 let renderer;
 try {
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
  if(!context)return null;
  renderer=new THREE.WebGLRenderer({canvas,context,antialias:true,alpha:false});
 } catch {return null;}
 renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4,4,3,-3,.1,40);
 const mat=(color,metalness=.03,roughness=.65,more={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...more});
 const steel=mat('#8c9c9e',.72,.3),dark=mat('#36494d',.52,.4),firebrick=mat('#bd9a77',.02,.9),porcelain=mat('#d9d7c7',.01,.8);
 const oreMat=mat('#a59a7e',.05,.86,{flatShading:true}),gangueMat=mat('#667277',.02,.94,{flatShading:true}),productMat=mat('#b5533d',.03,.84,{flatShading:true});
 const add=(g,geo,m,x=0,y=0,z=0)=>{const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;};
 const box=(g,w,h,d,m,x=0,y=0,z=0)=>add(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const rod=(g,a,b,r,m)=>{const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),delta=to.clone().sub(from);const mesh=add(g,new THREE.CylinderGeometry(r,r,delta.length(),16),m);mesh.position.copy(from.add(to).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return mesh;};
 const pipe=(g,points,r,m)=>{const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return{curve,mesh:add(g,new THREE.TubeGeometry(curve,35,r,10,false),m)};};
 const tray=(g,x,y,z,w=1.6,d=1.1)=>{
  const t=new THREE.Group();g.add(t);t.position.set(x,y,z);
  box(t,w,.075,d,steel,0,.02);for(const sign of [-1,1]){box(t,w,.18,.045,steel,0,.1,sign*d/2);box(t,.045,.18,d,steel,sign*w/2,.1);}return t;
 };
 const rockGeo=new THREE.IcosahedronGeometry(1,1),gritGeo=new THREE.DodecahedronGeometry(1,0);
 const vertices=rockGeo.attributes.position;
 for(let i=0;i<vertices.count;i++){const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i),j=.86+.14*Math.sin(x*7.1+y*5.7+z*9.3);vertices.setXYZ(i,x*j,y*j,z*j);}
 rockGeo.computeVertexNormals();
 const rock=(g,m,x,y,z,r,i=0)=>{const mesh=add(g,rockGeo,m,x,y,z);mesh.scale.set(r*(1.05+i%3*.11),r*(.75+i%2*.2),r);mesh.rotation.set(i*.71,i*1.81,i*.37);return mesh;};
 const floor=box(scene,15,.13,10,mat('#909c98',.01,.9),0,-.13);floor.receiveShadow=true;
 const light=new THREE.DirectionalLight('#fff2dd',4.2);light.position.set(-4,7,5);light.castShadow=true;light.shadow.mapSize.set(768,768);Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-4});
 const fill=new THREE.DirectionalLight('#dceeff',1.7);fill.position.set(4,4,-3);scene.add(light,fill,new THREE.HemisphereLight('#f3fbfa','#667268',1.7));
 const stations=Array.from({length:5},()=>{const g=new THREE.Group();scene.add(g);return g;});
 // Raw specimen tray: irregular pieces and visibly different gangue.
 tray(stations[0],0,.2,0,3.8,2.35);
 const raw=[];for(let i=0;i<15;i++)raw.push(rock(stations[0],oreMat,Math.sin(i*2.4)*(i%3*.35+.3),.52+i%3*.12,Math.cos(i*2.4)*(i%4*.21+.15),.25+i%3*.055,i));
 for(let i=0;i<7;i++)rock(stations[0],gangueMat,Math.sin(i*3.2)*1.4,.43,Math.cos(i*2.7)*.8,.12,i+4);
 // Crusher: original sectional jaw geometry, a hopper, chute and receiver.
 const crusher=stations[1];
 for(const x of [-1.12,1.12])for(const z of [-.6,.6])box(crusher,.15,1.75,.15,dark,x,.88,z);
 box(crusher,2.55,.14,1.65,steel,0,1.58);tray(crusher,0,.08,.15,2.8,1.8);
 box(crusher,.16,1.25,1.2,steel,-.65,2.05);const jaw=new THREE.Group();crusher.add(jaw);jaw.position.set(.65,2.05,0);
 box(jaw,.17,1.25,1.2,steel);for(let i=0;i<7;i++){box(jaw,.1,.06,1.2,dark,-.11,-.52+i*.17);box(crusher,.1,.06,1.2,dark,-.54,1.53+i*.17);}
 for(const side of [-1,1]){const plate=box(crusher,1.6,.055,1.5,steel,side*.48,2.9,0);plate.rotation.z=-side*.52;}
 const crusherRaw=[];for(let i=0;i<7;i++)crusherRaw.push(rock(crusher,oreMat,Math.sin(i*2.4)*.3,2.25+i%3*.25,Math.cos(i*2.4)*.28,.16+i%2*.055,i));
 const crushed=[];for(let i=0;i<42;i++)crushed.push(rock(crusher,oreMat,Math.sin(i*2.4)*(i%5*.16+.1),.3+i%3*.055,Math.cos(i*2.4)*(i%4*.15+.1),.06+i%3*.019,i));
 // Sintering: fines visibly join into larger clusters on a refractory bed.
 const sinter=stations[2];box(sinter,3.8,.34,2.1,firebrick,0,.3);box(sinter,3.9,.8,.2,firebrick,0,.83,-1.04);
 const clusters=[];
 for(let i=0;i<6;i++){
  const center=new THREE.Vector3((i%3-1)*.9,.64,Math.floor(i/3)*.85-.42),g=new THREE.Group();sinter.add(g);g.position.copy(center);clusters.push(g);
  for(let j=0;j<11;j++){const a=j*2.4,r=.12+j%3*.034;const piece=add(g,gritGeo,oreMat);piece.scale.setScalar(.09+j%3*.016);piece.userData.offset=new THREE.Vector3(Math.sin(a)*r,j%3*.08,Math.cos(a)*r);}
 }
 const emberMat=mat('#e7a166',.02,.8,{emissive:'#9f3c0d',emissiveIntensity:.5});
 const embers=Array.from({length:8},(_,i)=>add(sinter,new THREE.SphereGeometry(.048,10,8),emberMat,-1.45+i*.42,.53,.7));
 // Concentration principle: a cutaway divider and two independent receivers.
 // It illustrates separated fractions, not an unspecified magnetic property.
 const concentrate=stations[3];
 box(concentrate,3.7,.12,1.3,dark,0,1.52);for(let i=0;i<10;i++)add(concentrate,new THREE.CylinderGeometry(.065,.065,1.15,16),steel,-1.55+i*.34,1.57).rotation.x=Math.PI/2;
 for(const x of [-1.5,1.5])for(const z of [-.45,.45])box(concentrate,.1,1.5,.1,steel,x,.75,z);
 const divider=box(concentrate,.07,.55,1.15,steel,.45,1.91);divider.rotation.z=-.3;
 tray(concentrate,1.1,.07,-1.1,1.8,1.05);tray(concentrate,1.1,.07,1.05,1.8,1.05);
 const separatedOre=[],separatedGangue=[];
 for(let i=0;i<18;i++){const mesh=rock(concentrate,oreMat,-1.5+i%6*.4,1.77+Math.floor(i/6)*.07,(i%3-1)*.28,.105,i);mesh.userData.start=mesh.position.clone();mesh.userData.end=new THREE.Vector3(.48+i%6*.21,.32+Math.floor(i/6)*.07,-1.1+(i%3-1)*.2);separatedOre.push(mesh);}
 for(let i=0;i<10;i++){const mesh=rock(concentrate,gangueMat,-1.3+i%5*.43,1.82+Math.floor(i/5)*.09,(i%3-1)*.28,.08,i);mesh.userData.start=mesh.position.clone();mesh.userData.end=new THREE.Vector3(.55+i%5*.22,.32+Math.floor(i/5)*.06,1.05+(i%3-1)*.2);separatedGangue.push(mesh);}
 // Roasting in air: front removed to expose the tray, air inlet and gas outlet.
 const roast=stations[4];box(roast,3.6,.28,2,firebrick,0,.6);box(roast,3.6,1.4,.24,firebrick,0,1.43,-.94);
 for(const x of [-1.68,1.68])box(roast,.25,1.4,2,firebrick,x,1.43);box(roast,3.6,.22,2,firebrick,0,2.2);
 for(let i=0;i<8;i++)box(roast,.03,1.3,.02,dark,-1.35+i*.39,1.48,-.8);
 tray(roast,0,.89,.05,2.8,1.45);
 const roasting=[];for(let i=0;i<25;i++)roasting.push(rock(roast,oreMat,-1.1+i%5*.5,1.14+Math.floor(i/5)*.045,(Math.floor(i/5)-2)*.23,.105+i%2*.025,i));
 const air=pipe(roast,[[-2.45,.7,0],[-1.9,.7,0],[-1.9,1.55,0],[-1.45,1.55,0]],.085,steel);
 const outlet=pipe(roast,[[.78,2.2,0],[.78,2.75,0],[1.55,2.75,0],[2.15,2.75,0]],.1,steel);
 const gasMat=mat('#c7d9de',.01,.25,{transparent:true,opacity:.75});
 const airBeads=Array.from({length:8},()=>add(roast,new THREE.SphereGeometry(.035,10,8),gasMat));
 const gasBeads=Array.from({length:10},()=>add(roast,new THREE.SphereGeometry(.043,10,8),gasMat));
 const flames=Array.from({length:5},(_,i)=>add(roast,new THREE.ConeGeometry(.07,.4,14),mat('#84bdea',.01,.5,{emissive:'#2f7eaf',emissiveIntensity:.8,transparent:true,opacity:.8}),-.9+i*.45,.83,.1));
 let alive=true,lost=false,lastFrame=null;
 function setCamera(){const a=Math.max(.1,canvas.clientWidth/Math.max(1,canvas.clientHeight)),stage=lastFrame?.stage??0,mobile=a<1,span=mobile?[2.3,2.05,2.3,2.4,2.75][stage]:3.05,h=Math.max(stage===1?2.5:2,span/a);camera.position.set(mobile?2:3.7,3.5,7.8);camera.lookAt(0,stage===1?1.6:stage===2?.8:1.35,0);camera.left=-h*a;camera.right=h*a;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();}
 function render(input={}){
  if(!alive||lost||!renderer||renderer.getContext().isContextLost())return false;
  const previousStage=lastFrame?.stage;lastFrame={...input};const f=preparationFrameState(input);if(previousStage!==f.stage)setCamera();stations.forEach((g,i)=>g.visible=i===f.stage);
  oreMat.color.set(f.ore==='FeCO3'?'#a59a7e':'#c2a44f');
  jaw.position.x=.65-.23*Math.sin(Math.PI*f.fractured);jaw.rotation.z=-.08*Math.sin(Math.PI*f.fractured);
  crusherRaw.forEach((m,i)=>{m.visible=f.fractured<.92;m.scale.setScalar((.17+i%2*.055)*(1-f.fractured*.8));m.position.y=2.25+i%3*.25-f.fractured*.64;});
  crushed.forEach((m,i)=>{m.visible=i/crushed.length<f.fractured;m.position.y=.3+i%3*.055+Math.sin(Math.PI*f.fractured)*.4;});
  clusters.forEach((g,i)=>g.children.forEach((m,j)=>{const offset=m.userData.offset,spread=1+(1-f.agglomerated)*1.9;m.position.copy(offset).multiplyScalar(spread);m.position.y=offset.y+(1-f.agglomerated)*.025;}));
  embers.forEach((m,i)=>{m.visible=f.stage===2;m.scale.setScalar(.75+.2*Math.sin(f.time*7+i));});
  for(const m of [...separatedOre,...separatedGangue]){const q=f.separated;m.position.lerpVectors(m.userData.start,m.userData.end,q);m.position.y+=Math.sin(q*Math.PI)*.25;}
  roasting.forEach((m,i)=>{m.material=i/roasting.length<f.roasted?productMat:oreMat;});
  flames.forEach((m,i)=>m.scale.y=.88+.12*Math.sin(f.time*8+i));
  airBeads.forEach((m,i)=>m.position.copy(air.curve.getPointAt((f.time*.19+i/airBeads.length)%1)));
  gasBeads.forEach((m,i)=>{m.visible=f.roasted>0;m.position.copy(outlet.curve.getPointAt((f.time*.2+i/gasBeads.length)%1));});
  Object.assign(canvas.dataset,{stage:String(f.stage),ore:f.ore,fractured:f.fractured.toFixed(3),agglomerated:f.agglomerated.toFixed(3),separated:f.separated.toFixed(3),roasted:f.roasted.toFixed(3),outletGas:f.gas,frame:f.time.toFixed(3)});
  scene.background=new THREE.Color(document.documentElement.dataset.theme==='dark'?'#1e2c31':'#dce6e2');renderer.render(scene,camera);return true;
 }
 const onLost=e=>{e.preventDefault();lost=true;canvas.dispatchEvent(new Event('preparation-render-unavailable'));};canvas.addEventListener('webglcontextlost',onLost);
 const resize=()=>{if(!alive||lost||!renderer)return;renderer.setSize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight),false);setCamera();if(lastFrame)render(lastFrame);};
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 const theme=new MutationObserver(()=>{if(lastFrame)render(lastFrame);});theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 return{render,dispose(){if(!alive)return;alive=false;observer.disconnect();theme.disconnect();canvas.removeEventListener('webglcontextlost',onLost);const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());renderer.dispose();renderer=null;}};
}
