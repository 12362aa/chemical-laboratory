import test from 'node:test';
import assert from 'node:assert/strict';
import {limewaterCloudiness,qualitativeVisualState} from '../src/labs/chapter2.qualitative-scene.js';
import {qualitativeFrameState} from '../src/labs/chapter2.js';
import {anions,cations,qualitativeResult} from '../src/chemistry/chapter2.js';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.min.js';

function frame(kind,id,key,follow='none',phase=1,added=true){
 const item=(kind==='anion'?anions:cations).find(x=>x.id===id),test=item.tests.find(x=>x.key===key);
 const names={excess:'excess',acid:'acid',ammonia:'ammonia',air:'air',disturb:'disturb',prolonged:'prolongedGas',heat:'heat',light:'light',nitric:'nitric',carbonated:'carbonatedWater',copper:'copper'};
 const original=qualitativeResult(kind,id,key),result=qualitativeResult(kind,id,key,{[names[follow]]:true});
 return qualitativeFrameState({state:{id,key,added,follow},test,original,result,phase});
}

test('كل كشوف جداول الباب تصل إلى عقد الجهاز بنفس الغاز واللون والكاشف واللهب',()=>{
 for(const [kind,items]of [['anion',anions],['cation',cations]])for(const item of items)for(const t of item.tests){
  const f=frame(kind,item.id,t.key),r=qualitativeResult(kind,item.id,t.key),v=qualitativeVisualState(f);
  assert.equal(f.gas,Boolean(r.gas),`${item.id}/${t.key}: gas`);
  assert.equal(f.gasColor,r.gasColor);assert.equal(f.detectorColor,t.detector);
  assert.equal(f.flameColor,t.flame);assert.equal(v.solidFraction,Boolean(r.precipitate&&r.precipitate!=='S')?1:0);
  const before=qualitativeVisualState(frame(kind,item.id,t.key,'none',1,false));
  assert.deepEqual([before.bubbles,before.solidFraction,before.ring,before.heater],[false,0,false,false]);
 }
});

test('الورقة موجودة بلونها الأصلي قبل الغاز ثم تتغير إلى لون الكشف المحدد',()=>{
 for(const [id,key,target] of [['sulfite','acid','#76a86d'],['sulfide','acid','#34373d'],['bromide','concentrated','#dfcb54'],['iodide','concentrated','#3549b4']]){
  const before=frame('anion',id,key,'none',1,false),after=frame('anion',id,key);
  assert.equal(qualitativeVisualState(before).detector,true);assert.equal(qualitativeVisualState(before).detectorFraction,0);
  assert.equal(after.detectorColor,target);assert.equal(qualitativeVisualState(after).detectorFraction,1);
 }
});

test('الحلقة تتكون عند الحد داخل السائل ثم تزول بالرج ولا تظهر قبل الإضافة',()=>{
 const before=qualitativeVisualState(frame('anion','nitrate','ring','none',1,false));assert.equal(before.ring,false);
 const formed=qualitativeVisualState(frame('anion','nitrate','ring'));
 assert.equal(formed.ringOpacity,1);assert.ok(formed.liquidBottom<formed.ringHeight&&formed.ringHeight<formed.liquidTop);
 const disturbed=qualitativeVisualState(frame('anion','nitrate','ring','disturb',0));assert.equal(disturbed.ringOpacity,1);
 const end=qualitativeVisualState(frame('anion','nitrate','ring','disturb',1));assert.equal(end.ring,false);assert.equal(end.ringOpacity,0);
});

test('الضوء والهواء وتسخين الراسب يغيران لونه مع حفظ الراسب الموجود',()=>{
 for(const [kind,id,key,follow,color] of [['anion','chloride','silver','light','#766198'],['anion','bromide','silver','light','#80858b'],['anion','sulfite','silver','heat','#353a3c'],['cation','ferrous','ammonium','air','#d6e1cd']]){
  const start=frame(kind,id,key,follow,0),end=frame(kind,id,key,follow,1);
  assert.equal(qualitativeVisualState(start).solidFraction,1);assert.equal(qualitativeVisualState(end).solidFraction,1);
  assert.equal(end.productColor,color);assert.equal(end.light,follow==='light');assert.equal(end.heating,follow==='heat');
 }
});

