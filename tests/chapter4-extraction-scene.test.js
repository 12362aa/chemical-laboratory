import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as model4 from '../src/chemistry/chapter4.js';
import {extractionFrameState} from '../src/labs/chapter4-extraction-scene.js';

test('لا ألومنيوم قبل تجهيز المصهور ومرور الشحنة؛ لا يتكون مخزون من الرسم',()=>{
 for(const s of [{},{molten:true},{charge:96500,progress:1},{molten:true,charge:96500,progress:0}]){
  const f=extractionFrameState(s);assert.equal(f.mass,0);assert.equal(f.receiverMass,0);assert.equal(f.remainingMass,0);assert.equal(f.pouring,false);
 }
 const f=extractionFrameState({molten:true,charge:96500,progress:1});assert.equal(f.mass,9);assert.equal(f.remainingMass,9);
});
test('السحب ينقل الكتلة الموجودة ويوقف التيار عند نهاية العرض مع حفظ مجموعها',()=>{
 for(const p of [0,.1,.3,.5,.87,.9,1]){
  const f=extractionFrameState({molten:true,charge:96500,progress:.5,tappedCharge:9650,drainTarget:38600,draining:true,drainProgress:p});
  assert.ok(Math.abs(f.remainingMass+f.receiverMass-f.mass)<1e-10);assert.equal(f.pouring,p>.12&&p<.88);assert.ok(f.remainingMass>=0);
 }
 const done=extractionFrameState({molten:true,charge:19300,progress:1,draining:true,drainTarget:19300,drainProgress:1});assert.equal(done.remainingMass,0);assert.equal(done.receiverMass,1.8);assert.equal(done.pouring,false);
});
test('تغير ساعة العرض لا يغير كتلة الناتج أو الكتلة المسحوبة',()=>{
 const s={molten:true,charge:19300,progress:.6,tappedCharge:1000,drainTarget:2000,drainProgress:.5,draining:true};
 const a=extractionFrameState({...s,phase:1}),b=extractionFrameState({...s,phase:100});assert.equal(a.receiverMass,b.receiverMass);assert.equal(a.mass,b.mass);
});

test('بديل الاستخلاص يرسم صنبورًا واحدًا وينقل المنتج قبل السحب وأثناءه وبعده',()=>{
 const original=readFileSync(new URL('../src/labs/chapter4.js',import.meta.url),'utf8');
 const source=original.replace(/^import .*;\r?\n/gm,'').replace(/const cssURL=.*?;/,'const cssURL="";').replace('export function mountLab','function mountLab');
 const {drawExtraction,apparatusDetails}=new Function('esc','chemHTML','createNotebook','extractionFrameState',...Object.keys(model4),source+';return {drawExtraction,apparatusDetails};')(String,String,()=>({record(){},destroy(){}}),extractionFrameState,...Object.values(model4));
 const base={mode:'aluminium',molten:true,charge:19300,progress:1,phase:2,closed:true,active:true,tappedCharge:0,drainTarget:19300};
 const cases=[
  {...base,draining:false,drainProgress:0},
  {...base,draining:true,drainProgress:.06},
  {...base,draining:true,drainProgress:.5},
  {...base,draining:true,drainProgress:.94},
  {...base,draining:false,drainProgress:1,tappedCharge:19300,drainTarget:0}
 ];
 for(const portrait of [false,true])for(const state of cases){
  const f=extractionFrameState(state),drawing=drawExtraction(state,portrait),svg=drawing.svg+apparatusDetails('extraction-refining',state);
  assert.doesNotMatch(svg,/NaN|undefined/);
  const valves=[...svg.matchAll(/<g transform="rotate\(([^ ]+) (?:527 329|530 452)\)">/g)];assert.equal(valves.length,1);assert.equal(Number(valves[0][1]),f.valve*90);
  assert.ok(!svg.includes('translate(526 315)'), 'لا صنبور قديم متراكب على الصنبور الفعلي');
  assert.equal(svg.includes(portrait?'M557 478V532':'M527 350V388'),f.pouring);
  const readings=Object.fromEntries(drawing.readings);assert.ok(Math.abs(Number(readings['Al المتبقي بالقاع (g)'])+Number(readings['Al في وعاء السحب (g)'])-Number(readings['m Al المثالية (g)']))<1e-8);
  if(f.receiverMass>0&&f.remainingMass===0){const visible=svg.replace(/[\u2066-\u2069]/g,'');assert.ok(visible.includes('Al في وعاء السحب'));assert.ok(!visible.includes('لا Al قبل مرور الشحنة'));}
 }
});

