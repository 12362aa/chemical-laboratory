import {distillationFrameFromState} from '../src/labs/chapter5-distillation-state.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.min.js';

// Mount the actual Three.js apparatus. Only GPU rendering and the DOM are doubles.
function mountBench(){
 const source=readFileSync(new URL('../src/labs/chapter5.distillation.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/^export \{.*?\}.*?;\r?\n/gm,'').replace(/export function /g,'function ');
 const clones=new Set(),observers=[];let drawnScene,rendererDisposals=0;
 class PhysicalMaterial extends THREE.MeshPhysicalMaterial{clone(){const material=super.clone();clones.add(material);return material;}}
 class StandardMaterial extends THREE.MeshStandardMaterial{clone(){const material=super.clone();clones.add(material);return material;}}
 class Renderer{shadowMap={};setPixelRatio(){}setSize(){}render(scene){drawnScene=scene;}dispose(){rendererDisposals++;}}
 class Observer{constructor(callback){this.callback=callback;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}
 class Canvas extends EventTarget{dataset={};clientWidth=760;clientHeight=440;getContext(){return{};}}
 const document={documentElement:{dataset:{theme:'light'}},createElement(){return{getContext(){return{fillRect(){},fillText(){}};}};}};
 const mount=new Function('THREE','document','ResizeObserver','distillationFrameFromState',source+';return mountDistillationBench;')({...THREE,WebGLRenderer:Renderer,MeshPhysicalMaterial:PhysicalMaterial,MeshStandardMaterial:StandardMaterial},document,Observer,distillationFrameFromState);
 const canvas=new Canvas(),bench=mount(canvas),meshes=[];drawnScene.traverse(object=>{if(object.isMesh)meshes.push(object);});
 const tube=radius=>{const found=meshes.filter(mesh=>mesh.geometry.type==='TubeGeometry'&&mesh.geometry.parameters.radius===radius);assert.equal(found.length,1,`tube radius ${radius}`);return found[0];};
 return{bench,canvas,scene:drawnScene,meshes,tube,clones,observers,rendererDisposals:()=>rendererDisposals};
}

test('التقطير يحفظ شفافية الدورق والحواف والحمام مستقلّة عن الأنابيب والمكثف',()=>{
 const h=mountBench();
 try{
  const flasks=h.meshes.filter(mesh=>mesh.geometry.type==='LatheGeometry');assert.equal(flasks.length,2);
  const rim=h.meshes.find(mesh=>mesh.geometry.type==='TorusGeometry'&&mesh.geometry.parameters.radius===.19);
  const bathWater=h.meshes.find(mesh=>mesh.geometry.type==='BoxGeometry'&&mesh.geometry.parameters.width===1.96);
  const parts=[[h.tube(.055),.78],[h.tube(.019),.85],[h.tube(.29),.24],[h.tube(.205),.36],[h.tube(.12),.56]];
  const check=()=>{
   for(const flask of flasks)assert.equal(flask.material.opacity,.28,'زجاج الدورق');
   assert.equal(rim.material.opacity,.7,'حافة الدورق');assert.equal(bathWater.material.opacity,.31,'ماء الحمام');
   for(const[mesh,opacity]of parts)assert.equal(mesh.material.opacity,opacity,`tube radius ${mesh.geometry.parameters.radius}`);
  };
  check();h.bench.render({active:true,progress:.8,cooling:false,motionTime:3});check();
  assert.equal(new Set(parts.map(([mesh])=>mesh.material)).size,parts.length,'كل جزء له مادة مستقلة');
  const inner=h.tube(.019).material;inner.opacity=.1;
  for(const[mesh,opacity]of parts)if(mesh.material!==inner)assert.equal(mesh.material.opacity,opacity);
  assert.equal(flasks[0].material.opacity,.28);
 }finally{h.bench.dispose();}
});

test('التقطير يحرر كل مادة مستنسخة مرة واحدة عند إزالة الجهاز',()=>{
 const h=mountBench(),materials=new Set(),disposals=new Map();
 h.scene.traverse(object=>{for(const material of Array.isArray(object.material)?object.material:object.material?[object.material]:[])materials.add(material);});
 for(const clone of h.clones)assert.ok(materials.has(clone),'لا مادة مستنسخة متروكة خارج شجرة التنظيف');
 for(const material of materials){disposals.set(material,0);material.addEventListener('dispose',()=>disposals.set(material,disposals.get(material)+1));}
 h.bench.dispose();h.bench.dispose();
 for(const material of materials)assert.equal(disposals.get(material),1);
 assert.equal(h.rendererDisposals(),1);assert.ok(h.observers.every(observer=>observer.disconnected));
 assert.equal(h.bench.render({active:true,progress:1}),false);
});

test('الجهاز المركب لا يعرض بخارًا أو ناتجًا قبل تكوّن الإيثانال ويطابق تسلسل القراءات',()=>{
 const h=mountBench();try{
  for(const progress of [.02,.2,.3,.4,.55,.62,.8,1])for(const cooling of [false,true]){
   const state={active:true,progress,cooling,motionTime:4},frame=distillationFrameFromState(state);
   assert.equal(h.bench.render(state),true);
   assert.equal(Number(h.canvas.dataset.converted),Number(frame.converted.toFixed(3)));
   assert.equal(Number(h.canvas.dataset.vapor),Number(frame.vapor.toFixed(3)));
   assert.equal(Number(h.canvas.dataset.collection),Number(frame.collection.toFixed(3)));
   if(progress<=.3)assert.equal(Number(h.canvas.dataset.vapor),0);
   if(progress<=.62||!cooling)assert.equal(Number(h.canvas.dataset.productFill),0);
  }
 }finally{h.bench.dispose();}
});
