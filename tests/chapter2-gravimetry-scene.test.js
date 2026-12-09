import test from 'node:test';
import assert from 'node:assert/strict';
import {gravimetryFrameState} from '../src/labs/chapter2.js';

test('لا يعتمد وزن المتهدر قبل انتهاء التبريد والعودة للميزان، ولا يسخن في مرحلة الوزن',()=>{
 for(const stage of [2,4]){
  const cooling=gravimetryFrameState({mode:'hydrate',stage},.3);
  assert.equal(cooling.cooling,true);assert.equal(cooling.readyToWeigh,false);assert.equal(cooling.heating,false);
  const transfer=gravimetryFrameState({mode:'hydrate',stage},.8);
  assert.equal(transfer.readyToWeigh,false);assert.equal(transfer.heating,false);
  assert.equal(gravimetryFrameState({mode:'hydrate',stage},1).readyToWeigh,true);
 }
 for(const stage of [1,3]){
  assert.equal(gravimetryFrameState({mode:'hydrate',stage},.1).heating,false);
  assert.equal(gravimetryFrameState({mode:'hydrate',stage},1).heating,true);
  assert.equal(gravimetryFrameState({mode:'hydrate',stage},1).readyToWeigh,false);
 }
});

test('الترشيح ينقل السائل مرة واحدة ويبقي الراسب ثم يتوقف الصب والقطر',()=>{
 const start=gravimetryFrameState({mode:'precipitation',stage:2},0);
 const middle=gravimetryFrameState({mode:'precipitation',stage:2},.5);
 const end=gravimetryFrameState({mode:'precipitation',stage:2},1);
 assert.equal(start.sourceRemaining,1);assert.equal(start.receiverFill,0);assert.equal(start.pouring,false);
 assert.equal(middle.pouring,true);assert.ok(middle.receiverFill>0&&middle.receiverFill<1);
 assert.ok(Math.abs(middle.receiverFill+middle.sourceRemaining-1)<1e-12);
 assert.equal(middle.filterLoad,middle.receiverFill);
 assert.deepEqual([end.sourceRemaining,end.receiverFill,end.filterLoad,end.pouring],[0,1,1,false]);
});

test('إضافة الكاشف تسبق تكون الراسب؛ يزول الورق عديم الرماد ويبقى الناتج ثم يبرد قبل الوزن',()=>{
 const drop=gravimetryFrameState({mode:'precipitation',stage:1},.1);
 assert.equal(drop.dropping,true);assert.equal(drop.precipitation,0);
 assert.equal(gravimetryFrameState({mode:'precipitation',stage:1},1).precipitation,1);
 const paper=gravimetryFrameState({mode:'precipitation',stage:3},.65);
 assert.equal(paper.heating,true);assert.ok(paper.paperRemaining>0&&paper.paperRemaining<1);
 assert.equal(gravimetryFrameState({mode:'precipitation',stage:3},1).paperRemaining,0);
 const cooling=gravimetryFrameState({mode:'precipitation',stage:4},.3);
 assert.equal(cooling.heating,false);assert.equal(cooling.cooling,true);assert.equal(cooling.readyToWeigh,false);
 assert.equal(gravimetryFrameState({mode:'precipitation',stage:4},1).readyToWeigh,true);
});

test('حالة العرض تقيد المدخلات البصرية ولا تحولها إلى أرقام قياس',()=>{
 const frame=gravimetryFrameState({mode:'unknown',stage:-4},NaN);
 assert.deepEqual([frame.mode,frame.stage,frame.progress],['hydrate',0,0]);
 assert.equal(gravimetryFrameState({mode:'hydrate',stage:99},2).progress,1);
 assert.equal(gravimetryFrameState({mode:'hydrate',stage:99},2).stage,4);
});
