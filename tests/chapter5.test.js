import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/chemistry/chapter5.js';
import {chapter5} from '../src/data/chapter5.js';
test('الباب الخامس: 28 درسًا تغطي المصدر مع أمثلة وتدريبات مستقلة',()=>{
 assert.equal(chapter5.lessons.length,28);
 for(const [i,l] of chapter5.lessons.entries()) {
  assert.equal(l.id,`5-${i+1}`); assert.ok(l.explanation.length>=3); assert.ok(l.workedExamples.length>=2);
  assert.ok(l.questions.filter(q=>q.type==='mcq').length>=3,l.id); assert.ok(l.questions.filter(q=>q.type==='written').length>=3,l.id);
  assert.deepEqual(l.printedPages,l.pdfPages.map(n=>n-6));
  for(const q of l.questions) { if(q.type==='mcq') assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length); else assert.ok(q.modelAnswer&&q.markingPoints.length); }
 }
 assert.equal(chapter5.exam.questions.reduce((s,q)=>s+q.marks,0),60);
 assert.ok(chapter5.review.topics.length>=7); assert.ok(chapter5.review.questions.length>=6);
});
test('صيغة وكتلة وتكافؤ ذرّي بالأقواس',()=>{
 assert.deepEqual(c.atoms('Ca(OH)2'),{Ca:1,O:2,H:2});
 assert.deepEqual(c.atoms('C3H5(OH)3'),{C:3,H:8,O:3});
 assert.equal(c.molarMass('C2H5OH'),46); assert.equal(c.molarMass('CH4'),16); assert.equal(c.molarMass('CH3COOH'),60);
 for(const f of ['', 'c2h6','C0','C2H6)', '(CH3','C2.5H6','2H2O']) assert.throws(()=>c.atoms(f));
 assert.throws(()=>c.molarMass('Xe'));
});
test('كل التفاعلات الجزيئية الممثلة متزنة مع حالات الاحتراق',()=>{
 assert.ok(c.verifiedReactions.length>=70);
 for(const r of c.verifiedReactions) assert.ok(c.isBalanced(r.left,r.right),r.id);
 assert.equal(c.isBalanced([[1,'CH4'],[1,'O2']],[[1,'CO2'],[1,'H2O']]),false);
 assert.throws(()=>c.isBalanced([[-1,'H2']],[[1,'H2']]));
 assert.deepEqual(c.completeCombustion('C3H8'),{fuel:1,oxygen:5,carbonDioxide:3,water:4});
 assert.deepEqual(c.completeCombustion('C6H6'),{fuel:2,oxygen:15,carbonDioxide:12,water:6});
 assert.deepEqual(c.combustionMoles('C3H8',0.1),{oxygen:0.5,carbonDioxide:0.30000000000000004,water:0.4});
 assert.throws(()=>c.completeCombustion('NaCl')); assert.throws(()=>c.completeCombustion('CO2'));
});
test('العائلات والإضافة والإحلال وحدودها',()=>{
 assert.equal(c.hydrocarbonFormula('alkane',1),'CH4'); assert.equal(c.hydrocarbonFormula('alkene',2),'C2H4');
 assert.equal(c.hydrocarbonFormula('alkyne',2),'C2H2'); assert.equal(c.hydrocarbonFormula('cycloalkane',6),'C6H12');
 for(const pair of [['alkene',1],['cycloalkane',2],['unknown',3],['alkane',2.5]]) assert.throws(()=>c.hydrocarbonFormula(...pair));
 assert.deepEqual([0,1,2,3,4].map(c.methaneChlorination).map(s=>s.formula),['CH4','CH3Cl','CH2Cl2','CHCl3','CCl4']);
 assert.equal(c.additionState('alkyne',1).bondOrder,2); assert.equal(c.additionState('alkyne',2).piBonds,0);
 assert.throws(()=>c.additionState('alkene',2)); assert.throws(()=>c.methaneChlorination(-1));
 assert.equal(c.hydrogenForSaturation({doubleBonds:3,tripleBonds:2,benzeneRings:1,moles:0.1}),1);
 assert.equal(c.hydrogenForSaturation({moles:0}),0); assert.throws(()=>c.hydrogenForSaturation({moles:Infinity}));
});
test('تحويلات الكحول: النسب والتصنيف والشروط المنفصلة',()=>{
 assert.deepEqual(c.fermentation(0.25),{ethanol:0.5,carbonDioxide:0.5});
 assert.equal(c.sodiumHydrogen(0.2,3),0.30000000000000004); assert.equal(c.sodiumHydrogen(0,2),0);
 assert.equal(c.classifyAlcohol(0).degree,'أولي'); assert.equal(c.classifyAlcohol(2).degree,'ثانوي'); assert.equal(c.classifyAlcohol(3).degree,'ثالثي');
 assert.equal(c.oxidationProduct('primary',2),'حمض كربوكسيلي'); assert.equal(c.oxidationProduct('secondary'),'كيتون');
 assert.match(c.oxidationProduct('tertiary'),/لا أكسدة/); assert.throws(()=>c.oxidationProduct('quaternary'));
 assert.equal(c.dehydrationProduct(140).product,'C2H5OC2H5'); assert.equal(c.dehydrationProduct(180).product,'C2H4');
 assert.throws(()=>c.dehydrationProduct(160)); assert.throws(()=>c.sodiumHydrogen(1,0)); assert.throws(()=>c.fermentation(-1));
});
test('التوجيه لا يختلق مردودًا: المواضع فقط',()=>{
 assert.deepEqual(c.directorPositions('OH'),[2,4,6]); assert.deepEqual(c.directorPositions('Cl'),[2,4,6]);
 assert.deepEqual(c.directorPositions('NO2'),[3,5]); assert.throws(()=>c.directorPositions('X'));
});
test('الأحماض والإسترات: الوسط والمحدد والحد الستويكيومتري',()=>{
 assert.deepEqual(c.acidGas(0.4,'bicarbonate'),{gas:'CO2',moles:0.4,limewater:'يتعكر'}); assert.equal(c.acidGas(0.4,'magnesium').moles,0.2);
 assert.equal(c.acidGas(0.4,'hydroxide').moles,0); assert.throws(()=>c.acidGas(1,'unknown'));
 assert.deepEqual(c.esterHydrolysis('base'),['ملح حمض كربوكسيلي','كحول']); assert.deepEqual(c.esterHydrolysis('ammonia'),['أميد','كحول']);
 assert.equal(c.esterStoichiometry(0.3,0.2).maximumEster,0.2); assert.equal(c.esterStoichiometry(0,1).maximumEster,0);
 assert.equal(c.reactionExtent([{moles:0.6,coefficient:3},{moles:0.25,coefficient:1}]),0.19999999999999998);
 assert.throws(()=>c.reactionExtent([])); assert.throws(()=>c.reactionExtent([{moles:1,coefficient:0}]));
});
test('التصبن والبلمرة: حفظ الكمية والمتفاعل المحدد والأطراف',()=>{
 const r=c.saponification(0.25,0.6); assert.ok(Math.abs(r.reacted-0.2)<1e-12); assert.ok(Math.abs(r.remainingFat-0.05)<1e-12);
 assert.ok(Math.abs(r.soap-0.6)<1e-12); assert.equal(r.remainingAlkali,0);
 assert.equal(c.saponification(0,2).remainingAlkali,2); assert.equal(c.saponification(1,0).soap,0);
 assert.equal(c.saponification(1,4).remainingAlkali,1); assert.throws(()=>c.saponification(-1,3));
 assert.equal(c.polymerDegree(28000,'C2H4'),1000); assert.equal(c.polymerDegree(0,'C2H4'),0);
 for(const bad of [-1,Infinity,NaN]) assert.throws(()=>c.esterStoichiometry(bad,1));
});

