import { escapeHTML as h, chemHTML, createNotebook } from './kit.js';
import { hydrocarbonFormula, methaneChlorination, fermentation, sodiumHydrogen, saponification, esterStoichiometry, oxidationProduct, dehydrationProduct, directorPositions, acidGas, polymerDegree } from '../chemistry/chapter5.js';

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
 'organic-phenol-acidity': [['sodium','مقارنة مع Na'],['base','مقارنة مع NaOH'],['hcl','مقارنة مع HCl']],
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
export function initialState(type) { return {mode:experimentOptions[type]?.[0]?.[0] || '', n:type==='organic-cycloalkane'?3:5, amount:0.2, alkali:0.6, stage:1, position:2, condition:'correct', active:false, progress:0}; }
export function experimentReadings(type,s) {
 const empty = ['organic-methane','organic-ethyne','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-acid-reactions','organic-esterification','organic-saponification'].includes(type) && s.amount === 0;
 const p=s.active&&!empty?s.progress:0, done=p>=.99, observed=p>.35;
 const r={'المسار':labelFor(type,s.mode),'حالة الجهاز':!s.active?'قبل الفعل':done?'اكتملت دورة الشرح الرمزية':'تحول رمزي جارٍ؛ يمكن الإيقاف والخطوة'};
 const add=o=>Object.assign(r,o);
 if(type==='organic-origin') add({'التركيب': 'C1,H4,N2,O1 في الطرفين','الاتصال':observed?'يوريا H2NCONH2':'سيانات الأمونيوم NH4CNO','الاستنتاج':'الذرات محفوظة؛ لا تشترط قوة حيوية'});
 if(type==='organic-isomers') add({'الصيغة المشتركة':['ethanol','ether'].includes(s.mode)?'C2H6O':'C5H12','المعيار':'إعادة بناء نموذج متشكل؛ ليست تفاعل تحويل تلقائي بين المتشكلات','الهيكل':labelFor(type,s.mode)});
 if(type==='organic-element-test') add({'كاشف الماء':s.mode==='wet'?'أزرق قبل الفعل: ضابط غير صالح':observed?'أبيض → أزرق':'CuSO4 بيضاء لامائية','ماء الجير':observed?'تعكر أبيض: CaCO3':'شفاف قبل مرور CO2','دليل العنصر':s.mode==='wet'?'لا ينسب الماء إلى العينة دون جفاف':'H من الماء؛ C من CO2'});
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
 if(type==='organic-ethyne'&&!['combustion','limited'].includes(s.mode)) add(s.mode==='prepare'?{'المعادلة':'CaC2 + 2H2O → C2H2 + Ca(OH)2','غاسلة CuSO4 المحمضة':'تنقي PH3 و H2S من شوائب الكربيد','الناتج النظري':`${number(s.amount)} mol C2H2`}:s.mode==='industrial'?{'المعادلة':'2CH4 → C2H2 + 3H2','الشرط':'1500°C ثم تبريد سريع'}:s.mode==='water'?{'المعادلة':'C2H2 + H2O → CH3CHO','الشرط':'HgSO4 و H2SO4؛ 60°C','الوسيط':'كحول فاينيل غير ثابت'}:{'جرعات الإضافة':String(s.stage),'رابطة C–C النهائية':String(3-s.stage),'الناتج':s.mode==='hydrogen'?(s.stage===1?'C2H4':'C2H6'):s.mode==='bromine'?(s.stage===1?'CHBr=CHBr':'CHBr2CHBr2'):(s.stage===1?'CH2=CHBr':'CH3CHBr2'),'المعامل لكل مول إيثاين':`${s.stage} mol من المتفاعل المختار`});
 if(type==='organic-cycloalkane') add({'الصيغة':hydrocarbonFormula('cycloalkane',s.n),'عدد π':'0؛ حلقة مشبعة','الزاوية':s.n===3?'60° تخطيطيًا':s.n===4?'90° تخطيطيًا':'لا نستخدم زاوية المضلع كزاوية مجسمة حقيقية','المقارنة':'109.5° للكربون المشبع؛ النموذج يرسم الاتصال'});
 if(type==='organic-benzene-preparation') add({'الشروط':({hexane:'Pt وتسخين',ethyne:'أنبوبة Ni محمرة',phenol:'Zn ساخن',benzoate:'تقطير جاف مع NaOH/CaO',tar:'تقطير تجزيئي: 80–82°C'})[s.mode],'البنزين':'C6H6؛ ستة إلكترونات π غير متمركزة','الناتج الآخر':({hexane:'4H2 لكل مول هكسان',ethyne:'3C2H2 → C6H6',phenol:'ZnO',benzoate:'Na2CO3',tar:'فصل فيزيائي، ليس تحولًا كيميائيًا'})[s.mode]});
 if(type==='organic-aromatic-positions') add({'الموضع المختار':String(s.position),'العلاقة':s.position===2||s.position===6?'أرثو':s.position===3||s.position===5?'ميتا':'بارا','المواضع المفضلة':directorPositions(s.mode).join(', '),'تقييم الاختيار':directorPositions(s.mode).includes(s.position)?'يوافق التوجيه المقرر':'لا يوافق التوجيه المقرر لهذا البديل'});
 if(type==='organic-benzene-reactions') add({'الشرط':({substitute:'Cl2 و FeCl3؛ إحلال',chlorine:'3Cl2 و UV؛ إضافة',hydrogen:'3H2 و Ni وضغط وتسخين',alkyl:'CH3Cl و AlCl3 لامائي',nitrate:'HNO3/H2SO4 مركز؛ نحو 50°C',sulfonate:'H2SO4 مركز'})[s.mode],'الناتج':({substitute:'C6H5Cl + HCl',chlorine:'C6H6Cl6',hydrogen:'C6H12',alkyl:'C6H5CH3 + HCl',nitrate:'C6H5NO2 + H2O',sulfonate:'C6H5SO3H + H2O'})[s.mode],'الأروماتية':['chlorine','hydrogen'].includes(s.mode)?'تزول عند تمام الإضافة':'تبقى في الإحلال'});
 if(type==='organic-functional-groups') add({'الوظيفة':({primary:'OH كحولية؛ أولي',secondary:'OH كحولية؛ ثانوي',tertiary:'OH كحولية؛ ثالثي',phenol:'OH مباشرة على الحلقة',ether:'C–O–C',aldehyde:'CHO طرفية',ketone:'C=O وسطية',acid:'COOH',ester:'COOR',amine:'NH2',pentan1:'OH على C1؛ أولي',pentan2:'OH على C2؛ ثانوي',pentan3:'OH على C3؛ ثانوي',sorbitol:'6OH؛ عديد الهيدروكسيل'})[s.mode],'المهمة':'تتبع الذرات الملونة لا الاسم وحده','تكافؤ C':'مجموع رتب الروابط = 4'});
 if(type==='organic-alcohol-preparation') add(s.mode==='ferment'?{'المعادلة':'C6H12O6 → 2C2H5OH + 2CO2','الإيثانول النظري':`${number(fermentation(s.amount).ethanol)} mol`,'الغاز':'CO2؛ حركة فقاعاته رمزية'}:s.mode==='hydrate'?{'المسار':'C2H4 + H2O → C2H5OH','الشرط':'حفز H2SO4 أو H3PO4','الناتج':'كحول أولي'}:{'المسار':'C2H5Cl + KOH → C2H5OH + KCl','الشرط':'KOH مائي ساخن','التغير':'OH تحل محل Cl'});
 if(type==='organic-alcohol-hydroxyl') add(s.mode==='sodium'?{'الناتج':'C2H5ONa + H2 وفق المعادلة المتزنة','H2 النظري':`${number(sodiumHydrogen(s.amount))} mol`,'الموقع':'H في OH فقط'}:s.mode==='alkoxide'?{'الناتج':'C2H5OH + NaOH','الفعل':'قطرات ماء على إيثوكسيد','الغاز':'لا يكتب H2 في التحلل المائي'}:s.mode==='chloride'?{'الناتج':'C2H5Cl + H2O','الشرط':'HCl و ZnCl2 لامائي','الموقع':'استبدال OH كاملة'}:{'التتبع':'O الكحول يبقى في رابطة الإستر','الماء':'H من الكحول و OH من الحمض في التتبع المقرر','المحصلة':'أسيتات الإيثيل وماء'});
 if(type==='organic-oxidation-dehydration') add(['ether','ethene'].includes(s.mode)?{'الشرط':s.mode==='ether'?'140°C؛ حمض مركز':'180°C؛ حمض مركز','الناتج':dehydrationProduct(s.mode==='ether'?140:180).label,'الكحول:الماء':s.mode==='ether'?'2:1':'1:1'}:{'الناتج':oxidationProduct(s.mode==='secondary'?'secondary':s.mode==='tertiary'?'tertiary':'primary',s.mode==='reflux'?2:1),'المؤكسد':s.condition==='correct'?'ثنائي كرومات محمضة':'برمنجنات محمضة','الجهاز':s.mode==='distil'?'التقطير يخرج الألدهيد من الدورق':'الارتجاع يعيد البخار إلى الدورق','الملاحظة':s.mode==='tertiary'?'يبقى لون المؤكسد تحت الشروط المدروسة':observed?(s.condition==='correct'?'برتقالي → أخضر':'يزول البنفسجي'):(s.condition==='correct'?'برتقالي قبل التفاعل':'بنفسجي قبل التفاعل')});
 if(type==='organic-polyols') add({'عدد OH':s.mode==='glycol'?'2':'3','البنية':s.mode==='glycol'?'HOCH2CH2OH':'HOCH2CH(OH)CH2OH','H2 النظري مع Na':`${number(sodiumHydrogen(s.amount,s.mode==='glycol'?2:3))} mol`,'الشبكة':'تجاذب هيدروجيني رمزي؛ لا بيانات لزوجة مختلقة'});
 if(type==='organic-phenol-acidity') add({'مع الإيثانول':s.mode==='sodium'?'ألكوكسيد و H2':s.mode==='base'?'لا تعادل في الشروط المدروسة':'استبدال OH مع ZnCl2 اللامائي','مع الفينول':s.mode==='sodium'?'فينوكسيد و H2':s.mode==='base'?'فينوكسيد وماء':'لا استبدال OH في الشروط المدروسة','المقارنة':'Na مشترك؛ NaOH يميز الحمضية'});
 if(type==='organic-phenol-detection') add(s.mode==='bakelite'?{'النوع':'تكاثف مشترك شبكي','البداية':'فينول وفورمالدهيد','الجزيء الصغير':'H2O؛ الباكليت بني قاتم'}:{'الكاشف':s.mode==='ferric'?'FeCl3 مائي':'ماء البروم','الملاحظة':!observed?'قبل إضافة الكاشف':s.mode==='ferric'?'لون بنفسجي':'راسب أبيض: 2,4,6-ثلاثي بروموفينول','نوع الدليل':s.mode==='ferric'?'كشف نوعي':'إحلال أرثو وبارا'});
 if(type==='organic-acid-structure') add({'عدد COOH':['oxalic','phthalic'].includes(s.mode)?'2':'1','التصنيف':['benzoic','phthalic'].includes(s.mode)?'أروماتي':'أليفاتي','تذكير بالعد':'C في COOH تدخل عدد ذرات الكربون'});
 if(type==='organic-acid-reactions') add(['bicarbonate','magnesium','hydroxide'].includes(s.mode)?{'الغاز':acidGas(s.amount,s.mode).gas,'كمية الغاز النظرية':`${number(acidGas(s.amount,s.mode).moles)} mol`,'ماء الجير':observed&&s.mode==='bicarbonate'?'يتعكر؛ CaCO3':'لا تعكر ناتج من CO2 في هذا المسار'}:s.mode==='oxidation'?{'المسار':'إيثانول → أستيك','الشرط':'بكتيريا الخل وأكسجين الهواء','الدليل':'الحركة تشرح تلامس الغاز؛ لا تقيس سرعة الأكسدة'}:{'المسار':'CH3COOH + 2H2 → C2H5OH + H2O','الشرط':'CuCrO4؛ 200°C','الدليل':'تتحول COOH إلى CH2OH وينفصل ماء'});
 if(type==='organic-life-acids') add({'الوظائف':({benzoic:'COOH واحدة',phthalic:'COOH اثنتان متجاورتان',salicylic:'COOH و OH فينولية متجاورتان',lactic:'COOH و OH كحولية',citric:'3COOH و OH',glycine:'COOH و NH2 على كربون ألفا'})[s.mode],'هدف النموذج':'تحديد مواضع الوظائف، دون استنتاج أثر علاجي'});
 if(type==='organic-esterification') add({'المتفاعلان':({ethyl:'CH3COOH و C2H5OH',methyl:'HCOOH و CH3OH',benzoate:'C6H5COOH و C2H5OH'})[s.mode],'الإستر':({ethyl:'CH3COOC2H5',methyl:'HCOOCH3',benzoate:'C6H5COOC2H5'})[s.mode],'الحد الأعلى':`${number(esterStoichiometry(s.amount,0.3).maximumEster)} mol؛ ليس مردود الاتزان`,'دور المكثف':'يعيد القطرات؛ تفاعل انعكاسي لا اكتمال حتمي'});
 if(type==='organic-ester-hydrolysis') add({'الناتجان':s.mode==='acid'?'CH3COOH + C2H5OH':s.mode==='base'?'CH3COONa + C2H5OH':'CH3CONH2 + C2H5OH','الموقع':'وصلة C(=O)–O؛ يبقى الهيكل الكربوني','الوسط':s.mode==='acid'?'حمضي مائي حفزي':s.mode==='base'?'NaOH مائي ساخن':'NH3؛ يتحول الشق الحمضي إلى أميد'});
 if(type==='organic-saponification') {const st=saponification(s.amount,s.alkali);add({'النسبة':'دهن:قلوي:صابون:جليسرول = 1:3:3:1','نواتج الحد النظري':s.mode==='water'?`${number(s.amount)} mol جليسرول و${number(3*s.amount)} mol أحماض`:`${number(st.soap)} mol صابون؛ ${number(st.glycerol)} mol جليسرول`,'الدهن الباقي':s.mode==='water'?'يتوقف على شروط التحلل الفعلية':`${number(st.remainingFat)} mol`,'النوع':s.mode==='water'?'تحلل مائي؛ لا نسمي الأحماض الحرة صابونًا':s.mode==='sodium'?'أملاح الصوديوم':'أملاح البوتاسيوم'});}
 if(type==='organic-dacron-salicylate') add(s.mode==='dacron'?{'المونومران':'تيرفثاليك + إيثيلين جليكول','الوصلات':'إسترية؛ خروج H2O','النمو':'سلسلة خطية؛ عد الماء الدقيق يحتاج تعريف الأطراف'}:s.mode==='methyl'?{'الموضع المستر':'COOH','الناتج':'ساليسيلات الميثيل','الباقي الحر':'OH فينولية'}:s.mode==='aspirin'?{'الموضع المستر':'OH الفينولية','الناتج':'أسبرين؛ إستر الأسيتيل','الباقي الحر':'COOH'}:{'التحلل':'أسبرين + H2O → سلسليك + أستيك','التغير':'عودة OH الفينولية','الاستعمال':'تعرف بنيوي، لا توصية دوائية'});
 if(empty) add({'حد الكمية':'صفر من مادة البداية؛ لا نُظهر تكوّن نواتج'});
 return r;
}

