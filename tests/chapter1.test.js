import test from 'node:test';
import assert from 'node:assert/strict';
import {elements,orbitalState,formulaAtoms,molarMass,isBalanced,oreIronFraction,reactionExtent,ironReactions,oxideReactions,furnaceState,superscript} from '../src/chemistry/chapter1.js';
import {chapter1} from '../src/data/chapter1.js';
const near=(actual,expected,tol=1e-10)=>assert.ok(Math.abs(actual-expected)<tol,`${actual} != ${expected}`);

test('السلسلة والتوزيعات الذرية تحافظ على العدد الإلكتروني',()=>{
 assert.equal(elements.length,10);
 for(const e of elements){const o=orbitalState(e.symbol);assert.equal(18+o.s+o.d,e.z);assert.equal(o.occupancy.reduce((a,b)=>a+b),e.d);assert.ok(o.occupancy.every(n=>n>=0&&n<=2));}
 assert.equal(orbitalState('Cr').s,1);assert.equal(orbitalState('Cr').d,5);assert.equal(orbitalState('Cu').s,1);assert.equal(orbitalState('Cu').d,10);
});
test('نزع 4s قبل 3d وحالات الثبات والمغناطيسية',()=>{
 assert.equal(orbitalState('Fe',2).d,6);assert.equal(orbitalState('Fe',2).s,0);assert.equal(orbitalState('Fe',3).d,5);
 assert.equal(orbitalState('Mn',2).d,5);assert.equal(orbitalState('Mn',3).d,4);
 assert.equal(orbitalState('Cu',1).d,10);assert.equal(orbitalState('Cu',2).d,9);assert.equal(orbitalState('Ni',2).unpaired,2);
 assert.equal(orbitalState('Fe',2).unpaired,4);assert.equal(orbitalState('Fe',3).unpaired,5);assert.equal(orbitalState('Sc',3).unpaired,0);
 assert.equal(orbitalState('Zn',2).magnetism,'ديامغناطيسي');assert.equal(orbitalState('Zn').transition,false);assert.equal(orbitalState('Cu',1).transition,true);
});
test('مدخلات الأوربيتالات ترفض بوضوح',()=>{for(const args of [['X',0],['Fe',-1],['Fe',2.1],['Fe',99],['Fe',NaN]])assert.throws(()=>orbitalState(...args),RangeError);});
test('محلل الصيغة: أقواس وماء تبلر وكتل مولية',()=>{
 assert.deepEqual(formulaAtoms('Fe2(SO4)3'),{Fe:2,S:3,O:12});assert.deepEqual(formulaAtoms('BaCl2.2H2O'),{Ba:1,Cl:2,H:4,O:2});
 assert.deepEqual(formulaAtoms('(Fe2O3)2.3H2O'),{Fe:4,O:9,H:6});near(molarMass('Fe2O3'),160);near(molarMass('Fe3O4'),232);near(molarMass('BaSO4'),233);near(molarMass('BaCl2'),208);
 for(const f of ['Fe(','Fe)',')Fe','Fe@2','2)'])assert.throws(()=>formulaAtoms(f),RangeError);assert.throws(()=>molarMass('Xe'),RangeError);
});
test('فحص الموازنة يرفض معادلة ناقصة ويقبل جميع التفاعلات',()=>{
 assert.equal(isBalanced('Fe + O2 → Fe2O3'),false);assert.equal(isBalanced('4Fe + 3O2 → 2Fe2O3'),true);assert.equal(isBalanced('Fe2O3'),false);
 for(const r of [...ironReactions,...oxideReactions])if(r.equation)assert.ok(isBalanced(r.equation),r.equation);
 for(const route of ['blast','midrex'])for(let i=0;i<=3;i++){const s=furnaceState(route,i);if(s.equation)assert.ok(isBalanced(s.equation),s.equation);}
});
test('النسب النظرية تفصل الخام الطبيعي عن المركب النقي',()=>{near(oreIronFraction('Fe2O3'),.7);near(oreIronFraction('Fe3O4'),168/232);near(oreIronFraction('FeCO3'),56/116);near(oreIronFraction('CaCO3'),0);});
test('الستوكيومترية: متفاعل حدي وفوائض وصفر',()=>{
 const a=reactionExtent([.5,2],[1,3],[2,3]);near(a.extent,.5);assert.deepEqual(a.products,[1,1.5]);near(a.remaining[1],.5);
 const b=reactionExtent([1,1.5],[1,3],[2]);near(b.extent,.5);near(b.remaining[0],.5);assert.deepEqual(b.products,[1]);assert.deepEqual(reactionExtent([0,1],[1,2],[1]).products,[0]);
 for(const args of [[[],[],[]],[[1],[0],[1]],[[-1],[1],[1]],[[1],[1,2],[1]],[[NaN],[1],[1]]])assert.throws(()=>reactionExtent(...args),RangeError);
});
test('مراحل الفرن متتابعة ومحدودة',()=>{assert.equal(furnaceState('blast',3).solid,'Fe');assert.equal(furnaceState('midrex',1).gas,'CO + H2');for(const a of [['other',1],['blast',4],['midrex',.5]])assert.throws(()=>furnaceState(...a),RangeError);});
test('عقد بيانات الباب الأول وتغطية الأسئلة والتفاعلات',()=>{
 assert.equal(chapter1.lessons.length,7);const ids=new Set();for(const l of chapter1.lessons){assert.equal(l.pdfPages[0],l.printedPages[0]+6);assert.ok(l.explanation.length>=3);assert.ok(l.workedExamples.length>=2);assert.ok(l.questions.filter(q=>q.type==='mcq').length>=3);assert.ok(l.questions.filter(q=>q.type==='written').length>=3);for(const q of l.questions){assert.ok(!ids.has(q.id));ids.add(q.id);if(q.type==='mcq')assert.ok(Number.isInteger(q.answer)&&q.answer<q.options.length);else assert.ok(q.markingPoints.length);}}
 const all=chapter1.lessons.flatMap(l=>l.equations);for(const e of all){assert.ok(isBalanced(e.equation),e.equation);}
 assert.equal(chapter1.exam.questions.reduce((n,q)=>n+q.marks,0),24);assert.ok(chapter1.review.questions.length>=6);
});