test('الذوبان يزيل الراسب تدريجيا والاختبار غير المذيب يبقيه',()=>{
 for(const [kind,id,key,follow] of [['cation','aluminium','sodium','excess'],['anion','phosphate','barium','acid'],['anion','chloride','silver','ammonia'],['cation','copper','sulfide','nitric'],['cation','calcium','carbonate','carbonated']]){
  assert.equal(qualitativeVisualState(frame(kind,id,key,follow,0)).solidFraction,1);
  assert.equal(qualitativeVisualState(frame(kind,id,key,follow,1)).solidFraction,0);
 }
 for(const [id,key,follow] of [['sulfate','barium','acid'],['iodide','silver','ammonia']])assert.equal(qualitativeVisualState(frame('anion',id,key,follow,0)).solidFraction,1);
});

test('زوال لون اليود والبرمنجنات لا يختلق زيادة حجم والقطرة تنتهي قبل استقرار النتيجة',()=>{
 for(const [id,key] of [['thiosulfate','iodine'],['nitrite','permanganate']]){
  const beginning=qualitativeVisualState(frame('anion',id,key,'none',.1)),end=qualitativeVisualState(frame('anion',id,key));
  assert.equal(beginning.drop,true);assert.equal(beginning.response,0);assert.equal(beginning.fadedFraction,0);
  assert.equal(end.drop,false);assert.equal(end.fadedFraction,1);assert.equal(beginning.liquidTop,end.liquidTop);
 }
 assert.equal(qualitativeVisualState(frame('anion','chloride','silver','light',.1)).drop,false);
});

test('سدادة جمع CO2 مخصصة لمساره وخراطة النحاس تكثف أبخرة النترات فقط',()=>{
 assert.equal(frame('anion','carbonate','acid').closed,true);assert.equal(frame('anion','chloride','concentrated').closed,false);
 assert.equal(frame('anion','chloride','concentrated').chlorideCloud,true);
 assert.equal(frame('anion','nitrate','concentrated','copper').copper,true);
 assert.equal(frame('anion','nitrate','concentrated').copper,false);
 assert.equal(frame('cation','calcium','flame').flameColor,'#c65d42');
});

test('ماء الجير يتعكر مع CO2 ثم يصفو في مسار الغاز الزائد', () => {
  assert.equal(limewaterCloudiness({added:false,isGasSetup:true,cleared:false,response:1}),0);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:false,cleared:false,response:1}),0);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:false,response:.7}),.7);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:true,response:0}),1);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:true,response:.6}),.4);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:true,response:1}),0);
});

