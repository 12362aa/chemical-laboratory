import test from 'node:test';
import assert from 'node:assert/strict';
import {anions,cations,qualitativeResult,titrationConcentration,titrationState,indicators,hydrateAnalysis,gravimetricMass,purityPercent,moleRelationships,aluminiumElectronMoles} from '../src/chemistry/chapter2.js';
import {isBalanced} from '../src/chemistry/chapter1.js';
import {chapter2} from '../src/data/chapter2.js';
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);

test('جميع كشوف الباب ومعادلاتها متزنة',()=>{assert.equal(anions.length,12);assert.equal(cations.length,5);for(const i of [...anions,...cations]){assert.ok(i.tests.length);for(const t of i.tests)for(const e of t.equations)assert.ok(isBalanced(e),`${i.name}: ${e}`);}});
test('تمييز الكربونات والبيكربونات والكبريتيت والثيوكبريتات',()=>{
 assert.equal(qualitativeResult('anion','carbonate','magnesium').precipitate,'MgCO3');assert.equal(qualitativeResult('anion','bicarbonate','magnesium').precipitate,'');assert.equal(qualitativeResult('anion','bicarbonate','heatmagnesium').precipitate,'MgCO3');
 assert.equal(qualitativeResult('anion','sulfite','acid').gas,'SO2');assert.equal(qualitativeResult('anion','thiosulfate','acid').precipitate,'S');assert.equal(qualitativeResult('anion','sulfide','acid').detector,'#34373d');assert.equal(qualitativeResult('anion','sulfide','lead').precipitate,'PbS');assert.equal(qualitativeResult('anion','sulfide','silver',{ammonia:true}).precipitate,'Ag2S');
});
test('الهاليدات وذوبان النشادر واختبار الحلقة',()=>{
 assert.equal(qualitativeResult('anion','chloride','silver',{ammonia:true}).precipitate,'');assert.equal(qualitativeResult('anion','bromide','silver',{ammonia:true}).precipitate,'');assert.equal(qualitativeResult('anion','iodide','silver',{ammonia:true}).precipitate,'AgI');
 assert.equal(qualitativeResult('anion','nitrate','ring').ring,true);assert.equal(qualitativeResult('anion','nitrite','acid').gas,'NO ثم NO2');
});
test('الباريوم والحمض والكاتيونات ومعادلة الهيدروكسيد',()=>{
 assert.equal(qualitativeResult('anion','phosphate','barium',{acid:true}).precipitate,'');assert.equal(qualitativeResult('anion','sulfate','barium',{acid:true}).precipitate,'BaSO4');
 assert.equal(qualitativeResult('cation','aluminium','sodium',{excess:true}).precipitate,'');assert.equal(qualitativeResult('cation','ferrous','sodium',{excess:true}).precipitate,'Fe(OH)2');
 const fe=qualitativeResult('cation','ferric','sodium');assert.equal(fe.color,'#a94f36');assert.ok(fe.equations[0].includes('3NaOH'));assert.equal(qualitativeResult('cation','calcium','flame').flame,'#c65d42');
 assert.equal(qualitativeResult('anion','carbonate','unlisted').known,false);assert.throws(()=>qualitativeResult('anion','bad','acid'),RangeError);
});
test('الأدلة تطابق جدول الحمضي والقاعدي والمتعادل',()=>{
 assert.equal(indicators.bromothymol.neutral[0],'أخضر فاتح');assert.equal(indicators.phenolphthalein.acid[0],'عديم اللون');assert.equal(indicators.phenolphthalein.base[0],'وردي');assert.equal(indicators.litmus.neutral[0],'بنفسجي');assert.equal(indicators.methyl.neutral[0],'برتقالي');
});
test('معايرة المصدر: 0.084 و0.3125 mol/L ومعاملات غير 1:1',()=>{
 near(titrationConcentration(.1,21,1,25,1),.084);near(titrationConcentration(.5,25,2,20,1),.3125);near(titrationConcentration(.2,20,2,20,1),.1);near(titrationConcentration(.2,12,1,40,2),.12);
 for(const n of [0,-1,NaN,Infinity])assert.throws(()=>titrationConcentration(n,20,1,20,1),RangeError);assert.throws(()=>titrationConcentration(.1,20,1,0,1),RangeError);
});
test('حالة السحاحة قبل النهاية وعندها وبعدها والحد صفر',()=>{
 assert.equal(titrationState().medium,'base');near(titrationState().acidMoles,0);near(titrationState().endpointMl,21);
 assert.equal(titrationState({acidMl:20.9}).medium,'base');assert.equal(titrationState({acidMl:21}).medium,'neutral');assert.equal(titrationState({acidMl:21.1}).medium,'acid');
 near(titrationState({acidM:.5,baseM:.3125,baseMl:20,acidCoefficient:2,acidMl:25}).endpointMl,25);assert.equal(titrationState({acidM:.5,baseM:.3125,baseMl:20,acidCoefficient:2,acidMl:25}).medium,'neutral');
 assert.throws(()=>titrationState({acidMl:-1}),RangeError);assert.throws(()=>titrationState({baseMl:0}),RangeError);
});
test('ماء التبلر وحساب مثال المصدر وثبات الكتلة',()=>{
 const a=hydrateAnalysis(2.44,2.08,208);near(a.waterMass,.36);near(a.ratio,2);near(a.waterPercent,100*.36/2.44);
 const b=hydrateAnalysis(2.6903,2.2923,208);near(b.waterMass,.398);near(b.waterPercent,14.793889157343,1e-9);assert.ok(b.ratio>2&&b.ratio<2.01);
 near(hydrateAnalysis(2.08,2.08,208).ratio,0);for(const a of [[2,3,208],[0,0,208],[-2,1,208],[2,1,0]])assert.throws(()=>hydrateAnalysis(...a),RangeError);
});
test('عوامل التحويل الكتلي والنقاوة وحالات الحد',()=>{
 near(gravimetricMass(2.87,'AgCl','Cl'),.71);near(gravimetricMass(2,'BaSO4','BaCl2'),416/233);near(gravimetricMass(4.66,'BaSO4','BaCl2'),4.16);near(gravimetricMass(1.165,'BaSO4','Ba'),.685);near(gravimetricMass(0,'BaSO4','BaCl2'),0);
 near(purityPercent(.04,.1),40);near(purityPercent(0,.1),0);near(purityPercent(.1,.1),100);assert.throws(()=>purityPercent(.2,.1),RangeError);assert.throws(()=>purityPercent(.1,0),RangeError);assert.throws(()=>gravimetricMass(-1,'BaSO4','BaCl2'),RangeError);
});
test('عقد المحتوى والورقة: سبعة دروس وتدريبات متنوعة',()=>{
 assert.equal(chapter2.lessons.length,7);const ids=new Set();for(const l of chapter2.lessons){assert.ok(l.explanation.length>=3);assert.ok(l.workedExamples.length>=2);assert.ok(l.questions.filter(q=>q.type==='mcq').length>=3);assert.ok(l.questions.filter(q=>q.type==='written').length>=3);for(const q of l.questions){assert.ok(!ids.has(q.id));ids.add(q.id);if(q.type==='mcq')assert.ok(q.answer>=0&&q.answer<q.options.length);else assert.ok(q.markingPoints.length);}}
 assert.equal(chapter2.exam.questions.reduce((s,q)=>s+q.marks,0),24);assert.ok(chapter2.review.questions.length>=6);
});

