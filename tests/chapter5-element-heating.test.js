import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.min.js';

// Keep the real apparatus and its render predicates; replace only GPU and DOM.
function benchHarness(){
 const source=readFileSync(new URL('../src/labs/chapter5.element-test.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export function /g,'function ');
 let scene;class Renderer{shadowMap={};setPixelRatio(){}getPixelRatio(){return 1;}setSize(){}render(value){scene=value;}dispose(){}forceContextLoss(){}}
 class Observer{observe(){}disconnect(){}}
 class Canvas extends EventTarget{dataset={};clientWidth=1000;clientHeight=600;getContext(){return{};}setAttribute(){}}
 const canvas=new Canvas();const mount=new Function('THREE','window','ResizeObserver',source+';return mountElementTestBench;')({...THREE,WebGLRenderer:Renderer},{devicePixelRatio:1},Observer);
 const bench=mount(canvas);return {bench,canvas,scene:()=>scene};
}
test('مصدر صوت التسخين يقرأ اللهب الحقيقي ويصمت عند الإعادة أو اكتمال العرض',()=>{
 const h=benchHarness();try{
  for(const [active,progress,expected]of [[false,0,false],[false,1,false],[true,0,true],[true,.5,true],[true,1,false]]){
   h.bench.render({active,progress,motionTime:1,mode:'complete'});
   assert.equal(h.canvas.dataset.heating,String(expected));
   const flames=[];h.scene().traverse(o=>{if(o.isGroup&&o.children.some(c=>c.geometry?.type==='ConeGeometry'))flames.push(o);});
   assert.equal(flames.length,1);assert.equal(flames[0].visible,expected);
  }
 }finally{h.bench.dispose();}
});