import {experimentOptions,initialState,experimentReadings,experimentScene} from '../src/labs/chapter5.js';
test('كل بنود المصدر51 موزعة دون فقد على28درسًا',()=>{
 const ids=chapter5.lessons.flatMap(l=>l.coverageIds);assert.equal(ids.length,51);assert.equal(new Set(ids).size,51);
 assert.deepEqual(ids,Array.from({length:51},(_,i)=>`B5.${String(i+1).padStart(2,'0')}`));
});
test('كل مسارات الأجهزة تنتج رسومات وقراءات محددة عند المراحل والحدود',()=>{
 assert.equal(Object.keys(experimentOptions).length,28);let states=0;
 for(const l of chapter5.lessons){const type=l.lab.type;assert.ok(experimentOptions[type],type);
  for(const [mode] of experimentOptions[type])for(const progress of [0,.35,.65,1]) {
   const state={...initialState(type),mode,active:progress>0,progress};
   const svg=experimentScene(type,state),r=experimentReadings(type,state);
   assert.match(svg,/<svg /);assert.doesNotMatch(svg,/NaN|undefined|Infinity/);assert.ok(Object.keys(r).length>=4,`${type}/${mode}`);
   assert.ok(Object.values(r).every(v=>v!==undefined));states++;
  }
 }
 assert.equal(states,480);
});
test('منع أخطاء المجموعات الفارغة والعائلات الموروثة والتجاوز العددي',()=>{
 for(const f of ['()','C()2','(())','((((C1000000)1000000)1000000)1000000)1000000'])assert.throws(()=>c.atoms(f));
 for(const name of ['constructor','toString','__proto__'])assert.throws(()=>c.hydrocarbonFormula(name,5));
 assert.throws(()=>c.isBalanced([],[]));assert.throws(()=>c.fermentation(1e308));assert.throws(()=>c.sodiumHydrogen(1e308,10));
 assert.throws(()=>c.hydrogenForSaturation({moles:1e308,doubleBonds:10}));
});
test('الشروط تمنع الأثر المرئي غير الصحيح والناتج يحفظ الوظيفة المتبقية',()=>{
 let state={...initialState('organic-substitution'),active:true,progress:1,stage:4,condition:'absent'};
 const dark=experimentScene('organic-substitution',state);assert.match(dark,/لا نعرض إحلالًا/);
 assert.match(experimentReadings('organic-ethene',{...initialState('organic-ethene'),condition:'wrong'})['الناتج'],/إيثر/);
 assert.match(experimentReadings('organic-dacron-salicylate',{...initialState('organic-dacron-salicylate'),mode:'methyl'})['الباقي الحر'],/OH/);
 assert.equal(experimentReadings('organic-dacron-salicylate',{...initialState('organic-dacron-salicylate'),mode:'aspirin'})['الباقي الحر'],'COOH');
 const noFeed={...initialState('organic-methane'),amount:0,active:true,progress:1};assert.match(experimentReadings('organic-methane',noFeed)['حد الكمية'],/صفر/);
 assert.match(experimentReadings('organic-acid-reactions',{...initialState('organic-acid-reactions'),mode:'hydroxide'})['الغاز'],/لا غاز/);
});

