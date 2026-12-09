import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as chemistry from '../src/chemistry/chapter3.js';
import * as ionization from '../src/labs/chapter3-ionization-scene.js';

function createHarness(){
  const element=()=>({innerHTML:'',textContent:'',hidden:false,disabled:false,value:'',dataset:{},style:{},attributes:{},classList:{add(){},remove(){}},setAttribute(k,v){this.attributes[k]=v;},addEventListener(){}});
  const viewport=element();viewport.clientWidth=820;
  const scene=element(),readings=element(),status=element(),notebook=element(),canvas=element(),deviceStage=element(),fallback=element(),concept=element(),graph=element(),workbench=element(),device=element(),curve=element(),pause=element(),water=element(),volume=element(),acid=element();
  volume.type='range';volume.dataset.field='volume';volume.value='1';acid.type='select-one';acid.dataset.field='acid';acid.value='acetic';
  deviceStage.querySelector=selector=>selector==='canvas'?canvas:null;
  const nodes={'.lab-viewport':viewport,'[data-scene]':scene,'[data-readings]':readings,'[data-status]':status,'[data-notebook]':notebook,'[data-device-stage]':deviceStage,'[data-fallback-device]':fallback,'[data-concept-panel]':concept,'[data-water-chart]':graph,'[data-ionization-workbench]':workbench,'[data-ionization-device]':device,'[data-ionization-curve]':curve,'[data-action="pause"]':pause,'[data-action="water"]':water,'[data-action=water]':water,'[data-field="volume"]':volume,'[data-field="acid"]':acid};
  const listeners={};const host=element();host.querySelector=selector=>nodes[selector]||null;host.querySelectorAll=selector=>selector==='[data-field]'?[volume,acid]:[];host.addEventListener=(name,fn)=>{listeners[name]=fn;};
  const raf=new Map();let nextRaf=0;const motion={matches:false,addEventListener(){},removeEventListener(){}};const observers=[];
  class ResizeObserver{constructor(callback){this.callback=callback;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}
  const original=readFileSync(new URL('../src/labs/chapter3.js',import.meta.url),'utf8');
  const source=original.replace(/^import .*;\r?\n/gm,'').replace(/const cssURL=.*?;/,'const cssURL="";').replace('export function mountLab','function mountLab');
  const chemistryNames=['weakIonization','hiEquilibriumConstant','acidBaseStateFromPH','acidBaseStateFromHydrogen','acidBaseStateFromHydroxide','dissolutionState','symbolicComposition'];
  const names=['esc','chemHTML','createNotebook',...chemistryNames,'mountChapter3Scene','renderSceneAfterReveal','mountSolubilityScene','solubilityFrameState','solubilityFallbackBody',...Object.keys(ionization),'document','matchMedia','ResizeObserver','requestAnimationFrame','cancelAnimationFrame'];
  const document={querySelector(){return true;},createElement(){return element();},head:{append(){}}};
  const mount=new Function(...names,source+';return mountLab;')(
    String,String,()=>({record(){},destroy(){}}),...chemistryNames.map(name=>chemistry[name]),()=>null,()=>true,()=>null,ionization.ionizationFrameState,()=>'',...Object.values(ionization),
    document,()=>motion,ResizeObserver,callback=>{const id=++nextRaf;raf.set(id,callback);return id;},id=>raf.delete(id),
  );
  const dispose=mount(host,{id:'3-7',lab:{type:'ostwald-flask',title:'التخفيف ودرجة التأين'}});
  const event=(name,target)=>listeners[name]({target:{...target,closest(){return this;}}});
  const action=name=>event('click',{dataset:{action:name}});
  const frame=()=>Number(device.innerHTML.match(/data-ionization-phase="[^"]+" data-volume="([^"]+)" data-alpha="([^"]+)"/)?.[1]);
  const alpha=()=>Number(device.innerHTML.match(/data-alpha="([^"]+)"/)?.[1]);
  return{host,viewport,readings,status,workbench,fallback,device,curve,pause,water,volume,acid,listeners,event,action,frame,alpha,observers,raf,dispose};
}

test('غلاف3-7 يوصل المشهد والمنحنى ويعرض الحالة المرجعية دون WebGL',()=>{
  const h=createHarness();
  assert.equal(h.workbench.hidden,false);assert.equal(h.fallback.hidden,true);assert.equal(h.deviceStage,undefined);
  assert.equal(h.device.attributes.viewBox,'0 0 720 510');assert.match(h.device.innerHTML,/data-volume="1\.00000"/);assert.match(h.curve.innerHTML,/درجة التأين الدقيقة/);
  assert.match(h.readings.innerHTML,/α الحالية/);assert.match(h.readings.innerHTML,/تقريب الجذر عند الاتزان/);assert.match(h.status.textContent,/المذاب نفسه/);
  assert.match(h.host.innerHTML,/حجم الماء النسبي \(المذاب ثابت\)/);assert.equal(h.water.disabled,false);
  h.dispose();assert.equal(h.observers[0].disconnected,true);
});

test('إضافة لتر تصل ثم تغير المنسوب ثم تتجه α إلى القيمة الدقيقة؛ الخطوة والإيقاف تحفظان الفعل',()=>{
  const h=createHarness();h.action('pause');
  const initialAlpha=h.alpha();h.action('water');
  const initial=h.frame();assert.equal(initial,1);assert.equal(h.alpha(),initialAlpha);assert.match(h.device.innerHTML,/water-travelling/);
  h.action('pause');h.action('step');const midArrival=h.frame();assert.ok(midArrival>1&&midArrival<2);assert.equal(h.alpha(),initialAlpha);
  h.action('step');assert.equal(h.frame(),2);assert.ok(h.alpha()>initialAlpha);assert.ok(h.alpha()<ionization.ionizationFrameState({acid:'acetic',volume:2}).alpha);
  h.action('step');assert.ok(h.alpha()>initialAlpha);assert.ok(h.alpha()<ionization.ionizationFrameState({acid:'acetic',volume:2}).alpha);
  h.action('step');h.action('step');h.action('step');assert.equal(h.frame(),2);assert.ok(Math.abs(h.alpha()-ionization.ionizationFrameState({acid:'acetic',volume:2}).alpha)<1e-10);
  assert.match(h.device.innerHTML,/بعد التخفيف: انتقال إلى اتزان جديد|التأين والاتحاد مستمران عند الاتزان/);h.dispose();
});

test('شريط الحجم يدعم المنتصف والحد الأعلى والحمض الأساسي وإعادة الضبط',()=>{
  const h=createHarness();h.action('pause');
  h.volume.value='5.5';h.event('input',h.volume);h.action('pause');h.action('step');h.action('step');h.action('step');h.action('step');
  assert.ok(Math.abs(h.frame()-5.5)<1e-5);assert.ok(Math.abs(h.alpha()-ionization.ionizationFrameState({acid:'acetic',volume:5.5}).alpha)<1e-10);
  h.volume.value='10';h.event('input',h.volume);h.action('pause');h.action('step');h.action('step');h.action('step');h.action('step');
  assert.equal(h.frame(),10);assert.ok(Math.abs(h.alpha()-ionization.ionizationFrameState({acid:'acetic',volume:10}).alpha)<1e-10);assert.equal(h.water.disabled,true);
  h.acid.value='hcn';h.event('input',h.acid);assert.ok(Math.abs(h.alpha()-ionization.ionizationFrameState({acid:'hcn',volume:10}).alpha)<1e-10);
  h.action('reset');assert.equal(h.frame(),1);assert.equal(h.volume.value,1);assert.ok(Math.abs(h.alpha()-ionization.ionizationFrameState({acid:'acetic',volume:1}).alpha)<1e-10);assert.equal(h.water.disabled,false);
  assert.equal(h.device.attributes.viewBox,'0 0 720 510');h.viewport.clientWidth=390;h.observers[0].callback();assert.equal(h.device.attributes.viewBox,'0 0 360 850');h.dispose();
});