test('الحالات المعروضة موثقة وصندوق 4s داخل عدد المفرد',()=>{
 assert.deepEqual(elements.find(e=>e.symbol==='Fe').states,[2,3]);
 assert.throws(()=>orbitalState('Fe',6),RangeError);
 assert.equal(orbitalState('Cr').unpaired,6);
 assert.equal(orbitalState('Fe',3).configuration,'[Ar] 3d⁵ 4s⁰');
 assert.equal(superscript(10),'¹⁰');
});
test('صيغة الليمونيت ومعامل المتهدر الكامل لهما دلالتان واضحتان',()=>{
 assert.deepEqual(formulaAtoms('2Fe2O3.3H2O'),{Fe:4,O:9,H:6});
 assert.ok(isBalanced('2Fe2O3.3H2O → 2Fe2O3 + 3H2O'));
 assert.ok(isBalanced('2 BaCl2.2H2O → 2BaCl2 + 4H2O'));
 assert.equal(isBalanced('2 BaCl2.2H2O → 2BaCl2 + 2H2O'),false);
 near(oreIronFraction('2Fe2O3.3H2O'),224/374);
 for(const f of ['', '()', 'Fe0', '0H2O', 'Fe2O3.', '.H2O', 'H2..O'])assert.throws(()=>formulaAtoms(f),RangeError,f);
});
test('الموازنة تحفظ الشحنة ولا تتجاوز أنصاف التفاعل',()=>{
 assert.ok(isBalanced('Fe2+ → Fe3+ + e^-'));
 assert.ok(isBalanced('Mn2+ → Mn3+ + e^-'));
 assert.ok(isBalanced('Al3+ + 3e^- → Al'));
 assert.ok(isBalanced('Ag+ + Cl^- → AgCl'));
 assert.equal(isBalanced('Fe2+ → Fe3+'),false);
 assert.equal(isBalanced('Al3+ + 2e^- → Al'),false);
 assert.equal(isBalanced('0Fe → Fe'),false);
});
test('الماء السائل في تفاعل الحمض ليس غازًا مولدًا في الجهاز',()=>{
 for(const id of ['acid2','acid3','acid4'])assert.equal(oxideReactions.find(r=>r.id===id).gas,undefined);
 assert.equal(oxideReactions.find(r=>r.id==='sulfate').gas,'SO2 + SO3');
 assert.equal(furnaceState('steel',3).solid,'صلب');
});
function allStrings(value){return typeof value==='string'?[value]:Array.isArray(value)?value.flatMap(allStrings):value&&typeof value==='object'?Object.values(value).flatMap(allStrings):[];}
test('كل بطاقة معادلة لها تفسير مستقل والعربية لا تحتوي سلاسل ملتحمة طويلة',()=>{
 for(const e of [...chapter1.lessons.flatMap(l=>l.equations),...chapter1.review.topics.flatMap(t=>t.equations)]){assert.ok(e.explanation.trim().length>12,e.equation);assert.ok(isBalanced(e.equation),e.equation);}
 for(const text of allStrings(chapter1)){assert.doesNotMatch(text,/[\u0621-\u0652]{17,}/u);assert.doesNotMatch(text,/<\/?(?:span|sub|sup|div|b)\b/i);}
});

