import test from 'node:test';
import assert from 'node:assert/strict';
import {chemHTML,escapeHTML} from '../src/labs/kit.js';

test('chemical subscripts preserve the coefficient and ordinary measurements', () => {
  const result = chemHTML('2Fe(OH)3 → Fe2O3 + 3H2O؛ الحجم 25.0 mL');
  assert.match(result,/2<bdi/);
  assert.match(result,/Fe\(OH\)<sub>3<\/sub>/);
  assert.match(result,/الحجم <bdi class="scientific-value" dir="ltr">25\.0 mL<\/bdi>/);
});
test('ion charges and polyatomic atom counts remain distinct', () => {
  assert.match(chemHTML('Fe3+'),/Fe<sup>3\+<\/sup>/);
  assert.match(chemHTML('NH4+'),/NH<sub>4<\/sub><sup>\+<\/sup>/);
  assert.match(chemHTML('SO4^2-'),/SO<sub>4<\/sub><sup>2-<\/sup>/);
});
test('source strings cannot inject markup', () => {
  assert.equal(escapeHTML('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;');
  assert.ok(!chemHTML('<script>alert(1)</script>').includes('<script>'));
});
