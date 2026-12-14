import {publishOperation} from '../src/labs/operation.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as chemistry from '../src/chemistry/chapter5.js';

function harness(){
 const original=readFileSync(new URL('../src/labs/chapter5.js',import.meta.url),'utf8');
 const source=original.replace(/^import .*;\r?\n/gm,'').replace(/^export \{.*?\}.*?;\r?\n/gm,'').replace(/export (function|const) /g,'$1 ').replace(/new URL\([^;]+import.meta.url\)\.href/g,'""').replace("await import('./chapter5.reflux.js')",'await loadReflux()');
 const element=()=>({innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){}},setAttribute() {},querySelector(){return null;},addEventListener(){},insertAdjacentHTML(){},replaceChildren(value){this.child=value;}});
 const listeners={},scene=element(),controls=element(),readings=element(),status=element(),viewport=element(),pause=element();
 const canvas=new EventTarget();const model=element();const stage=element();stage.querySelector=s=>s==='canvas'?canvas:s==='.c5-reflux-model'?model:null;
 const host=element();host.querySelector=s=>({'.c5-controls':controls,'.lab-scene':scene,'.readings':readings,'.c5-progress':status,'.c5-viewport':viewport,'[data-act=pause]':pause,'[data-c5-notebook]':element()})[s]||null;host.addEventListener=(name,fn)=>listeners[name]=fn;
 const media={matches:true,addEventListener(){},removeEventListener(){}};
 const document={querySelector(){return true;},createElement(){return stage;}};
 let lost=false,disposed=0;const loadReflux=async()=>({mountRefluxBench:()=>({render:()=>!lost,dispose:()=>disposed++})});
 const names=['publishOperation','h','chemHTML','createNotebook',...Object.keys(chemistry),'distillationFrameFromState','loadReflux','document','matchMedia','cancelAnimationFrame','requestAnimationFrame'];
 const values=[publishOperation,String,String,()=>({record(){},destroy(){}}),...Object.values(chemistry),()=>({}),loadReflux,document,()=>media,()=>{},()=>0];
 const mount=new Function(...names,source+';return mountLab;')(...values);
 const dispose=mount(host,{id:'5-25',title:'أسترة',lab:{type:'organic-esterification',title:'أسترة'}});
 const action=act=>listeners.click({target:{closest:s=>s==='[data-act]'?{dataset:{act}}:null}});
 return{scene,model,stage,canvas,action,dispose,markLost:()=>lost=true,disposed:()=>disposed};
}

test('فقد WebGL أثناء توقف الارتجاع يعرض البديل فورًا ويحفظ حالة التفاعل',async()=>{
 const h=harness();await new Promise(resolve=>setTimeout(resolve,0));assert.equal(h.scene.child,h.stage);
 h.action('step');h.markLost();h.canvas.dispatchEvent(new Event('reflux-render-unavailable'));
 assert.match(h.scene.innerHTML,/<svg/);assert.equal(h.disposed(),1);const fallback=h.scene.innerHTML;
 h.action('step');assert.match(h.scene.innerHTML,/<svg/);assert.equal(h.disposed(),1);assert.notEqual(h.scene.innerHTML,fallback);
 h.dispose();assert.equal(h.disposed(),1);
});

test('فشل render بدون حدث لا يترك Canvas فارغًا بعد خطوة',async()=>{
 const h=harness();await new Promise(resolve=>setTimeout(resolve,0));assert.equal(h.scene.child,h.stage);h.markLost();h.action('step');
 assert.match(h.scene.innerHTML,/<svg/);assert.equal(h.disposed(),1);h.dispose();
});