test('تجهيز الخام والتحميص منفصلان من الاختزال ومحصلة التحميص متزنة',()=>{
 for(const ore of ['FeCO3','2Fe2O3.3H2O']){
  assert.equal(furnaceState('prepare',0,ore).solid,ore);
  assert.equal(furnaceState('prepare',3,ore).solid,ore);
  const roast=furnaceState('prepare',4,ore);assert.equal(roast.solid,'Fe2O3');assert.ok(isBalanced(roast.equation),roast.equation);
  assert.ok(oreIronFraction(roast.solid)>oreIronFraction(ore));
 }
 assert.throws(()=>furnaceState('prepare',4,'Fe3O4'),RangeError);
 assert.throws(()=>furnaceState('prepare',5),RangeError);
});

test('وسوم SVG والخيارات تفصل الشحنة عن الصيغة وتعزل اتجاهها',async()=>{
 const{plainChem}=await import('../src/labs/chapter1.js');
 const strip=text=>text.replace(/[\u2066\u2069]/g,'');
 assert.equal(strip(plainChem('CO3^2-')),'CO₃²⁻');
 assert.equal(strip(plainChem('HCO3^-')),'HCO₃⁻');
 assert.equal(strip(plainChem('Fe3+')),'Fe³⁺');
 assert.equal(strip(plainChem('Fe2(SO4)3')),'Fe₂(SO₄)₃');
 assert.equal(strip(plainChem('[Cu(NH3)4]2+')),'[Cu(NH₃)₄]²⁺');
 assert.equal(strip(plainChem('25 mL HCl 0.1 mol/L')),'25 mL HCl 0.1 mol/L');
 assert.ok(plainChem('CO3^2-').includes('\u2066'));
});

test('اتجاه SVG: الرمز والشحنة والتوزيع داخل مقطع LTR والعربية تبقى RTL',async()=>{
 const{plainChem,svgText}=await import('../src/labs/chapter1.js');
 const strip=text=>text.replace(/[\u2066\u2069]/g,'');
 assert.equal(strip(plainChem('Fe³⁺')),'Fe³⁺');
 assert.match(plainChem('Fe³⁺'),/^\u2066Fe³⁺\u2069$/u);
 assert.equal(strip(plainChem('[Ar]3d⁵4s⁰')),'[Ar]3d⁵4s⁰');
 assert.match(plainChem('[Ar]3d⁵4s⁰'),/^\u2066\[Ar\]3d⁵4s⁰\u2069$/u);
 assert.match(svgText(0,0,'Fe3+'),/direction="ltr"[^>]*><tspan direction="ltr" unicode-bidi="embed">Fe³⁺<\/tspan>/);
 assert.match(svgText(0,0,'ينزع 4s أولًا'),/<text[^>]*direction="rtl"/);
 assert.match(svgText(0,0,'ينزع 4s أولًا'),/<tspan direction="ltr" unicode-bidi="embed">4s<\/tspan>/);
 assert.match(svgText(0,0,'[Ar]3d⁵4s⁰'),/<tspan direction="ltr" unicode-bidi="embed">\[Ar\]3d⁵4s⁰<\/tspan>/);
});