test('المول والجسيمات والحجم القياسي والكثافة وتركيز المحلول',()=>{
 const gas=moleRelationships('CO2',4.4);near(gas.moles,.1);near(gas.particles,6.02e22,1e8);near(gas.gasLitresSTP,2.24);near(gas.gasDensitySTP,44/22.4);
 const solution=moleRelationships('NaOH',.4,100);near(solution.molarity,.1);assert.equal(solution.gasLitresSTP,null);assert.equal(solution.gasDensitySTP,null);
 near(moleRelationships('O2',0).moles,0);near(moleRelationships('O2',0).particles,0);near(aluminiumElectronMoles(.2),.6);near(aluminiumElectronMoles(0),0);
 for(const args of [['CO2',-1],['CO2',NaN],['NaOH',1,0],['NaOH',1,-10]])assert.throws(()=>moleRelationships(...args),RangeError);
 for(const n of [-1,NaN,Infinity])assert.throws(()=>aluminiumElectronMoles(n),RangeError);
});
test('كل اختبار إضافي يغير فقط الدليل الذي يسنده المصدر',()=>{
 const clear=qualitativeResult('anion','carbonate','acid',{prolongedGas:true});assert.equal(clear.cloud,false);assert.equal(clear.cleared,true);assert.ok(clear.equations.some(e=>e.includes('Ca(HCO3)2')));
 assert.equal(qualitativeResult('anion','nitrate','ring',{disturb:true}).ring,false);
 assert.equal(qualitativeResult('anion','nitrate','concentrated',{copper:true}).copperEnhanced,true);
 assert.equal(qualitativeResult('anion','sulfite','silver',{heat:true}).color,'#353a3c');
 const chloride=qualitativeResult('anion','chloride','silver',{light:true});
 const bromide=qualitativeResult('anion','bromide','silver',{light:true});
 assert.equal(chloride.color,'#766198');
 assert.match(chloride.observation,/البنفسجي/);
 assert.equal(bromide.color,'#80858b');
 assert.match(bromide.observation,/الرمادي/);
 assert.doesNotMatch(qualitativeResult('anion','chloride','silver',{light:true,ammonia:true}).observation,/تحول راسب/);
 assert.equal(qualitativeResult('anion','iodide','silver',{light:true}).color,'#e4c34f');
 assert.equal(qualitativeResult('anion','phosphate','silver',{nitric:true}).precipitate,'');
 assert.equal(qualitativeResult('cation','copper','sulfide',{nitric:true}).precipitate,'');
 assert.equal(qualitativeResult('cation','calcium','carbonate',{carbonatedWater:true}).precipitate,'');
 assert.equal(qualitativeResult('cation','ferrous','ammonium').color,'#f3f0df');
 assert.equal(qualitativeResult('cation','ferrous','ammonium',{air:true}).color,'#d6e1cd');
 assert.equal(qualitativeResult('cation','aluminium','sodium',{acid:true}).dissolved,true);
 assert.throws(()=>qualitativeResult('other','carbonate','acid'),RangeError);
});
test('المعادلات الأساسية والمشتقة من اختبارات الذوبان تحفظ الذرات والشحنة',()=>{
 for(const kind of ['anion','cation'])for(const item of kind==='anion'?anions:cations)for(const t of item.tests){
  for(const options of [{},{excess:true},{acid:true},{ammonia:true},{prolongedGas:true},{carbonatedWater:true},{nitric:true},{disturb:true}]){
   const r=qualitativeResult(kind,item.id,t.key,options);for(const e of r.equations)assert.ok(isBalanced(e),`${item.id}/${t.key}: ${e}`);
  }
 }
 for(const e of [...chapter2.lessons.flatMap(l=>l.equations),...chapter2.review.topics.flatMap(t=>t.equations)]){
  assert.ok(e.explanation.trim().length>12,e.equation);if(/[→⇌]/.test(e.equation))assert.ok(isBalanced(e.equation),e.equation);
 }
});
function allStrings(value){return typeof value==='string'?[value]:Array.isArray(value)?value.flatMap(allStrings):value&&typeof value==='object'?Object.values(value).flatMap(allStrings):[];}
test('العربية مقروءة والبيانات نص صريح والتغطية تشمل تمهيد المول',()=>{
 assert.equal(chapter2.lessons[0].printedPages[0],25);
 assert.ok(chapter2.review.questions.some(q=>q.prompt.includes('AgCl')));
 for(const text of allStrings(chapter2)){assert.doesNotMatch(text,/[\u0621-\u0652]{17,}/u);assert.doesNotMatch(text,/<\/?(?:span|sub|sup|div|b)\b/i);}
});

test('أوزان معايير الورقة تطابق نص التصحيح ومجموع الدرجات',()=>{
 for(const q of chapter2.exam.questions.filter(q=>q.type==='written')){assert.equal(q.markingWeights.length,q.markingPoints.length,q.id);assert.equal(q.markingWeights.reduce((sum,n)=>sum+n,0),q.marks,q.id);assert.ok(q.markingWeights.every(n=>n>0));}
 assert.deepEqual(chapter2.exam.questions.find(q=>q.id==='2-e5').markingWeights,[1,1,2,2]);
});
