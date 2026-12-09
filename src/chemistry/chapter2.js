import {molarMass} from './chapter1.js';

const test=(key,reagent,observation,equations=[],extra={})=>({key,reagent,observation,equations,...extra});
export const anions=[
 {id:'carbonate',name:'الكربونات',symbol:'CO3^2-',group:'hcl',tests:[
  test('acid','HCl مخفف','فوران وغاز CO2 عديم اللون؛ يعكر ماء الجير لفترة قصيرة.',['Na2CO3 + 2HCl → 2NaCl + H2O + CO2','CO2 + Ca(OH)2 → CaCO3 + H2O'],{gas:'CO2',cloud:true,excessGasClears:true}),
  test('magnesium','MgSO4 بارد','راسب أبيض من MgCO3 يذوب في HCl المخفف.',['Na2CO3 + MgSO4 → Na2SO4 + MgCO3','MgCO3 + 2HCl → MgCl2 + H2O + CO2'],{precipitate:'MgCO3',color:'#f3f0df',acidSoluble:true})]},
 {id:'bicarbonate',name:'البيكربونات',symbol:'HCO3^-',group:'hcl',tests:[
  test('acid','HCl مخفف','غاز CO2 يعكر ماء الجير؛ هذا الاختبار وحده لا يفصلها عن الكربونات.',['NaHCO3 + HCl → NaCl + H2O + CO2'],{gas:'CO2',cloud:true,excessGasClears:true}),
  test('magnesium','MgSO4 بارد','لا راسب على البارد؛ يتكون Mg(HCO3)2 الذائب.',['2NaHCO3 + MgSO4 → Na2SO4 + Mg(HCO3)2']),
  test('heatmagnesium','MgSO4 ثم تسخين','راسب أبيض بعد التسخين، مع ماء وCO2.',['Mg(HCO3)2 → MgCO3 + H2O + CO2'],{precipitate:'MgCO3',color:'#f3f0df',gas:'CO2'})]},
 {id:'sulfite',name:'الكبريتيت',symbol:'SO3^2-',group:'hcl',tests:[
  test('acid','HCl مخفف','غاز SO2؛ يحول ثاني كرومات البوتاسيوم المحمضة من البرتقالي إلى الأخضر.',['Na2SO3 + 2HCl → 2NaCl + H2O + SO2','K2Cr2O7 + 3SO2 + H2SO4 → K2SO4 + Cr2(SO4)3 + H2O'],{gas:'SO2',detector:'#76a86d'}),
  test('silver','AgNO3','راسب أبيض يسود بالتسخين.',['Na2SO3 + 2AgNO3 → Ag2SO3 + 2NaNO3'],{precipitate:'Ag2SO3',color:'#f3f0df'})]},
 {id:'sulfide',name:'الكبريتيد',symbol:'S^2-',group:'hcl',tests:[
  test('acid','HCl مخفف','يتصاعد H2S؛ يسود ورقة مبللة بأسيتات الرصاص لتكون PbS.',['Na2S + 2HCl → 2NaCl + H2S','Pb(CH3COO)2 + H2S → 2CH3COOH + PbS'],{gas:'H2S',detector:'#34373d'}),
  test('silver','AgNO3','راسب أسود من Ag2S.',['Na2S + 2AgNO3 → 2NaNO3 + Ag2S'],{precipitate:'Ag2S',color:'#34373d',ammonia:'لا يذوب'}),
  test('lead','Pb(CH3COO)2','راسب أسود من PbS من محلول الكبريتيد؛ اختبار مقرر في تقويم الباب.',['Na2S + Pb(CH3COO)2 → 2CH3COONa + PbS'],{precipitate:'PbS',color:'#34373d'})]},
 {id:'thiosulfate',name:'الثيوكبريتات',symbol:'S2O3^2-',group:'hcl',tests:[
  test('acid','HCl مخفف','غاز SO2 مع تعكر أصفر من الكبريت المعلق.',['Na2S2O3 + 2HCl → 2NaCl + H2O + SO2 + S'],{gas:'SO2',precipitate:'S',color:'#e8cf55'}),
  test('iodine','محلول I2','يزول لون اليود ويتكون رباعي ثيونات الصوديوم.',['2Na2S2O3 + I2 → Na2S4O6 + 2NaI'],{fade:true})]},
 {id:'nitrite',name:'النيتريت',symbol:'NO2^-',group:'hcl',tests:[
  test('acid','HCl مخفف','NO عديم اللون يتأكسد عند الفوهة إلى NO2 البني المحمر.',['NaNO2 + HCl → NaCl + HNO2','3HNO2 → HNO3 + H2O + 2NO','2NO + O2 → 2NO2'],{gas:'NO ثم NO2',gasColor:'#a46d42'}),
  test('permanganate','KMnO4 محمضة','يزول اللون البنفسجي؛ تتأكسد النيتريت إلى نترات.',['5NaNO2 + 2KMnO4 + 3H2SO4 → 5NaNO3 + K2SO4 + 2MnSO4 + 3H2O'],{fade:true})]},
 {id:'chloride',name:'الكلوريد',symbol:'Cl^-',group:'sulfuric',tests:[
  test('concentrated','H2SO4 مركز وتسخين','HCl عديم اللون؛ سحب بيضاء مع ساق مبللة بمحلول النشادر.',['2NaCl + H2SO4 → Na2SO4 + 2HCl','HCl + NH3 → NH4Cl'],{gas:'HCl',cloud:true}),
  test('silver','AgNO3','راسب أبيض من AgCl يذوب في محلول النشادر المركز.',['NaCl + AgNO3 → NaNO3 + AgCl'],{precipitate:'AgCl',color:'#f3f0df',ammonia:'يذوب',lightColor:'#766198',lightObservation:'تحول راسب كلوريد الفضة إلى البنفسجي بعد تعرضه للضوء.'})]},
 {id:'bromide',name:'البروميد',symbol:'Br^-',group:'sulfuric',tests:[
  test('concentrated','H2SO4 مركز وتسخين','HBr يتأكسد إلى Br2: أبخرة بنية محمرة تصفر ورقة النشا المبللة.',['2NaBr + H2SO4 → Na2SO4 + 2HBr','2HBr + H2SO4 → 2H2O + SO2 + Br2'],{gas:'Br2',gasColor:'#a45e36',detector:'#dfcb54'}),
  test('silver','AgNO3','راسب أبيض مصفر من AgBr يذوب ببطء في النشادر المركز.',['NaBr + AgNO3 → NaNO3 + AgBr'],{precipitate:'AgBr',color:'#e8dfaa',ammonia:'يذوب ببطء',lightColor:'#80858b',lightObservation:'تحول راسب بروميد الفضة إلى الرمادي بعد تعرضه للضوء.'})]},
 {id:'iodide',name:'اليوديد',symbol:'I^-',group:'sulfuric',tests:[
  test('concentrated','H2SO4 مركز وتسخين','أبخرة I2 بنفسجية؛ تزرق ورقة النشا المبللة.',['2KI + H2SO4 → K2SO4 + 2HI','2HI + H2SO4 → 2H2O + SO2 + I2'],{gas:'I2',gasColor:'#8957ba',detector:'#3549b4'}),
  test('silver','AgNO3','راسب أصفر من AgI لا يذوب في محلول النشادر.',['NaI + AgNO3 → NaNO3 + AgI'],{precipitate:'AgI',color:'#e4c34f',ammonia:'لا يذوب'})]},
 {id:'nitrate',name:'النترات',symbol:'NO3^-',group:'sulfuric',tests:[
  test('concentrated','H2SO4 مركز وتسخين','تتولد أبخرة حمض النيتريك ثم NO2 البني المحمر؛ تزداد بإضافة خراطة النحاس.',['2NaNO3 + H2SO4 → Na2SO4 + 2HNO3','4HNO3 → 2H2O + 4NO2 + O2','4HNO3 + Cu → Cu(NO3)2 + 2H2O + 2NO2'],{gas:'NO2',gasColor:'#a46d42'}),
  test('ring','FeSO4 حديث التحضير ثم H2SO4 مركز على الجدار','حلقة بنية عند السطح الفاصل دون رج أو تسخين؛ تكون مركب الحلقة البنية.',['2NaNO3 + 6FeSO4 + 4H2SO4 → 3Fe2(SO4)3 + Na2SO4 + 4H2O + 2NO','FeSO4 + NO → FeSO4.NO'],{ring:true})]},
 {id:'phosphate',name:'الفوسفات',symbol:'PO4^3-',group:'barium',tests:[
  test('barium','BaCl2','راسب أبيض من Ba3(PO4)2 يذوب في HCl المخفف.',['2Na3PO4 + 3BaCl2 → Ba3(PO4)2 + 6NaCl'],{precipitate:'Ba3(PO4)2',color:'#f3f0df',acidSoluble:true}),
  test('silver','AgNO3','راسب أصفر من Ag3PO4 يذوب في النشادر وحمض النيتريك.',['Na3PO4 + 3AgNO3 → 3NaNO3 + Ag3PO4'],{precipitate:'Ag3PO4',color:'#e4c34f',ammonia:'يذوب',nitricSoluble:true})]},
 {id:'sulfate',name:'الكبريتات',symbol:'SO4^2-',group:'barium',tests:[
  test('barium','BaCl2','راسب أبيض من BaSO4 لا يذوب في HCl المخفف.',['Na2SO4 + BaCl2 → 2NaCl + BaSO4'],{precipitate:'BaSO4',color:'#f3f0df',acidSoluble:false}),
  test('lead','Pb(CH3COO)2','راسب أبيض من PbSO4.',['Na2SO4 + Pb(CH3COO)2 → 2CH3COONa + PbSO4'],{precipitate:'PbSO4',color:'#f3f0df'})]},
];
export const cations=[
 {id:'copper',name:'النحاس(II)',symbol:'Cu2+',tests:[test('sulfide','H2S في وسط HCl مخفف','راسب أسود من CuS يذوب في HNO3 الساخن.',['CuSO4 + H2S → H2SO4 + CuS'],{precipitate:'CuS',color:'#34373d',nitricSoluble:true})]},
 {id:'aluminium',name:'الألومنيوم',symbol:'Al3+',tests:[test('ammonium','NH4OH','راسب أبيض جيلاتيني من Al(OH)3؛ يذوب في الحمض المخفف.',['Al2(SO4)3 + 6NH4OH → 3(NH4)2SO4 + 2Al(OH)3'],{precipitate:'Al(OH)3',color:'#f3f0df',acidSoluble:true}),test('sodium','NaOH','راسب أبيض جيلاتيني يذوب في وفرة NaOH.',['Al2(SO4)3 + 6NaOH → 3Na2SO4 + 2Al(OH)3','Al(OH)3 + NaOH → NaAlO2 + 2H2O'],{precipitate:'Al(OH)3',color:'#f3f0df',excessSoluble:true,acidSoluble:true})]},
 {id:'ferrous',name:'الحديد(II)',symbol:'Fe2+',tests:[test('ammonium','NH4OH','راسب Fe(OH)2 أبيض يتحول إلى أبيض مخضر بالتعرض للهواء؛ يذوب في الأحماض.',['FeSO4 + 2NH4OH → (NH4)2SO4 + Fe(OH)2'],{precipitate:'Fe(OH)2',color:'#d6e1cd',air:true,acidSoluble:true}),test('sodium','NaOH','راسب أبيض مخضر من Fe(OH)2.',['FeSO4 + 2NaOH → Na2SO4 + Fe(OH)2'],{precipitate:'Fe(OH)2',color:'#d6e1cd',acidSoluble:true})]},
 {id:'ferric',name:'الحديد(III)',symbol:'Fe3+',tests:[test('ammonium','NH4OH','راسب بني محمر جيلاتيني من Fe(OH)3 يذوب في الحمض.',['FeCl3 + 3NH4OH → 3NH4Cl + Fe(OH)3'],{precipitate:'Fe(OH)3',color:'#a94f36',acidSoluble:true}),test('sodium','NaOH','راسب بني محمر من Fe(OH)3 لا يختفي في وفرة NaOH وفق الاختبار المقرر.',['FeCl3 + 3NaOH → 3NaCl + Fe(OH)3'],{precipitate:'Fe(OH)3',color:'#a94f36',acidSoluble:true})]},
 {id:'calcium',name:'الكالسيوم',symbol:'Ca2+',tests:[test('carbonate','(NH4)2CO3','راسب أبيض من CaCO3 يذوب في HCl المخفف وفي ماء يحتوي CO2.',['CaCl2 + (NH4)2CO3 → 2NH4Cl + CaCO3','CaCO3 + H2O + CO2 → Ca(HCO3)2'],{precipitate:'CaCO3',color:'#f3f0df',acidSoluble:true,carbonatedWater:true}),test('sulfuric','H2SO4 مخفف','راسب أبيض من CaSO4.',['CaCl2 + H2SO4 → 2HCl + CaSO4'],{precipitate:'CaSO4',color:'#f3f0df'}),test('flame','اختبار اللهب','أملاح الكالسيوم المتطايرة تكسب اللهب لونًا أحمر طوبيًا.',[],{flame:'#c65d42'})]},
];
export function qualitativeResult(kind,id,key,{excess=false,acid=false,ammonia=false,air=false,disturb=false,prolongedGas=false,heat=false,light=false,nitric=false,carbonatedWater=false,copper=false}={}){
 if(!['cation','anion'].includes(kind))throw new RangeError('نوع شق غير صالح');
 const item=(kind==='cation'?cations:anions).find(x=>x.id===id);
 if(!item)throw new RangeError('عينة غير مدرجة');
 const t=item.tests.find(x=>x.key===key);
 if(!t)return{known:false,observation:'اختر اختبارًا موثقًا لهذه العينة؛ لا يثبت الجدول نتيجة لهذا الاختيار.',precipitate:'',equations:[],color:'transparent'};
 const dissolved=Boolean((excess&&t.excessSoluble)||(acid&&t.acidSoluble)||(ammonia&&t.ammonia&&t.ammonia!=='لا يذوب')||(nitric&&t.nitricSoluble)||(carbonatedWater&&t.carbonatedWater));
 const cleared=Boolean(prolongedGas&&t.excessGasClears),destroyed=Boolean(disturb&&t.ring);
 const darkened=heat&&id==='sulfite'&&key==='silver'&&!dissolved;
 const exposedToLight=light&&t.lightColor&&!dissolved;
 const copperEnhanced=Boolean(copper&&id==='nitrate'&&key==='concentrated');
 const color=exposedToLight?t.lightColor:darkened?'#353a3c':air&&t.air?'#d6e1cd':t.air?'#f3f0df':t.color||'transparent';
 const additional=[];
 if(cleared||carbonatedWater&&t.carbonatedWater)additional.push('CaCO3 + CO2 + H2O → Ca(HCO3)2');
 if(acid&&dissolved){
  const acidEquations={MgCO3:'MgCO3 + 2HCl → MgCl2 + H2O + CO2',CaCO3:'CaCO3 + 2HCl → CaCl2 + H2O + CO2','Al(OH)3':'Al(OH)3 + 3HCl → AlCl3 + 3H2O','Fe(OH)2':'Fe(OH)2 + 2HCl → FeCl2 + 2H2O','Fe(OH)3':'Fe(OH)3 + 3HCl → FeCl3 + 3H2O','Ba3(PO4)2':'Ba3(PO4)2 + 6HCl → 3BaCl2 + 2H3PO4'};
  if(acidEquations[t.precipitate])additional.push(acidEquations[t.precipitate]);
 }
 const acidGas=acid&&dissolved&&['MgCO3','CaCO3'].includes(t.precipitate)?'CO2':'';
 return{...t,known:true,dissolved,ring:Boolean(t.ring&&!destroyed),cloud:Boolean(t.cloud&&!cleared),cleared,copperEnhanced,
  gas:acidGas||t.gas,precipitate:dissolved?'':t.precipitate||'',color,
  observation:t.observation+(dissolved?' اختفى الراسب في الاختبار الإضافي.':'')+(acid&&t.acidSoluble===false?' بقي الراسب بعد إضافة الحمض.':'')+(ammonia&&t.ammonia==='لا يذوب'?' بقي الراسب مع النشادر.':'')+(air&&t.air?' تحول الراسب الأبيض إلى أبيض مخضر بالتعرض للهواء.':'')+(cleared?' زالت عكارة ماء الجير مع استمرار مرور CO2 لتكوّن Ca(HCO3)2 الذائب.':'')+(destroyed?' زال الدليل الحلقي عند رج الطبقتين أو تسخينهما.':'')+(darkened?' اسود الراسب عند التسخين.':'')+(exposedToLight?' '+t.lightObservation:'')+(nitric&&t.nitricSoluble?(id==='copper'?' ذاب CuS في HNO3 الساخن.':' ذاب Ag3PO4 في HNO3.'):'')+(carbonatedWater&&t.carbonatedWater?' ذاب CaCO3 في الماء المحتوي على CO2.':'')+(copperEnhanced?' زادت كثافة أبخرة NO2 بإضافة خراطة Cu.':''),
  equations:[...new Set([...t.equations,...additional])]};
}
const positive=(...n)=>n.every(x=>Number.isFinite(x)&&x>0);
export function titrationConcentration(knownM,knownMl,knownCoefficient,unknownMl,unknownCoefficient){if(!positive(knownM,knownMl,knownCoefficient,unknownMl,unknownCoefficient))throw new RangeError('قيم موجبة لازمة');return knownM*knownMl*unknownCoefficient/(knownCoefficient*unknownMl);}
export function titrationState({acidM=.1,baseM=.084,baseMl=25,acidMl=0,acidCoefficient=1,baseCoefficient=1}={}){
 if(!positive(acidM,baseM,baseMl,acidCoefficient,baseCoefficient)||!Number.isFinite(acidMl)||acidMl<0)throw new RangeError('قيم المعايرة غير صالحة');
 const acidExtent=acidM*acidMl/(1000*acidCoefficient),baseExtent=baseM*baseMl/(1000*baseCoefficient),difference=acidExtent-baseExtent;
 return{acidMoles:acidM*acidMl/1000,baseMoles:baseM*baseMl/1000,endpointMl:baseM*baseMl*acidCoefficient/(acidM*baseCoefficient),medium:Math.abs(difference)<1e-12?'neutral':difference<0?'base':'acid',excessExtent:Math.abs(difference),reactionExtent:Math.min(acidExtent,baseExtent)};
}
export const indicators={bromothymol:{name:'أزرق بروموثيمول',acid:['أصفر','#e1c442'],neutral:['أخضر فاتح','#9acb6d'],base:['أزرق','#559bce']},litmus:{name:'عباد الشمس',acid:['أحمر','#d25f65'],neutral:['بنفسجي','#9470bb'],base:['أزرق','#559bce']},phenolphthalein:{name:'فينولفثالين',acid:['عديم اللون','#cce3e8'],neutral:['عديم اللون','#cce3e8'],base:['وردي','#e98ac3']},methyl:{name:'ميثيل برتقالي',acid:['أحمر','#d25f65'],neutral:['برتقالي','#e5a347'],base:['أصفر','#e1c442']}};
export function hydrateAnalysis(initialMass,dryMass,anhydrousMolarMass){if(!positive(initialMass,dryMass,anhydrousMolarMass)||dryMass>initialMass)throw new RangeError('كتل غير صالحة');const waterMass=initialMass-dryMass;return{waterMass,waterPercent:waterMass/initialMass*100,waterMoles:waterMass/18,saltMoles:dryMass/anhydrousMolarMass,ratio:(waterMass/18)/(dryMass/anhydrousMolarMass)};}
export function gravimetricMass(precipitateMass,precipitateFormula,targetFormula,precipitateCoefficient=1,targetCoefficient=1){if(!Number.isFinite(precipitateMass)||precipitateMass<0||!positive(precipitateCoefficient,targetCoefficient))throw new RangeError('قيم غير صالحة');return precipitateMass/molarMass(precipitateFormula)/precipitateCoefficient*targetCoefficient*molarMass(targetFormula);}
export function purityPercent(componentMass,sampleMass){if(!Number.isFinite(componentMass)||componentMass<0||!positive(sampleMass)||componentMass>sampleMass+1e-9)throw new RangeError('كتلة المكون خارج كتلة العينة');return 100*componentMass/sampleMass;}

// Relationships from the prerequisite page (printed p25). STP quantities
// apply only when the displayed sample is a gas at the stated conditions.
export function moleRelationships(formula,mass,solutionMl=100){
 if(!Number.isFinite(mass)||mass<0||!positive(solutionMl))throw new RangeError('كتلة أو حجم غير صالح');
 const M=molarMass(formula),moles=mass/M;
 return{molarMass:M,moles,particles:moles*6.02e23,gasLitresSTP:['CO2','O2'].includes(formula)?moles*22.4:null,gasDensitySTP:['CO2','O2'].includes(formula)?M/22.4:null,molarity:moles/(solutionMl/1000)};
}
export function aluminiumElectronMoles(ionMoles){if(!Number.isFinite(ionMoles)||ionMoles<0)throw new RangeError('كمية غير صالحة');return 3*ionMoles;}