const T=(x,y,text,size=17,attr='')=>{const pureFormula=/[A-Z]/.test(String(text))&&!/[\u0621-\u064a]/.test(String(text));if(pureFormula)attr=attr.replace(/direction="[^"]*"/g,'')+' direction="ltr" unicode-bidi="isolate"';return `<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}" ${attr}>${h(plainChem(text))}</text>`;};
const line=(x1,y1,x2,y2,attr='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" ${/stroke-width=/.test(attr) ? '' : 'stroke-width="3"'} ${attr}/>`;
const circle=(x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
const atom=(x,y,label='C',fill='#674d8c',r=19)=>circle(x,y,r,fill,'stroke="#f6f1ff" stroke-width="1.5"')+T(x,y+6,label,16,'style="fill:white;font-family:Arial,sans-serif" direction="ltr"');
const box=(x,y,w,ht,fill,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="12" fill="${fill}" ${attr}/>`;
const lerp=(a,b,p)=>a+(b-a)*p;
function bond(a,b,order=1,color='currentColor') {
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len*5,ny=dx/len*5;
 return Array.from({length:order},(_,i)=>{const k=i-(order-1)/2;return line(a[0]+nx*k,a[1]+ny*k,b[0]+nx*k,b[1]+ny*k,`style="stroke:${color}"`);}).join('');
}
function graph(points,edges,labels=[],colors=[]) {
 return edges.map(([a,b,o=1])=>bond(points[a],points[b],o)).join('')+points.map(([x,y],i)=>atom(x,y,labels[i]||'C',colors[i]||'#674d8c')).join('');
}
function ring(cx,cy,r=75,{aromatic=true,attachments={},numbered=false,highlight=[],sat=false}={}) {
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
 return out+nodes+labels;
}
const moleculePanel=(label,body)=>box(30,54,660,256,'var(--c5-panel)')+T(360,35,label,19)+body;
function bubbles(x,y,w,ht,p,color='#e8f5ff',count=8) {
 if(!p||p>=1)return '';
 return Array.from({length:count},(_,i)=>{const q=(p*3+i/count)%1;return circle(x+((i*31)%w),y-ht*q,3+i%3,color,'stroke="#6f9eb0" stroke-width="1"');}).join('');
}
function granules(x,y,w,ht,color,count=38) {
 return Array.from({length:count},(_,i)=>{const xx=x+(i*17)%w,yy=y+(i*13)%ht,r=2+i%3;return `<path d="M${xx-r},${yy} l${r},-${r} l${r+1},${r} l-${r},${r+1} Z" fill="${color}" stroke="#7f91a0" stroke-opacity=".35" stroke-width=".6"/>`;}).join('');
}
function tube(x,y,color='#d6e5eb',amount=.65,precipitate=0) {
 const top=y+140-110*amount;
 let out=`<ellipse cx="${x+27}" cy="${y+157}" rx="31" ry="5" fill="#243142" opacity=".09"/><path d="M${x},${y} v118 q0,32 27,32 q27,0 27,-32 v-118" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.5"/>`;
 if(amount>0)out+=`<path d="M${x+4},${top} H${x+50} V${y+118} Q${x+50},${y+145} ${x+27},${y+145} Q${x+4},${y+145} ${x+4},${y+118} Z" fill="${color}" fill-opacity=".68"/><ellipse cx="${x+27}" cy="${top}" rx="23" ry="3.5" fill="${color}" fill-opacity=".6"/>`;
 if(precipitate)out+=granules(x+9,y+130-18*precipitate,35,16*precipitate+5,'#f8f8f5',Math.round(20+20*precipitate));
 out+=`<path d="M${x+10},${y+11} V${y+112} Q${x+10},${y+133} ${x+20},${y+137}" stroke="white" stroke-opacity=".65" stroke-width="4" fill="none"/><path d="M${x+47},${y+12} V${y+111}" stroke="#b8cad6" stroke-opacity=".65" stroke-width="1.5" fill="none"/><ellipse cx="${x+27}" cy="${y}" rx="28" ry="4" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2"/>`;
 return out;
}

function drop(x,y,p,color='#78b6d0') {
 const yy=y+(p*5%1)*65;return `<path d="M${x},${yy} q-12,18 0,20 q12,-2 0,-20" fill="${color}"/>`;
}
function heat(x,y,on,p) {
 return box(x-38,y+17,76,13,'#79828d')+(on?`<path d="M${x-18},${y+15} Q${x-30},${y-4} ${x-3},${y-37-(p*5%1)*7} Q${x+4},${y-14} ${x+12},${y-22} Q${x+32},${y+12} ${x-18},${y+15}" fill="#e5a03c"/>`:T(x,y,'تسخين متوقف',13));
}
const support=(x,y,w=140)=>line(x,y,x,y+150)+line(x-25,y+150,x+50,y+150)+line(x,y+30,x+w,y+30);
function flask(x,y,fill='#d6e5eb',level=.55) {
 const height=Math.max(0,Math.min(1,level))*74,top=y+58-height,w=Math.sqrt(Math.max(0,60*60-(top-y)*(top-y)));
 let out=`<ellipse cx="${x}" cy="${y+68}" rx="64" ry="7" fill="#243142" opacity=".09"/><path d="M${x-17},${y-82} v42 c-73,43 -60,102 17,102 c77,0 90,-59 17,-102 v-42" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.6"/>`;
 if(height>0)out+=`<path d="M${x-w},${top} Q${x},${top-6} ${x+w},${top} Q${x+62},${y+60} ${x},${y+60} Q${x-62},${y+60} ${x-w},${top}" fill="${fill}" fill-opacity=".72"/><ellipse cx="${x}" cy="${top}" rx="${w}" ry="5" fill="${fill}" fill-opacity=".55"/>`;
 return out+`<path d="M${x-10},${y-70} v30 M${x-41},${y-3} Q${x-64},${y+28} ${x-36},${y+44}" stroke="white" stroke-width="5" stroke-opacity=".65" fill="none"/><ellipse cx="${x}" cy="${y-82}" rx="18" ry="3.8" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2"/>`;
}

const arrow=(x,y,label='')=>line(x,y,x+74,y,'marker-end="url(#c5-arrow)"')+(label?T(x+37,y-14,label,14):'');
function titleStrip(text){return box(32,361,656,25,'var(--c5-panel)')+T(360,379,text,14.5);}

function stream(points,p,color='#82afc4',count=7) {
 if(!p||p>=1)return '';
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));const total=lengths.reduce((a,b)=>a+b,0);
 return Array.from({length:count},(_,i)=>{let dist=((p*2+i/count)%1)*total,seg=0;while(seg<lengths.length-1&&dist>lengths[seg])dist-=lengths[seg++];const f=dist/lengths[seg],a=points[seg],b=points[seg+1];return circle(lerp(a[0],b[0],f),lerp(a[1],b[1],f),4,color);}).join('');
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
 const blue=s.mode==='wet'||p>.38;
 let out=T(150,40,'عينة + CuO جاف',18)+`<path d="M65,145 L240,190 Q263,198 270,174 L280,143 L100,100" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.5"/>`;
 for(let i=0;i<20;i++)out+=circle(130+i%10*10,152+Math.floor(i/10)*9,4,p>.25?'#b77344':'#28262c');
 out+=support(73,176,70)+line(75,232,238,232,'style="stroke:#8997a5"')+heat(165,240,s.active,p)+`<path d="M270,145 H362 V282 M385,240 V150 H520 V238" fill="none" stroke="currentColor" stroke-width="4"/>`;
 out+=tube(342,160,'transparent',0)+box(338,151,62,13,'#81788a')+granules(350,263,38,37,blue?'#559dd4':'#efefeb',62)+T(370,330,'CuSO4 اللامائية',16)+T(370,112,blue?'أزرق':'أبيض',17);
 out+=`<path d="M485,200 v105 h125 v-105" fill="var(--c5-glass)" stroke="currentColor" stroke-width="3"/>`+box(490,235,115,65,p>.65?'#eeefeb':'#bcd8e2','fill-opacity=".7"')+T(550,330,'ماء الجير',17);
 out+=stream([[280,145],[362,145],[362,282],[385,240],[385,150],[520,150],[520,270]],p)+bubbles(525,288,60,45,p);
 if(p>.65)for(let i=0;i<18;i++)out+=circle(499+(i*19)%100,253+(i*11)%42,4,'#fafafa','stroke="#a8afb6" stroke-width=".5"');
 out+=`<path d="M92,130 L235,170" stroke="white" stroke-opacity=".7" stroke-width="5" fill="none"/>`;
 return out+titleStrip(s.mode==='wet'?'الكاشف أزرق قبل الفعل: لا يصح الاستدلال على H':'الماء يزرق الكاشف، و CO2 يعكر ماء الجير');
}
function collector(p,label='غاز',moles=1) {
 const displaced=p*Math.max(0,Math.min(1,moles));
 return box(470,265,215,60,'#8ec4de','fill-opacity=".35"')+`<path d="M548,290 V115 H627 V290" fill="var(--c5-glass)" stroke="currentColor" stroke-width="3"/>`+box(553,120+135*displaced,69,170-135*displaced,'#8ec4de','fill-opacity=".48"')+T(588,95,label,19)+bubbles(565,281,42,130,p)+T(584,350,'إزاحة نسبية رمزية؛ لا تدريج mL',15);
}
function gasScene(type,s,p) {
 const ethyne=type==='organic-ethyne',ethene=type==='organic-ethene', valid=type!=='organic-ethene'||s.condition==='correct';p=valid?p:0;
 let out='';
 if(type==='organic-methane') {
  out+=T(175,45,'تقطير جاف: أسيتات + جير صودي',17)+`<path d="M65,155 L250,205 Q274,211 280,187 L285,165 L90,112" fill="url(#c5-glass)" stroke="#8296a6" stroke-width="2.5"/>`;
  for(let i=0;i<25;i++)out+=circle(128+(i%10)*10,164+Math.floor(i/10)*6,3.5,'#ded6c5');
  out+=heat(170,259,s.active,p)+`<path d="M280,166 H510 V289 H555" fill="none" stroke="currentColor" stroke-width="4"/>`+stream([[280,166],[510,166],[510,289],[560,289]],p);
 } else {
  out+=flask(155,210,ethyne&&p>.2?'#e4e5df':'#d4e2e8');
  if(ethyne){out+=`<path d="M127,42 H183 L165,87 V135 H146 V87 Z" fill="var(--c5-glass)" stroke="currentColor" stroke-width="2.5"/>`+box(132,50,46,23,'#9ecbdc','fill-opacity=".6"')+line(135,102,174,102)+T(155,27,'قمع تنقيط ماء',16)+(s.active?drop(155,118,p):'');for(let i=0;i<14;i++)out+=circle(123+(i*13)%64,242+(i%3)*4,4,'#96958f');out+=T(150,290,'CaC2 → Ca(OH)2',16);}
  else {out+=heat(155,303,s.active,p)+T(143,44,s.mode==='intermediate'?'وسيط 80°C → 180°C':'إيثانول + H2SO4',17)+line(185,90,185,195)+box(180,93,10,68,'#dfc1a2')+circle(185,200,9,'#ce564c')+T(219,105,s.condition==='correct'?'180°C':'140°C',16);}
  out+=bubbles(130,247,54,45,p)+`<path d="M172,130 H330 V241 M390,158 H510 V288 H556" fill="none" stroke="currentColor" stroke-width="4"/>`;
  out+=tube(317,156,ethyne?'#71acd0':'#c6dce2',.65)+T(344,330,ethyne?'CuSO4 / حمض مخفف':'غاسلة NaOH',16)+line(355,156,390,156)+bubbles(327,290,28,63,p)+stream([[172,130],[330,130],[330,241]],p)+stream([[390,158],[510,158],[510,288],[556,288]],p);
 }
 out+=collector(p,ethyne?'C2H2':ethene?'C2H4':'CH4',s.amount);
 return out+titleStrip(ethyne?'توليد بالتنقيط ← تنقية شوائب الغاز ← جمع':ethene&&!valid?'140°C يغير المسار إلى إيثر؛ لا نمثل تولد الإيثين':type==='organic-methane'?'التسخين يولد الغاز؛ قلة ذوبانه تتيح إزاحة الماء':'التسخين يولد الإيثين؛ الغاسلة تنقي ولا تصنع الغاز');
}
function combustionScene(s,p) {
 let out=box(85,230,125,66,'#7d8790')+T(147,270,'CH4',22)+`<path d="M210,260 H285 V202" fill="none" stroke="currentColor" stroke-width="7"/>`;
 if(s.active)out+=`<path d="M263,204 Q249,167 285,112 Q320,165 304,204" fill="#65a9e8"/><path d="M274,205 Q270,177 286,151 Q303,179 296,205" fill="#c2e8ff"/>`;
 out+=T(285,70,'وفرة O2: احتراق كامل',20)+arrow(340,170,'نواتج')+T(500,130,'CO2 + H2O',24,'direction="ltr"')+stream([[310,170],[460,170],[570,170]],p);
 if(p>.25)out+=drop(530,190,p)+box(470,270,150,24,'#a8cee5','fill-opacity=".5"');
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
 return out+T(360,292,p>.8?'π فُتحت؛ البدائل محفوظة؛ لا يخرج ماء':'مونومرات متجاورة قبل اكتمال الاتصال',20)+titleStrip('العدد رمزي للعرض؛ لا يمثل طول عينة بوليمر حقيقية');
}
function cycloScene(s,p) {
 const n=s.n,cx=355,cy=185,r=96,pts=Array.from({length:n},(_,i)=>[cx+Math.sin(i*2*Math.PI/n)*r,cy-Math.cos(i*2*Math.PI/n)*r]);
 let out=graph(pts,pts.map((_,i)=>[i,(i+1)%n]),Array(n).fill('CH2'))+T(360,39,hydrocarbonFormula('cycloalkane',n),25,'direction="ltr"');
 out+=T(110,128,n===3?'60°':n===4?'90°':'غير مستوٍ فعلًا',22)+T(115,165,n<5?'مقارنة تخطيطية':'المضلع للاتصال',16);
 if(p>.25)out+=line(560,235,520,160)+line(560,235,628,189)+`<path d="M542,202 Q574,190 590,213" stroke="#ce8645" fill="none" stroke-width="3"/>`+T(581,263,'109.5°',19);
 return out+titleStrip('الحلقات الكبيرة لا تمثلها زوايا مضلع مسطح حرفيًا');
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
 let out=ring(360,cy,r,{attachments:{1:s.mode,...(p>.25?{[pos]:'X'}:{})},numbered:true,highlight:p>.1?preferred:[]});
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
 const inert=s.mode==='tertiary';const color=oxidation?(s.condition==='correct'?(p>.45&&!inert?'#5c9665':'#de8e37'):(p>.45&&!inert?'#d2dae5':'#87509c')):'#c8dce5';
 let out=box(50,245,255,63,'#9abccd','fill-opacity=".25" stroke="#7496a4" stroke-width="2"')+flask(177,202,color)+heat(177,333,s.active,p)+T(reflux?443:177,reflux?118:80,source,17)+T(360,30,caption,20);
 if(reflux) {
  out+=box(151,52,52,126,'#93bfd4','fill-opacity=".3" stroke="currentColor" stroke-width="2"')+line(169,52,169,176)+line(185,52,185,176)+line(151,142,119,142)+line(203,73,235,73)+T(278,76,'ماء تبريد',16);
  out+=stream([[175,180],[175,75]],p,'#dfbea0',4)+(s.active?drop(177,100,p,'#b3d3e3'):'')+T(430,145,'البخار يصعد',20)+T(430,190,'القطرات تعود',20)+T(430,250,product,22,'direction="ltr"');
 } else {
  out+=`<path d="M194,121 L320,94 L542,196 V240" stroke="currentColor" stroke-width="4" fill="none"/>`+`<path d="M325,77 L529,170 L516,200 L313,107 Z" fill="#9bc8d8" fill-opacity=".34" stroke="currentColor" stroke-width="2"/>`+line(340,84,340,54)+line(506,192,506,222)+T(422,78,'مكثف مائل',17);
  out+=stream([[195,121],[320,94],[530,190]],p,'#e0c19e',5);
  if(gas){out+=tube(530,210,'#c8dfe9',.55)+bubbles(539,343,25,65,p)+T(566,366,product,18);}
  else {out+=flask(553,270,'#c1dbe8',p*.5)+(s.active?drop(543,210,p):'')+T(554,364,product,18,'direction="ltr"');}
 }
 if(s.active)out+=bubbles(145,244,65,35,p);
 return out;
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
 return out+T(360,308,`${count} OH لكل جزيء؛ الخطوط المتقطعة تجاذب بين الجزيئات`,18)+titleStrip('المسافات والحركة ليست مقياسًا للزوجة أو قوة رابطة');
}
function phenolPairScene(s,p) {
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
 return out+pts.map(([x,y])=>ring(x,y,32,{attachments:{1:'OH'}})).join('')+labels+water+titleStrip('الجسور تتشابك ويخرج ماء؛ ليست بلمرة فتح π');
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
function esterScene(s,p,hydrolysis=false,trace=false) {
 const caption=hydrolysis?'تسخين وقطع وصلة الإستر حسب الوسط':'حمام مائي + مكثف ارتجاع + تتبع وصلة الإستر';
 let out=T(360,29,caption,19)+box(42,250,240,65,'#a0c1d3','fill-opacity=".27" stroke="#7496a4" stroke-width="2"')+flask(160,207,'#d4e5eb')+heat(160,337,s.active,p);
 out+=box(140,64,40,113,'#a0c9d9','fill-opacity=".35" stroke="currentColor" stroke-width="2"')+line(154,64,154,177)+line(167,64,167,177)+line(140,150,119,150)+line(180,84,200,84);
 if(s.active)out+=bubbles(131,248,58,35,p)+stream([[159,182],[159,80]],p,'#e4cdb8',3)+drop(159,104,p);
 out+=esterBondModel(s,p,hydrolysis,trace)+T(160,350,'تسخين غير مباشر',15);
 return out+titleStrip(hydrolysis?'غيّر الوسط؛ الحمض والملح والأميد نواتج مختلفة':'ألوان الذرات لتمييز المسار؛ المحلول ليس ملونًا بهذه الألوان');
}
function saponificationScene(s,p) {
 const water=s.mode==='water',salt=s.mode==='potassium'?'K':'Na';let out=T(360,30,'جزيء من الجزء المتفاعل: ثلاث وصلات على هيكل واحد',20);
 out+=`<path d="M75,63 V300 H645 V63" fill="var(--c5-glass)" stroke="currentColor" stroke-width="3"/>`+box(80,250,560,46,'#a8ccd7','fill-opacity=".27"')+box(80,210,560,40,'#d4bc62',`fill-opacity="${.22*(1-p)}"`)+heat(360,334,s.active,p);
 const stock=saponification(s.amount,s.alkali),reacted=water?s.amount:stock.reacted,canReact=reacted>0?1:0,extent=p*canReact;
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
 if(!water&&extent>.6){const cx=563,cy=190;out+=circle(cx,cy,27,'#c2a149','fill-opacity=".7"');for(let i=0;i<10;i++){const a=i*Math.PI/5;out+=line(cx+Math.cos(a)*26,cy+Math.sin(a)*26,cx+Math.cos(a)*47,cy+Math.sin(a)*47,'style="stroke:#9c8552"')+circle(cx+Math.cos(a)*52,cy+Math.sin(a)*52,6,'#6e94b0');}out+=T(cx,278,'تجمع صابوني رمزي',15);}
 if(s.active)out+=bubbles(95,285,35,50,p);
 if(!water&&stock.remainingFat>0)out+=T(550,72,`باقي الدهن: ${number(stock.remainingFat)} mol`,16);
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

export function experimentScene(type,s) {
 const empty = ['organic-methane','organic-ethyne','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-acid-reactions','organic-esterification','organic-saponification'].includes(type) && s.amount === 0;
 if(empty) s={...s,active:false};
 const p=s.active?s.progress:0;let body='';
 if(type==='organic-origin')body=originScene(s,p);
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
 else if(type==='organic-oxidation-dehydration')body=oxidationScene(s,p)+oxidationBondScene(s,p);
 else if(type==='organic-polyols')body=polyolScene(s,p);
 else if(type==='organic-phenol-acidity')body=phenolPairScene(s,p);
 else if(type==='organic-phenol-detection')body=phenolDetectionScene(s,p);
 else if(type==='organic-acid-structure')body=functionalScene(s,p,'acids');
 else if(type==='organic-acid-reactions')body=acidScene(s,p);
 else if(type==='organic-life-acids')body=functionalScene(s,p,'life');
 else if(type==='organic-esterification')body=esterScene(s,p);
 else if(type==='organic-ester-hydrolysis')body=esterScene(s,p,true);
 else if(type==='organic-saponification')body=saponificationScene(s,p);
 else if(type==='organic-dacron-salicylate')body=dacronScene(s,p);
 else throw new RangeError(`معمل عضوي غير معروف: ${type}`);
 return `<svg viewBox="0 0 720 ${type==='organic-oxidation-dehydration'?650:390}" role="img" aria-label="${h(labelFor(type,s.mode))}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="c5-glass" x1="0" x2="1"><stop stop-color="#c4d6e4" stop-opacity=".5"/><stop offset=".17" stop-color="white" stop-opacity=".14"/><stop offset=".7" stop-color="#aec8dc" stop-opacity=".09"/><stop offset="1" stop-color="#d7e8f4" stop-opacity=".6"/></linearGradient><linearGradient id="c5-metal"><stop stop-color="#69788b"/><stop offset=".28" stop-color="#c9d3df"/><stop offset=".55" stop-color="#8494a8"/><stop offset="1" stop-color="#4f5d72"/></linearGradient><marker id="c5-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs>${body}</svg>`;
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
 if(type==='organic-aromatic-positions')out+=choose(id,'position','موضع البديل التالي',[[2,'2: أرثو'],[3,'3: ميتا'],[4,'4: بارا'],[5,'5: ميتا'],[6,'6: أرثو']],s.position);
 if(type==='organic-oxidation-dehydration'&&!['ether','ethene'].includes(s.mode))out+=choose(id,'condition','المؤكسد المحمض',[['correct','ثنائي كرومات: برتقالي→أخضر'],['permanganate','برمنجنات: زوال البنفسجي']],s.condition);
 if(['organic-methane','organic-ethyne','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-polyols','organic-acid-reactions','organic-esterification','organic-saponification'].includes(type))out+=range(id,'amount',type==='organic-esterification'?'مولات الحمض (الكحول ثابت 0.3mol)':'مولات مادة البداية في الحساب النظري',0,1,.05,s.amount);
 if(type==='organic-saponification'&&s.mode!=='water')out+=range(id,'alkali','مولات القلوي المتاحة',0,3,.05,s.alkali);
 return out;
}
export function mountLab(host,lesson) {
 const type=lesson.lab.type;if(!experimentOptions[type])throw new RangeError(`نوع غير مدعوم: ${type}`);
 if(!document.querySelector('link[data-chapter5-style]')) {const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./chapter5.css',import.meta.url).href;link.dataset.chapter5Style='';document.head.append(link);}
 const abort=new AbortController(),media=matchMedia('(prefers-reduced-motion: reduce)');let alive=true,raf=0,last=0,paused=true,state=initialState(type),readoutBucket=-1;
 const id=`c5-${lesson.id}`;host.classList.add('c5-lab');
 host.innerHTML=`<div class="lab-toolbar"><button type="button" class="primary" data-act="run">نفّذ التجربة</button><button type="button" class="secondary" data-act="pause" aria-pressed="true">تشغيل الحركة</button><button type="button" class="secondary" data-act="step">خطوة واحدة</button><button type="button" class="secondary" data-act="reset">إعادة الضبط</button><button type="button" class="secondary" data-act="record">سجّل الحالة</button></div><div class="lab-controls c5-controls"></div><p class="c5-instructions">اختر المسار ثم نفّذه. مساحة الجهاز: مسافة للإيقاف والتشغيل، سهم يمين لخطوة، R للإعادة. جميع الأزرار تعمل باللمس ولوحة المفاتيح.</p><div class="lab-viewport c5-viewport" tabindex="0" role="region" aria-label="${h(lesson.lab.title)}"><div class="lab-scene"></div></div><p class="c5-progress" role="status" aria-live="polite"></p><div class="readings c5-readings"></div><p class="lab-note">الزمن وعدد الجسيمات والحركة مبطأة ورمزية؛ لا تمثل سرعة أو مردودًا أو قياسات تجريبية. ألوان نماذج الذرات للتمييز، أما ألوان الكواشف والرواسب فبحسب الملاحظات الموثقة. هذا جهاز تعليمي افتراضي وليس تعليمات لإجراء التفاعلات منزليًا.</p><div data-c5-notebook></div>`;
 const controls=host.querySelector('.c5-controls'),scene=host.querySelector('.lab-scene'),readings=host.querySelector('.readings'),status=host.querySelector('.c5-progress'),viewport=host.querySelector('.c5-viewport');
 const notebook=createNotebook(host.querySelector('[data-c5-notebook]'),lesson.id);
 function draw(withReadings=true){if(!alive)return;scene.innerHTML=experimentScene(type,state);if(withReadings)readings.innerHTML=Object.entries(experimentReadings(type,state)).map(([k,v])=>`<div class="reading"><span>${h(k)}</span><strong>${chemHTML(v)}</strong></div>`).join('');const b=host.querySelector('[data-act=pause]');b.textContent=paused?'تشغيل الحركة':'إيقاف الحركة';b.setAttribute('aria-pressed',String(paused));if(withReadings)status.textContent=!state.active?'الجهاز جاهز قبل الفعل.':state.progress>=1?'اكتملت دورة الشرح الرمزية. غيّر اختيارًا أو أعد التنفيذ للمقارنة.':paused?'الحركة متوقفة عند خطوة رمزية.':'التجربة الرمزية قيد العرض؛ يمكنك إيقافها وفحصها.';}
 function stop(){cancelAnimationFrame(raf);raf=0;last=0;}
 function loop(t){if(!alive||paused||!state.active)return;if(!last)last=t;const delta=Math.min(60,t-last);last=t;state.progress=Math.min(1,state.progress+delta/8500);const bucket=Math.floor(state.progress*10);draw(bucket!==readoutBucket);readoutBucket=bucket;if(state.progress<1)raf=requestAnimationFrame(loop);else{paused=true;draw(true);stop();}}
 function animate(){stop();if(!paused&&state.active&&state.progress<1)raf=requestAnimationFrame(loop);}
 function begin(){readoutBucket=-1;state.active=true;state.progress=media.matches?1:0;paused=media.matches;draw();animate();}
 function action(name){
  if(name==='run'){begin();return;}
  if(name==='pause'){if(!state.active||state.progress>=1){begin();return;}paused=!paused;draw();animate();return;}
  if(name==='step'){stop();paused=true;state.active=true;state.progress=Math.min(1,Math.round((state.progress+.1)*10)/10);draw();return;}
  if(name==='reset'){stop();state=initialState(type);paused=true;controls.innerHTML=controlsFor(type,state,id);draw();return;}
  if(name==='record'){notebook.record(`${lesson.title} — ${labelFor(type,state.mode)}`,experimentReadings(type,state));status.textContent='سُجلت الحالة في دفتر هذا الدرس.';return;}

 }
 host.addEventListener('click',event=>{const b=event.target.closest('[data-act]');if(b){action(b.dataset.act);return;}const pos=event.target.closest('[data-position]');if(pos){state.position=Number(pos.dataset.position);state.active=true;state.progress=1;stop();paused=true;controls.innerHTML=controlsFor(type,state,id);draw();scene.querySelector(`[data-position="${state.position}"]`)?.focus();}},{signal:abort.signal});
 host.addEventListener('input',event=>{const key=event.target.dataset.field;if(!key||event.target.type!=='range')return;state[key]=Number(event.target.value);const output=event.target.closest('.control-field').querySelector('output');if(output)output.textContent=event.target.value;stop();paused=true;state.active=false;state.progress=0;draw();},{signal:abort.signal});
 host.addEventListener('change',event=>{const key=event.target.dataset.field;if(!key||event.target.type==='range')return;state[key]=['n','stage','position','amount','alkali'].includes(key)?Number(event.target.value):event.target.value;if(key==='mode'){state.stage=1;state.condition='correct';}stop();paused=true;state.active=false;state.progress=0;controls.innerHTML=controlsFor(type,state,id);controls.querySelector(`[data-field="${key}"]`)?.focus();draw();},{signal:abort.signal});
 host.addEventListener('keydown',event=>{const pos=event.target.closest('[data-position]');if(pos&&['Enter',' '].includes(event.key)){event.preventDefault();pos.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(event.target!==viewport)return;const name=event.code==='Space'?'pause':event.code==='ArrowRight'?'step':event.code==='KeyR'?'reset':null;if(name){event.preventDefault();action(name);}},{signal:abort.signal});
 const motionChange=()=>{if(media.matches){stop();paused=true;if(state.active)state.progress=1;draw();}};media.addEventListener?.('change',motionChange);
 controls.innerHTML=controlsFor(type,state,id);draw();
 return()=>{alive=false;stop();abort.abort();media.removeEventListener?.('change',motionChange);notebook.destroy();host.classList.remove('c5-lab');};
}
