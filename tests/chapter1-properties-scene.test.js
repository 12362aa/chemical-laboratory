import test from 'node:test';
import assert from 'node:assert/strict';
import {propertiesFrameState} from '../src/labs/chapter1-properties-scene.js';
import {elements, orbitalState} from '../src/chemistry/chapter1.js';

test('الحفاز يغير وصف الحاجز والمقارنة النوعية ولا يولد غازًا قبل البدء', () => {
  for (const catalyst of [false, true]) {
    const before = propertiesFrameState({mode: 'catalysis', state: {catalyst}});
    assert.equal(before.oxygen, false);
    const after = propertiesFrameState({mode: 'catalysis', state: {catalyst, started: true}});
    assert.equal(after.oxygen, true); assert.equal(after.bubbleDensity, catalyst ? 'more' : 'less');
    assert.equal(after.activationBarrier, catalyst ? 'lower' : 'higher');
    // The scene contains no kinetics, yield, concentration, volume, or time law.
    assert.equal('rate' in after || 'yield' in after || 'volume' in after, false);
  }
});

test('إضافة الحبيبات حدث عرض مستقل والحفاز يبقى ولا يستهلك بمرور الساعة', () => {
  const falling = propertiesFrameState({mode: 'catalysis', state: {catalyst: true, animateCatalyst: true, started: true}, progress: .4, time: 1});
  assert.equal(falling.additionProgress, .4);
  const later = propertiesFrameState({mode: 'catalysis', state: {catalyst: true, started: true}, progress: 0, time: 1000});
  assert.equal(later.additionProgress, 1); assert.equal(later.catalyst, true); assert.equal(later.oxygen, true);
  const removed = propertiesFrameState({mode: 'catalysis', state: {started: true}});
  assert.equal(removed.additionProgress, 0); assert.equal(removed.oxygen, true); assert.equal(removed.activationBarrier, 'higher');
});

test('جميع الحالات الموثقة تحافظ على الإزاحة النوعية من عدد المفرد دون قوة مقيسة', () => {
  for (const element of elements) for (const charge of [0, ...element.states]) {
    const orbital = orbitalState(element.symbol, charge);
    const on = propertiesFrameState({orbital, state: {magnet: true}, progress: .7});
    assert.equal(on.magneticShift, (orbital.unpaired ? Math.min(42, orbital.unpaired * 8) : -15) * .7);
    assert.equal(on.magneticResponse, orbital.unpaired ? 'attraction' : 'weak-repulsion');
    const off = propertiesFrameState({orbital, state: {magnet: false}, progress: 1});
    assert.equal(off.magneticShift, 0); assert.equal(off.magneticResponse, 'off');
  }
});

test('الساعة تحرك الرسم فقط ولا تغير حالة التفاعل أو الإزاحة، والمدخلات غير الصالحة مقيدة', () => {
  const state = {mode: 'catalysis', catalyst: true, started: true, magnet: true}, orbital = {unpaired: 4};
  const a = propertiesFrameState({state, orbital, progress: 1, time: 0});
  const b = propertiesFrameState({state, orbital, progress: 1, time: 400});
  assert.deepEqual({...a, time: 0}, {...b, time: 0});
  const invalid = propertiesFrameState({state, orbital: {unpaired: Infinity}, progress: Infinity, time: NaN});
  assert.equal(invalid.progress, 0); assert.equal(invalid.time, 0); assert.equal(invalid.unpaired, 0);
  assert.equal(propertiesFrameState({mode: 'catalysis', state: {catalyst: true, animateCatalyst: true}, progress: -2}).additionProgress, 0);
  assert.equal(propertiesFrameState({mode: 'catalysis', state: {catalyst: true, animateCatalyst: true}, progress: 2}).additionProgress, 1);
});
