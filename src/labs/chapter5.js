import { escapeHTML as h, chemHTML, createNotebook } from './kit.js';
import { hydrocarbonFormula, methaneChlorination, fermentation, sodiumHydrogen, saponification, esterStoichiometry, calciumCarbideHydrolysis, oxidationProduct, dehydrationProduct, directorPositions, acidGas, polymerDegree } from '../chemistry/chapter5.js';

export function ethyneFrameFromState(state) {
 const amount=Number.isFinite(state.amount)?Math.min(1,Math.max(0,state.amount)):0;
 const progress=amount>0&&Number.isFinite(state.progress)?Math.min(1,Math.max(0,state.progress)):0;
 const waterRatio=Number.isFinite(state.waterRatio)?Math.min(4,Math.max(0,state.waterRatio)):2;
 const carbideConsumedFraction=amount>0?calciumCarbideHydrolysis(amount,waterRatio).ethyneMoles/amount:0;
 return {active:Boolean(state.active)&&amount>0&&waterRatio>0,progress,amount,waterRatio,carbideConsumedFraction,time:Number.isFinite(state.motionTime)?state.motionTime:0};
}

export function saponificationFrameFromState(state={}) {
 const amount=Number.isFinite(state.amount)?Math.max(0,Math.min(1,state.amount)):0;
 const alkali=Number.isFinite(state.alkali)?Math.max(0,Math.min(3,state.alkali)):0;
 const progress=state.active&&Number.isFinite(state.progress)?Math.max(0,Math.min(1,state.progress)):0;
 const water=state.mode==='water',maximum=water?amount:saponification(amount,alkali).reacted;
 const reacted=maximum*progress,remainingFat=amount-reacted>1e-12?amount-reacted:0;
 return {amount,progress,water,reacted,remainingFat,remainingFraction:amount>0?remainingFat/amount:0,soap:water?0:3*reacted,glycerol:reacted,moleculeProgress:maximum>0?progress:0};
}

export const experimentOptions = {
 'organic-origin': [['wohler','إعادة ترتيب سيانات الأمونيوم']],
 'organic-isomers': [['ethanol','إيثانول C2H6O'],['ether','إيثر ثنائي الميثيل C2H6O'],['pentane','بنتان C5H12'],['isopentane','2-ميثيل بيوتان'],['neopentane','2,2-ثنائي ميثيل بروبان']],
 'organic-element-test': [['complete','العينة الجافة و CuO الجاف'],['wet','ضابط الخطأ: كاشف مبلل قبل التجربة']],
 'organic-alkane-builder': [['straight','سلسلة مستمرة'],['branched','هيكل بفرع ميثيل']],
 'organic-methane': [['prepare','تقطير جاف وجمع فوق الماء'],['combust','احتراق كامل في وفرة O2']],
 'organic-substitution': [['chlorine','إحلال الميثان بالكلور'],['cracking','تكسير الأوكتان'],['carbon','تحلل الميثان: كربون أسود'],['steam','الميثان وبخار الماء']],
 'organic-ethene': [['prepare','إيثانول و H2SO4 عند 180°C'],['intermediate','الوسيط عند 80°C ثم تحلله']],
 'organic-addition': [['hydrogen','هدرجة: H2/Ni'],['bromine','Br2 في CCl4'],['hbr','بروبين و HBr'],['water','هيدرة حمضية'],['baeyer','اختبار باير القلوي']],
 'organic-addition-polymer': [['PE','بولي إيثين PE'],['PP','بولي بروبين PP'],['PVC','بولي كلوروإيثين PVC'],['PTFE','بولي رباعي فلوروإيثين PTFE']],
 'organic-ethyne': [['prepare','كربيد الكالسيوم وماء وغاسلة'],['hydrogen','إضافة H2 على مرحلتين'],['bromine','إضافة Br2 على مرحلتين'],['hbr','إضافة HBr وفق ماركونيكوف'],['water','هيدرة إلى إيثانال'],['industrial','ميثان 1500°C ثم تبريد'],['combustion','احتراق كامل بوفرة O2'],['limited','أكسجين محدود ولهب مدخن']],
 'organic-cycloalkane': [['ring','حلقة مشبعة ومقارنة زاوية']],
 'organic-benzene-preparation': [['hexane','إعادة تشكيل الهكسان / Pt'],['ethyne','3 إيثاين / أنبوبة Ni محمرة'],['phenol','بخار فينول ومسحوق Zn'],['benzoate','بنزوات وجير صودي'],['tar','فصل جزء القطران 80–82°C']],
 'organic-aromatic-positions': [['CH3','CH3 ميثيل'],['OH','OH هيدروكسيل'],['Cl','Cl كلورو'],['NO2','NO2 نيترو'],['COOH','COOH كربوكسيل'],['NH2','NH2 أمينو'],['CHO','CHO ألدهيد'],['COCH3','COCH3 أسيتيل']],
 'organic-benzene-reactions': [['substitute','Cl2 / FeCl3: إحلال'],['chlorine','3Cl2 / UV: إضافة'],['hydrogen','3H2 / Ni وضغط وتسخين'],['alkyl','CH3Cl / AlCl3 لامائي'],['nitrate','HNO3 / H2SO4 قرب 50°C'],['sulfonate','H2SO4 مركز: سلفنة']],
 'organic-functional-groups': [['primary','إيثانول: كحول أولي'],['secondary','2-بروبانول: ثانوي'],['tertiary','2-ميثيل-2-بروبانول: ثالثي'],['phenol','فينول'],['ether','إيثر'],['aldehyde','ألدهيد'],['ketone','كيتون'],['acid','حمض'],['ester','إستر'],['amine','أمين'],['pentan1','1-بنتانول'],['pentan2','2-بنتانول'],['pentan3','3-بنتانول'],['sorbitol','سوربيتول: 6OH']],
 'organic-alcohol-preparation': [['ferment','التخمر الكحولي'],['hydrate','هيدرة الإيثين'],['halide','هاليد ألكيل و KOH مائي']],
 'organic-alcohol-hydroxyl': [['sodium','قطعة Na في إيثانول'],['alkoxide','إيثوكسيد الصوديوم والماء'],['chloride','HCl / ZnCl2 لامائي'],['ester','تتبع O في الأسترة']],
 'organic-oxidation-dehydration': [['distil','أكسدة أولي وتقطير الألدهيد'],['reflux','أكسدة أولي بارتجاع إلى حمض'],['secondary','أكسدة كحول ثانوي'],['tertiary','ثالثي مع المؤكسد: لا تفاعل'],['ether','نزع ماء عند 140°C'],['ethene','نزع ماء عند 180°C']],
 'organic-polyols': [['glycol','إيثيلين جليكول: 2OH'],['glycerol','جليسرول: 3OH']],
 'organic-phenol-acidity': [['prepare','تحضير الفينول من كلوروبنزين'],['sodium','مقارنة مع Na'],['base','مقارنة مع NaOH'],['hcl','مقارنة مع HCl']],
 'organic-phenol-detection': [['ferric','قطرات FeCl3'],['bromine','ماء البروم'],['bakelite','تكاثف مع فورمالدهيد']],
 'organic-acid-structure': [['formic','فورميك HCOOH'],['acetic','أستيك CH3COOH'],['oxalic','أوكساليك HOOC–COOH'],['benzoic','بنزويك'],['phthalic','فثاليك'],['palmitic','بالميتيك C15H31COOH']],
 'organic-acid-reactions': [['bicarbonate','إضافة NaHCO3 وجمع CO2'],['magnesium','قطعة Mg: H2'],['hydroxide','تعادل NaOH'],['oxidation','أكسدة الإيثانول بالهواء'],['reduction','اختزال الحمض إلى كحول']],
 'organic-life-acids': [['benzoic','بنزويك'],['phthalic','فثاليك'],['salicylic','سلسليك'],['lactic','لاكتيك'],['citric','ستريك'],['glycine','جلايسين α-أمينو']],
 'organic-esterification': [['ethyl','أسيتات الإيثيل'],['methyl','فورمات الميثيل'],['benzoate','بنزوات الإيثيل']],
 'organic-ester-hydrolysis': [['acid','تحلل مائي حمضي'],['base','تحلل مائي قاعدي ساخن'],['ammonia','تحلل نشادري NH3']],
 'organic-saponification': [['sodium','تصبن مع NaOH'],['potassium','تصبن مع KOH'],['water','تحلل مائي إلى أحماض']],
 'organic-dacron-salicylate': [['dacron','تكاثف الداكرون'],['methyl','أسترة COOH بالسلسليك'],['aspirin','أسترة OH بالسلسليك'],['hydrolysis','تحلل الأسبرين']]
};
// Native select/SVG text cannot contain HTML. Keep measurements on the baseline.
export function plainChem(value) {
 const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
 const sup=n=>String(n).replace(/[\d+-]/g,d=>d==='+'?'⁺':d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
 return String(value).replace(/(?:[A-Z][a-z]?\d*|\([^()\s]*\)\d*|\[[^\]\s]*\]\d*)+(?:\^\d*[+-]|[+-])?/g,token=>{
  let body=token,charge='';const explicit=body.match(/\^(\d*[+-])$/),single=!explicit&&body.match(/^([A-Z][a-z]?)(\d*)([+-])$/);
  if(explicit){charge=explicit[1];body=body.slice(0,explicit.index);}else if(single){body=single[1];charge=(single[2]||'')+single[3];}else if(/[+-]$/.test(body)){charge=body.slice(-1);body=body.slice(0,-1);}
  return '\u2066'+body.replace(/\d+/g,sub)+sup(charge)+'\u2069';
 });
}
const number = n => Number(n.toFixed(3)).toLocaleString('ar-EG');
const labelFor = (t,m) => experimentOptions[t]?.find(x=>x[0]===m)?.[1] || m;
export function initialState(type) { return {mode:experimentOptions[type]?.[0]?.[0] || '', n:type==='organic-cycloalkane'?3:5, amount:0.2, waterRatio:2, alkali:0.6, stage:1, position:2, condition:'correct', active:false, progress:0, motionTime:0, cooling:true}; }
const mixHex=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)+(parseInt(b.slice(i,i+2),16)-parseInt(a.slice(i,i+2),16))*p).toString(16).padStart(2,'0')).join('');
export function distillationFrameFromState(state={}) {
 const progress=state.active?Math.max(0,Math.min(1,Number.isFinite(state.progress)?state.progress:0)):0;
 const heated=Boolean(state.active&&progress>.025),cooling=state.cooling!==false;
 // Oxidation completes before the aldehyde vapor traverses the delivery tube;
 // collection starts only after that vapor has reached the cooled condenser.
 const converted=heated?Math.max(0,Math.min(1,(progress-.025)/.275)):0;
 const vapor=heated?Math.max(0,Math.min(1,(progress-.30)/.32)):0;
 const collection=cooling?Math.max(0,Math.min(1,(progress-.62)/.38)):0;
 const permanganate=state.condition==='permanganate';
 const start=permanganate?'#784aa0':'#c48035',finish=permanganate?'#b0c7cc':'#578764';
 return{progress,heated,cooling,converted,vapor,collection,aldehydeFormed:converted>=1,condition:permanganate?'permanganate':'dichromate',color:mixHex(start,finish,converted),time:Number.isFinite(state.motionTime)?Math.max(0,state.motionTime):0};
}
// Conversion is finite. Apparatus motion has its own clock, so pausing and
// resuming never replaces the final products with reactants.
export function advanceExperimentFrame(state, elapsedMs) {
 const dt=Math.max(0,Math.min(120,Number.isFinite(elapsedMs)?elapsedMs:0));
 if(!state.active)return {...state};
 return {...state,progress:Math.min(1,Math.max(0,state.progress)+dt/14000),motionTime:(state.motionTime||0)+dt/1000};
}
function elementEvidence(mode,progress) {
 return {
  copper:progress>.25,
  sulfateBlue:mode==='wet'||progress>.38,
  limewaterCloudy:progress>.65,
 };
}
export function experimentReadings(type,s) {
 const empty = ['organic-methane','organic-ethyne','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-polyols','organic-acid-reactions','organic-esterification','organic-saponification'].includes(type) && s.amount === 0;
 const p=s.active&&!empty?s.progress:0, done=p>=.99, observed=p>.35,distillationFrame=type==='organic-oxidation-dehydration'&&s.mode==='distil'?distillationFrameFromState(s):null;
 const r={'المسار':labelFor(type,s.mode),'حالة الجهاز':empty?'لا مادة بداية للتحول':!s.active?'قبل الفعل':done?'اكتملت خطوات عرض التحول الرمزية':'تحول رمزي جارٍ؛ يمكن الإيقاف والخطوة'};
 const add=o=>Object.assign(r,o);
 if(type==='organic-origin') add({'التركيب': 'C1,H4,N2,O1 في الطرفين','الاتصال':observed?'يوريا H2NCONH2':'سيانات الأمونيوم NH4CNO','الاستنتاج':'الذرات محفوظة؛ لا تشترط قوة حيوية'});
 if(type==='organic-isomers') add({'الصيغة المشتركة':['ethanol','ether'].includes(s.mode)?'C2H6O':'C5H12','المعيار':'إعادة بناء نموذج متشكل؛ ليست تفاعل تحويل تلقائي بين المتشكلات','الهيكل':labelFor(type,s.mode)});
 if(type==='organic-element-test') {
  const evidence=elementEvidence(s.mode,p);
  add({
   'كاشف الماء':s.mode==='wet'?'أزرق قبل الفعل: ضابط غير صالح':evidence.sulfateBlue?'أبيض → أزرق':'CuSO4 بيضاء لامائية',
   'ماء الجير':evidence.limewaterCloudy?'تعكر أبيض: CaCO3':'شفاف قبل ظهور الراسب',
   'دليل العنصر':s.mode==='wet'?'لا ينسب الماء إلى العينة دون جفاف؛ دليل الكربون منفصل':'H من الماء؛ C من CO2',
  });
 }
 if(type==='organic-alkane-builder') add({'الصيغة':hydrocarbonFormula('alkane',s.n),'عدد C':String(s.n),'الهيدروجين':String(2*s.n+2),'البناء':s.mode==='branched'?'مسار رئيسي وفـرع؛ تحقق من الترقيم':'سلسلة مستمرة؛ كل جار يساهم في تكافؤ C'});
 if(type==='organic-methane') add(s.mode==='prepare'?{'الشرط':'تقطير جاف؛ NaOH/CaO','الناتج النظري':`${number(s.amount)} mol CH4 و Na2CO3`,'الجامع':observed?'الفقاعات تزيح الماء':'مملوء بالماء قبل الغاز'}:{'المعادلة':'CH4 + 2O2 → CO2 + 2H2O','O2 اللازم':`${number(2*s.amount)} mol`,'الدليل':'ماء و CO2 في وفرة الأكسجين'});
 if(type==='organic-substitution') {
  const st=methaneChlorination(s.stage);
  add(s.mode==='chlorine'?{'مرحلة الإحلال':String(s.stage),'الناتج عند تمام المرحلة':st.formula,'المعادلة':`CH4 + ${s.stage}Cl2 → ${st.formula} + ${s.stage}HCl`,'الشرط':s.condition==='correct'?'UV أو نحو 400°C':'لا شرط بدء مختار: لا نظهر إحلالًا'}:s.mode==='cracking'?{'التحول':'C8H18 → C4H10 + C4H8','الدليل':'انقسام هيكل C8 إلى C4 و C4؛ أحدهما غير مشبع','الشرط':'تكسير حراري'}:s.mode==='carbon'?{'التحول':'CH4 → C + 2H2','الشرط':'نحو 1000°C','الدليل':observed?'ترسب كربون أسود':'لم يسخن بعد'}:{'التحول':'CH4 + H2O → CO + 3H2','الشرط':'بخار ماء؛ نحو 725°C','النسبة':'CO:H2 = 1:3'});
 }
 if(type==='organic-ethene') add({'الشرط':s.condition==='correct'?'180°C مع H2SO4 مركز':'140°C: لا يعطي الإيثين في مسار الكتاب','الوسيط':s.mode==='intermediate'?'C2H5HSO4 يتكون قرب 80°C ثم يتحلل عند 180°C':'الحمض يسترجع في المحصلة','الغاسلة':'NaOH لإزالة شوائب حمضية','الناتج':s.condition==='correct'?'C2H4 + H2O':'إيثر ثنائي الإيثيل بدل مسار الغاز'});
 if(type==='organic-addition') add({'المحصلة':({hydrogen:'C2H6: إيثان',bromine:'CH2BrCH2Br: ثنائي بروموإيثان',hbr:'CH3CHBrCH3: 2-بروموبروبان',water:'C2H5OH: إيثانول',baeyer:'HOCH2CH2OH: جليكول'})[s.mode],'رابطة C–C':observed?'أحادية؛ تستهلك π':'مزدوجة: σ وπ','الشرط':({hydrogen:'Ni أو Pt؛ 150–300°C',bromine:'Br2/CCl4',hbr:'ماركونيكوف: H إلى الأغنى بـ H',water:'حفز حمضي؛ تحلل الوسيط نحو 110°C',baeyer:'KMnO4 في وسط قلوي'})[s.mode],'الدليل':!observed?'قبل إضافة الكاشف':s.mode==='bromine'?'زوال لون البروم':s.mode==='baeyer'?'زوال البنفسجي؛ تكون جليكول':'اتصال ذرتين/مجموعتين بعد فتح π'});
 if(type==='organic-addition-polymer') add({'عدد الوحدات الرمزي':String(s.n),'المونومر':({PE:'CH2=CH2',PP:'CH2=CHCH3',PVC:'CH2=CHCl',PTFE:'CF2=CF2'})[s.mode],'الماء الناتج':'لا ماء؛ بلمرة إضافة','درجة بلمرة PE لمثال 28000':String(polymerDegree(28000,'C2H4'))});
 if(type==='organic-ethyne'&&['combustion','limited'].includes(s.mode)) add({'المعادلة':s.mode==='combustion'?'2C2H2 + 5O2 → 4CO2 + 2H2O':'لا نحسب مزيج الاحتراق غير الكامل من المظهر وحده','الشرط':s.mode==='combustion'?'وفرة O2؛ شعلة أوكسي أستيلين':'أكسجين محدود','الدليل':s.mode==='limited'?'لهب مدخن وترسب سناج كربوني':'احتراق كامل إلى CO2 والماء'});
 if(type==='organic-ethyne'&&!['combustion','limited'].includes(s.mode)) add(s.mode==='prepare'?(()=>{const r=calciumCarbideHydrolysis(s.amount,s.waterRatio??2);return{'المعادلة':'CaC2 + 2H2O → C2H2 + Ca(OH)2','نسبة الماء':`${number(s.waterRatio??2)} mol H2O لكل mol CaC2`,'المتفاعل المحدد':r.limitingReagent,'الإيثاين النظري':`${number(r.ethyneMoles)} mol C2H2`,'Ca(OH)2 النظري':`${number(r.calciumHydroxideMoles)} mol`,'CaC2 المتبقي':`${number(r.remainingCarbideMoles)} mol${r.remainingCarbideMoles>0?' (فائض)':''}`,'الماء المتبقي':`${number(r.remainingWaterMoles)} mol`,'غاسلة CuSO4 المحمضة':'تنقي PH3 و H2S من شوائب الكربيد'};})():s.mode==='industrial'?{'المعادلة':'2CH4 → C2H2 + 3H2','الشرط':'1500°C ثم تبريد سريع'}:s.mode==='water'?{'المعادلة':'C2H2 + H2O → CH3CHO','الشرط':'HgSO4 و H2SO4؛ 60°C','الوسيط':'كحول فاينيل غير ثابت'}:{'جرعات الإضافة':String(s.stage),'رابطة C–C النهائية':String(3-s.stage),'الناتج':s.mode==='hydrogen'?(s.stage===1?'C2H4':'C2H6'):s.mode==='bromine'?(s.stage===1?'CHBr=CHBr':'CHBr2CHBr2'):(s.stage===1?'CH2=CHBr':'CH3CHBr2'),'المعامل لكل مول إيثاين':`${s.stage} mol من المتفاعل المختار`});
 if(type==='organic-cycloalkane') add({'الصيغة':hydrocarbonFormula('cycloalkane',s.n),'عدد π':'0؛ حلقة مشبعة','الزاوية':s.n===3?'60° تخطيطيًا':s.n===4?'90° تخطيطيًا':'لا نستخدم زاوية المضلع كزاوية مجسمة حقيقية','المقارنة':'109.5° للكربون المشبع؛ النموذج يرسم الاتصال'});
 if(type==='organic-benzene-preparation') add({'الشروط':({hexane:'Pt وتسخين',ethyne:'أنبوبة Ni محمرة',phenol:'Zn ساخن',benzoate:'تقطير جاف مع NaOH/CaO',tar:'تقطير تجزيئي: 80–82°C'})[s.mode],'البنزين':'C6H6؛ ستة إلكترونات π غير متمركزة','الناتج الآخر':({hexane:'4H2 لكل مول هكسان',ethyne:'3C2H2 → C6H6',phenol:'ZnO',benzoate:'Na2CO3',tar:'فصل فيزيائي، ليس تحولًا كيميائيًا'})[s.mode]});
 if(type==='organic-aromatic-positions') add({'الموضع المختار':String(s.position),'العلاقة':s.position===2||s.position===6?'أرثو':s.position===3||s.position===5?'ميتا':'بارا','المواضع المفضلة':directorPositions(s.mode).join(', '),'تقييم الاختيار':directorPositions(s.mode).includes(s.position)?'يوافق التوجيه المقرر':'لا يوافق التوجيه المقرر لهذا البديل'});
 if(type==='organic-benzene-reactions') add({'الشرط':({substitute:'Cl2 و FeCl3؛ إحلال',chlorine:'3Cl2 و UV؛ إضافة',hydrogen:'3H2 و Ni وضغط وتسخين',alkyl:'CH3Cl و AlCl3 لامائي',nitrate:'HNO3/H2SO4 مركز؛ نحو 50°C',sulfonate:'H2SO4 مركز'})[s.mode],'الناتج':({substitute:'C6H5Cl + HCl',chlorine:'C6H6Cl6',hydrogen:'C6H12',alkyl:'C6H5CH3 + HCl',nitrate:'C6H5NO2 + H2O',sulfonate:'C6H5SO3H + H2O'})[s.mode],'الأروماتية':['chlorine','hydrogen'].includes(s.mode)?'تزول عند تمام الإضافة':'تبقى في الإحلال'});
 if(type==='organic-functional-groups') add({'الوظيفة':({primary:'OH كحولية؛ أولي',secondary:'OH كحولية؛ ثانوي',tertiary:'OH كحولية؛ ثالثي',phenol:'OH مباشرة على الحلقة',ether:'C–O–C',aldehyde:'CHO طرفية',ketone:'C=O وسطية',acid:'COOH',ester:'COOR',amine:'NH2',pentan1:'OH على C1؛ أولي',pentan2:'OH على C2؛ ثانوي',pentan3:'OH على C3؛ ثانوي',sorbitol:'6OH؛ عديد الهيدروكسيل'})[s.mode],'المهمة':'تتبع الذرات الملونة لا الاسم وحده','تكافؤ C':'مجموع رتب الروابط = 4'});
 if(type==='organic-alcohol-preparation') add(s.mode==='ferment'?{'المعادلة':'C6H12O6 → 2C2H5OH + 2CO2','الإيثانول النظري':`${number(fermentation(s.amount).ethanol)} mol`,'الغاز':'CO2؛ حركة فقاعاته رمزية'}:s.mode==='hydrate'?{'المسار':'C2H4 + H2O → C2H5OH','الشرط':'حفز H2SO4 أو H3PO4','الناتج':'كحول أولي'}:{'المسار':'C2H5Cl + KOH → C2H5OH + KCl','الشرط':'KOH مائي ساخن','التغير':'OH تحل محل Cl'});
 if(type==='organic-alcohol-hydroxyl') add(s.mode==='sodium'?{'الناتج':'C2H5ONa + H2 وفق المعادلة المتزنة','H2 النظري':`${number(sodiumHydrogen(s.amount))} mol`,'الموقع':'H في OH فقط'}:s.mode==='alkoxide'?{'الناتج':'C2H5OH + NaOH','الفعل':'قطرات ماء على إيثوكسيد','الغاز':'لا يكتب H2 في التحلل المائي'}:s.mode==='chloride'?{'الناتج':'C2H5Cl + H2O','الشرط':'HCl و ZnCl2 لامائي','الموقع':'استبدال OH كاملة'}:{'التتبع':'O الكحول يبقى في رابطة الإستر','الماء':'H من الكحول و OH من الحمض في التتبع المقرر','المحصلة':'أسيتات الإيثيل وماء'});
 if(type==='organic-oxidation-dehydration') add(['ether','ethene'].includes(s.mode)?{'الشرط':s.mode==='ether'?'140°C؛ حمض مركز':'180°C؛ حمض مركز','الناتج':dehydrationProduct(s.mode==='ether'?140:180).label,'الكحول:الماء':s.mode==='ether'?'2:1':'1:1'}:{'الناتج':oxidationProduct(s.mode==='secondary'?'secondary':s.mode==='tertiary'?'tertiary':'primary',s.mode==='reflux'?2:1),'المؤكسد':s.condition==='correct'?'ثنائي كرومات محمضة':'برمنجنات محمضة','الجهاز':s.mode==='distil'?'التقطير يخرج الألدهيد من الدورق':'الارتجاع يعيد البخار بعد تكاثفه في المكثف','الملاحظة':s.mode==='tertiary'?'يبقى لون المؤكسد تحت الشروط المدروسة':observed?(s.condition==='correct'?'برتقالي → أخضر':'يزول البنفسجي'):(s.condition==='correct'?'برتقالي قبل التفاعل':'بنفسجي قبل التفاعل')});
 if(type==='organic-polyols') add({'عدد OH':s.mode==='glycol'?'2':'3','البنية':s.mode==='glycol'?'HOCH2CH2OH':'HOCH2CH(OH)CH2OH','H2 النظري مع Na':`${number(sodiumHydrogen(s.amount,s.mode==='glycol'?2:3))} mol`,'الشبكة':'تجاذب هيدروجيني رمزي؛ لا بيانات لزوجة مختلقة'});
 if(type==='organic-phenol-acidity') add(s.mode==='prepare'?{'المتفاعلان':'كلوروبنزين و NaOH مائي','شرط الكتاب':'300°C وضغط 300 atm','المحصلة':'C6H5Cl + NaOH → C6H5OH + NaCl','الملاحظة':observed?'تبدلت مجموعة Cl المرتبطة بالحلقة إلى OH':'قبل عرض التحول'}:{'مع الإيثانول':s.mode==='sodium'?'ألكوكسيد و H2':s.mode==='base'?'لا تعادل في الشروط المدروسة':'استبدال OH مع ZnCl2 اللامائي','مع الفينول':s.mode==='sodium'?'فينوكسيد و H2':s.mode==='base'?'فينوكسيد وماء':'لا استبدال OH في الشروط المدروسة','المقارنة':'Na مشترك؛ NaOH يميز الحمضية'});
 if(type==='organic-phenol-detection') add(s.mode==='bakelite'?{'النوع':'تكاثف مشترك شبكي','البداية':'فينول وفورمالدهيد','الجزيء الصغير':'H2O؛ الباكليت بني قاتم'}:{'الكاشف':s.mode==='ferric'?'FeCl3 مائي':'ماء البروم','الملاحظة':!observed?'قبل إضافة الكاشف':s.mode==='ferric'?'لون بنفسجي':'راسب أبيض: 2,4,6-ثلاثي بروموفينول','نوع الدليل':s.mode==='ferric'?'كشف نوعي':'إحلال أرثو وبارا'});
 if(type==='organic-acid-structure') add({'عدد COOH':['oxalic','phthalic'].includes(s.mode)?'2':'1','التصنيف':['benzoic','phthalic'].includes(s.mode)?'أروماتي':'أليفاتي','تذكير بالعد':'C في COOH تدخل عدد ذرات الكربون'});
 if(type==='organic-acid-reactions') add(['bicarbonate','magnesium','hydroxide'].includes(s.mode)?{'الغاز':acidGas(s.amount,s.mode).gas,'كمية الغاز النظرية':`${number(acidGas(s.amount,s.mode).moles)} mol`,'ماء الجير':observed&&s.mode==='bicarbonate'?'يتعكر؛ CaCO3':'لا تعكر ناتج من CO2 في هذا المسار'}:s.mode==='oxidation'?{'المسار':'إيثانول → أستيك','الشرط':'بكتيريا الخل وأكسجين الهواء','الدليل':'الحركة تشرح تلامس الغاز؛ لا تقيس سرعة الأكسدة'}:{'المسار':'CH3COOH + 2H2 → C2H5OH + H2O','الشرط':'CuCrO4؛ 200°C','الدليل':'تتحول COOH إلى CH2OH وينفصل ماء'});
 if(type==='organic-life-acids') add({'الوظائف':({benzoic:'COOH واحدة',phthalic:'COOH اثنتان متجاورتان',salicylic:'COOH و OH فينولية متجاورتان',lactic:'COOH و OH كحولية',citric:'3COOH و OH',glycine:'COOH و NH2 على كربون ألفا'})[s.mode],'هدف النموذج':'تحديد مواضع الوظائف، دون استنتاج أثر علاجي'});
 if(type==='organic-esterification') add({'المتفاعلان':({ethyl:'CH3COOH و C2H5OH',methyl:'HCOOH و CH3OH',benzoate:'C6H5COOH و C2H5OH'})[s.mode],'الإستر':({ethyl:'CH3COOC2H5',methyl:'HCOOCH3',benzoate:'C6H5COOC2H5'})[s.mode],'الحد الأعلى':`${number(esterStoichiometry(s.amount,0.3).maximumEster)} mol؛ ليس مردود الاتزان`,'دور المكثف':'يعيد القطرات؛ تفاعل انعكاسي لا اكتمال حتمي'});
 if(type==='organic-ester-hydrolysis') add({'الناتجان':s.mode==='acid'?'CH3COOH + C2H5OH':s.mode==='base'?'CH3COONa + C2H5OH':'CH3CONH2 + C2H5OH','الموقع':'وصلة C(=O)–O؛ يبقى الهيكل الكربوني','الوسط':s.mode==='acid'?'حمضي مائي حفزي':s.mode==='base'?'NaOH مائي ساخن':'NH3؛ يتحول الشق الحمضي إلى أميد'});
 if(type==='organic-saponification') {const st=saponification(s.amount,s.alkali);add({'النسبة':'دهن:قلوي:صابون:جليسرول = 1:3:3:1','نواتج الحد النظري':s.mode==='water'?`${number(s.amount)} mol جليسرول و${number(3*s.amount)} mol أحماض`:`${number(st.soap)} mol صابون؛ ${number(st.glycerol)} mol جليسرول`,'الدهن الباقي':s.mode==='water'?'يتوقف على شروط التحلل الفعلية':`${number(st.remainingFat)} mol`,'النوع':s.mode==='water'?'تحلل مائي؛ لا نسمي الأحماض الحرة صابونًا':s.mode==='sodium'?'أملاح الصوديوم':'أملاح البوتاسيوم'});}
 if(type==='organic-dacron-salicylate') add(s.mode==='dacron'?{'المونومران':'تيرفثاليك + إيثيلين جليكول','الوصلات':'إسترية؛ خروج H2O','النمو':'سلسلة خطية؛ عد الماء الدقيق يحتاج تعريف الأطراف'}:s.mode==='methyl'?{'الموضع المستر':'COOH','الناتج':'ساليسيلات الميثيل','الباقي الحر':'OH فينولية'}:s.mode==='aspirin'?{'الموضع المستر':'OH الفينولية','الناتج':'أسبرين؛ إستر الأسيتيل','الباقي الحر':'COOH'}:{'التحلل':'أسبرين + H2O → سلسليك + أستيك','التغير':'عودة OH الفينولية','الاستعمال':'تعرف بنيوي، لا توصية دوائية'});
 if(refluxAvailable(type,s.mode)) {
  const {heating,boiling,cooling,condensing}=refluxFrame(type,s);
  add({
   'ماء التبريد': cooling?'يدخل من أسفل الغلاف ويخرج من أعلاه':'جريان الماء متوقف',
   'داخل المكثف': condensing?'يتكاثف البخار وتعود القطرات إلى الدورق'
    : boiling&&!cooling?'يصعد البخار دون ظهور قطرات راجعة في العرض'
    : heating?'تسخين المزيج في الحمام المائي':'لا تسخين للمزيج',
  });
 }
 if(distillationFrame)add({
  'ماء التبريد':distillationFrame.cooling?'يدخل من أسفل الغلاف ويخرج من أعلاه':'جريان الماء متوقف',
  'داخل المكثف':!distillationFrame.heated?'لا تسخين للمزيج':distillationFrame.converted<1?'يتسخن المزيج وتتغير رابطة الإيثانول؛ لم يبدأ خروج الإيثانال بعد':distillationFrame.vapor<1?'تكوّن الإيثانال أولًا؛ ينتقل بخاره عبر الأنبوبة نحو المكثف':!distillationFrame.cooling?'يمر بخار الإيثانال؛ لا تتجمع قطرات دون ماء التبريد':distillationFrame.collection<1?'يتكاثف الإيثانال ويصل تدريجيًا إلى وعاء الاستقبال':'اكتمل العرض الرمزي وجُمع الناتج في وعاء الاستقبال',
 });
 if(empty) add({'حد الكمية':'صفر من مادة البداية؛ لا نُظهر تكوّن نواتج'});
 return r;
}

