import * as THREE from '../../vendor/three/build/three.module.min.js';
import {elementPhoto} from './element-photos.js';

export const specimenTurnAngle=(state,clock)=>Number(state.angle||0)+(state.turned?Math.max(0,clock-Number(state.turnStarted||0))*.85:0);

export function specimenFallback(state,clock){
  const angle=specimenTurnAngle(state,clock),c=Math.cos(angle),s=Math.sin(angle);
  const vertices=[[-1,-.5,-.65],[1,-.45,-.65],[.85,.62,-.55],[-.9,.5,-.58],[-1,-.5,.65],[.9,-.4,.65],[1,.5,.55],[-.75,.65,.6]];
  const rotated=vertices.map(([x,y,z])=>[x*c+z*s,y,z*c-x*s]);
  const faces=[[0,1,2,3],[1,5,6,2],[4,7,6,5],[0,3,7,4],[3,2,6,7],[0,4,5,1]];
  const colors=state.symbol==='Cu'?['#8a4d2f','#c78552','#b06d40','#d99b65','#ecb180','#78452c']:['#71838c','#a6b9c0','#879da8','#c0cdd1','#d7e0e2','#596d78'];
  return '<g data-specimen-projection="'+angle.toFixed(3)+'">'+faces.map((face,index)=>({face,index,depth:face.reduce((sum,i)=>sum+rotated[i][2],0)/4})).sort((a,b)=>a.depth-b.depth).map(({face,index})=>'<polygon points="'+face.map(i=>{const[x,y,z]=rotated[i];return [(350+(x-.42*z)*104).toFixed(2),(224-y*95-z*24).toFixed(2)].join(',');}).join(' ')+'" fill="'+colors[index]+'" stroke="#526873" stroke-width="1.2"/>').join('')+'</g>';
}

/** A representative piece of metal; its shape is illustrative, not mineralogical data. */
export function mountElementSpecimenScene(host) {
  const stage=document.createElement('div');
  stage.className='element-specimen-stage';
  stage.innerHTML='<style>.element-specimen-stage{position:relative;min-height:320px}.element-specimen-canvas{display:block;width:100%;height:420px;border-radius:10px}.element-specimen-reference{position:absolute;inset:12px 12px auto auto;width:130px;margin:0;padding:7px;background:#f8faf5e8;border:1px solid #a9b7b2;border-radius:8px;color:#384a4c}.element-specimen-reference img{width:100%;height:83px;object-fit:cover;display:block;border-radius:4px}.element-specimen-reference figcaption{font-size:11px;line-height:1.55;margin-top:5px}@media(max-width:600px){.element-specimen-canvas{height:330px}.element-specimen-reference{position:static;display:flex;align-items:center;gap:.7rem;width:auto;margin-top:.5rem;padding:7px}.element-specimen-reference img{width:70px;height:55px}.element-specimen-reference figcaption{font-size:12px;flex:1}}</style><canvas class="element-specimen-canvas" role="img" aria-label="عينة فلزية تمثيلية فوق منصة فحص قابلة للدوران"></canvas><figure class="element-specimen-reference"><img alt=""><figcaption></figcaption></figure>';
  host.replaceChildren(stage);
  const canvas=stage.querySelector('canvas'),image=stage.querySelector('img'),caption=stage.querySelector('figcaption');
  let renderer;
  try {
    const context=canvas.getContext('webgl2',{antialias:true});
    if(!context)return null;
    renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});
  } catch {return null;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.25;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#dce3df');
  const camera=new THREE.PerspectiveCamera(35,1,.1,30);
  camera.position.set(3.4,2.7,5.3);camera.lookAt(0,.62,0);
  const material=(color,metalness=0,roughness=.5)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const add=(geo,mat,parent=scene)=>{const mesh=new THREE.Mesh(geo,mat);parent.add(mesh);return mesh;};
  const bench=add(new THREE.BoxGeometry(12,.15,9),material('#82918e',.05,.7));bench.position.y=-.17;bench.receiveShadow=true;
  const plate=add(new THREE.CylinderGeometry(1.58,1.63,.14,80),material('#e4e1d5',.05,.25));plate.position.y=-.005;plate.receiveShadow=true;
  const rim=add(new THREE.TorusGeometry(1.55,.035,10,80),material('#faf7ec',.05,.18));rim.rotation.x=Math.PI/2;rim.position.y=.07;
  const specimen=new THREE.Group();scene.add(specimen);
  const metal=material('#b6bfc2',.72,.29);
  // Shared vertices preserve continuous reflections; a fine irregular surface
  // avoids making a representative metal piece look like a low polygon crystal.
  const geometry=new THREE.SphereGeometry(1,96,64);
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const faceting=1+.1*Math.sin(x*9.1+y*4.2+z*7.8)+.04*Math.sin(x*17-z*11)+.012*Math.sin(x*43+y*37+z*29);
    pos.setXYZ(i,x*faceting*1.04,Math.max(-.47,y*faceting*.67),z*faceting*.73);
  }
  geometry.computeVertexNormals();
  const chunk=add(geometry,metal,specimen);chunk.position.y=.54;chunk.rotation.z=.12;chunk.castShadow=true;chunk.receiveShadow=true;
  // Smaller pieces make a full turn visibly distinct without claiming a crystal habit.
  const fragment=add(new THREE.DodecahedronGeometry(.28,1),metal,specimen);fragment.position.set(-.88,.25,.65);fragment.scale.set(1.3,.8,1);fragment.rotation.set(.3,.2,.6);fragment.castShadow=true;
  const key=new THREE.DirectionalLight('#fff3dc',4.5);key.position.set(-2.4,5,3);key.castShadow=true;key.shadow.mapSize.set(768,768);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4});
  const side=new THREE.DirectionalLight('#d5eaff',2.4);side.position.set(4,2,-3);
  scene.add(key,side,new THREE.HemisphereLight('#f7fcff','#68716b',2.1));
  let alive=true;
  const renderFrame=()=>{if(!renderer||!alive)return false;if(renderer.getContext().isContextLost())return false;renderer.render(scene,camera);return true;};
  const resize=()=>{if(!renderer||!alive)return;const w=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);renderer.setSize(w,height,false);camera.aspect=w/height;camera.updateProjectionMatrix();renderFrame();};
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  let symbol='';
  function render(state,phase,clock){
    if(!renderer||!alive)return false;
    if(state.symbol!==symbol){
      symbol=state.symbol;const photo=elementPhoto(symbol);image.src=photo.url;image.alt=photo.description;caption.textContent='صورة مرجعية للعينة؛ النموذج المجسّم تمثيلي';
      metal.color.set(symbol==='Cu'?'#c9804e':symbol==='Zn'?'#b5becb':symbol==='Ti'?'#9da9b0':'#b3bdc1');
    }
    specimen.rotation.y=specimenTurnAngle(state,clock);
    canvas.dataset.rotating=String(state.turned);canvas.dataset.rotation=specimen.rotation.y.toFixed(3);
    return renderFrame();
  }
  resize();
  function dispose(){alive=false;observer.disconnect();scene.traverse(object=>{object.geometry?.dispose();if(Array.isArray(object.material))object.material.forEach(m=>m.dispose());else object.material?.dispose();});renderer?.dispose();renderer=null;}
  return {render,dispose};
}
