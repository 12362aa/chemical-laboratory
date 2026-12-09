import test from 'node:test';
import assert from 'node:assert/strict';
import {dissolutionState} from '../src/chemistry/chapter3.js';
import {SOLUBILITY_SALTS,solubilityFrameState,solubilityFallbackBody} from '../src/labs/chapter3-solubility-scene.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<Math.max(1e-12,Math.abs(b)*1e-10),`${a} != ${b}`);

test('نموذج الذوبان يحفظ مثال Ag2SO4 ونسب الأيونات وكل حالة كيميائية نهائية',()=>{
 const silver=solubilityFrameState({salt:'silver',volume:1,addedUnits:2});
 close(silver.saturation,.014);close(silver.dissolved,.014);close(silver.ions[0],.028);close(silver.ions[1],.014);close(silver.solidMoles,.014);
 for(const [salt,spec]of Object.entries(SOLUBILITY_SALTS))for(const volume of [1,1.25,3])for(const addedUnits of [0,.5,1,2,4]){
  const f=solubilityFrameState({salt,volume,addedUnits,actionAge:3});const expected=dissolutionState(addedUnits*f.saturation,volume,spec.ksp,spec.coefficients);
  close(f.dissolvedMoles,expected.dissolvedMoles);close(f.solidMoles,expected.solidMoles);close(f.dissolved,expected.dissolved);
  f.ions.forEach((ion,i)=>close(ion,expected.ions[i]));close(f.totalMoles,f.dissolvedMoles+f.solidMoles);
 }
});

test('قطرات الماء تصل أولًا ثم يرتفع المنسوب ثم تذوب البلورات تدريجيًا مع حفظ المادة',()=>{
 const start=solubilityFrameState({salt:'silver',volume:1,addedUnits:1.25});
 const input={salt:'silver',volume:2,addedUnits:1.25,actionKind:'water',solubilityFrom:{volume:1,addedUnits:1.25,dissolvedMoles:start.dissolvedMoles}};
 const before=solubilityFrameState({...input,actionAge:.44});assert.equal(before.arrival,0);close(before.displayedVolume,1);close(before.solidMoles,start.solidMoles);assert.equal(before.exchange,false);
 const arrived=solubilityFrameState({...input,actionAge:1});close(arrived.displayedVolume,2);close(arrived.solidMoles,start.solidMoles);
 const during=solubilityFrameState({...input,actionAge:1.7});assert.ok(during.solidMoles>0&&during.solidMoles<start.solidMoles);
 const final=solubilityFrameState({...input,actionAge:2.4});close(final.solidMoles,0);close(final.dissolved,.00875);assert.ok(final.waterLevel>before.waterLevel);
 for(const f of [before,arrived,during,final])close(f.totalMoles,f.dissolvedMoles+f.solidMoles);
});

test('الملح لا يذوب قبل وصوله إلى الماء ولا توجد حركة تبادل دون بلورة باقية',()=>{
 const input={salt:'chloride',volume:1,addedUnits:2,actionKind:'crystal',solubilityFrom:{volume:1,addedUnits:0,dissolvedMoles:0}};
 const before=solubilityFrameState({...input,actionAge:.3});assert.equal(before.totalMoles,0);assert.equal(before.dissolvedMoles,0);assert.equal(before.fallingCrystals,true);
 const arrived=solubilityFrameState({...input,actionAge:1});assert.ok(arrived.solidMoles>0);assert.equal(arrived.dissolvedMoles,0);
 const final=solubilityFrameState({...input,actionAge:3});assert.equal(final.exchange,true);assert.equal(final.outwardCount,final.inwardCount);assert.ok(final.outwardCount>0);
 for(const addedUnits of [0,.5,1]){const f=solubilityFrameState({addedUnits,volume:1});assert.equal(f.exchange,false);assert.equal(f.outwardCount,0);assert.equal(f.inwardCount,0);}
});

test('التكبير والبديل يستخدمان الحالة نفسها ومداخل العرض تبقى محدودة',()=>{
 const input={salt:'barium',volume:3,addedUnits:4,actionAge:3,phase:5};const f=solubilityFrameState(input);
 for(const portrait of [true,false]){const body=solubilityFallbackBody(input,portrait);assert.match(body,/data-exchange="true"/);assert.ok(body.includes(`data-volume="${f.displayedVolume.toFixed(4)}"`));assert.ok(body.includes(`data-solid-units="${f.solidUnits.toFixed(6)}"`));assert.doesNotMatch(body,/NaN|undefined/);}
 const invalid=solubilityFrameState({salt:'unknown',volume:Infinity,addedUnits:-6,phase:NaN});assert.equal(invalid.salt,'silver');assert.equal(invalid.addedUnits,0);assert.equal(invalid.volume,1);
});