test('حدود متغيرات الأجهزة ومراحل الإضافة وشروط المؤكسد كلها محددة',()=>{
 for(const mode of ['straight','branched'])for(const n of [4,10]){const s={...initialState('organic-alkane-builder'),mode,n,active:true,progress:1};assert.doesNotMatch(experimentScene('organic-alkane-builder',s),/NaN|undefined/);assert.equal(experimentReadings('organic-alkane-builder',s)['الهيدروجين'],String(2*n+2));}
 for(const n of [3,4,5,6])assert.match(experimentReadings('organic-cycloalkane',{...initialState('organic-cycloalkane'),n})['الصيغة'],new RegExp(`C${n}H${2*n}`));
 for(const mode of ['PE','PP','PVC','PTFE'])for(const n of [3,6])assert.doesNotMatch(experimentScene('organic-addition-polymer',{...initialState('organic-addition-polymer'),mode,n,active:true,progress:1}),/NaN|undefined/);
 for(const mode of ['hydrogen','bromine','hbr'])for(const stage of [1,2]){const s={...initialState('organic-ethyne'),mode,stage,active:true,progress:1};assert.equal(experimentReadings('organic-ethyne',s)['رابطة C–C النهائية'],String(3-stage));}
 for(const condition of ['correct','permanganate']){const s={...initialState('organic-oxidation-dehydration'),mode:'tertiary',condition,active:true,progress:1};assert.match(experimentReadings('organic-oxidation-dehydration',s)['الملاحظة'],/يبقى/);assert.doesNotMatch(experimentReadings('organic-oxidation-dehydration',s)['المؤكسد'],/→/);}
 assert.throws(()=>c.classifyAlcohol(4));assert.throws(()=>c.classifyAlcohol(1,0));assert.throws(()=>c.esterHydrolysis('invalid'));
});
test('نص SVG يميز الأرقام الكيميائية من درجات الحرارة والمعاملات',async()=>{
 const {plainChem}=await import('../src/labs/chapter5.js');assert.match(plainChem('CuSO4'),/CuSO₄/);assert.match(plainChem('H2NCONH2'),/H₂NCONH₂/);
 assert.match(plainChem('Fe3+'),/Fe³⁺/);assert.match(plainChem('180°C'),/180°/);assert.match(plainChem('2H2O'),/^2/);
});

