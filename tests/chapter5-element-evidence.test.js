import test from 'node:test';
import assert from 'node:assert/strict';
import {elementTestObservations} from '../src/labs/chapter5.element-test.js';
import {experimentReadings,initialState} from '../src/labs/chapter5.js';

test('الكاشف المبلل أزرق قبل التسخين ولا يثبت مصدر الماء',()=>{
  const dry=elementTestObservations({mode:'complete',active:false,progress:0});
  const wet=elementTestObservations({mode:'wet',active:false,progress:0});
  assert.equal(dry.sulfateBlue,false);
  assert.equal(wet.sulfateBlue,true);
  assert.equal(wet.hydrogenEvidenceValid,false);
  for(const observation of [dry,wet]){
    assert.equal(observation.gasVisible,false);
    assert.equal(observation.limewaterCloudy,false);
    assert.equal(observation.carbonEvidenceValid,false);
  }
});

test('رطوبة كاشف الماء لا توقف مسار CO2 أو دليل الكربون المستقل',()=>{
  for(const progress of [.2,.5,.8,1]){
    const dry=elementTestObservations({mode:'complete',active:true,progress});
    const wet=elementTestObservations({mode:'wet',active:true,progress});
    assert.equal(wet.gasVisible,dry.gasVisible);
    assert.equal(wet.limewaterCloudy,dry.limewaterCloudy);
    assert.equal(wet.carbonEvidenceValid,dry.carbonEvidenceValid);
    assert.equal(wet.hydrogenEvidenceValid,false);
  }
  const completed=elementTestObservations({mode:'wet',active:true,progress:1});
  assert.equal(completed.gasVisible,true);
  assert.equal(completed.limewaterCloudy,true);
  assert.equal(completed.carbonEvidenceValid,true);
  assert.equal(elementTestObservations({mode:'complete',active:true,progress:1}).hydrogenEvidenceValid,true);
});

test('مشهد الكشف يوافق القراءات المستقلة في الجفاف والرطوبة عبر خطوات العرض',()=>{
  for(const mode of ['complete','wet'])for(const progress of [0,.1,.3,.5,.7,1]){
    const state={...initialState('organic-element-test'),mode,active:true,progress};
    const observation=elementTestObservations(state);
    const readings=experimentReadings('organic-element-test',state);
    assert.equal(observation.limewaterCloudy,readings['ماء الجير'].startsWith('تعكر'),`${mode}/${progress}`);
    assert.equal(observation.sulfateBlue,!readings['كاشف الماء'].includes('بيضاء'),`${mode}/${progress}`);
  }
});

test('إعادة الضبط أو تقدم عرض غير صالح لا يختلق غازًا أو دليل كربون',()=>{
  for(const frame of [
    {active:false,progress:1},
    {active:true,progress:-1},
    {active:true,progress:Number.NaN},
    {active:true,progress:Number.POSITIVE_INFINITY}
  ]){
    const observation=elementTestObservations({...frame,mode:'wet'});
    assert.equal(observation.progress,0);
    assert.equal(observation.gasVisible,false);
    assert.equal(observation.carbonEvidenceValid,false);
    assert.equal(observation.sulfateBlue,true);
    assert.equal(observation.hydrogenEvidenceValid,false);
  }
});
