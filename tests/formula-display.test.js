import test from 'node:test';
import assert from 'node:assert/strict';
import {chemHTML} from '../src/labs/kit.js';

test('complex-ion charge is superscript while ligand counts remain subscripts', () => {
  assert.equal(chemHTML('[Cu(NH3)4]2+'), '<bdi class="chemical-formula" dir="ltr">[Cu(NH<sub>3</sub>)<sub>4</sub>]<sup>2+</sup></bdi>');
  assert.match(chemHTML('[Fe(CN)6]^3-'), /\[Fe\(CN\)<sub>6<\/sub>\]<sup>3-<\/sup>/);
});

test('stoichiometric coefficients and ordinary measurements are not molecular indices', () => {
  const result = chemHTML('2H2 + O2 → 2H2O؛ 0.25 mol و25°C');
  assert.ok(result.startsWith('<bdi class="scientific-expression" dir="ltr">2<bdi'));
  assert.ok(result.includes('<bdi class="scientific-value" dir="ltr">0.25 mol</bdi>'));
  assert.ok(result.includes('<bdi class="scientific-value" dir="ltr">25°C</bdi>'));
  assert.ok(!result.includes('<sub>25</sub>'));
});

test('ammonium and sulfate keep distinct charge and atomic counts', () => {
  assert.match(chemHTML('NH4+'), /NH<sub>4<\/sub><sup>\+<\/sup>/);
  assert.match(chemHTML('SO4^2-'), /SO<sub>4<\/sub><sup>2-<\/sup>/);
});

test('content markup remains escaped', () => {
  const result = chemHTML('<img src=x onerror=alert(1)> Fe3+');
  assert.ok(!result.includes('<img'));
  assert.ok(result.includes('&lt;img'));
  assert.match(result, /Fe<sup>3\+<\/sup>/);
});

test('measured values keep their number and unit together in RTL prose', () => {
  for (const value of ['25°C', '−92 kJ', '96500 C/mol', '1.35 V', '22.4 L', '50%']) {
    assert.equal(chemHTML(value), `<bdi class="scientific-value" dir="ltr">${value}</bdi>`);
  }
  assert.match(chemHTML('حرارة 500°C'), /حرارة <bdi[^>]+>500°C<\/bdi>/);
});

test('quantity detection does not split a chemical formula into a unit', () => {
  assert.match(chemHTML('2CuSO4 + 2H2O'), /^<bdi class="scientific-expression" dir="ltr">2<bdi[^>]+>CuSO<sub>4<\/sub>/);
  assert.match(chemHTML('NH4+'), /NH<sub>4<\/sub><sup>\+<\/sup>/);
});

test('pH and pOH names do not turn arithmetic operators into ion charges', () => {
  assert.ok(!chemHTML('pH+pOH=14').includes('<sup>'));
  assert.ok(!chemHTML('pH + pOH = 14').includes('<sup>'));
  assert.match(chemHTML('pH=2؛ H+ وOH-'), /H<sup>\+<\/sup>/);
  assert.match(chemHTML('pH=2؛ H+ وOH-'), /OH<sup>-<\/sup>/);
});

test('adjacent reaction separators and bond dashes are not ionic charges', () => {
  for (const value of ['C6H6+Cl2', 'C2H4+HBr', 'C2H5-OH', '2H2+O2→2H2O']) {
    assert.ok(!chemHTML(value).includes('<sup>'), value);
  }
  assert.match(chemHTML('Fe3+ + e^- → Fe2+'), /Fe<sup>3\+<\/sup>/);
  assert.match(chemHTML('Fe3+ + e^- → Fe2+'), /e<sup>-<\/sup>/);
});

test('complete scientific equations retain LTR order inside RTL readings', () => {
  assert.match(chemHTML('2NaNO3+6FeSO4 → 3Fe2(SO4)3'), /^<bdi class="scientific-expression" dir="ltr">2/);
  assert.match(chemHTML('pH+pOH=14'), /^<bdi class="scientific-expression" dir="ltr">pH\+pOH=14<\/bdi>$/);
  assert.ok(!chemHTML('المشاهدة: Fe3+ وFe2+').startsWith('<bdi class="scientific-expression"'));
});

test('an equation embedded in Arabic keeps its coefficient, operators and products in one LTR island', () => {
  const result = chemHTML('احسب: 2CH3COOH+Mg→(CH3COO)2Mg+H2؛ النسبة المولية');
  assert.match(result, /^احسب: <bdi class="scientific-expression" dir="ltr">2/);
  assert.match(result, /H<sub>2<\/sub><\/bdi><\/bdi>؛ النسبة المولية$/);
  assert.ok(!result.includes('<sup>'));
  assert.match(chemHTML('القانون Kc=[C]^2/([A][B])؛ احسب'), /القانون <bdi class="scientific-expression" dir="ltr">/);
  assert.ok(!chemHTML('المشاهدة Fe3+ وFe2+').includes('scientific-expression'));
});

test('Greek relationships and powers of ten keep their mathematical order in Arabic', () => {
  for (const value of ['α≈√(7.2×10^-10/0.1)', 'α≈8.485×10^-5', '8.5×10^-5']) {
    assert.match(chemHTML(`القيمة ${value} ، تقريبًا`), /^القيمة <bdi class="scientific-expression" dir="ltr">/);
    assert.match(chemHTML(value), /10<sup>-\d+<\/sup>/);
  }
  assert.match(chemHTML('الكمية 2H2O فقط'), /الكمية <bdi class="scientific-expression" dir="ltr">2/);
});
