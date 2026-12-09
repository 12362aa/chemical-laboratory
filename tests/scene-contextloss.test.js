import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.min.js';
import {finiteDaniellTransfer,depositedMass} from '../src/chemistry/chapter4.js';

// Exercise each actual scene's event/disposal lifecycle without requiring a GPU.
// Geometry and scene objects are Three.js; only the renderer and DOM are doubles.
function mountForTest(file,name,type){
 const source=readFileSync(new URL(`../src/labs/${file}`,import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export function /g,'function ');
 const observers=[];
 class Observer{constructor(callback){this.callback=callback;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}
 class Canvas extends EventTarget{dataset={};clientWidth=760;clientHeight=440;lost=false;getContext(){return{isContextLost:()=>this.lost};}setAttribute(){}}
 const canvas=new Canvas();let draws=0,disposals=0;
 class Renderer{shadowMap={};constructor(){this.context=canvas.getContext();}setPixelRatio(){}setSize(){}getContext(){return this.context;}render(){draws++;}dispose(){disposals++;}}
 const document={createElement(){return{width:512,height:112,getContext(){return{fillRect(){},strokeRect(){},fillText(){}};}};}};
 const factory=new Function('THREE','window','devicePixelRatio','document','ResizeObserver','finiteDaniellTransfer','depositedMass',source+`;return ${name};`);
 const mount=factory({...THREE,WebGLRenderer:Renderer},{devicePixelRatio:1},1,document,Observer,finiteDaniellTransfer,depositedMass);
 const scene=mount(canvas,type);
 const state={phase:2,stage:.4,progress:.4,system:'water',mode:type==='daniell-cell'?'split':type==='silver-plating'?undefined:'flask',bath:'room',display:.47,concentration:1,actionAge:2,active:true,closed:true,zinc:.5,copper:.5,bridge:true,bridgeLift:0,polarity:'correct',clean:true,charge:9650};
 return{canvas,scene,state,observers,counts:()=>({draws,disposals})};
}

const cases=[
 ...['dynamic-equilibrium','collision-surface','mass-action','thermal-catalyst'].map(type=>['chapter3-scene.js','mountChapter3Scene',type,'chapter3-render-unavailable']),
 ...['daniell-cell','silver-plating'].map(type=>['chapter4-cell-scenes.js','mountCellScene',type,'cell-render-unavailable']),
 ['chapter4-electrolysis-scene.js','mountElectrolysisScene',undefined,'electrolysis-render-unavailable']
];

test('فقد السياق أثناء توقف الرسم يعلن البديل فورًا مرة واحدة وينظف المستمع عند المغادرة',()=>{
 for(const[file,name,type,eventName]of cases){
  const {canvas,scene,state,observers,counts}=mountForTest(file,name,type);assert.ok(scene,file);assert.equal(scene.render(state),true);
  const before=counts().draws;let unavailable=0;canvas.addEventListener(eventName,()=>unavailable++);
  const event=new Event('webglcontextlost',{cancelable:true});canvas.lost=true;canvas.dispatchEvent(event);
  assert.equal(event.defaultPrevented,true,file);assert.equal(unavailable,1,file);assert.equal(counts().draws,before,'لا يحتاج fallback إلى دورة رسم جديدة');
  canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));assert.equal(unavailable,1,file);assert.equal(scene.render(state),false,file);
  scene.dispose();scene.dispose();assert.equal(counts().disposals,1,file);assert.ok(observers.every(o=>o.disconnected),file);
  canvas.dispatchEvent(new Event('webglcontextlost'));assert.equal(unavailable,1,file);
 }
});

test('اكتشاف فقد السياق من render يعلن الحالة نفسها ويمنع رسمًا لاحقًا',()=>{
 for(const[file,name,type,eventName]of cases){
  const {canvas,scene,state,counts}=mountForTest(file,name,type);assert.equal(scene.render(state),true);let unavailable=0;canvas.addEventListener(eventName,()=>unavailable++);
  canvas.lost=true;const before=counts().draws;assert.equal(scene.render(state),false);assert.equal(unavailable,1,file);assert.equal(scene.render(state),false);assert.equal(unavailable,1,file);assert.equal(counts().draws,before,file);scene.dispose();
 }
});
