import test from 'node:test';
import assert from 'node:assert/strict';
import { reductionFrameState } from '../src/labs/chapter1-reduction-scene.js';
import { furnaceState } from '../src/chemistry/chapter1.js';

test('تتبع غازات مسار العالي المراحل الموثقة ويظل الحديد صلبًا وفق رمز Fe(s) في الكتاب', () => {
  for (let stage = 0; stage <= 3; stage++) {
    const frame = reductionFrameState({ route: 'blast', stage, progress: 1, time: 4 });
    assert.equal(frame.gas.replaceAll('₂', '2'), furnaceState('blast', stage).gas);
    assert.equal(frame.coke, true);
    assert.equal(frame.internalCombustion, stage > 0);
    assert.equal(frame.moltenIron, false);
    assert.equal(frame.solidIron, stage === 3);
  }
});

test('مدركس يميز تحضير الغاز عن دخوله للخام وينتج حديدًا صلبًا دون كوك أو مصهور أو لهب داخلي', () => {
  for (let stage = 0; stage <= 3; stage++) for (const progress of [0, .5, 1]) {
    const frame = reductionFrameState({ route: 'midrex', stage, progress });
    assert.equal(frame.coke, false);
    assert.equal(frame.internalCombustion, false);
    assert.equal(frame.moltenIron, false);
    assert.equal(frame.reforming, stage >= 1);
    assert.equal(frame.gasInShaft, stage >= 2);
    assert.equal(frame.solidIron, stage === 3 && progress > 0);
    assert.equal(frame.inletGas, stage >= 2 ? 'CO + H₂' : stage === 1 ? 'CH₄ + CO₂ + H₂O' : '');
    assert.equal(frame.exhaustGas, stage === 3 ? 'CO₂ + H₂O' : '');
    assert.equal(frame.reduction, stage === 3 ? progress : 0);
    if (stage > 0) assert.equal(frame.gas.replaceAll('₂', '2'), furnaceState('midrex', stage).gas);
  }
});

test('يقيد المشهد تقدم العرض ومدخلاته غير العددية ولا يفسرها زمنًا صناعيًا', () => {
  const low = reductionFrameState({ route: 'other', stage: -1, progress: NaN, time: Infinity });
  assert.deepEqual([low.route, low.stage, low.progress, low.time, low.reduction], ['blast', 0, 0, 0, 0]);
  const high = reductionFrameState({ route: 'midrex', stage: 8, progress: 2, time: -4 });
  assert.deepEqual([high.stage, high.progress, high.time, high.reduction], [3, 1, 0, 1]);
  assert.equal(reductionFrameState({ stage: 1.5 }).stage, 0);
  assert.equal(reductionFrameState({ stage: 3, progress: 0 }).moltenIron, false);
});
