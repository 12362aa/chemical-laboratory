import test from 'node:test';
import assert from 'node:assert/strict';
import {weakIonization} from '../src/chemistry/chapter3.js';
import {IONIZATION_SAMPLES,ionizationFrameState,captureIonizationState,ionizationScene,ionizationCurve,ionizationCurveScene,ionizationReadings} from '../src/labs/chapter3-ionization-scene.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1e-14,Math.abs(b)*1e-10),`${a} != ${b}`);
const protonX=(state,portrait=false)=>{
  const proton=ionizationScene(state,portrait).match(/<circle cx="([^"]+)" cy="126" r="10" fill="#f1dfb9"/);
  assert.ok(proton,'يظهر البروتون المنتقى في الرسم');
  return Number(proton[1]);
};

test('التأين يتبع الحل الدقيق لكل عينة وحجم مع حفظ المذاب وتعادل الشحنة',()=>{
  for(const [acid,spec] of Object.entries(IONIZATION_SAMPLES))for(const volume of [1,1.5,3,7.5,10]){
    const f=ionizationFrameState({acid,volume}),q=weakIonization(.1/volume,spec.constant);
    close(f.alpha,q.alpha);close(f.ion,q.ion);close(f.remaining,q.remaining);
    close(f.neutralSoluteEquivalent+f.ionizedSoluteEquivalent,1);
    close(f.positiveEquivalent,f.negativeEquivalent);close(f.netChargeEquivalent,0);
    close(f.concentration*f.displayedVolume,.1);
  }
  const hcn=ionizationFrameState({acid:'hcn',volume:1});close(hcn.alpha,8.484921381874922e-5);
  assert.equal(IONIZATION_SAMPLES.base.neutral,'B');assert.equal(IONIZATION_SAMPLES.base.constant,4e-6);
});

test('منحنى α يحفظ القيمة المطلقة المختلفة للحمض والقاعدة ولا يحول التخفيف إلى كمية أيونات وهمية',()=>{
  for(const acid of Object.keys(IONIZATION_SAMPLES)){
    const curve=ionizationCurve(acid),spec=IONIZATION_SAMPLES[acid];assert.equal(curve.length,41);
    curve.forEach((p,i)=>{close(p.alpha,weakIonization(.1/p.volume,spec.constant).alpha);if(i)assert.ok(p.alpha>curve[i-1].alpha);});
    assert.doesNotMatch(ionizationCurveScene({acid,volume:10}),/NaN|undefined|Infinity/);
    assert.ok(ionizationReadings({acid,volume:10}).some(([key])=>key==='α الحالية'));
  }
  assert.ok(ionizationCurve('hcn').at(-1).alpha<ionizationCurve('acetic')[0].alpha);
});

test('الماء يصل قبل ارتفاع المنسوب ثم يسبق ارتفاعه انتقال التأين إلى الاتزان الجديد',()=>{
  const start=captureIonizationState({acid:'acetic',volume:1});
  const state={acid:'acetic',volume:3,ionizationFrom:start,actionKind:'water'};
  const before=ionizationFrameState({...state,actionAge:.3});close(before.displayedVolume,1);close(before.alpha,start.alpha);assert.equal(before.phase,'water-travelling');
  const arriving=ionizationFrameState({...state,actionAge:.8});assert.ok(arriving.displayedVolume>1&&arriving.displayedVolume<3);close(arriving.alpha,start.alpha);
  const arrived=ionizationFrameState({...state,actionAge:1.05});close(arrived.displayedVolume,3);close(arrived.alpha,start.alpha);assert.equal(arrived.pouring,false);
  const during=ionizationFrameState({...state,actionAge:1.8});assert.ok(during.alpha>start.alpha&&during.alpha<during.equilibriumAlpha);assert.equal(during.phase,'ionization-adjusting');
  const final=ionizationFrameState({...state,actionAge:2.6});close(final.alpha,weakIonization(.1/3,1.8e-5).alpha);assert.equal(final.transitioning,false);assert.ok(final.waterY<before.waterY);
});

