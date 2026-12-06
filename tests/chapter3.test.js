import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reactionQuotient,hiEquilibriumConstant,nitrogenKp,partialPressureTotal,weakIonization,constantFromIonization,acidBaseStateFromPH,acidBaseStateFromHydrogen,acidBaseStateFromHydroxide,solubilityProduct,molarSolubility,dissolutionState,equilibriumShift,symbolicComposition} from '../src/chemistry/chapter3.js';
const near=(actual,expected,tolerance=1e-10)=>assert.ok(Math.abs(actual-expected)<=tolerance*Math.max(1,Math.abs(expected)),`${actual} ≠ ${expected}`);
test('book HI and partial-pressure examples',()=>{near(hiEquilibriumConstant(.221,.221,1.563),50.01881615855531);near(nitrogenKp(.2,1,2),20);near(partialPressureTotal([.2,1,2]),3.2);});
test('solids and pure water omitted, stoichiometric powers retained',()=>{near(reactionQuotient([{phase:'solid',concentration:100}], [{concentration:.01},{concentration:.02,coefficient:2}]),4e-6);assert.equal(reactionQuotient([{concentration:0}],[{concentration:1}]),Infinity);assert.equal(reactionQuotient([{concentration:0}],[{concentration:0}]),null);});
test('Ostwald documented HCN, exact conservation and dilution',()=>{const x=weakIonization(.1,7.2e-10);near(x.approximateAlpha,8.48528137423857e-5);near(constantFromIonization(.1,x.alpha),7.2e-10);near(x.ion+x.remaining,.1);assert.ok(weakIonization(.01,7.2e-10).alpha>x.alpha);assert.ok(weakIonization(.01,7.2e-10).ion<x.ion);});
test('weak acetic acid example and approximation boundary',()=>{const x=weakIonization(.1,1.8e-5);near(x.approximateIon,.001341640786499874);assert.ok(x.smallFraction);const dilute=weakIonization(1e-8,1.8e-5);assert.ok(dilute.alpha<=1);assert.ok(!dilute.smallFraction);assert.ok(dilute.approximateAlpha>1);assert.equal(weakIonization(0,1e-5).ion,0);assert.equal(weakIonization(1,0).alpha,0);});
test('pH logarithm, Kw, neutral point and inverse relations',()=>{for(const pH of[0,3,7,11,14]){const s=acidBaseStateFromPH(pH);near(s.pH+s.pOH,14);near(s.hydrogen*s.hydroxide,1e-14);near(acidBaseStateFromHydroxide(s.hydroxide).pH,pH);}assert.equal(acidBaseStateFromPH(7).medium,'متعادل');assert.equal(acidBaseStateFromPH(3).medium,'حمضي');assert.equal(acidBaseStateFromPH(11).medium,'قاعدي');assert.throws(()=>acidBaseStateFromHydrogen(0));});
test('Ag2SO4 source example, 1:1 and 1:2 Ksp inverses',()=>{near(solubilityProduct(.014,[2,1]),1.0976e-5);for(const coefficients of[[1,1],[1,2],[2,1]])for(const s of[0,1e-6,.014])near(molarSolubility(solubilityProduct(s,coefficients),coefficients),s);});
test('saturation retains solid and water dilution dissolves more',()=>{const a=dissolutionState(.03,1,1.0976e-5,[2,1]),b=dissolutionState(.03,2,1.0976e-5,[2,1]);near(a.dissolved,.014);near(a.solidMoles,.016);near(a.ions[0],.028);assert.ok(b.dissolvedMoles>a.dissolvedMoles);assert.throws(()=>dissolutionState(.1,0,1e-5,[1,1]));});
test('Le Chatelier and catalyst invariants',()=>{assert.equal(equilibriumShift('heat'),'reverse');assert.equal(equilibriumShift('cool'),'forward');assert.equal(equilibriumShift('compress'),'forward');assert.equal(equilibriumShift('compress',{reactantGasMoles:2,productGasMoles:2}),'none');assert.equal(equilibriumShift('catalyst'),'none');near(symbolicComposition(1,.7).reactant,.3);near(symbolicComposition(1,.7,true).reactant,0);});
test('invalid inputs fail explicitly',()=>{assert.throws(()=>weakIonization(-1,1));assert.throws(()=>solubilityProduct(1,[]));assert.throws(()=>molarSolubility(-1,[1,1]));assert.throws(()=>constantFromIonization(1,1.1));});
test('exact ionization root remains bounded for very unequal finite inputs',()=>{const a=weakIonization(.1,1e200),b=weakIonization(1e100,1e-100);near(a.alpha,1);assert.ok(b.alpha>0&&b.alpha<=1);assert.ok(Number.isFinite(a.ion)&&Number.isFinite(b.ion));});
test('SVG scientific islands retain complete parentheses and math order inside Arabic',()=>{
 const source=readFileSync(new URL('../src/labs/chapter3.js',import.meta.url),'utf8');
 const formatter=new Function(source.slice(source.indexOf('const subDigits='),source.indexOf('\nconst num='))+'\nreturn chemistryText;')();
 for(const [caption,expected]of[['جهد قياسي (V)','(V)'],['التركيز (mol/L)','(mol/L)'],['احسب α≈√(Ka/C)','α≈√(Ka/C)'],['الجذر √(Ka/C)','√(Ka/C)'],['نحو 8.5×10^-5','8.5×10^-5'],['درجة الحرارة 25°C','25°C']]){
   const output=formatter(caption);assert.ok(output.includes('\u2066'+expected+'\u2069'),caption);assert.ok(!output.startsWith('\u2066'),caption);
   for(const match of output.matchAll(/\u2066([\s\S]*?)\u2069/g)){const stack=[];for(const ch of match[1]){if(ch==='('||ch==='[')stack.push(ch);else if(ch===')'||ch===']')assert.equal(stack.pop(),ch===')'?'(':'[',caption);}assert.equal(stack.length,0,caption);}
 }
 assert.ok(formatter('4 mol ⇌ 2 mol').startsWith('\u2066'));
});
