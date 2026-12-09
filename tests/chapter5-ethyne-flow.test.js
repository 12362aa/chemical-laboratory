import test from 'node:test';
import assert from 'node:assert/strict';
import {ethyneFlowParticleCount, ethyneRemainingWaterRatio} from '../src/labs/chapter5.ethyne.js';

test('الإيثاين: جسيمات الغاز الرمزية تتبع الجزء الممكن تفاعله', () => {
  assert.equal(ethyneFlowParticleCount(12, 0), 0);
  assert.equal(ethyneFlowParticleCount(12, 0.5), 6);
  assert.equal(ethyneFlowParticleCount(12, 1), 12);
  assert.equal(ethyneFlowParticleCount(12, 1.5), 12);
  assert.equal(ethyneFlowParticleCount(12, Number.NaN), 0);
  assert.equal(ethyneFlowParticleCount(Number.POSITIVE_INFINITY, 0.5), 0);
});

test('الإيثاين: ماء القمع ينقص وفق استهلاك الماء في النسبة الموزونة', () => {
  assert.equal(ethyneRemainingWaterRatio(0, 1, 0), 0);
  assert.equal(ethyneRemainingWaterRatio(1, 0.5, 1), 0);
  assert.equal(ethyneRemainingWaterRatio(2, 1, 1), 0);
  assert.equal(ethyneRemainingWaterRatio(3, 1, 1), 1);
  assert.equal(ethyneRemainingWaterRatio(4, 0.5, 1), 3);
  assert.equal(ethyneRemainingWaterRatio(4, 1, 0.5), 3);
  assert.equal(ethyneRemainingWaterRatio(8, 0, 0), 4);
  assert.equal(ethyneRemainingWaterRatio(Number.NaN, 1, 1), 0);
});