test('كل معادلة عددية قابلة للعد في محتوى الباب متزنة، لا السجل المنفصل وحده',()=>{
 let checked=0;
 const all=[...chapter5.lessons.flatMap(l=>l.equations),...chapter5.review.topics.flatMap(t=>t.equations||[])];
 for(const {equation} of all){
  if(!/[→⇌]/.test(equation)||/[\u0621-\u064a]|\bR\b|RCO|OOCR|\bn[A-Z]|\]n/.test(equation))continue;
  const sides=equation.split(/[→⇌]/);if(sides.length!==2)continue;
  const terms=side=>side.split('+').map(text=>{let f=text.trim().replace(/[=≡–−\[\]\s]/g,'');const m=f.match(/^(\d+)([A-Z].*)$/);return m?[Number(m[1]),m[2]]:[1,f];});
  const left=terms(sides[0]),right=terms(sides[1]);
  for(const[,formula]of [...left,...right])c.atoms(formula);
  assert.ok(c.isBalanced(left,right),equation);checked++;
 }
 assert.ok(checked>=65,`${checked} معادلة مباشرة`);
});
test('الورقة الأصلية مختلطة ويحفظ معيارها مجموع60درجة',()=>{
 const exam=chapter5.exam.questions;assert.equal(exam.length,15);assert.equal(exam.filter(q=>q.type==='mcq').length,6);assert.equal(exam.filter(q=>q.type==='written').length,9);
 assert.equal(exam.filter(q=>q.type==='mcq').reduce((n,q)=>n+q.marks,0),12);assert.equal(exam.filter(q=>q.type==='written').reduce((n,q)=>n+q.marks,0),48);
 assert.equal(new Set(exam.map(q=>q.id)).size,15);
});

test('الإزاحة الرمزية للجامع ترتبط بالكمية ولا تحولها إلى حجم مخترع',()=>{
 const base={...initialState('organic-methane'),active:true,progress:1};
 const small=experimentScene('organic-methane',{...base,amount:0.1}),large=experimentScene('organic-methane',{...base,amount:0.8});
 assert.notEqual(small,large);assert.match(small,/لا تدريج/);
 const limited={...initialState('organic-saponification'),amount:0.5,alkali:0.9,active:true,progress:1};assert.match(experimentScene('organic-saponification',limited),/باقي الدهن/);
});

test('أوزان معايير ورقة العضوية صريحة ومطابقة للنص ومجموع الدرجات',()=>{
 for(const q of chapter5.exam.questions.filter(q=>q.type==='written')){
  assert.equal(q.markingWeights.length,q.markingPoints.length,q.id);
  assert.ok(q.markingWeights.every(n=>Number.isFinite(n)&&n>0),q.id);
  assert.equal(q.markingWeights.reduce((a,b)=>a+b,0),q.marks,q.id);
 }
 const q=id=>chapter5.exam.questions.find(q=>q.id===id);
 assert.deepEqual(q('5-exam-7').markingWeights,[2,1,1,1]);
 assert.deepEqual(q('5-exam-11').markingWeights,[2,2,1,1]);
 assert.deepEqual(q('5-exam-13').markingWeights,[1,1,1,3]);
});

import {scoreStudy as scoreIntegrationStudy} from '../src/study-model.js';
test('درجات العضوية تتصل بالنموذج العام وفق الأوزان الفعلية لا نسبة checkboxes',()=>{
 const q=chapter5.exam.questions.find(q=>q.id==='5-exam-11');
 assert.equal(scoreIntegrationStudy([q],{[q.id]:{marked:[0]}}).selfScore,2);
 assert.equal(scoreIntegrationStudy([q],{[q.id]:{marked:[3]}}).selfScore,1);
 const all=Object.fromEntries(chapter5.exam.questions.filter(q=>q.type==='written').map(q=>[q.id,{marked:q.markingPoints.map((_,i)=>i)}]));
 assert.equal(scoreIntegrationStudy(chapter5.exam.questions,all).selfScore,48);
});