test('غلاف الاستخلاص يبدل البديل الرأسي أثناء الإيقاف ويحفظ الشحنة والكتلة',()=>{
 const source=readFileSync(new URL('../src/labs/chapter4.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/const cssURL=.*?;/,'const cssURL="";').replace('export function mountLab','function mountLab');
 const element=()=>({innerHTML:'',textContent:'',hidden:false,dataset:{},style:{},attributes:{},classList:{add(){},remove(){}},setAttribute(k,v){this.attributes[k]=v;},addEventListener(){}});
 const viewport=element();viewport.clientWidth=760;
 const svg=element(),scene=element(),readings=element(),status=element(),canvas=element(),caption=element(),fallback=element(),drain=element(),pause=element();
 const stage=element();stage.querySelector=selector=>({'canvas':canvas,'[data-scene]':scene,'.ec-extraction-fallback svg':svg,'.ec-extraction-caption':caption,'.ec-extraction-fallback':fallback})[selector];
 viewport.replaceChildren=()=>{};
 const molten=element(),moltenLabel=element();molten.closest=()=>moltenLabel;
 const host=element(),listeners={};host.querySelector=selector=>({'.lab-viewport':viewport,'[data-scene]':scene,'[data-readings]':readings,'[data-status]':status,'[data-notebook]':element(),'[data-field="molten"]':molten,'[data-action="drain"]':drain,'[data-action="pause"]':pause})[selector]||null;host.querySelectorAll=()=>[];host.addEventListener=(name,fn)=>{listeners[name]=fn;};
 const document={querySelector(){return true;},createElement(){return stage;}};
 const observers=[];class ResizeObserver{constructor(fn){this.callback=fn;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}
 const motion={matches:true,addEventListener(){},removeEventListener(){}};
 const names=['esc','chemHTML','createNotebook','extractionFrameState',...Object.keys(model4),'document','matchMedia','ResizeObserver','mountExtractionScene','requestAnimationFrame','cancelAnimationFrame'];
 const values=[String,String,()=>({record(){},destroy(){}}),extractionFrameState,...Object.values(model4),document,()=>motion,ResizeObserver,()=>null,()=>{throw new Error('لا تشغيل حركة أثناء الإيقاف');},()=>{}];
 const mount=new Function(...names,source+';return mountLab;')(...values),dispose=mount(host,{id:'4-10',lab:{type:'extraction-refining',title:'الاستخلاص'}});
 const fire=(name,target)=>listeners[name]({target:{...target,closest(){return this;}}});
 assert.equal(host.dataset.sourceClosed,'false');fire('click',{dataset:{action:'operate'}});assert.equal(host.dataset.sourceClosed,'true');fire('click',{dataset:{action:'operate'}});assert.equal(host.dataset.sourceClosed,'true');fire('click',{dataset:{action:'reset'}});assert.equal(host.dataset.sourceClosed,'false');fire('input',{type:'checkbox',checked:true,dataset:{field:'closed'}});assert.equal(host.dataset.sourceClosed,'true');fire('input',{type:'checkbox',checked:false,dataset:{field:'closed'}});assert.equal(host.dataset.sourceClosed,'false');
 fire('input',{type:'checkbox',checked:true,dataset:{field:'molten'}});fire('click',{dataset:{action:'operate'}});fire('click',{dataset:{action:'step'}});
 const before=readings.innerHTML;assert.equal(svg.attributes.viewBox,'0 0 600 445');assert.ok(scene.innerHTML.includes('M92 166H503'));
 viewport.clientWidth=320;observers[0].callback();assert.equal(svg.attributes.viewBox,'0 0 600 700');assert.ok(scene.innerHTML.includes('M66 200H524'));assert.ok(scene.innerHTML.includes('translate(0 300)'));assert.equal(readings.innerHTML,before);
 viewport.clientWidth=599;observers[0].callback();assert.equal(svg.attributes.viewBox,'0 0 600 700');assert.equal(readings.innerHTML,before);
 viewport.clientWidth=600;observers[0].callback();assert.equal(svg.attributes.viewBox,'0 0 600 445');assert.equal(readings.innerHTML,before);
 dispose();assert.ok(observers[0].disconnected);viewport.clientWidth=320;observers[0].callback();assert.equal(svg.attributes.viewBox,'0 0 600 445');
});
