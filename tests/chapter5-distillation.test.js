import test from 'node:test';
import assert from 'node:assert/strict';
import {distillationFrameFromState} from '../src/labs/chapter5.distillation.js';
import {initialState,experimentReadings,experimentScene,saponificationFrameFromState} from '../src/labs/chapter5.js';

test('التقطير: لا بخار أو ناتج قبل الفعل والتبريد شرط قطرات الجمع في العرض',()=>{
 const ready=distillationFrameFromState({active:false,progress:1});
 assert.equal(ready.vapor,0);assert.equal(ready.collection,0);assert.equal(ready.heated,false);
 for(const progress of [0,.2,.4,.8,1]){
  const cooled=distillationFrameFromState({active:true,progress,cooling:true});
  const uncooled=distillationFrameFromState({active:true,progress,cooling:false});
  assert.equal(uncooled.collection,0);assert.equal(uncooled.converted,cooled.converted);assert.equal(uncooled.color,cooled.color);
  if(progress<=.38)assert.equal(cooled.collection,0);
 }
 assert.equal(distillationFrameFromState({active:true,progress:1}).collection,1);
});

test('التقطير: ساعة الحركة لا تعيد النواتج إلى متفاعلات أو تغير الأكسدة',()=>{
 for(const condition of ['correct','permanganate']){
  const a=distillationFrameFromState({active:true,progress:.8,condition,motionTime:3});
  const b=distillationFrameFromState({active:true,progress:.8,condition,motionTime:200});
  for(const key of ['collection','converted','color'])assert.equal(a[key],b[key]);
  assert.notEqual(a.time,b.time);assert.ok(a.collection>0);
 }
 const invalid=distillationFrameFromState({active:true,progress:Infinity,motionTime:NaN});
 assert.equal(invalid.progress,0);assert.equal(invalid.time,0);assert.equal(invalid.collection,0);
});

test('التقطير البديل والقراءة لا يجمعان قطرات عند إيقاف ماء التبريد',()=>{
 const state={...initialState('organic-oxidation-dehydration'),active:true,progress:.8,cooling:false};
 const svg=experimentScene('organic-oxidation-dehydration',state);
 assert.match(svg,/data-distillation-cooling="false"/);assert.match(svg,/data-distillation-collection="0\.0000"/);
 assert.match(experimentReadings('organic-oxidation-dehydration',state)['داخل المكثف'],/لا تتجمع قطرات دون ماء التبريد/);
 const cooled=experimentScene('organic-oxidation-dehydration',{...state,cooling:true});
 assert.match(cooled,/data-distillation-collection="0\.4737"/);
 assert.doesNotMatch(cooled,/undefined|NaN/);
});

test('التصبن: الطبقة الباقية تحفظ الدهن عند غياب القلوي ونقصه وكفايته',()=>{
 for(const [alkali,remaining,soap]of [[0,.2,0],[.3,.1,.3],[.6,0,.6]]){
  const state={...initialState('organic-saponification'),amount:.2,alkali,active:true,progress:1};
  const frame=saponificationFrameFromState(state);
  assert.ok(Math.abs(frame.remainingFat-remaining)<1e-12);assert.ok(Math.abs(frame.soap-soap)<1e-12);
  assert.ok(Math.abs(frame.remainingFat+frame.reacted-.2)<1e-12);
  const svg=experimentScene('organic-saponification',state);
  assert.ok(svg.includes(`data-remaining-fat="${remaining.toFixed(6)}"`));
  assert.equal(svg.includes('data-fat-layer'),remaining>0);
  if(alkali===0){assert.equal(frame.moleculeProgress,0);assert.doesNotMatch(svg,/تجمع صابوني رمزي/);}
 }
 const half=saponificationFrameFromState({mode:'sodium',amount:.2,alkali:.3,active:true,progress:.5});
 assert.ok(Math.abs(half.remainingFat-.15)<1e-12);
 const idle=saponificationFrameFromState({mode:'sodium',amount:.2,alkali:.6,active:false,progress:1});
 assert.equal(idle.remainingFat,.2);assert.equal(idle.soap,0);
});

// Source contract: an oxidation product must exist before it can be distilled.
test('التقطير يوحد الأكسدة ثم انتقال البخار ثم الجمع في3D والبديل والقراءة',()=>{
 const type='organic-oxidation-dehydration';
 for(const cooling of [true,false])for(const condition of ['correct','permanganate'])for(const progress of [0,.02,.1,.2,.3,.4,.55,.62,.8,1]){
  const s={...initialState(type),active:true,progress,cooling,condition};
  const f=distillationFrameFromState(s),svg=experimentScene(type,s);
  if(f.converted<1){assert.equal(f.vapor,0);assert.equal(f.collection,0);}
  if(f.vapor<1)assert.equal(f.collection,0);
  if(!cooling)assert.equal(f.collection,0);
  assert.match(svg,new RegExp('data-distillation-collection="'+f.collection.toFixed(4).replace('.','\\.')+'"'));
  if(progress===.2)assert.match(experimentReadings(type,s)['داخل المكثف'],/لم يبدأ خروج الإيثانال/);
  if(progress===.4)assert.match(experimentReadings(type,s)['داخل المكثف'],/تكوّن الإيثانال أولًا/);
 }
});