test('مشهد الفرن المقطعي يميز شحنة الكوك عن غاز مدركس ويعرض تحول الحديد',async()=>{
 const {reductionFurnaceScene}=await import('../src/labs/chapter1.js');
 const common={phase:.7,time:1.4,oreColor:'#a8523e',ore:'Fe2O3'};
 const blast=reductionFurnaceScene({...common,route:'blast',stage:0,gas:''});
 const blastReaction=reductionFurnaceScene({...common,route:'blast',stage:2,gas:'الجريان الغازي: CO'});
 const blastProduct=reductionFurnaceScene({...common,route:'blast',stage:3,gas:'الجريان الغازي: CO2'});
 const midrexStart=reductionFurnaceScene({...common,route:'midrex',stage:0,gas:'CH4'});
 const midrexGas=reductionFurnaceScene({...common,route:'midrex',stage:1,gas:'CO + H2'});
 const midrexProduct=reductionFurnaceScene({...common,route:'midrex',stage:3,gas:'غاز خارج: CO2 + H2O'});
 assert.match(blast,/خام الهيماتيت/);assert.match(blast,/الكوك/);assert.match(blast,/هواء داخل/);
 assert.match(blastReaction,/CO/);assert.match(blastProduct,/حديد/);
 assert.match(midrexStart,/الغاز الطبيعي/);assert.match(midrexStart,/CH₄/);assert.doesNotMatch(midrexStart,/الكوك/);
 assert.match(midrexGas,/CO/);assert.match(midrexGas,/H₂/);
 assert.match(blastReaction,/data-coke-combustion/);assert.match(blastProduct,/data-solid-iron/);assert.doesNotMatch(blastProduct,/data-molten-iron/);
 assert.match(midrexProduct,/data-solid-iron/);assert.match(midrexProduct,/حديد صلب/);
 for(const scene of [midrexStart,midrexGas,midrexProduct]){
  assert.doesNotMatch(scene,/data-coke-combustion|data-molten-iron/,'الاختزال المباشر لا يعرض كوكًا مشتعلًا أو حديدًا مصهورًا');
  const inlet=scene.match(/<g data-reduction-inlet="CO \+ H2">[\s\S]*?<\/g>/)?.[0];
  assert.ok(inlet);assert.match(inlet,/CO/);assert.match(inlet,/H₂/);assert.doesNotMatch(inlet,/CO₂|H₂O/,'النواتج الخارجة لا تحل محل الغاز المختزل الداخل');
 }
 for(const scene of [blast,blastReaction,blastProduct,midrexStart,midrexGas,midrexProduct])assert.doesNotMatch(scene,/undefined|NaN/);
});

test('أوزان معايير الورقة تطابق نص التصحيح ومجموع الدرجات',()=>{
 for(const q of chapter1.exam.questions.filter(q=>q.type==='written')){assert.equal(q.markingWeights.length,q.markingPoints.length,q.id);assert.equal(q.markingWeights.reduce((sum,n)=>sum+n,0),q.marks,q.id);assert.ok(q.markingWeights.every(n=>n>0));}
 assert.deepEqual(chapter1.exam.questions.find(q=>q.id==='1-e4').markingWeights,[2,2,2]);
 assert.equal(chapter1.exam.questions.find(q=>q.id==='1-e4').markingPoints.length,3);
});
