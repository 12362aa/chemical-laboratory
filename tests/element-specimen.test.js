import test from 'node:test';
import assert from 'node:assert/strict';
import {specimenTurnAngle,specimenFallback} from '../src/labs/element-specimen-scene.js';

test('تثبيت عينة العنصر يحفظ منظور الدوران ولا ينجرف مع الساعة',()=>{
 const spinning={symbol:'Fe',angle:.4,turnStarted:2,turned:true};
 const stopped={...spinning,angle:specimenTurnAngle(spinning,4),turned:false};
 assert.equal(specimenTurnAngle(stopped,4),specimenTurnAngle(spinning,4));
 assert.equal(specimenTurnAngle(stopped,40),stopped.angle);
 const resumed={...stopped,turned:true,turnStarted:40};
 assert.equal(specimenTurnAngle(resumed,40),stopped.angle);
 assert.ok(specimenTurnAngle(resumed,41)>stopped.angle);
});

test('احتياطي عينة العنصر يغير الأوجه حول محور رأسي ويظل رسمًا صالحًا',()=>{
 const front=specimenFallback({symbol:'Fe',angle:0,turned:false},0);
 const side=specimenFallback({symbol:'Fe',angle:Math.PI/2,turned:false},0);
 assert.notEqual(front,side);
 assert.equal((side.match(/<polygon/g)||[]).length,6);
 assert.doesNotMatch(side,/NaN|undefined/);
 assert.notEqual(specimenFallback({symbol:'Cu',turned:false},0),front);
});
