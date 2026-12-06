import test from 'node:test';
import assert from 'node:assert/strict';
import {pointsFor,scoreStudy,rubricMarksFor} from '../src/study-model.js';

const questions = [
  {id:'q1',type:'mcq',options:['A','B','C'],answer:0},
  {id:'q2',type:'mcq',options:['D','E','F'],answer:2,marks:3},
  {id:'q3',type:'written',markingPoints:['الفكرة','التعويض','الوحدة'],marks:3},
];
test('unanswered choices receive no automatic credit and index zero is a real answer', () => {
  assert.deepEqual(scoreStudy(questions,{}),{score:0,attempted:0,selfScore:0,maxMcq:4,maxWritten:3});
  assert.equal(scoreStudy(questions,{q1:{choice:0}}).score,1);
});
test('weighted MCQ marks and written self-assessment remain separate', () => {
  assert.deepEqual(scoreStudy(questions,{q1:{choice:0},q2:{choice:2},q3:{marked:[0,2]}}),{score:4,attempted:2,selfScore:2,maxMcq:4,maxWritten:3});
});
test('invalid choices and duplicate rubric indices cannot inflate a result', () => {
  const result = scoreStudy(questions,{q1:{choice:-1},q2:{choice:9},q3:{marked:[0,0,9,-1,'1']}});
  assert.equal(result.attempted,0);assert.equal(result.score,0);assert.equal(result.selfScore,1);
});
test('fallback marks remain suitable for a single-choice or written question', () => {
  assert.equal(pointsFor({type:'mcq',marks:-3}),1);
  assert.equal(pointsFor({type:'written'}),2);
});

test('written rubric awards its explicit unequal marks and prevents duplicate credit', () => {
  const q = {id:'weighted',type:'written',marks:4,markingPoints:['التصنيفات','الدليل','الوحدة'],markingWeights:[2,1,1]};
  assert.deepEqual(rubricMarksFor(q),[2,1,1]);
  assert.equal(scoreStudy([q],{weighted:{marked:[0,0]}}).selfScore,2);
  assert.equal(scoreStudy([q],{weighted:{marked:[1]}}).selfScore,1);
  assert.equal(scoreStudy([q],{weighted:{marked:[0,1,2]}}).selfScore,4);
});

test('malformed explicit weights cannot grant inflated written credit', () => {
  const q = {id:'invalid',type:'written',marks:3,markingPoints:['الفكرة','الحساب']};
  for(const markingWeights of [[4,1],[1],[-1,4],[NaN,3]]) {
    assert.equal(scoreStudy([{...q,markingWeights}],{invalid:{marked:[0,1]}}).selfScore,0);
  }
});