const T=(x,y,text,size=17,attr='')=>{const pureFormula=/[A-Z]/.test(String(text))&&!/[\u0621-\u064a]/.test(String(text));if(pureFormula)attr=attr.replace(/direction="[^"]*"/g,'')+' direction="ltr" unicode-bidi="isolate"';return `<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}" ${attr}>${h(plainChem(text))}</text>`;};
const line=(x1,y1,x2,y2,attr='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" ${/stroke-width=/.test(attr) ? '' : 'stroke-width="3"'} ${attr}/>`;
const circle=(x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
const atom=(x,y,label='C',fill='#674d8c',r=19)=>`<g class="c5-model-atom">${circle(x+1,y+3,r,'#162739','opacity=".16"')}${circle(x,y,r,fill,'stroke="#3c4351" stroke-opacity=".25" stroke-width="1"')}${circle(x,y,r,'url(#c5-sphere)')}${T(x,y+5,label,Math.min(16,r*.82,r*2.8/Math.max(1,String(label).length)),'style="fill:white;font-family:Arial,sans-serif" direction="ltr"')}</g>`;
const box=(x,y,w,ht,fill,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="12" fill="${fill}" ${attr}/>`;
const lerp=(a,b,p)=>a+(b-a)*p;
let motionFrame={clock:0,active:false,progress:0};
const motionPhase=(fallback=0)=>motionFrame.clock>0?motionFrame.clock*.36:fallback;
function bond(a,b,order=1,color='currentColor') {
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len*5,ny=dx/len*5;
 return Array.from({length:order},(_,i)=>{const k=i-(order-1)/2,x1=a[0]+nx*k,y1=a[1]+ny*k,x2=b[0]+nx*k,y2=b[1]+ny*k;return line(x1,y1,x2,y2,`stroke-width="7" stroke-linecap="round" style="stroke:${color}" opacity=".78"`)+line(x1,y1-1,x2,y2-1,'stroke-width="1.8" stroke-linecap="round" style="stroke:#fff" opacity=".55"');}).join('');
}
function graph(points,edges,labels=[],colors=[]) {
 const cx=points.length?points.reduce((sum,p)=>sum+p[0],0)/points.length:360,cy=points.length?points.reduce((sum,p)=>sum+p[1],0)/points.length:195;
 const angle=motionFrame.active?Math.sin(motionFrame.clock*.7)*1.8:0;
 return `<g data-c5-live-model transform="rotate(${angle} ${cx} ${cy})">${edges.map(([a,b,o=1])=>bond(points[a],points[b],o)).join('')+points.map(([x,y],i)=>atom(x,y,labels[i]||'C',colors[i]||'#674d8c')).join('')}</g>`;
}
function liveModel(body,cx=360,cy=195){const angle=motionFrame.active?Math.sin(motionFrame.clock*.6)*1.8:0;return `<g class="c5-coherent-model" transform="rotate(${angle} ${cx} ${cy})">${body}</g>`;}
function ring(cx,cy,r=75,{aromatic=true,attachments={},numbered=false,highlight=[],sat=false,fixed=false}={}) {
 const pts=Array.from({length:6},(_,i)=>[cx+Math.sin(i*Math.PI/3)*r,cy-Math.cos(i*Math.PI/3)*r]);
 let out=pts.map((a,i)=>bond(a,pts[(i+1)%6])).join('');
 let nodes='',labels='';
 if(aromatic)out+=`<circle cx="${cx}" cy="${cy}" r="${r*.56}" fill="#aa83dc" fill-opacity=".08" stroke="#a37bcf" stroke-width="4"/>`;
 const attach=(x,y,tx,ty,label,size,offset,attr='')=>{
  const length=Math.hypot(tx-x,ty-y),gap=Math.min(13,length/3);
  out+=line(x,y,tx-(tx-x)*gap/length,ty-(ty-y)*gap/length);
  labels+=T(tx,ty+offset,label,size,`direction="ltr" ${attr}`);
 };
 pts.forEach(([x,y],i)=>{
  nodes+=atom(x,y,'C',highlight.includes(i+1)?'#d17831':'#674d8c',15);
  const group=attachments[i+1]; if(Array.isArray(group)){ const a=Math.atan2(y-cy,x-cx);group.forEach((v,j)=>{const ang=a+(j===0?-.22:.22),tx=cx+Math.cos(ang)*r*1.8,ty=cy+Math.sin(ang)*r*1.8;attach(x,y,tx,ty,v,16,5);}); } else if(group){const tx=cx+(x-cx)*1.65,ty=cy+(y-cy)*1.65;attach(x,y,tx,ty,group,17,i===0?-7:7,'class="c5-group"');}
  if(numbered)labels+=T(cx+(x-cx)*.72,cy+(y-cy)*.72+5,i+1,14);
  if(sat&&!group){const tx=cx+(x-cx)*1.45,ty=cy+(y-cy)*1.45;attach(x,y,tx,ty,'H2',16,5);}
 });
 const angle=motionFrame.active&&!fixed?Math.sin(motionFrame.clock*.48)*1.6:0;
 return `<g class="c5-ring-model" transform="rotate(${angle} ${cx} ${cy})">${out+nodes+labels}</g>`;
}
const moleculePanel=(label,body)=>box(30,54,660,256,'var(--c5-panel)')+T(360,35,label,19)+body;
function bubbles(x,y,w,ht,p,color='#e8f5ff',count=8,continuous=false) {
 if(!p||p>=1&&!continuous)return '';
 return Array.from({length:count},(_,i)=>{const q=(motionPhase(p*3)+i/count)%1,xx=x+((i*31)%w)+Math.sin(q*9+i)*2.1,r=(2+i%3)*(1+.22*q);return circle(xx,y-ht*q,r,color,`class="c5-live-bubble" fill-opacity=".12" stroke="#6f9eb0" stroke-width="1" opacity="${Math.sin(q*Math.PI)}"`)+circle(xx-r*.28,y-ht*q-r*.35,r*.23,'#fff',`opacity="${.8*Math.sin(q*Math.PI)}"`);}).join('');
}
function granules(x,y,w,ht,color,count=38) {
 return Array.from({length:count},(_,i)=>{const xx=x+(i*17)%w,yy=y+(i*13)%ht,r=2+i%3;return `<path d="M${xx-r},${yy} l${r},-${r} l${r+1},${r} l-${r},${r+1} Z" fill="${color}" stroke="#7f91a0" stroke-opacity=".35" stroke-width=".6"/>`;}).join('');
}
function tube(x,y,color='#d6e5eb',amount=.65,precipitate=0) {
 const top=y+140-110*amount;
 let out=`<ellipse cx="${x+27}" cy="${y+157}" rx="31" ry="5" fill="#243142" opacity=".09"/><path d="M${x},${y} v118 q0,32 27,32 q27,0 27,-32 v-118" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.5"/>`;
 if(amount>0)out+=`<path d="M${x+4},${top} H${x+50} V${y+118} Q${x+50},${y+145} ${x+27},${y+145} Q${x+4},${y+145} ${x+4},${y+118} Z" fill="${color}" fill-opacity=".68"/><ellipse cx="${x+27}" cy="${top}" rx="23" ry="3.5" fill="${color}" fill-opacity=".6"/>`;
 if(precipitate)out+=granules(x+9,y+130-18*precipitate,35,16*precipitate+5,'#f8f8f5',Math.round(20+20*precipitate));
 out+=`<path d="M${x+10},${y+11} V${y+112} Q${x+10},${y+133} ${x+20},${y+137}" stroke="white" stroke-opacity=".65" stroke-width="4" fill="none"/><path d="M${x+47},${y+12} V${y+111}" stroke="#b8cad6" stroke-opacity=".65" stroke-width="1.5" fill="none"/><ellipse cx="${x+27}" cy="${y}" rx="28" ry="4" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2"/><ellipse cx="${x+27}" cy="${y}" rx="22" ry="2" fill="#263d4f" opacity=".17"/><path d="M${x+7},${y+144}q19,13 39,0" fill="none" stroke="#e7f6fb" stroke-opacity=".8" stroke-width="2"/>`;
 return out;
}

function drop(x,y,p,color='#78b6d0',continuous=false,travel=65) {
 if(!p||p>=1&&!continuous)return '';
 const q=(motionPhase(p*5)*1.5)%1,yy=y+q*q*travel,r=4.2;return `<path class="c5-live-drop" d="M${x},${yy-r*1.4} C${x-r*.4},${yy-r*.4} ${x-r*1.5},${yy+r} ${x},${yy+r*1.4} C${x+r*1.5},${yy+r} ${x+r*.4},${yy-r*.4} ${x},${yy-r*1.4}Z" fill="${color}" stroke="#6593a7" stroke-width=".6"/><ellipse cx="${x-1.2}" cy="${yy+1}" rx="1.1" ry="2" fill="#fff" opacity=".7"/>`;
}
function heat(x,y,on,p) {
 const wave=Math.sin(motionPhase(p*5)*17),bend=Math.cos(motionPhase(p*5)*11)*2;
 let out=`<ellipse cx="${x}" cy="${y+29}" rx="43" ry="7" fill="#12202c" opacity=".12"/><path d="M${x-32},${y+17}h64l9,10q-38,8-82,0Z" fill="url(#c5-metal)" stroke="#596875" stroke-width="1.5"/><rect x="${x-9}" y="${y+4}" width="18" height="16" rx="2" fill="url(#c5-metal)"/><ellipse cx="${x}" cy="${y+5}" rx="10" ry="3" fill="#354b5e"/>`;
 if(on)out+=`<g class="c5-burner-flame"><path d="M${x-13},${y+4} Q${x-24},${y-15} ${x+bend},${y-48-wave*4} Q${x+17},${y-15} ${x+13},${y+4}Z" fill="url(#c5-flame)"/><path d="M${x-6},${y+3} Q${x-5},${y-12} ${x-bend},${y-28-wave*2} Q${x+9},${y-9} ${x+6},${y+3}Z" fill="#c7f4ff" opacity=".86"/><path d="M${x-18},${y-49}q${bend+7},-12 0,-27 M${x+18},${y-47}q${bend-7},-13 0,-30" fill="none" stroke="#b0cbd7" stroke-width="1" opacity=".25"/></g>`;
 else out+=T(x,y-9,'تسخين متوقف',13);return out;
}
const support=(x,y,w=140)=>`<path d="M${x-27},${y+148}h78l13,10h-105Z" fill="#465767" stroke="#263e50" stroke-width="1.2"/><rect x="${x-3}" y="${y-4}" width="7" height="154" rx="3" fill="url(#c5-metal)"/><rect x="${x-9}" y="${y+22}" width="20" height="16" rx="3" fill="#5d6f80"/><circle cx="${x-2}" cy="${y+30}" r="3" fill="#b1bdc5"/><path d="M${x+10},${y+30}h${w-10}" stroke="url(#c5-metal)" stroke-width="5"/>`;
// Glass bore and highlights follow the same continuous route. The circulating
// coolant is apparatus motion; reaction material stops when the charge is spent.
const glassPipe=d=>`<path d="${d}" fill="none" stroke="#7892a3" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d5ebf3" stroke-opacity=".85" stroke-width="5.8" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="white" stroke-opacity=".65" stroke-width="1.3" stroke-linejoin="round"/>`;
const stopper=(x,y,w=38)=>`<path d="M${x-w/2},${y}h${w}l-4,16h-${w-8}Z" fill="#8b7466" stroke="#63564e" stroke-width="1.3"/><path d="M${x-w/2+5},${y+4}h${w-10}" stroke="#c6ae99" stroke-width="2"/>`;
function coolingJacket(x,y,height,p){
 let out=box(x,y,52,height,'#8ebed5','fill-opacity=".28" stroke="#7496aa" stroke-width="2"')+glassPipe(`M${x+19},${y}V${y+height} M${x+33},${y}V${y+height}`)+glassPipe(`M${x},${y+height-18}h-27 M${x+52},${y+18}h27`);
 if(motionFrame.active)out+=stream([[x-27,y+height-18],[x+8,y+height-18],[x+8,y+15],[x+44,y+15],[x+79,y+18]],p||.001,'#4d9fcd',7,true);
 return out;
}
function flask(x,y,fill='#d6e5eb',level=.55) {
 const height=Math.max(0,Math.min(1,level))*74,top=y+58-height,w=Math.sqrt(Math.max(0,60*60-(top-y)*(top-y)));
 let out=`<ellipse cx="${x}" cy="${y+68}" rx="64" ry="7" fill="#243142" opacity=".09"/><path d="M${x-17},${y-82} v42 c-73,43 -60,102 17,102 c77,0 90,-59 17,-102 v-42" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.6"/>`;
 if(height>0)out+=`<path d="M${x-w},${top} Q${x},${top-6} ${x+w},${top} Q${x+62},${y+60} ${x},${y+60} Q${x-62},${y+60} ${x-w},${top}" fill="${fill}" fill-opacity=".72"/><ellipse cx="${x}" cy="${top}" rx="${w}" ry="5" fill="${fill}" fill-opacity=".55"/>`;
 return out+`<path d="M${x-10},${y-70} v30 M${x-41},${y-3} Q${x-64},${y+28} ${x-36},${y+44}" stroke="white" stroke-width="5" stroke-opacity=".65" fill="none"/><path d="M${x+45},${y+8}q17,28-2,41" stroke="#6f9cb0" stroke-opacity=".37" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y-82}" rx="18" ry="3.8" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2"/><ellipse cx="${x}" cy="${y-82}" rx="13.5" ry="1.5" fill="#314e61" opacity=".2"/><path d="M${x-22},${y+53}q20,5 40,0" fill="none" stroke="white" stroke-width="1.6" opacity=".6"/>`;
}

const arrow=(x,y,label='')=>line(x,y,x+74,y,'marker-end="url(#c5-arrow)"')+(label?T(x+37,y-14,label,14):'');
function titleStrip(text){return box(32,361,656,25,'var(--c5-panel)')+T(360,379,text,14.5);}

function stream(points,p,color='#82afc4',count=7,continuous=false) {
 if(!p||p>=1&&!continuous)return '';
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));const total=lengths.reduce((a,b)=>a+b,0);
 return Array.from({length:count},(_,i)=>{let dist=((motionPhase(p*2)+i/count)%1)*total,seg=0;while(seg<lengths.length-1&&dist>lengths[seg])dist-=lengths[seg++];const f=dist/lengths[seg],a=points[seg],b=points[seg+1];return circle(lerp(a[0],b[0],f),lerp(a[1],b[1],f),3,color,'class="c5-live-stream" stroke="#fff" stroke-opacity=".45" stroke-width=".6"');}).join('');
}
function routePoint(points,fraction){
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0);let distance=Math.max(0,Math.min(1,fraction))*total,index=0;
 while(index<lengths.length-1&&distance>lengths[index])distance-=lengths[index++];
 const a=points[index],b=points[index+1],part=lengths[index]?distance/lengths[index]:0;return[lerp(a[0],b[0],part),lerp(a[1],b[1],part)];
}
function partialRoute(points,fraction){
 const limit=Math.max(0,Math.min(1,fraction));if(!limit)return'';const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0);let left=limit*total,path='M'+points[0][0]+','+points[0][1];
 for(let i=0;i<lengths.length&&left>0;i++){if(left>=lengths[i]){path+=' L'+points[i+1][0]+','+points[i+1][1];left-=lengths[i];}else{const f=left/lengths[i];path+=' L'+lerp(points[i][0],points[i+1][0],f)+','+lerp(points[i][1],points[i+1][1],f);left=0;}}
 return path;
}
function vaporRouteSVG(points,fraction,color='#e0c19e'){
 if(fraction<=0)return'';const path=partialRoute(points,fraction),dots=Array.from({length:8},(_,i)=>{const q=((motionPhase(.15)*.08+i/8)%1)*fraction,[x,y]=routePoint(points,q);return circle(x,y,2.7,color,'class="c5-vapor-particle" stroke="#fff" stroke-opacity=".5" stroke-width=".7"');}).join('');
 return '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="4" stroke-dasharray="5 9" stroke-linecap="round" opacity=".82"/>'+dots;
}
function chain(points,{labels=[],cut=-1,color='#674d8c'}={}) {return points.slice(1).map((b,i)=>i===cut?'':bond(points[i],b)).join('')+points.map(([x,y],i)=>atom(x,y,labels[i]||'C',color,15)).join('');}
function originScene(s,p) {
 const starts=[[485,180],[545,180],[425,180],[185,180],[185,112],[117,180],[185,248],[253,180]];
 const ends=[[360,180],[360,105],[280,180],[440,180],[240,125],[240,235],[480,125],[480,235]];
 const pts=starts.map((a,i)=>[lerp(a[0],ends[i][0],p),lerp(a[1],ends[i][1],p)]);
 const edges=p>.52?[[0,1,2],[0,2],[0,3],[2,4],[2,5],[3,6],[3,7]]:[[0,1],[0,2,3],[3,4],[3,5],[3,6],[3,7]];
 return moleculePanel('اضغط التسخين ثم تتبع الذرات نفسها',graph(pts,edges,['C',p>.52?'O':'O⁻','N',p>.52?'N':'N⁺','H','H','H','H'],['#674d8c','#b85364','#497cb1','#497cb1','#7395a5','#7395a5','#7395a5','#7395a5'])+T(360,286,p>.52?'H2N–C(=O)–NH2':'NH4⁺       OCN⁻',22,'direction="ltr"'))+heat(360,320,s.active,p);
}
function isomerScene(s,p) {
 let points,edges,labels;
 if(['ethanol','ether'].includes(s.mode)){points=[[230,180],[360,180],[490,180]];edges=[[0,1],[1,2]];labels=s.mode==='ethanol'?['CH3','CH2','OH']:['CH3','O','CH3'];}
 else {const target=s.mode==='pentane'?[[150,180],[250,180],[350,180],[450,180],[550,180]]:s.mode==='isopentane'?[[190,190],[290,190],[390,190],[490,190],[290,100]]:[[360,180],[250,180],[470,180],[360,85],[360,275]];const base=[[150,180],[250,180],[350,180],[450,180],[550,180]];points=target.map((a,i)=>[lerp(base[i][0],a[0],p),lerp(base[i][1],a[1],p)]);edges=s.mode==='pentane'||p<.5?[[0,1],[1,2],[2,3],[3,4]]:s.mode==='isopentane'?[[0,1],[1,2],[2,3],[1,4]]:[[0,1],[0,2],[0,3],[0,4]];const degree=Array(5).fill(0);edges.forEach(([a,b])=>{degree[a]++;degree[b]++;});labels=degree.map(n=>n===4?'C':n===3?'CH':n===2?'CH2':'CH3');}
 return moleculePanel(labelFor('organic-isomers',s.mode),graph(points,edges,labels,labels.map(v=>/O/.test(v)?'#b85364':'#674d8c'))+T(360,304,['ethanol','ether'].includes(s.mode)?'O في موضع مختلف؛ C2H6O محفوظة':'كل هيكل كامل يحوي 5C و 12H',17))+titleStrip('هذه إعادة بناء نماذج مقارنة؛ ليست آلية تفاعل بين المتشكلات');
}
function alkaneScene(s,p) {
 const n=s.n,branch=s.mode==='branched',base=Array.from({length:n},(_,i)=>[100+i*(520/(n-1)),180+(i%2)*25]);
 const pts=base.map((a,i)=>branch&&i===n-1?[100+520/(n-2),lerp(a[1],95,p)]:branch?[100+i*(520/(n-2)),180+(i%2)*25]:a);
 const edges=Array.from({length:n-1},(_,i)=>branch&&i===n-2?[1,n-1]:[i,i+1]);const degrees=Array(n).fill(0);edges.forEach(([a,b])=>{degrees[a]++;degrees[b]++;});
 return moleculePanel('ابنِ الهيكل، ثم اجمع H لاستكمال تكافؤ كل C',graph(pts,edges,degrees.map(d=>d===1?'CH3':d===2?'CH2':'CH'))+pts.map(([x,y],i)=>T(x,y+42,branch&&i===n-1?'فرع':i+1,15)).join(''))+titleStrip(`${hydrocarbonFormula('alkane',n)}  — مجموع C = ${n} ؛ H = ${2*n+2}`);
}
function elementScene(s,p) {
 const evidence=elementEvidence(s.mode,p);
 const gasIn=[[253,156],[298,156],[323,118],[355,118],[355,265]];
 const gasOut=[[382,190],[382,113],[554,113],[554,278]];
 const salt=evidence.sulfateBlue?'#549bd2':'#f9f9f0';
 const limewater=evidence.limewaterCloudy?'#eeeee2':'#aed3de';

 let out=T(156,58,'عينة مع أكسيد النحاس',18)+support(68,125,62);
 out+=`<g transform="rotate(10 87 125)">
  <path d="M251,108H90c-30,0-30,42,0,42h161Z" fill="url(#c5-glass)" stroke="#6c8b9c" stroke-width="2.5"/>
  <path d="M88,116H241M91,143H244" fill="none" stroke="#f2fcff" stroke-opacity=".65" stroke-width="2.5" stroke-linecap="round"/>
  ${granules(117,130,92,10,evidence.copper?'#b77449':'#3e3535',41)}
  <path d="M241,108h14l8,42h-22Z" fill="#a1836e" stroke="#715c53" stroke-width="1.3"/>
 </g>`;
 out+=heat(160,239,s.active,p);
 out+=tube(343,149,'transparent',0)+granules(351,259,36,25,salt,54);
 out+=`<rect x="340" y="141" width="59" height="15" rx="3" fill="#a1836e" stroke="#715c53" stroke-width="1.4"/>
  <path d="M346,145h44" stroke="#c7a78c" stroke-width="2"/>`;
 out+=glassPipe('M253 156H298L323 118H355V265 M382 190V113H554V278');
 out+=T(369,322,evidence.sulfateBlue?'الكاشف أزرق':'الكاشف أبيض',17)+T(369,344,'كبريتات نحاس لامائية عند الجفاف',13);
 out+=`<ellipse cx="561" cy="299" rx="77" ry="8" fill="#263748" opacity=".14"/>
  <path d="M491,188 498,284q3,13 19,15h88q17-2 20-15l7-96" fill="url(#c5-glass)" stroke="#7898a9" stroke-width="2.5"/>
  <path d="M498,234h127l-4,47q-2,11-16,13h-88q-14-2-16-13Z" fill="${limewater}" fill-opacity="${evidence.limewaterCloudy?.83:.42}"/>
  <ellipse cx="561.5" cy="234" rx="63.5" ry="5.5" fill="${limewater}" fill-opacity=".73"/>
  <ellipse cx="561.5" cy="188" rx="71" ry="7" fill="url(#c5-glass)" stroke="#7898a9" stroke-width="2.5"/>
  <path d="M504,200l5,73q1,9 6,13M619,199l-4,78" fill="none" stroke="white" stroke-width="3" stroke-opacity=".65" stroke-linecap="round"/>`;
 // The outlet remains visible through the clear solution, above the precipitate.
 out+=glassPipe('M554 189V278');
 if(p>.12)out+=stream(gasIn,p)+stream(gasOut,p)+bubbles(555,278,18,44,p);
 if(evidence.limewaterCloudy) {
  out+=granules(519,244,92,35,'#fafaf3',36);
  out+=T(561,325,'ماء الجير عكر',17);
 } else {
  out+=T(561,325,'ماء الجير شفاف',17);
 }
 return out+titleStrip(s.mode==='wet'?'الكاشف أزرق قبل الفعل: لا يصح الاستدلال على H':'الماء يزرق الكاشف، و CO2 يعكر ماء الجير');
}
function collector(p,label='غاز',moles=1) {
 const displaced=p*Math.max(0,Math.min(1,moles));
 const surface=120+135*displaced;
 return `<ellipse cx="578" cy="328" rx="112" ry="7" fill="#1f3546" opacity=".1"/><path d="M470,263v58q0,6 8,6h199q8,0 8,-6v-58" fill="url(#c5-glass)" stroke="#7892a3" stroke-width="2.5"/><path d="M475,270h205v51H475Z" fill="#8ec4de" fill-opacity=".4"/><ellipse cx="578" cy="270" rx="103" ry="4" fill="#c9e4ef" opacity=".7"/><path d="M548,290 V125q0,-10 10,-10h59q10,0 10,10v165" fill="url(#c5-glass)" stroke="#7e96a7" stroke-width="2.5"/><path d="M553,${surface}h69v170h-69Z" fill="#8ec4de" fill-opacity=".55" clip-path="url(#c5-collector)"/><ellipse cx="587.5" cy="${surface}" rx="34.5" ry="3" fill="#d4edf5" opacity=".85"/><path d="M557,125v155 M620,125v155" stroke="white" stroke-width="3" opacity=".6"/><path d="M541,291h93" stroke="#7d94a3" stroke-width="3"/>`+T(588,95,label,19)+bubbles(565,281,42,Math.max(12,281-surface),p)+T(584,350,'إزاحة نسبية رمزية؛ لا تدريج mL',15);
}
export function ethyneFallbackProgress(s,p) {
 const amount=Number.isFinite(s.amount)?Math.min(1,Math.max(0,s.amount)):0;
 const waterRatio=Number.isFinite(s.waterRatio)?Math.min(4,Math.max(0,s.waterRatio)):2;
 const reaction=calciumCarbideHydrolysis(amount,waterRatio);
 const carbideConsumedFraction=amount>0?reaction.ethyneMoles/amount:0;
 const progress=Math.min(1,Math.max(0,Number.isFinite(p)?p:0));
 return {amount,reaction,carbideConsumedFraction,gasProgress:progress*carbideConsumedFraction,
  visibleGrains:amount>0?Math.ceil(14*(1-progress*carbideConsumedFraction)):0,
  remainingWaterRatio:Math.max(0,waterRatio-2*progress*carbideConsumedFraction)};
}
function gasScene(type,s,p) {
 const ethyne=type==='organic-ethyne',ethene=type==='organic-ethene', valid=type!=='organic-ethene'||s.condition==='correct';p=valid?p:0;
 const ethyneState=ethyne?ethyneFallbackProgress(s,p):null,flowProgress=ethyne?ethyneState.gasProgress:p;
 let out='';
 if(type==='organic-methane') {
  out+=T(175,45,'تقطير جاف: أسيتات + جير صودي',17)+`<path d="M65,155 L250,205 Q274,211 280,187 L285,165 L90,112" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.5"/>`;
  for(let i=0;i<25;i++)out+=circle(128+(i%10)*10,164+Math.floor(i/10)*6,3.5,'#ded6c5');
  out+=support(62,175,110)+heat(170,259,s.active,p)+glassPipe('M280,166 H510 V289 H565 V273')+stream([[280,166],[510,166],[510,289],[565,289],[565,273]],p);
 } else {
  out+=support(66,171,86)+flask(155,210,ethyne&&p>.2?'#e4e5df':'#d4e2e8')+stopper(155,123);
  if(ethyne){const waterHeight=23*Math.min(1,ethyneState.remainingWaterRatio/4);out+=`<path d="M127,42 H183 L165,87 V135 H146 V87 Z" fill="var(--c5-glass)" stroke="currentColor" stroke-width="2.5"/>`+(waterHeight>0?box(132,73-waterHeight,46,waterHeight,'#9ecbdc','fill-opacity=".6"'):'')+line(135,102,174,102)+T(155,27,'قمع تنقيط ماء',16)+(s.active&&s.waterRatio>0&&p<1?drop(155,118,p):'');for(let i=0;i<ethyneState.visibleGrains;i++)out+=circle(123+(i*13)%64,242+(i%3)*4,4,'#96958f');out+=T(150,290,'CaC2 → Ca(OH)2',16);const excess=ethyneState.amount===0?'لا مادة بداية':ethyneState.reaction.remainingCarbideMoles>0?'فائض CaC2':ethyneState.reaction.remainingWaterMoles>0?'فائض H2O':'نسبة تكافؤ';out+=T(155,315,excess,14);}
  else {out+=heat(155,303,s.active,p)+T(143,44,s.mode==='intermediate'?'وسيط 80°C → 180°C':'إيثانول + H2SO4',17)+line(185,90,185,195)+box(180,93,10,68,'#dfc1a2')+circle(185,200,9,'#ce564c')+T(219,105,s.condition==='correct'?'180°C':'140°C',16);}
  out+=bubbles(130,247,54,45,flowProgress);
  out+=tube(317,156,ethyne?'#71acd0':'#c6dce2',.65)+stopper(344,149,60)+glassPipe('M170,130 H330 V260 M356,185 V143 H510 V288 H565 V273')+T(344,330,ethyne?'CuSO4 / حمض مخفف':'غاسلة NaOH',16)+bubbles(327,290,28,63,flowProgress)+stream([[170,130],[330,130],[330,260]],flowProgress)+stream([[356,185],[356,143],[510,143],[510,288],[565,288],[565,273]],flowProgress);
 }
 out+=collector(flowProgress,ethyne?'C2H2':ethene?'C2H4':'CH4',s.amount);
 return out+titleStrip(ethyne?'توليد بالتنقيط ← تنقية شوائب الغاز ← جمع':ethene&&!valid?'140°C يغير المسار إلى إيثر؛ لا نمثل تولد الإيثين':type==='organic-methane'?'التسخين يولد الغاز؛ قلة ذوبانه تتيح إزاحة الماء':'التسخين يولد الإيثين؛ الغاسلة تنقي ولا تصنع الغاز');
}
function combustionScene(s,p) {
 let out=box(69,223,101,91,'url(#c5-metal)','stroke="#577080" stroke-width="2"')+`<ellipse cx="119" cy="223" rx="50" ry="10" fill="#c8d3da"/><rect x="109" y="207" width="20" height="12" rx="3" fill="#5a7283"/><path d="M129,211H184Q207,211 207,236H265" fill="none" stroke="#465d6c" stroke-width="7"/>`+T(119,272,'CH4',22)+heat(285,257,s.active,p);
 out+=T(285,70,'وفرة O2: احتراق كامل',20)+glassPipe('M270,150Q258,134 270,119H318Q330,134 318,150 M294,119V100H550V180')+T(294,180,'قمع جمع النواتج',14)+T(521,78,'CO2 + H2O',23,'direction="ltr"')+stream([[294,145],[294,100],[550,100],[550,180]],p);
 out+=tube(523,183,'#c8dfe9',.44)+T(550,349,'ماء متكثف',16);
 if(p>.25)out+=drop(550,194,p,'#9fc7db',false,70);
 return out+titleStrip('CH4 + 2O2 → CO2 + 2H2O ؛ لهب أزرق تمثيلي');
}
function substitutionScene(s,p) {
 if(s.mode==='chlorine') {
  const valid=s.condition==='correct';if(!valid)p=0;
  const pts=[[360,185],[260,185],[360,90],[460,185],[360,280]],replaced=Math.floor(p*s.stage+.001);
  let out=box(155,55,410,255,'var(--c5-panel)')+box(52,72,76,33,s.active&&valid?'#a19edc':'#92929b')+T(90,61,'UV',19)+T(90,127,valid?'ضوء بدء':'مظلم',16);
  out+=graph(pts,[[0,1],[0,2],[0,3],[0,4]],['C',...[1,2,3,4].map(i=>i<=replaced?'Cl':'H')],['#674d8c',...[1,2,3,4].map(i=>i<=replaced?'#718d33':'#7199b0')]);
  for(let i=0;i<replaced;i++)out+=T(610,112+i*45,'H–Cl',18,'direction="ltr"');
  out+=T(625,60,'ناتج جانبي',16)+T(360,340,valid?`${methaneChlorination(s.stage).formula} عند تمام المرحلة`:'لا نعرض إحلالًا بلا شرط بدء',20);
  if(s.active&&valid)out+=line(130,88,190,120,'stroke-dasharray="8 8" opacity=".7"');
  return out;
 }
 let out=box(50,72,620,235,'#8e554b','fill-opacity=".18" stroke="#ad6a53" stroke-width="3"')+heat(360,330,s.active,p);
 if(s.mode==='cracking') {
  const pts=Array.from({length:8},(_,i)=>[90+i*76+(i>=4?p*15:-p*15),178+(i%2)*25]);out+=chain(pts,{cut:p>.45?3:-1});
  if(p>.6)out+=bond(pts[4],pts[5],2,'#b16e42');
  out+=T(360,52,'تكسير حراري للأوكتان',20)+T(211,273,p>.45?'C4H10':'C8H18',22)+T(518,273,p>.45?'C4H8':'',22);
 } else if(s.mode==='carbon') {
  out+=T(165,125,'CH4',28)+arrow(245,165,'1000°C')+T(480,113,'C + 2H2',25,'direction="ltr"');
  for(let i=0;i<Math.floor(p*40);i++)out+=circle(410+(i*23)%160,235+(i*7)%30,4,'#26232b');out+=bubbles(440,220,120,70,p);
 } else {
  out+=T(170,155,'CH4 + H2O',23,'direction="ltr"')+arrow(285,170,'725°C')+T(510,155,'CO + 3H2',23,'direction="ltr"')+stream([[150,210],[360,210],[580,210]],p)+T(360,275,'بخار يدخل الفرن؛ مزيج غاز مائي يخرج',17);
 }
 return out;
}
function additionScene(s,p,alkyne=false) {
 if(alkyne&&s.mode==='water') {
  if(p<.6)return moleculePanel('هيدرة الإيثاين: وسيط كحول فاينيل غير ثابت',p<.3?graph([[260,185],[420,185]],[[0,1,3]],['CH','CH'])+T(360,270,'H2O / HgSO4,H2SO4 / 60°C',18):graph([[260,185],[420,185],[420,265]],[[0,1,2],[1,2]],['CH2','CH','OH'],['#674d8c','#674d8c','#b85364']));
  return moleculePanel('إعادة ترتيب الوسيط إلى إيثانال ثابت',graph([[230,185],[370,185],[470,120]],[[0,1],[1,2,2]],['CH3','CH','O'],['#674d8c','#674d8c','#b85364'])+T(360,285,'CH3CHO',25));
 }
 const hbr=s.mode==='hbr',st=alkyne?s.stage:1,added=Math.min(st,Math.floor(p*st+.04)),order=alkyne?3-added:p>.52?1:2;
 const first=hbr&&!alkyne?'CH':alkyne?'CH':'CH2',left=[300,185],right=[435,185];
 let out=bond(left,right,order)+atom(...left,first,'#674d8c',24)+atom(...right,alkyne?'CH':'CH2','#674d8c',24);
 if(hbr&&!alkyne)out+=bond([177,185],left)+atom(177,185,'CH3','#674d8c',24);
 const reagent=s.mode==='hydrogen'?'H':s.mode==='bromine'?'Br':s.mode==='hbr'?'Br':s.mode==='water'?'OH':'OH';
 const stageProgress=alkyne?p*st:p, actual=alkyne?added:(p>.52?1:0);
 for(let i=0;i<st;i++) {
  const shift=i===0?-82:82, q=Math.max(0,Math.min(1,(stageProgress-i)*1.5));
  const leftLabel=hbr?'Br':reagent,rightLabel=hbr?'H':s.mode==='water'?'H':reagent;
  const startY=i===0?60:310,endY=185+shift;
  if(actual>i){out+=bond(left,[300,endY])+bond(right,[435,endY]);}
  out+=atom(300,lerp(startY,endY,q),leftLabel,/Br/.test(leftLabel)?'#9c624a':leftLabel==='OH'?'#b85364':'#6c93a5',18)+atom(435,lerp(startY,endY,q),rightLabel,/Br/.test(rightLabel)?'#9c624a':rightLabel==='OH'?'#b85364':'#6c93a5',18);
 }
 out=liveModel(out);
 if(['bromine','baeyer'].includes(s.mode)) {const col=s.mode==='bromine'?'#a2532a':'#87509c';out+=tube(595,118,'#c7d6e4',.6)+box(599,190,46,67,col,`fill-opacity="${.7*(1-p)}"`)+T(620,92,s.mode==='bromine'?'Br2/CCl4':'KMnO4 قلوي',16);}
 out+=T(360,38,alkyne?'أضف جرعة ثم تتبع رتبة الرابطة':'فتح π ثم اتصال جزأي المتفاعل',20)+titleStrip(hbr?'H إلى الكربون الأغنى بـ H؛ Br إلى الآخر':'تغير رتبة الرابطة يحفظ ذرات الهيكل');
 return out;
}
function polymerScene(s,p) {
 const n=s.n,unitWidth=570/n,cLabels=s.mode==='PTFE'?['CF2','CF2']:s.mode==='PP'?['CH2','CH']:s.mode==='PVC'?['CH2','CHCl']:['CH2','CH2'];let out=T(360,38,`خط بلمرة إضافة: ${s.mode}`,22);
 for(let i=0;i<n;i++) {
  const a=[75+i*unitWidth,160+(1-Math.min(1,p*2))*(i%2)*48],b=[a[0]+unitWidth*.42,a[1]],joined=p>(i+1)/(n+1);
  out+=bond(a,b,joined?1:2)+atom(...a,cLabels[0],'#674d8c',n>5?14:18)+atom(...b,cLabels[1],'#674d8c',n>5?14:18);
  if(s.mode==='PP')out+=bond(b,[b[0],b[1]+62])+T(b[0],b[1]+85,'CH3',17);
  if(i<n-1&&p>(i+1)/(n+1)){const next=[75+(i+1)*unitWidth,160+(1-Math.min(1,p*2))*((i+1)%2)*48];out+=bond(b,next,1,'#cb8041');}
 }
 return liveModel(out)+T(360,292,p>.8?'π فُتحت؛ البدائل محفوظة؛ لا يخرج ماء':'مونومرات متجاورة قبل اكتمال الاتصال',20)+titleStrip('العدد رمزي للعرض؛ لا يمثل طول عينة بوليمر حقيقية');
}
function cycloScene(s,p) {
 const n=s.n,cx=355,cy=185,r=96,rotation=(s.motionTime||0)*.14,tilt=.55;
 const pts=Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n+rotation,x=Math.sin(a)*r,y=Math.cos(a)*r,z=n===6?(i%2?25:-25):n===5&&i===0?32:0;return[cx+x,cy-y*Math.cos(tilt)+z*Math.sin(tilt)];});
 let out=graph(pts,pts.map((_,i)=>[i,(i+1)%n]),Array(n).fill('CH2'))+T(360,39,hydrocarbonFormula('cycloalkane',n),25,'direction="ltr"');
 out+=T(110,128,n===3?'60°':n===4?'90°':'غير مستوٍ فعلًا',22)+T(115,165,n<5?'مقارنة تخطيطية':'المضلع للاتصال',16);
 if(p>.25)out+=line(560,235,520,160)+line(560,235,628,189)+`<path d="M542,202 Q574,190 590,213" stroke="#ce8645" fill="none" stroke-width="3"/>`+T(581,263,'109.5°',19);
 return out+titleStrip(n>=5?'إسقاط مجسم تعليمي: طية للحلقة؛ الزوايا لا تقاس على إسقاط الشاشة':'نموذج اتصال مائل؛ تقارن الزاوية التخطيطية بالقيمة المعتادة للكربون');
}
function benzenePreparationScene(s,p) {
 if(s.mode==='tar')return distillationScene(s,p,{caption:'التقطير التجزيئي: جزء البنزين 80–82°C',product:'C6H6',source:'قطران الفحم',reflux:false,oxidation:false});
 let out=box(35,95,270,170,'#a16f58','fill-opacity=".2" stroke="#a16f58" stroke-width="3"')+heat(168,299,s.active,p)+arrow(310,180,'تحول');
 if(s.mode==='hexane')out+=chain(Array.from({length:6},(_,i)=>[65+i*42,160+(i%2)*22]))+T(170,235,'هكسان / Pt',18);
 if(s.mode==='ethyne')out+=T(170,148,'3 HC≡CH',25,'direction="ltr"')+T(170,232,'أنبوبة Ni محمرة',17)+stream([[60,190],[280,190]],p);
 if(s.mode==='phenol')out+=ring(170,180,47,{attachments:{1:'OH'}})+T(165,70,'بخار فينول + Zn ساخن',17);
 if(s.mode==='benzoate')out+=ring(170,180,47,{attachments:{1:'COONa'}})+T(165,70,'NaOH/CaO؛ تقطير جاف',17);
 out+=`<g opacity="${Math.max(.15,p)}">${ring(515,177,65)}</g>`+T(520,300,'C6H6',25,'direction="ltr"');
 if(p>.5)out+=T(515,45,({hexane:'+ 4H2',ethyne:'3 جزيئات → حلقة واحدة',phenol:'+ ZnO',benzoate:'+ Na2CO3'})[s.mode],19);
 return out+titleStrip('الدائرة: عدم تمركز 6 إلكترونات π؛ ليست رابطة جديدة');
}
function positionsScene(s,p) {
 const preferred=directorPositions(s.mode),pos=s.position,cy=205,r=80;
 let out=ring(360,cy,r,{attachments:{1:s.mode,...(p>.25?{[pos]:'X'}:{})},numbered:true,highlight:p>.1?preferred:[],fixed:true});
 const labels=[[605,135,'أرثو: 2,6'],[605,185,'ميتا: 3,5'],[605,235,'بارا: 4']];out+=labels.map(([x,y,t])=>T(x,y,t,18)).join('');
 for(let i=2;i<=6;i++){const a=i*Math.PI/3-Math.PI/3,x=360+Math.sin(a)*r*1.4,y=cy-Math.cos(a)*r*1.4;out+=`<circle cx="${x}" cy="${y}" r="23" fill="transparent" data-position="${i}" class="c5-position" role="button" tabindex="0" aria-label="اختيار الموضع ${i}"/>`;}
 return out+T(360,34,'اختر بديلًا أولًا ثم موضع البديل التالي',21)+titleStrip(preferred.includes(pos)?'الموضع المختار يوافق التوجيه المقرر':'قارن اختيارك بالمواضع المضيئة حسب المجموعة');
}
function benzeneReactionScene(s,p) {
 const addition=['chlorine','hydrogen'].includes(s.mode),attachments={};
 if(addition&&p>.35)for(let i=1;i<=Math.floor(p*6+.01);i++)attachments[i]=s.mode==='chlorine'?['H','Cl']:['H','H'];
 if(!addition)attachments[1]=p>.55?({substitute:'Cl',alkyl:'CH3',nitrate:'NO2',sulfonate:'SO3H'})[s.mode]:'H';
 let out=box(60,65,600,240,'var(--c5-panel)')+ring(360,185,67,{aromatic:!addition||p<.95,attachments});
 out+=T(360,33,({substitute:'حفاز FeCl3: يبقى النظام الأروماتي',chlorine:'UV: إضافة ست ذرات Cl',hydrogen:'Ni وضغط وتسخين: تشبع الحلقة',alkyl:'AlCl3 لامائي: مجموعة ميثيل',nitrate:'نحو 50°C: إحلال NO2',sulfonate:'حمض مركز: إحلال SO3H'})[s.mode],20);
 if(s.mode==='chlorine')out+=box(88,94,78,35,s.active?'#a19edc':'#96929b')+T(126,118,'UV',20);
 else out+=T(130,135,({substitute:'FeCl3',hydrogen:'Ni / Δ',alkyl:'AlCl3',nitrate:'H2SO4',sulfonate:'H2SO4'})[s.mode],20,'direction="ltr"');
 if(p>.55&&!addition)out+=T(590,200,['substitute','alkyl'].includes(s.mode)?'HCl':'H2O',21,'direction="ltr"');
 if(s.mode==='hydrogen')out+=heat(360,330,s.active,p);
 return out+titleStrip(addition?'تتكون ست روابط جديدة؛ تزول الأروماتية عند تمام الإضافة':'يحـل البديل محل H؛ يحفظ الإحلال الحلقة الأروماتية');
}
function functionalScene(s,p,kind='groups') {
 const mode=s.mode;let out='',note='',pts=[],edges=[],labels=[],colors=[];
 const c='#674d8c',o='#b85364',n='#497cb1',hot=p>.2?'#cb8041':o;
 if(kind==='acids'||kind==='life') {
  if(['benzoic','phthalic','salicylic'].includes(mode)) {
   const attachments={1:'COOH'};if(mode==='phthalic')attachments[2]='COOH';if(mode==='salicylic')attachments[2]='OH';
   out+=ring(360,185,75,{attachments,highlight:p>.2?Object.keys(attachments).map(Number):[]});
  } else if(mode==='glycine'){pts=[[225,185],[360,185],[495,185]];edges=[[0,1],[1,2]];labels=['NH2','CH2','COOH'];colors=[n,c,hot];note='NH2 على الكربون α المجاور لكربون COOH';}
  else if(mode==='lactic'){pts=[[200,185],[340,185],[490,185],[340,100]];edges=[[0,1],[1,2],[1,3]];labels=['CH3','CH','COOH','OH'];colors=[c,c,hot,o];}
  else if(mode==='citric'){pts=[[160,185],[270,185],[380,185],[490,185],[600,185],[380,90],[380,280]];edges=[[0,1],[1,2],[2,3],[3,4],[2,5],[2,6]];labels=['COOH','CH2','C','CH2','COOH','OH','COOH'];colors=[hot,c,c,c,hot,o,hot];note='ثلاث وظائف COOH و OH واحدة؛ لا تخلط OH الكربوكسيل بالكحولية';}
  else if(mode==='oxalic'){pts=[[270,185],[440,185]];edges=[[0,1]];labels=['COOH','COOH'];colors=[hot,hot];}
  else if(mode==='palmitic'){out+=chain(Array.from({length:15},(_,i)=>[60+i*39,180+(i%2)*18]));out+=T(365,92,'C15H31–COOH',25,'direction="ltr"')+T(360,265,'15C في الألكيل + C الكربوكسيل = 16C',19);note='الصيغة المكثفة أدق من رسم طرف غير موسوم';}
  else {pts=[[230,185],[365,185],[470,120],[470,250]];edges=[[0,1],[1,2,2],[1,3]];labels=[mode==='formic'?'H':'CH3','C','O','OH'];colors=[c,c,hot,hot];}
 } else {
  if(/^pentan/.test(mode)){const index=Number(mode.slice(-1))-1;pts=Array.from({length:5},(_,i)=>[130+i*115,190]);edges=[[0,1],[1,2],[2,3],[3,4],[index,5]];labels=pts.map((_,i)=>i===index?(i===0?'CH2':'CH'):(i===0||i===4?'CH3':'CH2'));pts.push([130+index*115,100]);labels.push('OH');colors=[c,c,c,c,c,hot];}
  else if(mode==='sorbitol'){const base=Array.from({length:6},(_,i)=>[120+i*97,180]);out+=chain(base,{labels:base.map((_,i)=>i===0||i===5?'CH2':'CH')});base.forEach(([x,y])=>out+=bond([x,y],[x,y+70])+atom(x,y+70,'OH',hot,15));note='C6H8(OH)6: ست مجموعات OH؛ لا يساوي وصفًا بكحول ثالثي';}
  else if(mode==='phenol')out+=ring(360,185,75,{attachments:{1:'OH'},highlight:p>.2?[1]:[]});
  else if(mode==='tertiary'){pts=[[360,185],[230,185],[490,185],[360,90],[360,280]];edges=[[0,1],[0,2],[0,3],[0,4]];labels=['C','CH3','CH3','CH3','OH'];colors=[c,c,c,c,hot];}
  else if(mode==='secondary'){pts=[[210,185],[350,185],[490,185],[350,100]];edges=[[0,1],[1,2],[1,3]];labels=['CH3','CH','CH3','OH'];colors=[c,c,c,hot];}
  else if(mode==='primary'){pts=[[220,185],[360,185],[500,185]];edges=[[0,1],[1,2]];labels=['CH3','CH2','OH'];colors=[c,c,hot];}
  else if(mode==='ether'){pts=[[220,185],[360,185],[500,185]];edges=[[0,1],[1,2]];labels=['CH3','O','CH3'];colors=[c,hot,c];}
  else if(mode==='amine'){pts=[[260,185],[460,185]];edges=[[0,1]];labels=['CH3','NH2'];colors=[c,n];}
  else if(mode==='aldehyde'){pts=[[220,185],[360,185],[470,110]];edges=[[0,1],[1,2,2]];labels=['CH3','CH','O'];colors=[c,c,hot];}
  else if(mode==='ketone'){pts=[[210,185],[350,185],[490,185],[350,100]];edges=[[0,1],[1,2],[1,3,2]];labels=['CH3','C','CH3','O'];colors=[c,c,c,hot];}
  else if(mode==='acid'){pts=[[220,185],[360,185],[470,110],[470,255]];edges=[[0,1],[1,2,2],[1,3]];labels=['CH3','C','O','OH'];colors=[c,c,hot,hot];}
  else if(mode==='ester'){pts=[[110,185],[230,185],[230,95],[350,185],[470,185],[590,185]];edges=[[0,1],[1,2,2],[1,3],[3,4],[4,5]];labels=['CH3','C','O','O','CH2','CH3'];colors=[c,c,hot,hot,c,c];}
 }
 out+=graph(pts,edges,labels,colors);
 return moleculePanel('انظر إلى الاتصال الفعلي وموقع المجموعة',out)+titleStrip(note||'الدوائر مجموعات مكثفة؛ افتح الصيغة وعد الروابط عند الحاجة');
}
function fermenterScene(s,p) {
 if(s.mode!=='ferment') {
  if(s.mode==='hydrate')return additionScene({...s,mode:'water'},p);
  const points=[[200,185],[330,185],[470,185]];return moleculePanel('KOH مائي ساخن: OH تحل محل Cl',graph(points,[[0,1],[1,2]],['CH3','CH2',p>.55?'OH':'Cl'],['#674d8c','#674d8c',p>.55?'#b85364':'#718d33'])+T(360,90,p>.55?'KCl ناتج جانبي':'OH من KOH المائي',20)+heat(360,295,s.active,p));
 }
 let out=box(80,90,265,220,'var(--c5-glass)','stroke="currentColor" stroke-width="3"')+box(86,175,253,129,'#cfbd94','fill-opacity=".48"')+box(95,72,235,22,'#8a7470')+T(212,50,'سكر + خميرة / زيماز',20);
 for(let i=0;i<20;i++){const x=104+(i*43)%218,y=202+(i*23)%80-p*8*Math.sin(i);out+=circle(x,y,i%3===0?5:3,i%3===0?'#88765a':p>.5?'#8971aa':'#b08b55');}
 out+=`<path d="M280,72 V38 H480 V220" stroke="currentColor" stroke-width="4" fill="none"/>`+stream([[280,72],[280,38],[480,38],[480,220]],p)+tube(453,160,'#bedde9',.65)+bubbles(465,288,28,90,p)+T(480,330,'CO2 خارج المخمر',17)+bubbles(110,290,215,90,p);
 return out+titleStrip('الجلوكوز يعطي 2 إيثانول + 2CO2؛ الوقت والفقاعات رمزيان');
}
function sodiumScene(s,p) {
 if(s.mode==='ester')return esterScene({...s,mode:'ethyl'},p,false,true);
 const chloride=s.mode==='chloride',water=s.mode==='alkoxide';
 let out=tube(150,112,'#d5e7ed',.8)+T(177,82,water?'C2H5ONa':'C2H5OH',23,'direction="ltr"');
 if(!chloride&&!water){const w=35*(1-p);out+=box(159,228,w,20,'#aab3ba','stroke="#5e6972" stroke-width="1.5"')+bubbles(163,251,23,80,p)+(p>.6?box(154,249,44,22*p,'#f6f5ee','stroke="#adb1b5" stroke-width=".8"'):'');}
 else {out+=box(151,39,52,20,'#9ca5b0')+line(177,60,177,82)+(s.active?drop(177,87,p,water?'#a8cede':'#d8d6b6'):'')+T(300,65,water?'ماء':'HCl / ZnCl2 لامائي',18);}
 const labels=['CH3','CH2',p>.5?(chloride?'Cl':water?'OH':'ONa'):(water?'ONa':'OH')];
 out+=graph([[330,190],[460,190],[590,190]],[[0,1],[1,2]],labels,['#674d8c','#674d8c','#b85364']);
 out+=T(460,286,p>.5?(chloride?'H2O ناتج':water?'NaOH ناتج':'H2 يتصاعد'):'تتبع الجزء الذي سيتغير',19);
 return out+titleStrip(chloride?'استبدال OH كاملة بـ Cl':water?'تحلل الألكوكسيد بالماء يعيد OH؛ لا يتولد H2':'Na يستبدل H في OH؛ لا يمس H المرتبطة بـ C');
}
function distillationScene(s,p,{caption='التقطير',product='ناتج',source='مزيج',reflux=false,oxidation=true,gas=false}={}) {
 if(reflux) return `<g transform="translate(8 16) scale(.98)">${refluxApparatus(refluxFrame('organic-oxidation-dehydration',s),p,true)}</g>`
  +T(503,78,source,18)+T(503,144,'يصعد البخار داخل الأنبوبة الوسطى',19)
  +T(503,201,s.cooling?'تعود القطرات إلى المزيج':'التبريد متوقف؛ لا يظهر رجوع قطرات',18)
  +T(503,274,product,24);
 const color=oxidation?oxidizingSolution(s,p):'#c8dce5',cooling=s.cooling!==false,collection=s.active&&cooling?p:0;
 let out=support(81,169,99)+box(50,245,255,63,'#9abccd','fill-opacity=".25" stroke="#7496a4" stroke-width="2"')+flask(177,202,color)+heat(177,333,s.active,p)+T(177,80,source,17)+T(360,30,caption,20);
  out+=stopper(177,115)+glassPipe('M177,121V96H305L542,202V226')+`<path d="M323,82 L535,176 L521,207 L309,113 Z" fill="#9bc8d8" fill-opacity=".34" stroke="#7892a3" stroke-width="2"/>`+glassPipe('M337,89V57 M510,202V230')+T(422,62,'مكثف مائل',17)+T(591,223,'ماء داخل',14)+T(330,50,'خارج',13);
  if(cooling)out+=stream([[510,230],[510,194],[328,101],[337,89],[337,57]],p||.001,'#4d9fcd',8,true);
  const vaporRoute=[[177,121],[177,98],[305,98],[542,202],[542,221]];
  out+=stream(vaporRoute,p,'#e0c19e',5);
  if(gas){out+=tube(530,210,'#c8dfe9',.55)+bubbles(539,343,25,65,p)+T(566,366,product,18);}
  else {out+=flask(553,270,'#c1dbe8',Math.max(0,collection-.38)*.85)+(collection>.38&&p<1?drop(543,216,p):'')+T(554,364,product,18,'direction="ltr"');}
 if(s.active)out+=bubbles(145,244,65,35,p||.001,'#e8f5ff',8,true);
 return `<g data-distillation-cooling="${cooling}" data-distillation-collection="${Math.max(0,collection-.38).toFixed(4)}">${out}</g>`;
}
function distillationMobileScene(s,p){
 const color=oxidizingSolution(s,p),waterOn=s.active&&p>.04,cooling=s.cooling!==false,collection=s.active&&cooling?p:0;
 let out=T(180,24,'أكسدة الإيثانول ثم تقطير الإيثانال',18);
 out+=`<path d="M20 346H340V361H20Z" fill="url(#c5-metal)" stroke="#617b89"/><path d="M36 281H153V328H36Z" fill="#8cbccd" fill-opacity=".22" stroke="#7896a3" stroke-width="3"/><path d="M42 298q53 9 105 0v27H42Z" fill="#99cedd" fill-opacity=".38"/>`;
 out+=support(52,184,91)+`<path d="M47 160V125Q47 119 54 119H94Q101 119 101 126V160Q101 198 75 213Q47 198 47 160Z" fill="url(#c5-glass)" stroke="#8099a5" stroke-width="3"/><path d="M51 171Q75 164 97 171V188Q75 207 51 188Z" fill="${color}" fill-opacity=".74"/><ellipse cx="75" cy="171" rx="23" ry="4" fill="${color}" fill-opacity=".65"/><path d="M61 119V92H89V119" fill="url(#c5-glass)" stroke="#8099a5" stroke-width="3"/><path d="M62 95H88L85 107H65Z" fill="#8b7466"/>`;
 out+=heat(75,351,waterOn,p)+`<path d="M75 92V74H116L279 173V211" fill="none" stroke="#7892a3" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M75 92V74H116L279 173V211" fill="none" stroke="#e5f5f7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
 // Cooling water occupies a jacket around the same sloped condenser, with separate inlet/outlet limbs.
 out+=`<path d="M119 57L288 158L268 192L99 91Z" fill="#8ebed5" fill-opacity=".32" stroke="#718f9e" stroke-width="3"/><path d="M126 67L280 159M111 83L265 175" fill="none" stroke="#dff7fc" stroke-width="3"/><path d="M277 174V220M110 75V48" fill="none" stroke="#7892a3" stroke-width="9"/><path d="M277 174V220M110 75V48" fill="none" stroke="#d9f1f5" stroke-width="4"/>`;
 if(cooling)out+=stream([[277,220],[277,174],[265,175],[188,128],[111,83],[110,75],[110,48]],p||.001,'#51a4d1',8,true);
 out+=`<path d="M279 211V229H302V245" fill="none" stroke="#7892a3" stroke-width="8" stroke-linecap="round"/><path d="M279 211V229H302V245" fill="none" stroke="#e4f5f8" stroke-width="4"/>`;
 out+=`<path d="M280 230Q280 215 302 215Q324 215 324 230V258Q324 276 302 276Q280 276 280 258Z" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="3"/>`;
 if(collection>.38)out+=`<path d="M285 ${265-38*Math.max(0,collection-.38)}Q302 ${271-38*Math.max(0,collection-.38)} 319 ${265-38*Math.max(0,collection-.38)}V258Q319 272 302 272Q285 272 285 258Z" fill="#badde6" fill-opacity=".68"/>`;
 out+=`<path d="M288 231V258M316 234V256" stroke="#fff" stroke-opacity=".68" stroke-width="3"/>`;
 if(waterOn)out+=stream([[75,92],[75,74],[116,74],[190,119],[260,164],[279,205]],p,'#d2b893',6);
 out+=T(75,229,'دورق داخل حمام مائي',14)+T(194,43,'مكثف وماء تبريد مستقل',14)+T(302,298,'جامع الإيثانال',14);
 // A portrait molecular window stays below the apparatus instead of shrinking beside it.
 out+=`<rect x="14" y="382" width="332" height="244" rx="13" fill="var(--c5-panel)" stroke="#9daab5"/>`+T(180,407,'داخل الجزيء: تتغير الرابطة',17);
 const done=p>.55,pts=[[100,506],[180,506],[260,506]],labels=['CH3',done?'CH':'CH2',done?'O':'OH'],edges=done?[[0,1],[1,2,2]]:[[0,1],[1,2]];
 out+=graph(pts,edges,labels,['#674d8c','#674d8c','#b85364'])+T(180,570,done?'يتكون CH3CHO ويغادر مع البخار':'[O] مكافئ أكسدة؛ لا ذرة حرة في الزجاجة',14)+T(180,600,'الحركة والكمية رمزيتان وليستا مردودًا مقيسًا',13);
 return `<g data-distillation-cooling="${cooling}" data-distillation-collection="${Math.max(0,collection-.38).toFixed(4)}">${out}</g>`;
}
function oxidationBondScene(s,p) {
 const done=p>.55,primary=['distil','reflux'].includes(s.mode),secondary=s.mode==='secondary',tertiary=s.mode==='tertiary';let pts=[],edges=[],labels=[];
 if(primary&&done&&s.mode==='reflux'){pts=[[205,525],[345,525],[345,460],[490,525]];edges=[[0,1],[1,2,2],[1,3]];labels=['CH3','C','O','OH'];}
 else if(primary){pts=[[205,525],[345,525],[490,525]];edges=[[0,1],[1,2,done?2:1]];labels=['CH3',done?'CH':'CH2',done?'O':'OH'];}
 else if(secondary){pts=[[205,525],[345,525],[490,525],[345,460]];edges=[[0,1],[1,2],[1,3,done?2:1]];labels=['CH3',done?'C':'CH','CH3',done?'O':'OH'];}
 else if(tertiary){pts=[[345,525],[205,525],[490,525],[345,460],[345,590]];edges=[[0,1],[0,2],[0,3],[0,4]];labels=['C','CH3','CH3','CH3','OH'];}
 else if(s.mode==='ether'){pts=done?[[205,525],[345,525],[490,525]]:[[125,525],[255,525],[450,525],[580,525]];edges=done?[[0,1],[1,2]]:[[0,1],[2,3]];labels=done?['C2H5','O','C2H5']:['C2H5','OH','HO','C2H5'];}
 else {pts=done?[[230,525],[390,525]]:[[180,525],[330,525],[480,525]];edges=done?[[0,1,2]]:[[0,1],[1,2]];labels=done?['CH2','CH2']:['CH3','CH2','OH'];}
 let out=box(35,407,650,228,'var(--c5-panel)')+T(360,435,tertiary?'لا H على كربون OH: لا نغير الروابط بهذه الشروط':'داخل الجزيء: تتبع الرابطة التي تغيرت',19)+graph(pts,edges,labels,labels.map(l=>l.includes('O')?'#b85364':'#674d8c'));
 if(done&&!tertiary)out+=T(595,595,'+ H2O',19,'direction="ltr"');
 return out+T(360,622,primary||secondary?'[O] مكافئ أكسدة رمزي، لا ذرة حرة في الزجاجة':'المعاملات في معادلة الدرس تحفظ عدد الذرات',15);
}
function oxidationScene(s,p) {
 const ether=s.mode==='ether',ethene=s.mode==='ethene';
 const product=ether?'C2H5OC2H5':ethene?'C2H4':s.mode==='distil'?'CH3CHO':s.mode==='secondary'?'CH3COCH3':s.mode==='tertiary'?'لا أكسدة مدروسة':'CH3COOH';
 return distillationScene(s,p,{caption:ether?'140°C: نزع ماء من جزيئين':ethene?'180°C: نزع ماء من جزيء':s.mode==='distil'?'أخرج الألدهيد بالتقطير':'ارتجاع؛ المكثف يعيد البخار',source:ether||ethene?'إيثانول + H2SO4 مركز':s.mode==='secondary'?'2-بروبانول + مؤكسد':s.mode==='tertiary'?'كحول ثالثي + مؤكسد':'إيثانول + مؤكسد',product,reflux:!ether&&!ethene&&s.mode!=='distil',oxidation:!ether&&!ethene,gas:ethene});
}
function polyolScene(s,p) {
 const count=s.mode==='glycol'?2:3,offset=s.mode==='glycol'?95:70;let out=T(360,35,'مواقع OH وشبكة التجاذب الهيدروجيني',21);
 for(let row=0;row<2;row++) {
  const y=100+row*175,points=Array.from({length:count},(_,i)=>[260+i*offset,y]);out+=chain(points,{labels:points.map((_,i)=>count===3&&i===1?'CH':'CH2')});
  for(let i=0;i<count;i++){const x=260+i*offset,dy=row===0?47:-47;out+=line(x,y,x,y+dy)+atom(x,y+dy,'OH','#b85364',16);if(p>.2&&row===0)out+=line(x,y+dy+17,x+10*Math.sin(p*6+i),y+175-47-17,'stroke-dasharray="4 5" style="stroke:#d19a55"');}
 }
 return liveModel(out)+T(360,308,`${count} OH لكل جزيء؛ الخطوط المتقطعة تجاذب بين الجزيئات`,18)+titleStrip('المسافات والحركة ليست مقياسًا للزوجة أو قوة رابطة');
}
function phenolPairScene(s,p) {
 if(s.mode==='prepare') {
  const changed=p>.55,spin=motionFrame.active?motionFrame.clock*.8:0;
  let out=T(360,24,'تحضير الفينول من كلوروبنزين',20);
  out+=`<ellipse cx="223" cy="312" rx="165" ry="10" fill="#233344" opacity=".13"/>`+box(64,78,322,226,'url(#c5-metal)','stroke="#647d8d" stroke-width="3"')+box(78,90,294,193,'#d9eaf0','fill-opacity=".5" stroke="#829cad" stroke-width="2"');
  out+=box(89,245,272,32,'#9ac6d6','fill-opacity=".55"')+ring(216,172,51,{attachments:{1:'Cl'},fixed:true});
  out+=`<circle cx="355" cy="106" r="29" fill="#f8f7ef" stroke="#526875" stroke-width="4"/><path d="M355,107 L${355+18*Math.sin(spin)} ${107-18*Math.cos(spin)}" stroke="#a35339" stroke-width="3" stroke-linecap="round"/><circle cx="355" cy="107" r="3" fill="#a35339"/>`;
  out+=T(354,147,'ضغط 300 atm',14)+T(220,111,'300°C',17)+heat(220,319,s.active,p);
  out+=`<path d="M115,78V52h65v26 M386,177h65v-22h48" fill="none" stroke="#7892a3" stroke-width="10" stroke-linejoin="round"/><path d="M115,78V52h65v26 M386,177h65v-22h48" fill="none" stroke="#e1f5fa" stroke-width="5" stroke-linejoin="round"/>`;
  out+=T(100,61,'NaOH مائي',15)+(s.active&&p<1?drop(180,58,p,'#a2cedb',false,50):'');
  if(s.active&&p<1)out+=stream([[390,177],[451,177],[451,155],[497,155]],p,'#85b8c9');
  out+=box(492,105,170,169,'var(--c5-glass)','stroke="#8296a6" stroke-width="2"')+ring(577,187,46,{attachments:{1:changed?'OH':'Cl'},fixed:true})+T(577,293,changed?'فينول + NaCl':'كلوروبنزين',17);
  return out+titleStrip('المسار والضغط والحرارة من الكتاب؛ الحركة والزمن رمزيان');
 }
 const sodium=s.mode==='sodium',base=s.mode==='base';let out=T(360,32,'طبق الكاشف نفسه وقارن السلوك',21);
 [190,480].forEach((x,i)=>{
  out+=tube(x-27,135,'#d7e5e8',.76)+T(x,104,i?'فينول':'إيثانول',22);
  if(sodium){out+=box(x-16,246,32*(1-p),16,'#aab3ba','stroke="#62727f"')+bubbles(x-10,267,20,83,p);}
  else {out+=box(x-20,48,40,22,'#a6a7b8')+line(x,70,x,91)+(s.active?drop(x,96,p):'');}
  const reacts=sodium||base&&i===1||!base&&!sodium&&i===0;
  const group=p>.5&&reacts?(sodium||base?'ONa':'Cl'):'OH';out+=graph([[x-57,328],[x+57,328]],[[0,1]],[i?'C6H5':'C2H5',group],['#674d8c','#b85364']);
  if(p>.5)out+=T(x,378,reacts?(sodium?'ملح + H2':base?'فينوكسيد + H2O':'C2H5Cl + H2O'):'لا تفاعل في الشروط',16,'direction="rtl"');
 });
 return out+T(360,74,sodium?'Na':base?'NaOH':'HCl؛ مع الكحول ZnCl2 لامائي',18,'direction="ltr"');
}
function bakeliteScene(s,p) {
 let out=T(360,35,'فينول + فورمالدهيد → شبكة تكاثف',22);
 const pts=[[150,130],[360,130],[570,130],[150,265],[360,265],[570,265]];
 let labels='',water='';
 const links=[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]];
 links.forEach(([a,b],i)=>{if(p>(i+1)/9){
  const aa=pts[a],bb=pts[b],vertical=aa[0]===bb[0],cx=vertical?aa[0]+65:(aa[0]+bb[0])/2,cy=vertical?bb[1]-23:aa[1]-16;
  // Keep the same network; route para-to-para vertical bridges around the lower OH.
  if(vertical)out+=`<path d="M${aa[0]},${aa[1]+32} V${aa[1]+50} H${cx} V${cy-17} M${cx},${cy+17} V${bb[1]+50} H${bb[0]} V${bb[1]+32}" fill="none" stroke="#91634a" stroke-width="4"/>`;
  else out+=line(aa[0]+Math.sqrt(3)*16,cy,cx-18,cy,'style="stroke:#91634a" stroke-width="4"')+line(cx+18,cy,bb[0]-Math.sqrt(3)*16,cy,'style="stroke:#91634a" stroke-width="4"');
  labels+=T(cx,cy+5,'CH2',15);
  if(s.active)water+=drop(cx+32,cy+13,p,'#91bbd3');
 }});
 return out+pts.map(([x,y])=>ring(x,y,32,{attachments:{1:'OH'},fixed:true})).join('')+labels+water+titleStrip('الجسور تتشابك ويخرج ماء؛ ليست بلمرة فتح π');
}
function phenolDetectionScene(s,p) {
 if(s.mode==='bakelite')return bakeliteScene(s,p);
 const purple=s.mode==='ferric',col=purple?(p>.4?'#80519a':'#d5e1e5'):'#d6e2e6';
 let out=T(360,35,purple?'كاشف FeCl3 إلى الفينول':'ماء البروم إلى الفينول',22)+tube(320,155,col,.9,purple?0:Math.max(0,p-.35)*1.5);
 out+=box(325,53,42,29,purple?'#c9ab55':'#a45d33')+line(346,83,346,111)+(s.active?drop(346,115,p,purple?'#d1b45c':'#aa663b'):'');
 if(!purple&&p<.5)out+=box(324,220,46,55,'#a45d33',`fill-opacity="${.6*(1-p*2)}"`);
 out+=T(520,192,p>.5?(purple?'لون بنفسجي':'راسب أبيض'):'قبل الكشف',22);
 if(!purple&&p>.5)out+=ring(160,210,36,{attachments:{1:'OH',2:'Br',4:'Br',6:'Br'}});
 return out+titleStrip(purple?'الدليل لون نوعي موثق للفينول':'2,4,6-ثلاثي بروموفينول: إحلال لا إضافة');
}
function acidScene(s,p) {
 if(s.mode==='oxidation') {
  let out=flask(240,225,'#d4e5e8')+`<path d="M70,150 H214 V230" stroke="currentColor" stroke-width="4" fill="none"/>`+stream([[70,150],[214,150],[214,230]],p)+bubbles(215,265,48,65,p)+T(96,124,'O2 الهواء',21)+T(240,95,'إيثانول + بكتيريا الخل',19)+arrow(340,205,'أكسدة')+T(520,203,p>.5?'CH3COOH':'C2H5OH',26,'direction="ltr"');
  return out+titleStrip('أكسدة حيوية؛ حركة الهواء لا تمثل زمن صنع الخل');
 }
 if(s.mode==='reduction') {
  return box(60,85,600,220,'#ac7f62','fill-opacity=".12" stroke="#ae7a58" stroke-width="3"')+T(360,45,'H2 / CuCrO4 / 200°C',22,'direction="ltr"')+(p>.6?graph([[150,190],[290,190],[450,190]],[[0,1],[1,2]],['CH3','CH2','OH'],['#674d8c','#674d8c','#b85364']):graph([[150,190],[290,190],[290,105],[450,190]],[[0,1],[1,2,2],[1,3]],['CH3','C','O','OH'],['#674d8c','#674d8c','#b85364','#b85364']))+(p>.6?T(550,250,'H2O',22,'direction="ltr"'):'')+heat(360,330,s.active,p)+titleStrip('يبقى C2 في الكحول؛ ليس اختزالًا إلى ميثان');
 }
 const co2=s.mode==='bicarbonate',gas=s.mode!=='hydroxide';
 let out=flask(180,220,'#d4e5e8')+T(180,96,'CH3COOH',23,'direction="ltr"')+T(180,54,co2?'إضافة NaHCO3':gas?'قطعة Mg':'إضافة NaOH',20);
 if(s.mode==='magnesium')out+=box(160,254,38*(1-p),11,'#9ea9b3','stroke="#657482" stroke-width="1"');
 else {out+=box(157,112,46,23,co2?'#f0eeea':'#cad9dd','stroke="currentColor" stroke-width="1"')+(s.active?drop(180,142,p,co2?'#e9e6df':'#a6c9d9'):'');}
 out+=`<path d="M198,139 H480 V253" stroke="currentColor" stroke-width="4" fill="none"/>`+`<path d="M441,185 V305 H575 V185" stroke="currentColor" stroke-width="3" fill="var(--c5-glass)"/>`+box(447,235,122,65,co2&&p>.6?'#efefec':'#d3e5eb','fill-opacity=".7"');
 if(gas)out+=bubbles(151,267,55,55,p)+bubbles(475,294,56,58,p)+stream([[198,139],[480,139],[480,253]],p);
 if(co2&&p>.6)for(let i=0;i<20;i++)out+=circle(455+(i*23)%103,248+(i*11)%45,3,'#fafafa','stroke="#a7adb3" stroke-width=".5"');
 out+=T(505,340,'ماء الجير',20)+(p>.55?T(320,280,gas?(co2?'CO2':'H2'):'ملح + H2O',20):'');
 return out+titleStrip(co2?'غاز يعكر ماء الجير: دليل الحمض الكربوكسيلي':gas?'H2 من Mg لا يعطي دليل CO2 في ماء الجير':'التعادل ينتج ملحًا وماء؛ لا فقاعات غاز');
}
function esterBondModel(s,p,hydrolysis=false,trace=false) {
 const left=s.mode==='methyl'?'H':s.mode==='benzoate'?'C6H5':'CH3',right=s.mode==='methyl'?'CH3':'C2H5';
 const q=hydrolysis?1-p:p,cx=420,y=200,ox=lerp(600,530,q),oy=200;
 let out=bond([330,y],[cx,y])+bond([cx,y],[cx,116],2)+bond([ox,oy],[650,oy]);
 let nodes=atom(330,y,left)+atom(cx,y,'C')+atom(cx,116,'O','#b85364')+atom(ox,oy,hydrolysis&&p>.65?'OH':'O',trace?'#397db6':'#b85364',20)+atom(650,oy,right,'#674d8c',24);
 if(q>.55)out+=bond([cx,y],[ox,oy],1,'#ce874a');
 if(!hydrolysis) {
  if(q<=.55){out+=bond([cx,y],[500,lerp(200,275,q)])+bond([ox,oy],[ox,145]);nodes+=atom(500,lerp(200,275,q),'OH','#b85364',19)+atom(ox,145,'H','#7199b0',15);}
  else nodes+=atom(540,282,'H2O','#759db7',26);
 } else {
  const acidProduct=s.mode==='base'?'ONa':s.mode==='ammonia'?'NH2':'OH';
  if(p>.55){out+=bond([cx,y],[520,270]);nodes+=atom(520,270,acidProduct,s.mode==='ammonia'?'#497cb1':'#b85364',24);}
  else nodes+=T(510,282,s.mode==='ammonia'?'NH3':s.mode==='base'?'NaOH':'H2O',22,'direction="ltr"');
 }
 return out+nodes;
}
function refluxAvailable(type, mode) {
 return type==='organic-esterification'
  || type==='organic-ester-hydrolysis'&&mode!=='ammonia'
  || type==='organic-oxidation-dehydration'&&['reflux','secondary','tertiary'].includes(mode);
}

function oxidizingSolution(s, p) {
 const reacted=p>.45&&s.mode!=='tertiary';
 return s.condition==='correct'?(reacted?'#578764':'#c48035'):(reacted?'#b0c7cc':'#784aa0');
}

function refluxFrame(type, state) {
 const heating=state.active&&(type!=='organic-esterification'||state.amount>0);
 const boiling=heating&&state.progress>.08;
 const cooling=state.cooling;
 const condensing=boiling&&cooling&&state.progress>.16;
 return {heating,boiling,cooling,condensing,time:state.motionTime,
  color:type==='organic-oxidation-dehydration'?oxidizingSolution(state,state.active?state.progress:0):'#bfd6d8'};
}

function esterScene(s,p,hydrolysis=false,trace=false) {
 const showBench=hydrolysis&&refluxAvailable('organic-ester-hydrolysis',s.mode);
 const caption=s.mode==='ammonia'?'إستر وأمونيا؛ تتبع تكوّن الأميد':hydrolysis?'تحلل مائي في وسط حمضي أو قاعدي':'تتبع أكسجين الكحول في وصلة الإستر';
 let out=T(360,25,caption,19);
 if(showBench) out+=`<g transform="translate(4 28) scale(.91)">${refluxApparatus(refluxFrame('organic-ester-hydrolysis',s),p,true)}</g>`;
 else out+=T(164,155,s.mode==='ammonia'?'NH3':'داخل الجزيء',19)+T(164,202,s.mode==='ammonia'?'تتغير المجموعة المرتبطة بالكربونيل':'ألوان الذرات للتمييز',15);
 out+=esterBondModel(s,p,hydrolysis,trace);
 return out+titleStrip(hydrolysis?'غيّر الوسط؛ الحمض والملح والأميد نواتج مختلفة':'ألوان الذرات لتمييز المسار');
}
const condenserPhotoUrl=new URL('../assets/photos/condenser-droplets-cc-by-sa-4.0.jpg',import.meta.url).href;
const condenserPhotoCredit=`<p class="c5-photo-credit">لقطة مقرّبة لقطرات التكاثف على مكثف زجاجي. يوضّح الرسم المتحرك عودة القطرات إلى الدورق. تصوير <a href="https://commons.wikimedia.org/wiki/File:Condenser-droplets.jpg">Vulpes-bengalensis (Wikimedia Commons)</a>، بترخيص <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>`;

function condenserPhotoDrops(time) {
 const trails=[
  {x:495,y:84,travel:185,period:2.9,offset:.1,r:3.1},
  {x:518,y:101,travel:173,period:3.8,offset:.58,r:2.5},
  {x:538,y:128,travel:141,period:3.3,offset:.24,r:2.7},
 ];
 return trails.map(({x,y,travel,period,offset,r},i)=>{
  const phase=(time/period+offset)%1;
  const fall=phase**1.37;
  const centerX=x+Math.sin(fall*Math.PI+i)*1.5;
  const centerY=y+travel*fall;
  const opacity=Math.min(1,phase*9,(1-phase)*12);
  return `<g class="c5-photo-drop" transform="translate(${centerX.toFixed(2)} ${centerY.toFixed(2)})" opacity="${opacity.toFixed(2)}">
   <ellipse rx="${r}" ry="${(r*(1.1+fall*.7)).toFixed(2)}" fill="#dae8eb" fill-opacity=".32" stroke="#2f454d" stroke-opacity=".57" stroke-width=".65"/>
   <path d="M-1 0 Q-1 -2 .8 -2" stroke="#fff" stroke-opacity=".86" stroke-width=".85" fill="none" stroke-linecap="round"/>
  </g>`;
 }).join('');
}

function refluxApparatus(frame,p,compact=false) {
 const {heating, cooling, boiling, condensing, color} = frame;
 const coolantIn=[[316,163],[265,163],[240,141],[215,141],[208,128]];
 const coolantOut=[[156,72],[143,65],[121,65],[98,48],[72,48]];
 let out=`<ellipse cx="167" cy="341" rx="121" ry="7" fill="#263748" opacity=".2"/>
  <path d="M44,321H91L113,333H27Z" fill="url(#c5-metal)" stroke="#4d626c" stroke-width="2"/>
  <path d="M53,320V72" stroke="url(#c5-metal)" stroke-width="8" stroke-linecap="round"/>
  <path d="M53 102 H154" stroke="url(#c5-metal)" stroke-width="6" stroke-linecap="round"/>
  <rect x="44" y="95" width="19" height="15" rx="4" fill="#4d626c"/><circle cx="53" cy="102" r="3" fill="#ccd8d9"/>
  <rect x="96" y="304" width="162" height="31" rx="6" fill="#566875"/>
  <rect x="101" y="305" width="152" height="7" rx="3" fill="url(#c5-metal)"/>
  <rect x="111" y="315" width="56" height="13" rx="2" fill="#293748"/>
  <circle cx="120" cy="321.5" r="2.5" fill="${heating?'#ffc180':'#7d909a'}"/>
  <circle cx="235" cy="320" r="8.5" fill="url(#c5-metal)" stroke="#364a51" stroke-width="1.5"/>
  <path d="M235 314v5" stroke="#263748" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M109 256v40q0 7 9 7h126q9 0 9-7v-40" fill="url(#c5-glass)" stroke="#7e99a6" stroke-width="2.5"/>
  <ellipse cx="181" cy="256" rx="72" ry="8" fill="url(#c5-glass)" stroke="#7794a4" stroke-width="2"/>
  <path d="M115 269q66 13 132 0v26q0 5-6 5H121q-6 0-6-5Z" fill="#8dc1d7" fill-opacity=".35"/>
  <path d="M115 269q66 13 132 0" fill="none" stroke="#d4f0f4" stroke-width="1.5"/>`;
 out+=flask(181,201,color,.56);
 out+=`<path d="M115 269q66 13 132 0v26q0 5-6 5H121q-6 0-6-5Z" fill="#a9cbd8" fill-opacity=".19"/>
  <path d="M132 283v9m6-7v10m6-10v6" stroke="#e4f5fa" stroke-width="1.4" stroke-linecap="round"/>`;
 out+=glassPipe('M72 48H98L121 65H143L156 72 M215 141H240L265 163H316');
 out+=`<path d="M167 48H195V61Q210 65 210 77V127Q210 139 194 145V154H168V145Q152 139 152 127V77Q152 65 167 61Z" fill="url(#c5-glass)" stroke="#628795" stroke-width="2"/>
  <path d="M155 78q0-12 15-15h22q15 3 15 15v48q0 13-15 16h-22q-15-3-15-16Z" fill="#85b7cf" fill-opacity="${cooling?.32:.07}"/>
  <path d="M174 53V198m15-145V198" fill="none" stroke="#e2faff" stroke-opacity=".78" stroke-width="2"/>
  <ellipse cx="181" cy="48" rx="14" ry="3" fill="url(#c5-glass)" stroke="#7597a5" stroke-width="1.5"/>
  <path d="M158 80v44q0 9 6 12 M206 80v45" stroke="#fff" stroke-opacity=".61" stroke-width="2" fill="none"/>
  <rect x="145" y="97" width="13" height="12" rx="4" fill="#647681" stroke="#3f5762"/>
  <path d="M210 105h48l48-30h61" stroke="#7c91a1" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>
  <circle cx="210" cy="105" r="3" fill="#7c91a1"/>`;
 if(cooling) {
  out+=stream(coolantIn,p||.001,'#529ac2',5,true);
  out+=stream([[205,132],[203,110],[196,91],[158,72]],p||.001,'#7ccae7',4,true);
  out+=stream(coolantOut,p||.001,'#529ac2',4,true);
 }
 if(boiling) {
  out+=bubbles(160,271,41,28,p,'#e8f5ff',7,true);
  out+=stream([[183,236],[183,151],[183,cooling?76:53]],p,'#cadbe1',4,true);
 }
 if(condensing) {
  out+='<g class="c5-returning-drops">'+drop(181,81,p,'#c7e4ee',true,192)+drop(184,113,p+.37,'#c7e4ee',true,160)+'</g>';
 }
 return out+T(104,34,'خروج ماء التبريد',compact?12:14)+T(285,184,'دخول ماء التبريد',compact?12:14)
  +T(181,360,'دورق داخل حمام مائي',16);
}

function esterificationPhotoScene(s,p) {
 const frame=refluxFrame('organic-esterification',s);
 const photo=`<defs><clipPath id="c5-condenser-photo"><rect x="382" y="42" width="264" height="264" rx="13"/></clipPath></defs>
  <g clip-path="url(#c5-condenser-photo)">
   <image href="${h(condenserPhotoUrl)}" x="382" y="42" width="264" height="264">
    <title>تكاثف على المكثف الزجاجي، تصوير Vulpes-bengalensis</title>
   </image>
   ${frame.condensing?condenserPhotoDrops(motionFrame.clock):''}
  </g>
  <rect x="382" y="42" width="264" height="264" rx="13" fill="none" stroke="#7c91a1" stroke-width="1.5"/>`;
 return refluxApparatus(frame,p)+photo+T(514,332,'تكاثف البخار داخل المكثف',17)
  +T(514,359,frame.condensing?'القطرات تهبط نحو الدورق':'لقطة مقرّبة من مكثف زجاجي',14)
  +esterificationMolecules(s,p);
}
function esterificationMolecules(s,p) {
 const conclusion=p>.55?'وصلة الإستر والماء؛ مقدار الاتزان غير محسوب':'تتبّع أكسجين الكحول أثناء تكوّن وصلة الإستر';
 return box(34,385,652,242,'var(--c5-panel)')
  +T(360,416,'تتبّع الروابط داخل الجزيئات',18)
  +`<g transform="translate(-17 352) scale(.77)">${esterBondModel(s,p,false,true)}</g>`
  +T(360,611,conclusion,15);
}
function saponificationScene(s,p) {
 const water=s.mode==='water',salt=s.mode==='potassium'?'K':'Na',frame=saponificationFrameFromState(s),extent=frame.moleculeProgress;
 let out=T(360,30,'جزيء ممثل من الجزء المتفاعل؛ وكمية الدهن الباقية',19);
 out+=`<g data-saponification-state data-reacted="${frame.reacted.toFixed(6)}" data-remaining-fat="${frame.remainingFat.toFixed(6)}" data-soap="${frame.soap.toFixed(6)}"><path d="M525 100V285Q525 299 539 299H631Q645 299 645 285V100" fill="var(--c5-glass)" stroke="#8296a6" stroke-width="3"/>`+box(530,210,110,82,'#a8ccd7','fill-opacity=".4"');
 if(frame.remainingFat>0)out+=box(530,210-52*frame.remainingFraction,110,52*frame.remainingFraction,'#d4bc62',`data-fat-layer data-remaining-moles="${frame.remainingFat.toFixed(6)}" fill-opacity=".8" stroke="#aa8b3c" stroke-width="1.2"`);
 out+=T(585,89,'باقي الدهن',14)+T(585,321,`${number(frame.remainingFat)} mol`,16,'direction="ltr"')+'</g>'+heat(585,334,s.active,p);
 const baseX=155,glycolY=[115,185,255];
 out+=line(baseX,glycolY[0],baseX,glycolY[2]);
 glycolY.forEach((y,i)=>{
  const cut=extent>(i+1)/3-.01,head=lerp(250,335,cut?Math.min(1,(extent-i/3)*3):0),tailx=head+38;
  out+=atom(baseX,y,i===1?'CH':'CH2','#674d8c',18);
  if(!cut)out+=bond([baseX,y],[head,y]);else out+=bond([baseX,y],[210,y])+atom(210,y,'OH','#b85364',16);
  out+=atom(head,y,cut?(water?'COOH':`COO${salt}`):'OOC','#b85364',25);
  out+=`<polyline points="${tailx},${y} ${tailx+26},${y-11} ${tailx+52},${y} ${tailx+78},${y-11} ${tailx+104},${y}" fill="none" stroke="#806b40" stroke-width="5"/>`;
  if(cut)out+=T(tailx+117,y+6,`R${i+1}`,17,'direction="ltr"');
 });
 if(!water&&frame.soap>0&&extent>.6){const cx=585,cy=251;out+=circle(cx,cy,12,'#c2a149','fill-opacity=".7"');for(let i=0;i<10;i++){const a=i*Math.PI/5;out+=line(cx+Math.cos(a)*12,cy+Math.sin(a)*12,cx+Math.cos(a)*21,cy+Math.sin(a)*21,'style="stroke:#9c8552"')+circle(cx+Math.cos(a)*25,cy+Math.sin(a)*25,3,'#6e94b0');}out+=T(585,282,'تجمع صابوني رمزي',11);}
 if(s.active)out+=bubbles(535,288,20,60,p);
 return out+titleStrip(water?'النواتج أحماض حرة وجليسرول':'الصابون أملاح السلاسل؛ الجليسرول يرجع إلى 3OH');
}
function ethyneFlameScene(s,p) {
 const limited=s.mode==='limited';let out=T(360,32,limited?'أكسجين محدود: لهب مدخن':'وفرة O2: شعلة أوكسي أستيلين',22);
 out+=box(60,192,120,105,'#7e8a94')+box(60,155,120,32,'#7e8a94')+T(120,250,'C2H2',22,'direction="ltr"')+`<path d="M181,220 H315 V175" fill="none" stroke="currentColor" stroke-width="7"/>`;
 out+=box(220,270,125,42,'#7291a5')+T(280,298,limited?'O2 قليل':'O2 كافٍ',18)+line(284,270,315,205);
 if(s.active){out+=`<path d="M300,175 Q288,130 332,92 Q384,112 440,90 Q404,137 321,184 Z" fill="${limited?'#e8b04b':'#8cc7ed'}"/><path d="M311,172 Q332,130 377,127 Q355,155 319,180 Z" fill="#e6f5ff"/>`;if(limited)for(let i=0;i<18;i++){const q=(p*2+i/18)%1;out+=circle(417+(i*17)%155,100-q*58,2+i%3,'#38323d',`opacity="${.35+.6*q}"`);}}
 out+=T(535,240,limited?'سناج كربوني ظاهر':'CO2 + H2O',22,'direction="rtl"');
 return out+titleStrip('الرسم لا يحدد درجة حرارة أو تركيب مزيج غير كامل عدديًا');
}
function industrialEthyneScene(s,p) {
 let out=T(360,30,'2CH4 → C2H2 + 3H2 ؛ تسخين ثم تبريد سريع',21,'direction="ltr"');
 out+=box(65,100,235,180,'#ae7457','fill-opacity=".17" stroke="#a66b4e" stroke-width="3"')+heat(185,306,s.active,p)+T(183,148,'فرن 1500°C',21)+T(183,226,'CH4 يدخل',21);
 out+=`<path d="M300,185 H620" stroke="currentColor" stroke-width="5" fill="none"/>`+box(367,126,136,124,'#9cc8d9','fill-opacity=".4" stroke="currentColor" stroke-width="2"')+line(390,125,390,94)+line(480,250,480,280)+T(435,100,'تبريد سريع',19)+stream([[80,185],[620,185]],p)+T(596,304,'C2H2 + 3H2',21,'direction="ltr"');
 return out+titleStrip('التبريد جزء من المسار؛ الجهاز لا يعطي أزمنة أو معدلات فعلية');
}
function dacronScene(s,p) {
 if(s.mode!=='dacron') {
  const hydro=s.mode==='hydrolysis',q=hydro?1-p:p,asp=s.mode==='aspirin'||hydro;
  const attach={1:!asp&&q>.55?'COOCH3':'COOH',2:asp&&q>.55?'OCOCH3':'OH'};
  let out=ring(350,205,75,{attachments:attach,highlight:[asp?2:1]})+T(360,30,hydro?'تحلل الأسبرين: عودة OH الفينولية':asp?'أسترة OH الفينولية: أسبرين':'أسترة COOH: ساليسيلات الميثيل',20);
  out+=T(115,140,asp?'CH3COOH':'CH3OH',20,'direction="ltr"')+arrow(155,190,'الموقع المضيء');
  if(s.active)out+=atom(lerp(130,270,p),lerp(145,110,p),asp?'COCH3':'CH3','#bc8157',24);
  if(q>.55)out+=T(590,260,hydro?'CH3COOH':'H2O',20,'direction="ltr"');
  return out+titleStrip(asp?'تبقى COOH حرة؛ الموقع المتحول هو OH على الحلقة':'تبقى OH الفينولية حرة؛ الموقع المتحول هو COOH');
 }
 let out=T(360,28,'مقطع من الداكرون: ثنائيا الوظيفة يتصلان في اتجاهين',20);
 const y=lerp(145,200,p),gy=lerp(278,200,p);
 const ar=(cx)=>{const pts=[[cx-32,y],[cx-16,y-28],[cx+16,y-28],[cx+32,y],[cx+16,y+28],[cx-16,y+28]];return pts.map((a,i)=>bond(a,pts[(i+1)%6])).join('')+circle(cx,y,18,'transparent','stroke="#a37bcf" stroke-width="3"');};
 out+=ar(135)+ar(585)+bond([103,y],[45,y])+T(45,y+6,'HOOC',17,'direction="ltr"')+bond([167,y],[225,y])+atom(225,y,'C','#674d8c',16)+bond([225,y],[225,y-70],2)+atom(225,y-70,'O','#b85364',16);
 out+=bond([553,y],[495,y])+atom(495,y,'C','#674d8c',16)+bond([495,y],[495,y-70],2)+atom(495,y-70,'O','#b85364',16)+bond([617,y],[675,y])+T(675,y+6,'COOH',17,'direction="ltr"');
 out+=graph([[300,gy],[340,gy],[380,gy],[420,gy]],[[0,1],[1,2],[2,3]],['O','CH2','CH2','O'],['#b85364','#674d8c','#674d8c','#b85364']);
 if(p<.45){out+=bond([225,y],[275,y])+atom(275,y,'OH','#b85364',16)+bond([300,gy],[270,gy])+atom(270,gy,'H','#7199b0',12);}else out+=bond([225,y],[300,gy],1,'#ce874a')+T(285,300,'H2O',19,'direction="ltr"');
 if(p<.75){out+=bond([495,y],[445,y])+atom(445,y,'OH','#b85364',16)+bond([420,gy],[450,gy])+atom(450,gy,'H','#7199b0',12);}else out+=bond([420,gy],[495,y],1,'#ce874a')+T(440,300,'H2O',19,'direction="ltr"');
 return out+titleStrip('روابط الإستر تتكون؛ الطرفان COOH يصلحان لاستمرار السلسلة');
}

export function experimentScene(type,s,{moleculesOnly=false}={}) {
 const empty = ['organic-methane','organic-ethyne','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-polyols','organic-acid-reactions','organic-esterification','organic-saponification'].includes(type) && s.amount === 0;
 if(empty) s={...s,active:false};
 motionFrame={clock:Number.isFinite(s.motionTime)?s.motionTime:0,active:s.active,progress:s.progress};
 const p=s.active?s.progress:0;let body='';
 const distilMobile=type==='organic-oxidation-dehydration'&&s.mode==='distil'&&globalThis.matchMedia?.('(max-width: 700px)').matches;
 let viewBox=distilMobile?'0 0 360 650':`0 0 720 ${type==='organic-oxidation-dehydration'?650:type==='organic-esterification'?640:390}`;
 if(moleculesOnly&&type==='organic-esterification'){
  viewBox='0 377 720 261';
  body=esterificationMolecules(s,p);
 } else if(moleculesOnly&&type==='organic-oxidation-dehydration'){
  viewBox='0 400 720 247';
  body=oxidationBondScene(s,p);
 } else if(moleculesOnly&&type==='organic-ester-hydrolysis'){
  viewBox='285 85 428 227';
  body=esterBondModel(s,p,true);
 } else if(type==='organic-origin')body=originScene(s,p);
 else if(type==='organic-isomers')body=isomerScene(s,p);
 else if(type==='organic-element-test')body=elementScene(s,p);
 else if(type==='organic-alkane-builder')body=alkaneScene(s,p);
 else if(type==='organic-methane')body=s.mode==='combust'?combustionScene(s,p):gasScene(type,s,p);
 else if(type==='organic-substitution')body=substitutionScene(s,p);
 else if(type==='organic-ethene')body=gasScene(type,s,p);
 else if(type==='organic-addition')body=additionScene(s,p);
 else if(type==='organic-addition-polymer')body=polymerScene(s,p);
 else if(type==='organic-ethyne')body=s.mode==='prepare'?gasScene(type,s,p):s.mode==='industrial'?industrialEthyneScene(s,p):['combustion','limited'].includes(s.mode)?ethyneFlameScene(s,p):additionScene(s,p,true);
 else if(type==='organic-cycloalkane')body=cycloScene(s,p);
 else if(type==='organic-benzene-preparation')body=benzenePreparationScene(s,p);
 else if(type==='organic-aromatic-positions')body=positionsScene(s,p);
 else if(type==='organic-benzene-reactions')body=benzeneReactionScene(s,p);
 else if(type==='organic-functional-groups')body=functionalScene(s,p);
 else if(type==='organic-alcohol-preparation')body=fermenterScene(s,p);
 else if(type==='organic-alcohol-hydroxyl')body=sodiumScene(s,p);
 else if(type==='organic-oxidation-dehydration')body=distilMobile?distillationMobileScene(s,p):oxidationScene(s,p)+oxidationBondScene(s,p);
 else if(type==='organic-polyols')body=polyolScene(s,p);
 else if(type==='organic-phenol-acidity')body=phenolPairScene(s,p);
 else if(type==='organic-phenol-detection')body=phenolDetectionScene(s,p);
 else if(type==='organic-acid-structure')body=functionalScene(s,p,'acids');
 else if(type==='organic-acid-reactions')body=acidScene(s,p);
 else if(type==='organic-life-acids')body=functionalScene(s,p,'life');
 else if(type==='organic-esterification')body=esterificationPhotoScene(s,p);
 else if(type==='organic-ester-hydrolysis')body=esterScene(s,p,true);
 else if(type==='organic-saponification')body=saponificationScene(s,p);
 else if(type==='organic-dacron-salicylate')body=dacronScene(s,p);
 else throw new RangeError(`معمل عضوي غير معروف: ${type}`);
 body='<defs><clipPath id="c5-collector"><path d="M553,290V125q0,-5 5,-5h59q5,0 5,5v165Z"/></clipPath></defs>'+body;
 return `<svg viewBox="${viewBox}" role="img" aria-label="${h(labelFor(type,s.mode))}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="c5-glass" x1="0" x2="1"><stop stop-color="#51849e" stop-opacity=".22"/><stop offset=".07" stop-color="#ebfaff" stop-opacity=".74"/><stop offset=".13" stop-color="white" stop-opacity=".12"/><stop offset=".38" stop-color="#a8cada" stop-opacity=".07"/><stop offset=".78" stop-color="#b3d2e0" stop-opacity=".15"/><stop offset=".94" stop-color="#497991" stop-opacity=".35"/><stop offset="1" stop-color="#effbff" stop-opacity=".67"/></linearGradient><linearGradient id="c5-metal"><stop stop-color="#465d6c"/><stop offset=".17" stop-color="#8499a7"/><stop offset=".31" stop-color="#e2e8ec"/><stop offset=".43" stop-color="#a8b5bf"/><stop offset=".72" stop-color="#6c7f8e"/><stop offset=".93" stop-color="#c2ced7"/><stop offset="1" stop-color="#435a6b"/></linearGradient><radialGradient id="c5-sphere" cx=".29" cy=".21" r=".83"><stop stop-color="white" stop-opacity=".8"/><stop offset=".17" stop-color="white" stop-opacity=".2"/><stop offset=".44" stop-color="white" stop-opacity="0"/><stop offset=".8" stop-color="#0c152c" stop-opacity=".25"/><stop offset="1" stop-color="#071422" stop-opacity=".65"/></radialGradient><linearGradient id="c5-flame" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#3578cf"/><stop offset=".42" stop-color="#77d0f8" stop-opacity=".92"/><stop offset="1" stop-color="#b2d8ee" stop-opacity=".12"/></linearGradient><marker id="c5-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs>${body}</svg>`;
}
const choose=(id,key,title,opts,value)=>`<div class="control-field"><label for="${id}-${key}">${h(title)}</label><select id="${id}-${key}" data-field="${key}">${opts.map(([v,t])=>`<option value="${h(v)}" ${String(value)===String(v)?'selected':''}>${h(plainChem(t))}</option>`).join('')}</select></div>`;
const range=(id,key,title,min,max,step,value)=>`<div class="control-field"><label for="${id}-${key}">${h(title)}: <output>${h(value)}</output></label><input id="${id}-${key}" data-field="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
function controlsFor(type,s,id) {
 let out=choose(id,'mode','المادة أو مسار التجربة',experimentOptions[type],s.mode);
 if(type==='organic-alkane-builder')out+=range(id,'n','عدد ذرات C',4,10,1,s.n);
 if(type==='organic-cycloalkane')out+=range(id,'n','عدد ذرات الحلقة',3,6,1,s.n);
 if(type==='organic-addition-polymer')out+=range(id,'n','عدد وحدات العرض الرمزي',3,6,1,s.n);
 if(type==='organic-substitution'&&s.mode==='chlorine')out+=choose(id,'stage','عدد ذرات H المراد إحلالها',[[1,'1'],[2,'2'],[3,'3'],[4,'4']],s.stage)+choose(id,'condition','شرط بدء التفاعل',[['correct','UV مفعل'],['absent','دون UV أو تسخين بدء']],s.condition);
 if(type==='organic-ethene')out+=choose(id,'condition','شرط التسخين',[['correct','180°C: مسار الإيثين'],['wrong','140°C: لا إيثين بهذا المسار']],s.condition);
 if(type==='organic-ethyne'&&['hydrogen','bromine','hbr'].includes(s.mode))out+=choose(id,'stage','عدد جرعات المتفاعل لكل مول',[[1,'1 mol: أول إضافة'],[2,'2 mol: الإضافة الكاملة']],Math.min(s.stage,2));
 if(type==='organic-ethyne'&&s.mode==='prepare')out+=range(id,'waterRatio','مول H2O لكل مول CaC2',0,4,.1,s.waterRatio??2);
 if(type==='organic-aromatic-positions')out+=choose(id,'position','موضع البديل التالي',[[2,'2: أرثو'],[3,'3: ميتا'],[4,'4: بارا'],[5,'5: ميتا'],[6,'6: أرثو']],s.position);
 if(type==='organic-oxidation-dehydration'&&!['ether','ethene'].includes(s.mode))out+=choose(id,'condition','المؤكسد المحمض',[['correct','ثنائي كرومات: برتقالي→أخضر'],['permanganate','برمنجنات: زوال البنفسجي']],s.condition);
 if(['organic-methane','organic-ethyne','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-polyols','organic-acid-reactions','organic-esterification','organic-saponification'].includes(type))out+=range(id,'amount',type==='organic-esterification'?'مولات الحمض (الكحول ثابت 0.3mol)':'مولات مادة البداية في الحساب النظري',0,1,.05,s.amount);
 if(type==='organic-saponification'&&s.mode!=='water')out+=range(id,'alkali','مولات القلوي المتاحة',0,3,.05,s.alkali);
 if(refluxAvailable(type,s.mode)||type==='organic-oxidation-dehydration'&&s.mode==='distil'){
  out+=`<label class="c5-cooling"><input type="checkbox" data-field="cooling" ${s.cooling?'checked':''}> تشغيل ماء التبريد</label>`;
 }
 return out;
}
export function mountLab(host,lesson) {
 const type=lesson.lab.type;if(!experimentOptions[type])throw new RangeError(`نوع غير مدعوم: ${type}`);
 if(!document.querySelector('link[data-chapter5-style]')) {const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./chapter5.css',import.meta.url).href;link.dataset.chapter5Style='';document.head.append(link);}
 const abort=new AbortController(),media=matchMedia('(prefers-reduced-motion: reduce)');let alive=true,raf=0,last=0,paused=true,state=initialState(type),readoutBucket=-1;
 const id=`c5-${lesson.id}`;host.classList.add('c5-lab');
 host.innerHTML=`<div class="lab-toolbar"><button type="button" class="primary" data-act="run">نفّذ التجربة</button><button type="button" class="secondary" data-act="pause" aria-pressed="true">تشغيل الحركة</button><button type="button" class="secondary" data-act="step">خطوة واحدة</button><button type="button" class="secondary" data-act="reset">إعادة الضبط</button><button type="button" class="secondary" data-act="record">سجّل الحالة</button></div><div class="lab-controls c5-controls"></div><p class="c5-instructions">اختر المسار ثم نفّذه. مساحة الجهاز: مسافة للإيقاف والتشغيل، سهم يمين لخطوة، R للإعادة. جميع الأزرار تعمل باللمس ولوحة المفاتيح.</p><div class="lab-viewport c5-viewport" tabindex="0" role="region" aria-label="${h(lesson.lab.title)}"><div class="lab-scene"></div></div><p class="c5-progress" role="status" aria-live="polite"></p><div class="readings c5-readings"></div><p class="lab-note">الزمن وعدد الجسيمات والحركة مبطأة ورمزية؛ لا تمثل سرعة أو مردودًا أو قياسات تجريبية. ألوان نماذج الذرات للتمييز، أما ألوان الكواشف والرواسب فبحسب الملاحظات الموثقة. هذا جهاز تعليمي افتراضي وليس تعليمات لإجراء التفاعلات منزليًا.</p><div data-c5-notebook></div>`;
 const controls=host.querySelector('.c5-controls'),scene=host.querySelector('.lab-scene'),readings=host.querySelector('.readings'),status=host.querySelector('.c5-progress'),viewport=host.querySelector('.c5-viewport');
 if(type==='organic-esterification'){
  viewport.insertAdjacentHTML('afterend',condenserPhotoCredit);
 }
 const notebook=createNotebook(host.querySelector('[data-c5-notebook]'),lesson.id);
 let refluxBench=null, refluxLoad=null, refluxStage=null, refluxUnavailable=false;
 let methaneBench=null, methaneLoad=null, methaneStage=null, methaneUnavailable=false;
 let elementBench=null, elementLoad=null, elementStage=null, elementUnavailable=false;
 let ethyneBench=null, ethyneLoad=null, ethyneStage=null, ethyneUnavailable=false;
 let distillationBench=null, distillationLoad=null, distillationStage=null, distillationUnavailable=false;
 const photoMarkup=type==='organic-esterification'?'<figure class="c5-reflux-photo"><img src="'+h(condenserPhotoUrl)+'" alt="لقطة مقرّبة لقطرات التكاثف داخل مكثف زجاجي" loading="lazy"><figcaption>قطرات حقيقية داخل مكثف زجاجي</figcaption></figure>':'';
 function dropRefluxBench(){
  refluxBench?.dispose();refluxBench=null;refluxStage=null;
 }
 function dropMethaneBench(){
  methaneBench?.dispose();methaneBench=null;methaneStage=null;
 }
 function dropElementBench(){
  elementBench?.dispose();elementBench=null;elementStage=null;
 }
 function dropEthyneBench(){
  ethyneBench?.dispose();ethyneBench=null;ethyneStage=null;
 }
 function dropDistillationBench(){
  distillationBench?.dispose();distillationBench=null;distillationStage=null;
 }
 const methaneFrame=()=>({active:state.active&&state.amount>0,progress:state.active&&state.amount>0?state.progress:0,amount:state.amount,time:state.motionTime});
 const ethyneFrame=()=>ethyneFrameFromState(state);
 const elementFrame=()=>({active:state.active,progress:state.active?state.progress:0,time:state.motionTime,mode:state.mode});
 async function makeElementBench(){
  try {
   const {mountElementTestBench}=await import('./chapter5.element-test.js');
   if(!alive||type!=='organic-element-test'||elementUnavailable)return;
   const stage=document.createElement('div');stage.className='c5-element-stage';
   stage.innerHTML='<canvas class="c5-element-canvas" role="img" aria-label="قطار كشف ثلاثي الأبعاد: أنبوبة احتراق بها عينة وأكسيد نحاس تسخن، ثم أنبوبة كبريتات نحاس لامائية، ثم دورق ماء الجير؛ تتغير الكواشف مع مرور نواتج الاحتراق"></canvas><div class="c5-methane-labels" aria-label="أجزاء الجهاز"><span>أنبوبة احتراق وعينة جافة</span><span>أكسيد نحاس وتسخين</span><span>كبريتات نحاس لامائية</span><span>دورق ماء الجير</span></div><p class="c5-element-note">تغيّر لون الكاشف والتعكر وفق الدليل النوعي في الكتاب؛ حركة الغاز والجسيمات تمثيلية وليست قياسًا أو تعليمات لإجراء تجربة حقيقية.</p>';
   const canvas=stage.querySelector('canvas');
   const mounted=mountElementTestBench(canvas);
   if(!mounted){elementUnavailable=true;return;}
   canvas.addEventListener('element-test-render-unavailable',()=>{
    elementUnavailable=true;dropElementBench();
    if(alive&&type==='organic-element-test')scene.innerHTML=experimentScene(type,state);
   },{once:true});
   scene.replaceChildren(stage);elementStage=stage;elementBench=mounted;
   elementBench.render(elementFrame());
  } catch(error) {
   elementUnavailable=true;
   if(elementStage){dropElementBench();scene.innerHTML=experimentScene(type,state);}
   console.warn('تعذر عرض قطار الكشف المجسم؛ عُرض الرسم التفاعلي البديل.',error);
  } finally {elementLoad=null;}
 }
 async function makeMethaneBench(){
  try {
   const {mountMethaneBench}=await import('./chapter5.methane.js');
   if(!alive||type!=='organic-methane'||state.mode!=='prepare'||methaneUnavailable)return;
   const stage=document.createElement('div');stage.className='c5-methane-stage';
   stage.innerHTML='<canvas class="c5-methane-canvas" role="img" aria-label="منضدة مجسمة لتقطير جاف لخليط أسيتات الصوديوم والجير الصودي، وأنبوب توصيل وحوض ماء وأنبوبة غاز مقلوبة يتغير سطح الماء فيها تمثيليًا"></canvas><div class="c5-methane-labels" aria-label="أجزاء المنضدة"><span>أنبوب تسخين وخليط صلب</span><span>مسار توصيل الغاز</span><span>حوض ماء</span><span>جامع غاز مقلوب</span></div><p class="c5-methane-note">الفقاعات وارتفاع سطح الماء وحركة اللهب رمزية؛ لا تمثل حجمًا بالملليلتر أو سرعة أو مردودًا.</p>';
   const canvas=stage.querySelector('canvas');
   const mounted=mountMethaneBench(canvas);
   if(!mounted){methaneUnavailable=true;return;}
   canvas.addEventListener('methane-render-unavailable',()=>{
    methaneUnavailable=true;dropMethaneBench();
    if(alive&&type==='organic-methane'&&state.mode==='prepare')scene.innerHTML=experimentScene(type,state);
   },{once:true});
   scene.replaceChildren(stage);methaneStage=stage;methaneBench=mounted;
   methaneBench.render(methaneFrame());
  } catch(error) {
   methaneUnavailable=true;
   if(methaneStage){dropMethaneBench();scene.innerHTML=experimentScene(type,state);}
   console.warn('تعذر عرض منضدة الميثان المجسمة؛ عُرض الرسم التفاعلي البديل.',error);
  } finally {methaneLoad=null;}
 }
 async function makeEthyneBench(){
  try {
   const {mountEthyneBench}=await import('./chapter5.ethyne.js');
   if(!alive||type!=='organic-ethyne'||state.mode!=='prepare'||ethyneUnavailable)return;
   const stage=document.createElement('div');stage.className='c5-ethyne-stage';
   stage.innerHTML='<canvas class="c5-ethyne-canvas" role="img" aria-label="جهاز ثلاثي الأبعاد لتحضير الإيثاين: قمع تنقيط ماء على دورق كربيد كالسيوم، وخط غاز يمر بغاسلة كبريتات نحاس محمضة، ثم جامع مقلوب فوق الماء؛ تتحرك قطرات الماء وفق خطوات العرض ويهبط سطح الماء رمزيًا مع جمع الغاز"></canvas><div class="c5-ethyne-labels" aria-label="أجزاء المنضدة"><span>قمع تنقيط الماء</span><span>دورق CaC₂؛ تتغير بقاياه وفق النسبة</span><span>غاسلة CuSO₄ المحمّضة لتنقية الغاز</span><span>جامع الإيثاين فوق الماء</span></div><p class="c5-ethyne-note">تحكم في نسبة الماء إلى CaC₂ لملاحظة المتفاعل المحدد والفائض من المعادلة. حركة الغاز وإزاحة الماء رمزية، ولا تمثل حجمًا أو سرعة أو مردودًا تجريبيًا.</p>';
   const canvas=stage.querySelector('canvas');
   const mounted=mountEthyneBench(canvas);
   if(!mounted){ethyneUnavailable=true;return;}
   canvas.addEventListener('ethyne-render-unavailable',()=>{
    ethyneUnavailable=true;dropEthyneBench();
    if(alive&&type==='organic-ethyne'&&state.mode==='prepare')scene.innerHTML=experimentScene(type,state);
   },{once:true});
   scene.replaceChildren(stage);ethyneStage=stage;ethyneBench=mounted;
   ethyneBench.render(ethyneFrame());
  } catch(error) {
   ethyneUnavailable=true;
   if(ethyneStage){dropEthyneBench();scene.innerHTML=experimentScene(type,state);}
   console.warn('تعذر عرض منضدة الإيثاين المجسّمة؛ عُرض الرسم التفاعلي البديل.',error);
  } finally {ethyneLoad=null;}
 }
 async function makeDistillationBench(){
  try {
   const {mountDistillationBench}=await import('./chapter5.distillation.js');
   if(!alive||type!=='organic-oxidation-dehydration'||state.mode!=='distil'||distillationUnavailable)return;
   const stage=document.createElement('div');stage.className='c5-distillation-stage';
   stage.innerHTML='<canvas class="c5-distillation-canvas" role="img" aria-label="جهاز تقطير مجسم: دورق أكسدة إيثانول في حمام مائي، ومسار بخار متصل بمكثف مائل له ماء تبريد مستقل، ثم قطرات إيثانال في دورق استقبال"></canvas><div class="c5-distillation-details"><div class="c5-ethyne-labels"><span>دورق الأكسدة داخل حمام مائي</span><span>بخار الإيثانال يسير إلى المكثف</span><span>ماء التبريد يدخل من الطرف الأسفل ويخرج من الأعلى</span><span>وعاء مستقل يستقبل القطرات</span></div><p class="c5-distillation-note">يفصل التقطير الإيثانال عن مزيج الأكسدة. ارتفاع السائل وحركة البخار والقطرات رمزية، ولا تمثل سرعة أو حجمًا أو مردودًا مقيسًا.</p></div><div class="c5-distillation-model"></div>';
   const mounted=mountDistillationBench(stage.querySelector('canvas'),()=>{
    distillationUnavailable=true;dropDistillationBench();
    if(alive&&type==='organic-oxidation-dehydration'&&state.mode==='distil')scene.innerHTML=experimentScene(type,state);
   });
   if(!mounted){distillationUnavailable=true;return;}
   scene.replaceChildren(stage);distillationStage=stage;distillationBench=mounted;
   distillationBench.render(state);
   stage.querySelector('.c5-distillation-model').innerHTML=experimentScene(type,state,{moleculesOnly:true});
  } catch(error) {
   distillationUnavailable=true;dropDistillationBench();
   if(alive&&type==='organic-oxidation-dehydration'&&state.mode==='distil')scene.innerHTML=experimentScene(type,state);
   console.warn('تعذر عرض جهاز التقطير المجسم؛ عُرض الرسم التفاعلي البديل.',error);
  } finally {distillationLoad=null;}
 }
 async function makeRefluxBench(){
  try {
   const {mountRefluxBench}=await import('./chapter5.reflux.js');
   if(!alive||!refluxAvailable(type,state.mode)||refluxUnavailable)return;
   const stage=document.createElement('div');stage.className='c5-reflux-stage';
   stage.innerHTML='<canvas class="c5-reflux-canvas" role="img" aria-label="جهاز ارتجاع مجسم: دورق وحمام مائي ومكثف ماء، يوضح صعود البخار وعودة القطرات"></canvas>'+photoMarkup+'<div class="c5-reflux-model"></div>';
   const canvas=stage.querySelector('canvas');
   const mounted=mountRefluxBench(canvas);
   if(!mounted){refluxUnavailable=true;return;}
   scene.replaceChildren(stage);refluxStage=stage;refluxBench=mounted;
   refluxBench.render(refluxFrame(type,state));
   stage.querySelector('.c5-reflux-model').innerHTML=experimentScene(type,state,{moleculesOnly:true});
  } catch(error) {
   refluxUnavailable=true;
   if(refluxStage){dropRefluxBench();scene.innerHTML=experimentScene(type,state);}
   console.warn('تعذر عرض جهاز الارتجاع المجسم؛ عُرض الرسم التفاعلي البديل.',error);
  } finally {refluxLoad=null;}
 }
 function drawScene(){
  if(type==='organic-element-test'&&!elementUnavailable){
   if(elementBench){
    if(!elementBench.render(elementFrame())){
     elementUnavailable=true;dropElementBench();scene.innerHTML=experimentScene(type,state);
    }
   } else {
    scene.innerHTML=experimentScene(type,state);
    if(!elementLoad)elementLoad=makeElementBench();
   }
   return;
  }
  dropElementBench();
  if(type==='organic-ethyne'&&state.mode==='prepare'&&!ethyneUnavailable){
   dropMethaneBench();dropRefluxBench();
   if(ethyneBench){
    if(!ethyneBench.render(ethyneFrame())){
     ethyneUnavailable=true;dropEthyneBench();scene.innerHTML=experimentScene(type,state);
    }
   } else {
    scene.innerHTML=experimentScene(type,state);
    if(!ethyneLoad)ethyneLoad=makeEthyneBench();
   }
   return;
  }
  dropEthyneBench();
  if(type==='organic-methane'&&state.mode==='prepare'&&!methaneUnavailable){
   dropRefluxBench();
   if(methaneBench){
    if(!methaneBench.render(methaneFrame())){
     methaneUnavailable=true;dropMethaneBench();scene.innerHTML=experimentScene(type,state);
    }
   } else {
    scene.innerHTML=experimentScene(type,state);
    if(!methaneLoad)methaneLoad=makeMethaneBench();
   }
   return;
  }
  dropMethaneBench();
  if(type==='organic-oxidation-dehydration'&&state.mode==='distil'&&!distillationUnavailable){
   dropRefluxBench();
   if(distillationBench){
    if(!distillationBench.render(state)){
     distillationUnavailable=true;dropDistillationBench();scene.innerHTML=experimentScene(type,state);
    } else distillationStage.querySelector('.c5-distillation-model').innerHTML=experimentScene(type,state,{moleculesOnly:true});
   } else {
    scene.innerHTML=experimentScene(type,state);
    if(!distillationLoad)distillationLoad=makeDistillationBench();
   }
   return;
  }
  dropDistillationBench();
  if(refluxAvailable(type,state.mode)&&!refluxUnavailable){
   if(refluxBench){
    refluxBench.render(refluxFrame(type,state));
    refluxStage.querySelector('.c5-reflux-model').innerHTML=experimentScene(type,state,{moleculesOnly:true});
   } else {
    scene.innerHTML=experimentScene(type,state);
    if(!refluxLoad)refluxLoad=makeRefluxBench();
   }
  } else {
   dropRefluxBench();scene.innerHTML=experimentScene(type,state);
  }
 }
 function draw(withReadings=true){if(!alive)return;drawScene();const b=host.querySelector('[data-act=pause]');b.disabled=media.matches;b.textContent=media.matches?'الحركة مخفضة':paused?'تشغيل الحركة':'إيقاف الحركة';b.setAttribute('aria-pressed',String(!paused&&!media.matches));host.dataset.motion=paused?'paused':'running';if(withReadings){const result=experimentReadings(type,state);readings.innerHTML=Object.entries(result).map(([k,v])=>`<div class="reading"><span>${h(k)}</span><strong>${chemHTML(v)}</strong></div>`).join('');status.textContent=result['حالة الجهاز']==='لا مادة بداية للتحول'?'لا مادة بداية؛ اختر كمية ثم نفّذ التجربة.':!state.active?'الجهاز جاهز قبل الفعل.':state.progress>=1?'اكتملت خطوات العرض الرمزية؛ أعد التنفيذ للمقارنة.':paused?'الحركة متوقفة؛ النتيجة محفوظة ويمكن التقدم بخطوة.':'راقب انتقال المادة وتغيرها على الجهاز؛ يمكنك إيقافها وفحصها.';}}
 function stop(){cancelAnimationFrame(raf);raf=0;last=0;}
 function loop(t){if(!alive||paused||!state.active)return;if(!last)last=t;const delta=t-last;if(delta>=40){last=t;state=advanceExperimentFrame(state,delta);const bucket=Math.floor(state.progress*10);draw(bucket!==readoutBucket);readoutBucket=bucket;}raf=requestAnimationFrame(loop);}
 function animate(){stop();if(!paused&&state.active)raf=requestAnimationFrame(loop);}
 function begin(){readoutBucket=-1;state.active=true;state.progress=media.matches?1:0;state.motionTime=0;paused=media.matches;draw();animate();}
 function action(name){
  if(name==='run'){begin();return;}
  if(name==='pause'){if(media.matches)return;if(!state.active){begin();return;}paused=!paused;draw();animate();return;}
  if(name==='step'){stop();paused=true;state.active=true;state.progress=Math.min(1,Math.round((state.progress+.1)*10)/10);state.motionTime+=.3;draw();return;}
  if(name==='reset'){stop();state=initialState(type);paused=true;controls.innerHTML=controlsFor(type,state,id);draw();return;}
  if(name==='record'){notebook.record(`${lesson.title} — ${labelFor(type,state.mode)}`,experimentReadings(type,state));status.textContent='سُجلت الحالة في دفتر هذا الدرس.';return;}

 }
 host.addEventListener('click',event=>{const b=event.target.closest('[data-act]');if(b){action(b.dataset.act);return;}const pos=event.target.closest('[data-position]');if(pos){state.position=Number(pos.dataset.position);state.active=true;state.progress=1;stop();paused=true;controls.innerHTML=controlsFor(type,state,id);draw();scene.querySelector(`[data-position="${state.position}"]`)?.focus();}},{signal:abort.signal});
 host.addEventListener('input',event=>{const key=event.target.dataset.field;if(!key||event.target.type!=='range')return;state[key]=Number(event.target.value);const output=event.target.closest('.control-field').querySelector('output');if(output)output.textContent=event.target.value;stop();paused=true;state.active=false;state.progress=0;draw();},{signal:abort.signal});
 host.addEventListener('change',event=>{const key=event.target.dataset.field;if(!key||event.target.type==='range')return;state[key]=key==='cooling'?event.target.checked:['n','stage','position','amount','waterRatio','alkali'].includes(key)?Number(event.target.value):event.target.value;if(key==='mode'){state.stage=1;state.condition='correct';}stop();paused=true;state.active=false;state.progress=0;controls.innerHTML=controlsFor(type,state,id);controls.querySelector(`[data-field="${key}"]`)?.focus();draw();},{signal:abort.signal});
 host.addEventListener('keydown',event=>{const pos=event.target.closest('[data-position]');if(pos&&['Enter',' '].includes(event.key)){event.preventDefault();pos.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(event.target!==viewport)return;const name=event.code==='Space'?'pause':event.code==='ArrowRight'?'step':event.code==='KeyR'?'reset':null;if(name){event.preventDefault();action(name);}},{signal:abort.signal});
 const motionChange=()=>{if(media.matches){stop();paused=true;if(state.active)state.progress=1;}draw();};media.addEventListener?.('change',motionChange);
 controls.innerHTML=controlsFor(type,state,id);draw();
 return()=>{alive=false;stop();dropRefluxBench();dropMethaneBench();dropElementBench();dropEthyneBench();dropDistillationBench();abort.abort();media.removeEventListener?.('change',motionChange);notebook.destroy();host.classList.remove('c5-lab');};
}
