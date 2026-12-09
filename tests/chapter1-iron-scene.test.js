import test from 'node:test';
import assert from 'node:assert/strict';
import { ironFrameState } from '../src/labs/chapter1-iron-scene.js';
import { ironReactions, oxideReactions } from '../src/chemistry/chapter1.js';

test('لا ينتج غاز قبل تحقق التفاعل أو بعد فصل شرط التسخين، ويبقى الناتج الصلب', () => {
  for (const [oxide, catalog] of [[false, ironReactions], [true, oxideReactions]]) for (const reaction of catalog) {
    const before = ironFrameState({ reaction, oxide, state: { added: true, heated: true }, progress: .5 });
    assert.equal(before.gasFlow, false);
    const after = ironFrameState({ reaction, oxide, state: { added: true, heated: true, reacted: true, animateReaction: true }, progress: .5 });
    assert.equal(after.gas, typeof reaction.gas === 'string' ? reaction.gas : '');
    const cooled = ironFrameState({ reaction, oxide, state: { added: true, reacted: true }, progress: 1 });
    assert.equal(cooled.fraction, 1);
    assert.equal(cooled.gasFlow, cooled.requiresHeat ? false : Boolean(reaction.gas));
  }
});

test('يفصل إذابة الأكسيد عن ترسيب الهيدروكسيد ولا يضيف غاز الماء السائل إلى الأحماض', () => {
  for (const id of ['acid2', 'acid3', 'acid4']) {
    const reaction = oxideReactions.find(r => r.id === id);
    const frame = ironFrameState({ reaction, oxide: true, state: { reacted: true, heated: true, animateReaction: true }, progress: .75 });
    assert.equal(frame.beaker, true); assert.equal(frame.solidFraction, .25); assert.equal(frame.precipitateFraction, 0); assert.equal(frame.gasFlow, false);
  }
  const precipitate = ironFrameState({ reaction: oxideReactions[0], oxide: true, state: { reacted: true, animateReaction: true }, progress: .7 });
  assert.equal(precipitate.precipitateFraction, .7); assert.equal(precipitate.solidFraction, 0); assert.equal(precipitate.gasFlow, false);
});

test('طبقة الخمول تكسو حديدًا باقيًا والحك يزيلها دون توليد غاز أو ادعاء ذوبان', () => {
  const reaction = ironReactions.find(r => r.id === 'passive');
  const covered = ironFrameState({ reaction, state: { reacted: true, added: true } });
  assert.equal(covered.protectiveLayer, true); assert.equal(covered.solidFraction, 1); assert.equal(covered.gasFlow, false);
  const scratched = ironFrameState({ reaction, state: { reacted: true, added: true, removed: true } });
  assert.equal(scratched.protectiveLayer, false); assert.equal(scratched.scratched, true); assert.equal(scratched.gasFlow, false); assert.equal(scratched.solidFraction, 1);
});

test('مسار الغاز الداخل مستقل عن الغاز الناتج ومدخلات العرض مقيدة', () => {
  const reaction = oxideReactions.find(r => r.id === 'partial3');
  const frame = ironFrameState({ reaction, oxide: true, state: { added: true }, progress: Infinity, time: NaN });
  assert.equal(frame.inlet, 'H₂'); assert.equal(frame.inletFlow, true); assert.equal(frame.gasFlow, false); assert.equal(frame.additionProgress, 0); assert.equal(frame.time, 0);
  const steam = ironFrameState({ reaction: ironReactions.find(r => r.id === 'steam'), state: { added: true, heated: true, reacted: true } });
  assert.equal(steam.inlet, 'H₂O بخار'); assert.equal(steam.gas, 'H2');
});