test('إضافة جديدة تحفظ حالة السكب غير المكتمل ولا تجمع وهميًا أيونات من وقت العرض',()=>{
  const first={acid:'hcn',volume:2,ionizationFrom:captureIonizationState({acid:'hcn',volume:1}),actionKind:'water',actionAge:.8,phase:8};
  const captured=captureIonizationState(first),next=ionizationFrameState({acid:'hcn',volume:3,ionizationFrom:captured,actionKind:'water',actionAge:0,phase:16});
  close(next.displayedVolume,captured.volume);close(next.alpha,captured.alpha);
  for(const phase of [0,1,2,3.2,4,5,6,7.9,80]){
    const f=ionizationFrameState({acid:'hcn',volume:2,phase});
    close(f.selectedNeutralEquivalent+f.selectedIonizedEquivalent,1);
    close(f.selectedPositiveEquivalent,f.selectedNegativeEquivalent);
    close(f.alpha,weakIonization(.05,7.2e-10).alpha);
    assert.equal(f.forwardActivity,f.reverseActivity);
  }
  const early=ionizationFrameState({phase:2}),reverse=ionizationFrameState({phase:6});close(early.selectedTransfer,reverse.selectedTransfer);assert.notEqual(early.direction,reverse.direction);
});

test('موضع البروتون المرسوم متصل عند انتهاء التخفيف ثم يستمر تبادله بعد ذلك',()=>{
  for(const acid of Object.keys(IONIZATION_SAMPLES))for(const startTime of [0,1.7,5.3])for(const portrait of [false,true]){
    const state={acid,volume:3,ionizationFrom:captureIonizationState({acid,volume:1,phase:startTime}),actionKind:'water'};
    const at=age=>protonX({...state,actionAge:age,phase:startTime+age},portrait);
    for(const boundary of [2.6,3])assert.ok(Math.abs(at(boundary-.0001)-at(boundary+.0001))<.01,`${acid}: قفزة بروتون عند ${boundary}`);
    assert.ok(Math.abs(at(2.6)-at(6))>100,'تستمر الحركة العكسية بعد انتهاء التخفيف ولا تتجمد عند عمر العرض المحدود');
    assert.ok(Math.abs(at(2.6)-at(10.6))<.01,'تعود الحركة إلى الطرف نفسه بعد دورة متصلة');
  }
});

test('إضافة الماء الأولى والمتكررة تحفظ موضع البروتون الحالي دون قفزة إلى المتبرع',()=>{
  for(const acid of Object.keys(IONIZATION_SAMPLES)){
    const before={acid,volume:1,phase:2.2};
    const pouring={...before,volume:2,ionizationFrom:captureIonizationState(before),actionKind:'water',actionAge:0};
    close(protonX(pouring),protonX(before));
    const unfinished={...pouring,actionAge:1.8,phase:4};
    const repeated={...unfinished,volume:3,ionizationFrom:captureIonizationState(unfinished),actionAge:0};
    close(protonX(repeated),protonX(unfinished));
  }
});

test('تغيير العينة أو إنقاص شريط الحجم يعرّف مقارنة جديدة ولا يسحب محلولًا مع ادعاء ثبات المذاب',()=>{
  for(const state of [
    {acid:'base',volume:3,ionizationFrom:{acid:'hcn',volume:1,alpha:.9},actionKind:'water',actionAge:0},
    {acid:'hcn',volume:1,ionizationFrom:{acid:'hcn',volume:7,alpha:.9},actionKind:'volume',actionAge:.8},
  ]){const f=ionizationFrameState(state);assert.equal(f.transitioning,false);close(f.alpha,f.equilibriumAlpha);assert.equal(f.pouring,false);}
  const f=ionizationFrameState({acid:'unknown',volume:Infinity,phase:NaN});assert.equal(f.acid,'acetic');assert.equal(f.volume,1);assert.equal(f.time,0);
});

test('المشهدان يعرضان نفس α والحالة مع إعلان أن التكبير منتقى غير إحصائي',()=>{
  for(const acid of Object.keys(IONIZATION_SAMPLES))for(const portrait of [true,false])for(const actionAge of [0,.8,1.5,3]){
    const s={acid,volume:4,ionizationFrom:captureIonizationState({acid,volume:1}),actionKind:'water',actionAge,phase:2};
    const f=ionizationFrameState(s),svg=ionizationScene(s,portrait);
    assert.ok(svg.includes(`data-alpha="${f.alpha.toPrecision(12)}"`));assert.match(svg,/ليس تعدادًا/);assert.match(svg,/التكبير غير إحصائي/);assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
    assert.match(svg,new RegExp(portrait?'0 0 360 850':'0 0 720 510'));
  }
});
