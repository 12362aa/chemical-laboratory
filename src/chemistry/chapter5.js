// Pure organic chemistry models. Formulae: official 2026/2027, PDF107–184.
const integer=(x,min=0,max=1e6)=>{if(!Number.isInteger(x)||x<min||x>max)throw new RangeError('عدد صحيح خارج المجال');return x;};
const checked=x=>{if(!Number.isFinite(x))throw new RangeError('الناتج خارج المجال العددي');return x;};
const quantity=x=>{if(!Number.isFinite(x)||x<0)throw new RangeError('كمية غير صالحة');return x;};
export const atomicMasses=Object.freeze({C:12,H:1,O:16,N:14,Na:23,Cl:35.5,Br:80,F:19,Ca:40,Cu:64,S:32,Ag:108,Mg:24,K:39,Zn:65});
export function atoms(formula){
 if(typeof formula!=='string'||!formula||/[^A-Za-z0-9()]/.test(formula))throw new TypeError('صيغة ذرية فقط');
 let i=0;const number=()=>{const m=formula.slice(i).match(/^\d+/);if(!m)return 1;i+=m[0].length;return integer(Number(m[0]),1);};
 const group=()=>{const result={};while(i<formula.length&&formula[i]!==')'){let part={};if(formula[i]==='('){i++;part=group();if(!Object.keys(part).length)throw new TypeError('مجموعة فارغة');if(formula[i++]!==')')throw new TypeError('قوس غير مغلق');}else{const m=formula.slice(i).match(/^[A-Z][a-z]?/);if(!m)throw new TypeError('رمز عنصر غير صالح');i+=m[0].length;part[m[0]]=1;}const n=number();for(const[k,v]of Object.entries(part)){const count=(result[k]||0)+v*n;if(!Number.isSafeInteger(count))throw new RangeError('عدد ذرات خارج الدقة الصحيحة');result[k]=count;}}return result;};
 const result=group();if(i!==formula.length)throw new TypeError('قوس زائد');return result;
}
export function molarMass(formula){return Object.entries(atoms(formula)).reduce((s,[k,v])=>{if(!atomicMasses[k])throw new RangeError('كتلة عنصر غير معرّفة');return s+atomicMasses[k]*v;},0);}
export function isBalanced(left,right){if(!Array.isArray(left)||!left.length||!Array.isArray(right)||!right.length)throw new TypeError('طرفا المعادلة غير فارغين');const side=terms=>terms.reduce((sum,[n,f])=>{quantity(n);for(const[k,v]of Object.entries(atoms(f)))sum[k]=(sum[k]||0)+n*v;return sum;},{});const a=side(left),b=side(right);return [...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>Math.abs((a[k]||0)-(b[k]||0))<1e-9);}
export const alkaneNames=['ميثان','إيثان','بروبان','بيوتان','بنتان','هكسان','هبتان','أوكتان','نونان','ديكان'];
export function hydrocarbonFormula(family,n){integer(n,1,100);const min={alkane:1,alkene:2,alkyne:2,cycloalkane:3};if(!Object.hasOwn(min,family)||n<min[family])throw new RangeError('عدد C لا يوافق العائلة');const h=family==='alkane'?2*n+2:family==='alkyne'?2*n-2:2*n;return `C${n===1?'':n}H${h}`;}
export function completeCombustion(formula){const a=atoms(formula);if(!a.C||Object.keys(a).some(k=>!['C','H','O'].includes(k)))throw new RangeError('يقبل C/H/O فقط');const o2=a.C+(a.H||0)/4-(a.O||0)/2;if(o2<=0)throw new RangeError('الصيغة خارج نموذج الاحتراق');let scale=1;while(!Number.isInteger(o2*scale)||!Number.isInteger((a.H||0)*scale/2))scale++;return{fuel:scale,oxygen:o2*scale,carbonDioxide:a.C*scale,water:(a.H||0)*scale/2};}
export function hydrogenForSaturation({doubleBonds=0,tripleBonds=0,benzeneRings=0,moles=1}={}){integer(doubleBonds);integer(tripleBonds);integer(benzeneRings);return checked(quantity(moles)*(doubleBonds+2*tripleBonds+3*benzeneRings));}
export function methaneChlorination(stage){integer(stage,0,4);return{formula:stage===0?'CH4':`C${4-stage?'H'+(4-stage===1?'':4-stage):''}Cl${stage===1?'':stage}`,chlorine:stage,hydrogenChloride:stage};}
export function additionState(family,stage){if(!['alkene','alkyne'].includes(family))throw new RangeError('عائلة غير مشبعة مطلوبة');const maximum=family==='alkyne'?2:1;integer(stage,0,maximum);return{bondOrder:maximum+1-stage,piBonds:maximum-stage,hydrogenMoles:stage};}
export function fermentation(glucoseMoles){const n=quantity(glucoseMoles);return{ethanol:checked(2*n),carbonDioxide:checked(2*n)};}
export function sodiumHydrogen(alcoholMoles,hydroxylCount=1){integer(hydroxylCount,1,10);return checked(quantity(alcoholMoles)*(hydroxylCount/2));}
export function saponification(triglycerideMoles,alkaliMoles){const n=quantity(triglycerideMoles),oh=quantity(alkaliMoles),reacted=Math.min(n,oh/3);return{reacted,glycerol:reacted,soap:3*reacted,remainingFat:n-reacted,remainingAlkali:oh-3*reacted};}
export function polymerDegree(polymerMass,monomerFormula){return checked(quantity(polymerMass)/molarMass(monomerFormula));}
export function esterStoichiometry(acidMoles,alcoholMoles){const extent=Math.min(quantity(acidMoles),quantity(alcoholMoles));return{maximumEster:extent,maximumWater:extent,note:'حد ستوكيومتري نظري؛ الأسترة انعكاسية ولا يحسب النموذج مردود الاتزان'};}
/** Theoretical CaC2 hydrolysis from the equation; waterRatio is mol H2O per mol CaC2. */
export function calciumCarbideHydrolysis(carbideMoles,waterRatio){
 const n=quantity(carbideMoles),ratio=quantity(waterRatio),water=checked(n*ratio),extent=Math.min(n,water/2);
 return{waterMoles:water,extent,ethyneMoles:extent,calciumHydroxideMoles:extent,
  remainingCarbideMoles:Math.max(0,n-extent),remainingWaterMoles:Math.max(0,water-2*extent),
  limitingReagent:n===0?'لا مادة بداية':ratio<2?'الماء':ratio===2?'النسبة الستوكيومترية':'CaC2'};
}
export function oxidationProduct(alcoholClass,stage=1){integer(stage,1,2);if(alcoholClass==='primary')return stage===1?'ألدهيد':'حمض كربوكسيلي';if(alcoholClass==='secondary')return'كيتون';if(alcoholClass==='tertiary')return'لا أكسدة تحت الشروط المدروسة';throw new RangeError('تصنيف غير صالح');}
export function dehydrationProduct(temperature){if(temperature===140)return{product:'C2H5OC2H5',alcoholMolecules:2,waterMolecules:1,label:'إيثر ثنائي الإيثيل'};if(temperature===180)return{product:'C2H4',alcoholMolecules:1,waterMolecules:1,label:'إيثين'};throw new RangeError('النموذج يميز شرطي الكتاب 140 و180 فقط');}
export function directorPositions(group){if(['CH3','OH','NH2','Cl','Br'].includes(group))return[2,4,6];if(['NO2','CHO','COOH','COCH3'].includes(group))return[3,5];throw new RangeError('مجموعة خارج جرد الكتاب');}
export const verifiedReactions=[
 {id:'wohler',left:[[1,'NH4CNO']],right:[[1,'CH4N2O']],equation:'NH4CNO → H2NCONH2',conditions:'تسخين؛ تحول في اتصال الذرات لا إضافة عنصر'},
 {id:'methane',left:[[1,'CH3COONa'],[1,'NaOH']],right:[[1,'CH4'],[1,'Na2CO3']],equation:'CH3COONa + NaOH → CH4 + Na2CO3',conditions:'تقطير جاف؛ CaO في الجير الصودي'},
 {id:'ethene',left:[[1,'C2H5OH']],right:[[1,'C2H4'],[1,'H2O']],equation:'C2H5OH → C2H4 + H2O',conditions:'H2SO4 مركز، 180°C'},
 {id:'ethyne',left:[[1,'CaC2'],[2,'H2O']],right:[[1,'C2H2'],[1,'Ca(OH)2']],equation:'CaC2 + 2H2O → C2H2 + Ca(OH)2',conditions:'تنقيط الماء؛ غاسلة CuSO4 محمضة قبل الجمع'},
 {id:'benzene',left:[[1,'C6H5COONa'],[1,'NaOH']],right:[[1,'C6H6'],[1,'Na2CO3']],equation:'C6H5COONa + NaOH → C6H6 + Na2CO3',conditions:'تقطير جاف مع الجير الصودي'},
 {id:'fermentation',left:[[1,'C6H12O6']],right:[[2,'C2H5OH'],[2,'CO2']],equation:'C6H12O6 → 2C2H5OH + 2CO2',conditions:'خميرة/إنزيم الزيماز؛ تمثيل نوعي'},
 {id:'sodium',left:[[2,'C2H5OH'],[2,'Na']],right:[[2,'C2H5ONa'],[1,'H2']],equation:'2C2H5OH + 2Na → 2C2H5ONa + H2',conditions:'تفاعل هيدروجين OH، وليس هيدروجين C'},
 {id:'ester',left:[[1,'CH3COOH'],[1,'C2H5OH']],right:[[1,'CH3COOC2H5'],[1,'H2O']],equation:'CH3COOH + C2H5OH ⇌ CH3COOC2H5 + H2O',conditions:'H2SO4 مركز؛ تسخين افتراضي'},
 {id:'hydrolysis',left:[[1,'CH3COOC2H5'],[1,'NaOH']],right:[[1,'CH3COONa'],[1,'C2H5OH']],equation:'CH3COOC2H5 + NaOH → CH3COONa + C2H5OH',conditions:'قلوي مائي ساخن'},
 {id:'acid-test',left:[[1,'CH3COOH'],[1,'NaHCO3']],right:[[1,'CH3COONa'],[1,'CO2'],[1,'H2O']],equation:'CH3COOH + NaHCO3 → CH3COONa + CO2 + H2O',conditions:'يمر الغاز إلى ماء الجير'},
 {id:'phenol-bromine',left:[[1,'C6H5OH'],[3,'Br2']],right:[[1,'C6H3Br3O'],[3,'HBr']],equation:'C6H5OH + 3Br2 → C6H2Br3OH + 3HBr',conditions:'ماء البروم؛ راسب أبيض'},
 {id:'toluene',left:[[2,'C7H8'],[3,'O2']],right:[[2,'C7H6O2'],[2,'H2O']],equation:'2C6H5CH3 + 3O2 → 2C6H5COOH + 2H2O',conditions:'V2O5، 400°C'},
 {id:'ethyne-hydration',left:[[1,'C2H2'],[1,'H2O']],right:[[1,'CH3CHO']],equation:'C2H2 + H2O → CH3CHO',conditions:'H2SO4 وHgSO4، 60°C؛ كحول فاينيل وسيط غير ثابت'},
 {id:'ether',left:[[2,'C2H5OH']],right:[[1,'C2H5OC2H5'],[1,'H2O']],equation:'2C2H5OH → C2H5OC2H5 + H2O',conditions:'H2SO4 مركز، 140°C'},
];

