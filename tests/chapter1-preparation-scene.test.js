import test from 'node:test';
import assert from 'node:assert/strict';
import {preparationFrameState} from '../src/labs/chapter1-preparation-scene.js';

test('التجهيز الميكانيكي لا يولد غاز التحميص ولا يعكس العمليات السابقة',()=>{
 for(let stage=0;stage<=4;stage++){
  const f=preparationFrameState({stage,progress:.5});
  assert.equal(f.fractured,stage===0?0:stage===1?.5:1);
  assert.equal(f.agglomerated,stage<2?0:stage===2?.5:1);
  assert.equal(f.separated,stage<3?0:stage===3?.5:1);
  assert.equal(Boolean(f.gas),stage===4);
 }
});
test('غاز التحميص يتبع عينة السيدريت أو الليمونيت ولا يعتمد ساعة العرض',()=>{
 for(const [ore,gas] of [['FeCO3','CO₂'],['2Fe2O3.3H2O','H₂O بخار']]){
  const a=preparationFrameState({ore,stage:4,progress:.7,time:1});
  const b=preparationFrameState({ore,stage:4,progress:.7,time:20});
  assert.equal(a.gas,gas);assert.equal(a.roasted,b.roasted);assert.equal(a.activeHeat,true);
 }
});
test('المدخلات غير الصالحة لا تنتج هندسة أو مرحلة خارج المجال',()=>{
 for(const progress of [NaN,Infinity,-1,2]){
  const f=preparationFrameState({stage:99,ore:'invented',progress,time:NaN});
  assert.equal(f.stage,4);assert.equal(f.ore,'FeCO3');assert.equal(f.time,0);
  assert.ok(f.roasted>=0&&f.roasted<=1);
 }
});