function mountDevice(){
 const source=readFileSync(new URL('../src/labs/chapter2.qualitative-scene.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export function /g,'function ');
 let capturedScene,disposals=0,disconnected=0;
 const canvas={dataset:{},clientWidth:720,clientHeight:440,setAttribute(){},getContext(){return{isContextLost:()=>false};},remove(){this.removed=true;}};
 class Renderer{shadowMap={};setPixelRatio(){}setSize(){}render(scene){capturedScene=scene;}dispose(){disposals++;}forceContextLoss(){}}
 class Observer{observe(){}disconnect(){disconnected++;}}
 const mount=new Function('THREE','document','window','ResizeObserver',source+';return mountQualitativeScene;')({...THREE,WebGLRenderer:Renderer},{createElement(){return canvas;}},{devicePixelRatio:1},Observer);
 const device=mount({replaceChildren(){}});
 return{device,canvas,scene:()=>capturedScene,counts:()=>({disposals,disconnected})};
}

test('المجسم الفعلي يطابق الكشف: حلقة داخل السائل وورقة تتلون ولهب خاص بالكالسيوم',()=>{
 const {device,canvas,scene,counts}=mountDevice();
 device.render(frame('anion','nitrate','ring'));
 assert.equal(canvas.dataset.ring,'true');assert.equal(canvas.dataset.ringOpacity,'1.000');
 const meshes=[];scene().traverse(n=>{if(n.isMesh)meshes.push(n);});
 const ring=meshes.find(n=>n.geometry.type==='TorusGeometry'&&n.material.color.getHexString()==='885334');
 const liquid=meshes.find(n=>n.geometry.type==='CylinderGeometry'&&n.material.clearcoat===.9);
 const halfHeight=liquid.geometry.parameters.height*liquid.scale.y/2;
 assert.ok(liquid.position.y-halfHeight<ring.position.y&&ring.position.y<liquid.position.y+halfHeight);
 device.render(frame('anion','nitrate','ring','disturb'));assert.equal(canvas.dataset.ring,'false');
 for(const [id,color]of [['sulfite','76a86d'],['sulfide','34373d']]){device.render(frame('anion',id,'acid'));assert.equal(canvas.dataset.detector,'true');assert.equal(canvas.dataset.detectorColor,color);}
 device.render(frame('cation','calcium','flame'));assert.equal(canvas.dataset.flame,'true');assert.equal(canvas.dataset.flameColor,'c65d42');
 device.render(frame('anion','bromide','concentrated'));assert.equal(canvas.dataset.flameColor,'90d7f2');assert.equal(canvas.dataset.closed,'false');
 device.render(frame('anion','carbonate','acid'));assert.equal(canvas.dataset.closed,'true');assert.equal(canvas.dataset.clouding,'1.000');
 device.render(frame('anion','carbonate','acid','prolonged'));assert.equal(canvas.dataset.clouding,'0.000');
 device.dispose();device.dispose();assert.deepEqual(counts(),{disposals:1,disconnected:1});assert.equal(canvas.removed,true);assert.equal(device.render({}),false);
});

test('المجسم الفعلي يحفظ الراسب عند الضوء ويزيله بالذوبان ويزيل لون الكاشف دون تمديد السائل',()=>{
 const {device,canvas}=mountDevice();
 device.render(frame('anion','chloride','silver','light',0));assert.equal(canvas.dataset.precipitate,'true');assert.equal(canvas.dataset.solidFraction,'1.000');
 device.render(frame('anion','chloride','silver','ammonia'));assert.equal(canvas.dataset.precipitate,'false');assert.equal(canvas.dataset.solidFraction,'0.000');
 device.render(frame('anion','thiosulfate','iodine'));assert.equal(canvas.dataset.liquidColor,'cfdee2');assert.equal(canvas.dataset.drop,'false');
 device.render(frame('anion','nitrite','permanganate'));assert.equal(canvas.dataset.liquidColor,'cfdee2');
 device.dispose();
});

test('سطح السائل لا يحجب الحلقة بالعمق ولونها البني لا يغسله تعريض الإضاءة',()=>{
 const {device,scene}=mountDevice();device.render(frame('anion','nitrate','ring'));
 const meshes=[];scene().traverse(n=>{if(n.isMesh)meshes.push(n);});
 const ring=meshes.find(n=>n.geometry.type==='TorusGeometry'&&n.material.color.getHexString()==='885334');
 const liquid=meshes.find(n=>n.geometry.type==='CylinderGeometry'&&n.material.clearcoat===.9);
 const lower=meshes.find(n=>n.geometry.type==='CylinderGeometry'&&n.material.color.getHexString()==='d5d0c5');
 // Three renders transmissive material before transparent objects. A depth-
 // writing liquid surface rejects the later internal ring regardless of opacity.
 assert.equal(liquid.material.depthWrite,false,'transparent liquid must not occlude its internal observation');
 assert.equal(lower.material.depthWrite,false);
 assert.equal(ring.material.depthWrite,false);
 assert.equal(ring.material.toneMapped,false,'the small chemical colour cue must survive the bright bench lighting');
 assert.ok(ring.renderOrder>liquid.renderOrder&&ring.renderOrder>lower.renderOrder);
 assert.ok(ring.geometry.parameters.radius+ring.geometry.parameters.tube<=.23,'ring stays inside the inner glass wall');
 device.dispose();
});