export function reactionExtent(reactants) {
 if (!Array.isArray(reactants) || !reactants.length) throw new TypeError('يلزم متفاعل واحد على الأقل');
 return Math.min(...reactants.map(({moles, coefficient}) => {
  quantity(moles); if (!Number.isFinite(coefficient) || coefficient <= 0) throw new RangeError('المعامل موجب');
  return checked(moles / coefficient);
 }));
}
export function classifyAlcohol(carbonNeighbors, hydroxylGroups = 1) {
 integer(carbonNeighbors,0,3); integer(hydroxylGroups,1,10);
 return { degree: carbonNeighbors <= 1 ? 'أولي' : carbonNeighbors === 2 ? 'ثانوي' : 'ثالثي', hydroxylGroups };
}
export function combustionMoles(formula, fuelMoles) {
 const n = quantity(fuelMoles), c = completeCombustion(formula);
 return { oxygen:checked(n*(c.oxygen/c.fuel)), carbonDioxide:checked(n*(c.carbonDioxide/c.fuel)), water:checked(n*(c.water/c.fuel)) };
}
export function acidGas(acidMoles, reagent) {
 const n = quantity(acidMoles);
 if (reagent === 'bicarbonate') return { gas:'CO2', moles:n, limewater:'يتعكر' };
 if (reagent === 'magnesium') return { gas:'H2', moles:n/2, limewater:'لا يستدل به على CO2' };
 if (reagent === 'hydroxide') return { gas:'لا غاز', moles:0, limewater:'لا غاز في التعادل' };
 throw new RangeError('كاشف خارج المقارنة');
}
export function esterHydrolysis(medium) {
 const result = {acid:['حمض كربوكسيلي','كحول'],base:['ملح حمض كربوكسيلي','كحول'],ammonia:['أميد','كحول']}[medium];
 if (!result) throw new RangeError('وسط غير معروف'); return [...result];
}
const R=(id,left,right)=>({id,left,right});
verifiedReactions.push(
 R('silver-cyanate',[[1,'NH4Cl'],[1,'AgCNO']],[[1,'AgCl'],[1,'NH4CNO']]),
 R('carbon-test',[[1,'C'],[2,'CuO']],[[1,'CO2'],[2,'Cu']]),
 R('hydrogen-test',[[2,'H'],[1,'CuO']],[[1,'H2O'],[1,'Cu']]),
 R('lime',[[1,'CO2'],[1,'Ca(OH)2']],[[1,'CaCO3'],[1,'H2O']]),
 R('hydrate',[[1,'CuSO4'],[5,'H2O']],[[1,'CuSO4(H2O)5']]),
 R('cracking',[[1,'C8H18']],[[1,'C4H10'],[1,'C4H8']]),
 R('carbon-black',[[1,'CH4']],[[1,'C'],[2,'H2']]),
 R('water-gas',[[1,'CH4'],[1,'H2O']],[[1,'CO'],[3,'H2']]),
 R('sulfate-intermediate',[[1,'C2H5OH'],[1,'H2SO4']],[[1,'C2H5HSO4'],[1,'H2O']]),
 R('sulfate-release',[[1,'C2H5HSO4']],[[1,'C2H4'],[1,'H2SO4']]),
 R('ethene-hydrogenation',[[1,'C2H4'],[1,'H2']],[[1,'C2H6']]),
 R('ethene-bromine',[[1,'C2H4'],[1,'Br2']],[[1,'C2H4Br2']]),
 R('propene-HBr',[[1,'C3H6'],[1,'HBr']],[[1,'C3H7Br']]),
 R('ethene-hydration',[[1,'C2H4'],[1,'H2O']],[[1,'C2H5OH']]),
 R('methane-ethyne',[[2,'CH4']],[[1,'C2H2'],[3,'H2']]),
 R('ethyne-hydrogenation',[[1,'C2H2'],[2,'H2']],[[1,'C2H6']]),
 R('ethyne-bromine',[[1,'C2H2'],[2,'Br2']],[[1,'C2H2Br4']]),
 R('ethyne-HBr',[[1,'C2H2'],[2,'HBr']],[[1,'C2H4Br2']]),
 R('reforming',[[1,'C6H14']],[[1,'C6H6'],[4,'H2']]),
 R('trimerisation',[[3,'C2H2']],[[1,'C6H6']]),
 R('phenol-reduction',[[1,'C6H5OH'],[1,'Zn']],[[1,'C6H6'],[1,'ZnO']]),
 R('benzene-hydrogenation',[[1,'C6H6'],[3,'H2']],[[1,'C6H12']]),
 R('benzene-addition',[[1,'C6H6'],[3,'Cl2']],[[1,'C6H6Cl6']]),
 R('benzene-substitution',[[1,'C6H6'],[1,'Cl2']],[[1,'C6H5Cl'],[1,'HCl']]),
 R('friedel-crafts',[[1,'C6H6'],[1,'CH3Cl']],[[1,'C7H8'],[1,'HCl']]),
 R('nitration',[[1,'C6H6'],[1,'HNO3']],[[1,'C6H5NO2'],[1,'H2O']]),
 R('sulfonation',[[1,'C6H6'],[1,'H2SO4']],[[1,'C6H6SO3'],[1,'H2O']]),
 R('sulfonate',[[1,'C6H6SO3'],[1,'NaOH']],[[1,'C6H5SO3Na'],[1,'H2O']]),
 R('sucrose',[[1,'C12H22O11'],[1,'H2O']],[[2,'C6H12O6']]),
 R('halide-alcohol',[[1,'C2H5Cl'],[1,'KOH']],[[1,'C2H5OH'],[1,'KCl']]),
 R('alkoxide-water',[[1,'C2H5ONa'],[1,'H2O']],[[1,'C2H5OH'],[1,'NaOH']]),
 R('alcohol-HCl',[[1,'C2H5OH'],[1,'HCl']],[[1,'C2H5Cl'],[1,'H2O']]),
 R('ethanol-air',[[1,'C2H5OH'],[1,'O2']],[[1,'CH3COOH'],[1,'H2O']]),
 R('phenol-preparation',[[1,'C6H5Cl'],[1,'NaOH']],[[1,'C6H5OH'],[1,'NaCl']]),
 R('phenol-sodium',[[2,'C6H5OH'],[2,'Na']],[[2,'C6H5ONa'],[1,'H2']]),
 R('phenol-base',[[1,'C6H5OH'],[1,'NaOH']],[[1,'C6H5ONa'],[1,'H2O']]),
 R('acid-magnesium',[[2,'CH3COOH'],[1,'Mg']],[[1,'(CH3COO)2Mg'],[1,'H2']]),
 R('acid-neutralisation',[[1,'CH3COOH'],[1,'NaOH']],[[1,'CH3COONa'],[1,'H2O']]),
 R('acid-reduction',[[1,'CH3COOH'],[2,'H2']],[[1,'C2H5OH'],[1,'H2O']]),
 R('benzoic-base',[[1,'C6H5COOH'],[1,'NaOH']],[[1,'C6H5COONa'],[1,'H2O']]),
 R('methyl-formate',[[1,'HCOOH'],[1,'CH3OH']],[[1,'HCOOCH3'],[1,'H2O']]),
 R('ester-acid',[[1,'CH3COOC2H5'],[1,'H2O']],[[1,'CH3COOH'],[1,'C2H5OH']]),
 R('ester-ammonia',[[1,'CH3COOC2H5'],[1,'NH3']],[[1,'CH3CONH2'],[1,'C2H5OH']]),
 R('benzoate-hydrolysis',[[1,'C6H5COOC2H5'],[1,'NaOH']],[[1,'C6H5COONa'],[1,'C2H5OH']]),
 R('tristearin',[[1,'C57H110O6'],[3,'NaOH']],[[1,'C3H8O3'],[3,'C18H35O2Na']]),
 R('methyl-salicylate',[[1,'C7H6O3'],[1,'CH3OH']],[[1,'C8H8O3'],[1,'H2O']]),
 R('aspirin-formation',[[1,'C7H6O3'],[1,'CH3COOH']],[[1,'C9H8O4'],[1,'H2O']]),
 R('aspirin-hydrolysis',[[1,'C9H8O4'],[1,'H2O']],[[1,'C7H6O3'],[1,'CH3COOH']]),
 R('glycerol-nitrate',[[1,'C3H8O3'],[3,'HNO3']],[[1,'C3H5N3O9'],[3,'H2O']])
);
for(let stage=1;stage<=4;stage++) verifiedReactions.push(R(`methane-chlorination-${stage}`,[[1,'CH4'],[stage,'Cl2']],[[1,methaneChlorination(stage).formula],[stage,'HCl']]));
for(const formula of ['CH4','C2H6','C3H8','C4H10','C6H14','C8H18','C2H4','C2H2','C6H6','C2H5OH','CH3COOH']) {
 const c=completeCombustion(formula);
 verifiedReactions.push(R(`combustion-${formula}`,[[c.fuel,formula],[c.oxygen,'O2']],[[c.carbonDioxide,'CO2'],[c.water,'H2O']]));
}

verifiedReactions.push(
 R('acid-carbonate',[[2,'CH3COOH'],[1,'Na2CO3']],[[2,'CH3COONa'],[1,'CO2'],[1,'H2O']]),
 R('acid-oxide',[[2,'CH3COOH'],[1,'CaO']],[[1,'(CH3COO)2Ca'],[1,'H2O']])
);
