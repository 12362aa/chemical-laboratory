import test from 'node:test';
import assert from 'node:assert/strict';
import {steelmakingFrameState} from '../src/labs/chapter1-steelmaking-scene.js';

test('مراحل صناعة الصلب تحفظ الطريقة والتقدم بين إزالة الشوائب والإضافة والإنتاج',()=>{
 const start=steelmakingFrameState(0,0,'oxygen');
 assert.deepEqual([start.method,start.stage,start.impurityRetention,start.additionProgress,start.productionProgress],['oxygen',0,1,0,0]);
 const removal=steelmakingFrameState(1,.4,'open');
 assert.deepEqual([removal.method,removal.stage,removal.impurityRetention,removal.additionProgress,removal.productionProgress],['open',1,.6,0,0]);
 const addition=steelmakingFrameState(2,.7,'electric');
 assert.deepEqual([addition.method,addition.stage,addition.impurityRetention,addition.additionProgress,addition.productionProgress],['electric',2,0,.7,0]);
 const production=steelmakingFrameState(3,1,'oxygen');
 assert.deepEqual([production.method,production.stage,production.impurityRetention,production.additionProgress,production.productionProgress],['oxygen',3,0,1,1]);
});

test('حالة المشهد تقيد قيم التقدم والمرحلة وتختار طريقة صالحة',()=>{
 assert.deepEqual(steelmakingFrameState(-3,-2,'unknown'),{
  method:'oxygen',stage:0,progress:0,impurityRetention:1,additionProgress:0,productionProgress:0,
 });
 assert.deepEqual(steelmakingFrameState(9,4,'electric'),{
  method:'electric',stage:3,progress:1,impurityRetention:0,additionProgress:1,productionProgress:1,
 });
 assert.equal(steelmakingFrameState(2,NaN,'open').progress,0);
 assert.equal(steelmakingFrameState(2,Infinity,'open').progress,0);
 assert.equal(steelmakingFrameState(2,.5,'open').additionProgress,.5);
});
