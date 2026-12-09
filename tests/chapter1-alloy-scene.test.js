import test from 'node:test';
import assert from 'node:assert/strict';
import {alloyFrameState} from '../src/labs/chapter1-alloy-scene.js';

test('طرق السبيكة يصل إلى تماس فعلي قبل انزلاق الطبقات ثم يرتد ويستقر', () => {
  for (let progress = 0; progress < .42; progress += .015) {
    const state = alloyFrameState({hammer: true, progress});
    assert.equal(state.contactOccurred, false); assert.equal(state.slip, 0); assert.ok(state.hammerDrop < 1);
  }
  const contact = alloyFrameState({hammer: true, progress: .42});
  assert.equal(contact.contact, true); assert.equal(contact.hammerDrop, 1); assert.equal(contact.slip, 0);
  assert.equal(alloyFrameState({hammer: true, progress: .44}).slip, 0);
  assert.ok(alloyFrameState({hammer: true, progress: .45}).slip > 0);
  const slipping = alloyFrameState({hammer: true, progress: .55});
  assert.equal(slipping.contact, true); assert.equal(slipping.hammerDrop, 1); assert.ok(slipping.slip > 0 && slipping.slip < 1);
  const rebound = alloyFrameState({hammer: true, progress: .76});
  assert.equal(rebound.phase, 'rebound'); assert.equal(rebound.contact, false); assert.ok(rebound.hammerDrop < 1 && rebound.hammerDrop > 0); assert.equal(rebound.slip, 1);
  assert.deepEqual(alloyFrameState({hammer: true, progress: 1, time: 0}), alloyFrameState({hammer: true, progress: 1, time: 1000}));
  assert.equal(alloyFrameState({hammer: true, progress: 1}).hammerDrop, 0);
});

test('المقارنة نوعية: النقي أكثر انزلاقًا دون اختلاق شبكة بلورية لمركب Fe3C', () => {
  const frames = Object.fromEntries(['pure', 'interstitial', 'substitution', 'compound'].map(kind => [kind, alloyFrameState({kind, hammer: true, progress: 1})]));
  for (const kind of ['interstitial', 'substitution']) {
    assert.ok(frames[kind].slip > 0); assert.ok(frames.pure.slip > frames[kind].slip * 4);
    assert.ok(frames.pure.deformation > frames[kind].deformation);
  }
  assert.equal(frames.compound.isComposition, true); assert.equal(frames.compound.slip, 0); assert.equal(frames.compound.deformation, 0);
  assert.equal(frames.pure.isComposition, false);
});

test('إعادة الطرقة تبدأ من العينة الأصلية والحالات غير الصالحة لا تولد حركة غير محدودة', () => {
  const ready = alloyFrameState({kind: 'interstitial', hammer: false, progress: 1});
  assert.deepEqual([ready.phase, ready.hammerDrop, ready.slip, ready.deformation], ['ready', 0, 0, 0]);
  const replay = alloyFrameState({hammer: true, progress: 0});
  assert.deepEqual([replay.hammerDrop, replay.slip, replay.deformation], [0, 0, 0]);
  assert.equal(alloyFrameState({kind: 'unknown', hammer: true, progress: -9}).kind, 'pure');
  for (const progress of [-2, 0, .42, .55, .64, .76, 1, 9, NaN, Infinity]) {
    const frame = alloyFrameState({hammer: true, progress});
    for (const key of ['progress', 'hammerDrop', 'slipProgress', 'slip', 'deformation']) assert.ok(frame[key] >= 0 && frame[key] <= 1);
  }
});
