export const superscript=value=>String(value).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
export const elements = [
 {symbol:'Sc',name:'السكانديوم',z:21,s:2,d:1,states:[3]}, {symbol:'Ti',name:'التيتانيوم',z:22,s:2,d:2,states:[2,3,4]},
 {symbol:'V',name:'الفانديوم',z:23,s:2,d:3,states:[2,3,4,5]}, {symbol:'Cr',name:'الكروم',z:24,s:1,d:5,states:[2,3,6]},
 {symbol:'Mn',name:'المنجنيز',z:25,s:2,d:5,states:[2,3,4,6,7]}, {symbol:'Fe',name:'الحديد',z:26,s:2,d:6,states:[2,3]},
 {symbol:'Co',name:'الكوبلت',z:27,s:2,d:7,states:[2,3,4]}, {symbol:'Ni',name:'النيكل',z:28,s:2,d:8,states:[2,3,4]},
 {symbol:'Cu',name:'النحاس',z:29,s:1,d:10,states:[1,2]}, {symbol:'Zn',name:'الخارصين',z:30,s:2,d:10,states:[2]},
];
export function orbitalState(symbol,charge=0){
 const e=elements.find(e=>e.symbol===symbol);if(!e)throw new RangeError('عنصر غير مدرج');
 if(!Number.isInteger(charge)||charge<0||(charge!==0&&!e.states.includes(charge)))throw new RangeError('شحنة غير صالحة');
 const s=Math.max(0,e.s-charge),d=e.d-Math.max(0,charge-e.s);
 const occupancy=Array.from({length:5},(_,i)=>(i<Math.min(5,d)?1:0)+(i<Math.max(0,d-5)?1:0));
 const unpaired=occupancy.filter(v=>v===1).length+(s===1?1:0);
 return {symbol,charge,s,d,occupancy,unpaired,magnetism:unpaired?'بارامغناطيسي':'ديامغناطيسي',transition:symbol!=='Zn',configuration:`[Ar] 3d${superscript(d)} 4s${superscript(s)}`};
}
export const atomicMasses={H:1,C:12,N:14,O:16,Na:23,Mg:24,Al:27,S:32,Cl:35.5,K:39,Ca:40,Cr:52,Mn:55,Fe:56,Co:59,Ni:59,Cu:63.5,Zn:65,Ag:108,Ba:137,P:31,I:127,Br:80,Pb:207};
// Hydrate dots join formula units. A leading number before a hydrate component
// belongs to that component; equation coefficients for a whole hydrate use a space.
export function formulaAtoms(formula){
 const text=String(formula);if(!text||/\s/.test(text))throw new RangeError('صيغة غير صالحة');
 const total={};
 for(let term of text.replaceAll('·','.').split('.')){
  if(!term)throw new RangeError('جزء صيغة فارغ');
  let multiplier=1;const lead=term.match(/^(\d+)(?=[A-Z(])/);
  if(lead){multiplier=Number(lead[1]);term=term.slice(lead[1].length);}
  if(!Number.isSafeInteger(multiplier)||multiplier<=0)throw new RangeError('معامل صيغة غير صالح');
  const tokens=term.match(/[A-Z][a-z]?|\d+|[()]/g)||[];
  if(!tokens.length||tokens.join('')!==term)throw new RangeError('صيغة غير مدعومة');
  let p=0;
  function group(nested=false){
   const out={};let entries=0;
   while(p<tokens.length&&tokens[p]!==')'){
    let sub={};const t=tokens[p++];
    if(t==='('){sub=group(true);if(tokens[p++]!==')')throw new RangeError('قوس ناقص');}
    else if(/^[A-Z]/.test(t)){sub[t]=1;}
    else throw new RangeError('صيغة غير صالحة');
    let n=1;if(/^\d+$/.test(tokens[p]||''))n=Number(tokens[p++]);
    if(!Number.isSafeInteger(n)||n<=0)throw new RangeError('دليل صيغة غير صالح');
    for(const[k,v]of Object.entries(sub))out[k]=(out[k]||0)+v*n;
    entries++;
   }
   if(!entries||(nested&&p>=tokens.length))throw new RangeError('مجموعة فارغة أو قوس ناقص');
   return out;
  }
  const atoms=group();if(p!==tokens.length)throw new RangeError('قوس زائد');
  for(const[k,v]of Object.entries(atoms))total[k]=(total[k]||0)+v*multiplier;
 }
 return total;
}
export function molarMass(formula){return Object.entries(formulaAtoms(formula)).reduce((sum,[symbol,n])=>{if(!atomicMasses[symbol])throw new RangeError('كتلة ذرية غير مدرجة');return sum+n*atomicMasses[symbol];},0);}
function balancedTerm(raw){
 let text=raw.trim(),coefficient=1;
 const separated=text.match(/^(\d+)\s+(.+)$/);
 const compact=!/[.·]/.test(text)&&text.match(/^(\d+)(?=[A-Za-z(])(.+)$/);
 const lead=separated||compact;
 if(lead){coefficient=Number(lead[1]);text=lead[2].trim();}
 if(!Number.isSafeInteger(coefficient)||coefficient<=0||!text)return null;
 if(text==='e^-')return{coefficient,charge:-1,atoms:{}};
 let charge=0;
 const marked=text.match(/\^(\d*)([+-])$/);
 const atomIon=!marked&&text.match(/^([A-Z][a-z]?)(\d*)([+-])$/);
 if(marked){charge=Number(marked[1]||1)*(marked[2]==='+'?1:-1);text=text.slice(0,marked.index);}
 else if(atomIon){charge=Number(atomIon[2]||1)*(atomIon[3]==='+'?1:-1);text=atomIon[1];}
 let atoms;try{atoms=formulaAtoms(text);}catch{return null;}
 return{coefficient,charge,atoms};
}
export function isBalanced(equation){
 if(typeof equation!=='string')return false;
 const sides=equation.split(/→|⇌/);if(sides.length!==2)return false;
 const totals=sides.map(side=>{
  const out={charge:0};
  for(const raw of side.trim().split(/\s+\+\s+|\+(?=[A-Z\d(])/)){
   const term=balancedTerm(raw);if(!term)return null;
   out.charge+=term.charge*term.coefficient;
   for(const[k,v]of Object.entries(term.atoms))out[k]=(out[k]||0)+v*term.coefficient;
  }
  return out;
 });
 if(totals.some(t=>!t))return false;
 return[...new Set([...Object.keys(totals[0]),...Object.keys(totals[1])])].every(k=>Math.abs((totals[0][k]||0)-(totals[1][k]||0))<1e-9);
}
export function oreIronFraction(formula){const a=formulaAtoms(formula);return (a.Fe||0)*56/molarMass(formula);}
export function reactionExtent(reactants,coefficients,products){
 if(reactants.length!==coefficients.length||!reactants.length||[...reactants,...coefficients,...products].some(x=>!Number.isFinite(x))||reactants.some(x=>x<0)||coefficients.some(x=>x<=0)||products.some(x=>x<0))throw new RangeError('كميات ومعاملات غير صالحة');
 const extent=Math.min(...reactants.map((n,i)=>n/coefficients[i]));return{extent,remaining:reactants.map((n,i)=>Math.max(0,n-extent*coefficients[i])),products:products.map(n=>n*extent)};
}
export const ironReactions=[
 {id:'air',label:'هواء مع تسخين للاحمرار',equation:'3Fe + 2O2 → Fe3O4',conditions:'حديد مسخن لدرجة الاحمرار',product:'Fe3O4',color:'#242c33',gas:'',needsHeat:true},
 {id:'steam',label:'بخار ماء عند500°C',equation:'3Fe + 4H2O → Fe3O4 + 4H2',conditions:'500°C وبخار ماء',product:'Fe3O4',color:'#242c33',gas:'H2',needsHeat:true},
 {id:'chlorine',label:'كلور وتسخين',equation:'2Fe + 3Cl2 → 2FeCl3',conditions:'تسخين',product:'FeCl3',color:'#a7a58b',gas:'',needsHeat:true},
 {id:'sulfur',label:'كبريت وتسخين',equation:'Fe + S → FeS',conditions:'تسخين',product:'FeS',color:'#333d44',gas:'',needsHeat:true},
 {id:'hcl',label:'HCl مخفف',equation:'Fe + 2HCl → FeCl2 + H2',conditions:'حمض هيدروكلوريك مخفف',product:'FeCl2',color:'#9bc7ad',gas:'H2'},
 {id:'dilute',label:'H2SO4 مخفف',equation:'Fe + H2SO4 → FeSO4 + H2',conditions:'حمض كبريتيك مخفف',product:'FeSO4',color:'#9bc7ad',gas:'H2'},
 {id:'concentrated',label:'H2SO4 مركز ساخن',equation:'3Fe + 8H2SO4 → FeSO4 + Fe2(SO4)3 + 4SO2 + 8H2O',conditions:'مركز ساخن',product:'أملاح الحديد(II) و(III)',color:'#9cae92',gas:'SO2',needsHeat:true},
 {id:'passive',label:'HNO3 مركز',equation:'',conditions:'تتكون طبقة أكسيد واقية؛ خمول ظاهري',product:'طبقة واقية',color:'#778995',gas:''},
];
export const oxideReactions=[
 {id:'precipitate',from:'FeCl3',to:'Fe(OH)3',equation:'FeCl3 + 3NH4OH → Fe(OH)3 + 3NH4Cl',conditions:'إضافة NH4OH إلى محلول FeCl3',color:'#a94f36'},
 {id:'partial3co',from:'Fe2O3',to:'FeO',equation:'Fe2O3 + CO → 2FeO + CO2',conditions:'400–700°C',gas:'CO2',color:'#242c33'},
 {id:'partial4co',from:'Fe3O4',to:'FeO',equation:'Fe3O4 + CO → 3FeO + CO2',conditions:'400–700°C',gas:'CO2',color:'#242c33'},
 {id:'fullh2',from:'Fe2O3',to:'Fe',equation:'Fe2O3 + 3H2 → 2Fe + 3H2O',conditions:'أعلى من 700°C',gas:'H2O بخار',color:'#8895a0'},
 {id:'oxalate',gas:'CO + CO2',from:'FeC2O4',to:'FeO',equation:'FeC2O4 → FeO + CO + CO2',conditions:'تسخين بمعزل عن الهواء',color:'#242c33'},
 {id:'partial3',gas:'H2O بخار',from:'Fe2O3',to:'FeO',equation:'Fe2O3 + H2 → 2FeO + H2O',conditions:'400–700°C',color:'#242c33'},
 {id:'partial4',gas:'H2O بخار',from:'Fe3O4',to:'FeO',equation:'Fe3O4 + H2 → 3FeO + H2O',conditions:'400–700°C',color:'#242c33'},
 {id:'oxidize2',from:'FeO',to:'Fe2O3',equation:'4FeO + O2 → 2Fe2O3',conditions:'هواء ساخن',color:'#b5533d'},
 {id:'acid2',from:'FeO',to:'FeSO4',equation:'FeO + H2SO4 → FeSO4 + H2O',conditions:'حمض مخفف',color:'#9bc7ad'},
 {id:'hydroxide',gas:'H2O بخار',from:'Fe(OH)3',to:'Fe2O3',equation:'2Fe(OH)3 → Fe2O3 + 3H2O',conditions:'أعلى من200°C',color:'#b5533d'},
 {id:'sulfate',gas:'SO2 + SO3',from:'FeSO4',to:'Fe2O3',equation:'2FeSO4 → Fe2O3 + SO2 + SO3',conditions:'تسخين شديد',color:'#b5533d'},
 {id:'acid3',from:'Fe2O3',to:'Fe2(SO4)3',equation:'Fe2O3 + 3H2SO4 → Fe2(SO4)3 + 3H2O',conditions:'مركز ساخن',color:'#c1ac81'},
 {id:'low',gas:'CO2',from:'Fe2O3',to:'Fe3O4',equation:'3Fe2O3 + CO → 2Fe3O4 + CO2',conditions:'230–300°C',color:'#242c33'},
 {id:'acid4',from:'Fe3O4',to:'FeSO4 + Fe2(SO4)3',equation:'Fe3O4 + 4H2SO4 → FeSO4 + Fe2(SO4)3 + 4H2O',conditions:'مركز ساخن',color:'#b2ab87'},
 {id:'oxidize4',from:'Fe3O4',to:'Fe2O3',equation:'4Fe3O4 + O2 → 6Fe2O3',conditions:'تسخين في الهواء',color:'#b5533d'},
 {id:'full',gas:'CO2',from:'Fe2O3',to:'Fe',equation:'Fe2O3 + 3CO → 2Fe + 3CO2',conditions:'أعلى من700°C',color:'#8895a0'},
];
export function furnaceState(route,stage,ore='FeCO3'){
 const maximum=route==='prepare'?4:3;
 if(!['blast','midrex','steel','prepare'].includes(route)||!Number.isInteger(stage)||stage<0||stage>maximum)throw new RangeError('مرحلة غير صالحة');
 if(route==='prepare'&&!['FeCO3','2Fe2O3.3H2O'].includes(ore))throw new RangeError('خام تحميص غير مدرج');
 const stages=route==='prepare'?[
  {label:'خام وشوائب قبل التجهيز',equation:'',solid:ore,gas:''},
  {label:'تكسير لتعديل حجم الخام',equation:'',solid:ore,gas:''},
  {label:'تلبيد الناعم في حبيبات مناسبة',equation:'',solid:ore,gas:''},
  {label:'تركيز بفصل الشوائب',equation:'',solid:ore,gas:''},
  ore==='FeCO3'?{label:'تحميص في الهواء؛ محصلة التحلل ثم الأكسدة',equation:'4FeCO3 + O2 → 2Fe2O3 + 4CO2',solid:'Fe2O3',gas:'CO2'}:{label:'تحميص وطرد ماء التبلر',equation:'2Fe2O3.3H2O → 2Fe2O3 + 3H2O',solid:'Fe2O3',gas:'H2O بخار'}
 ]:route==='steel'?[
  {label:'حديد ناتج من الاختزال يحتوي شوائب',equation:'',solid:'حديد وشوائب',gas:''},
  {label:'إزالة الشوائب بالطريقة الصناعية المختارة',equation:'',solid:'حديد أنقى نسبيًا',gas:''},
  {label:'إضافة العناصر المطلوبة للخواص',equation:'',solid:'حديد وإضافات',gas:''},
  {label:'إنتاج الصلب بالخواص المطلوبة',equation:'',solid:'صلب',gas:''}
 ]:route==='blast'?[
  {label:'شحنة الهيماتيت والكوك',equation:'',solid:'Fe2O3',gas:''},
  {label:'احتراق الكوك',equation:'C + O2 → CO2',solid:'Fe2O3',gas:'CO2'},
  {label:'تكوين العامل المختزل',equation:'CO2 + C → 2CO',solid:'Fe2O3',gas:'CO'},
  {label:'اختزال الخام',equation:'Fe2O3 + 3CO → 2Fe + 3CO2',solid:'Fe',gas:'CO2'}
 ]:[
  {label:'خام مجهز وغاز طبيعي',equation:'',solid:'Fe2O3',gas:'CH4'},
  {label:'تكوين الغاز المائي',equation:'2CH4 + CO2 + H2O → 3CO + 5H2',solid:'Fe2O3',gas:'CO + H2'},
  {label:'تماس الغاز بالخام',equation:'',solid:'Fe2O3',gas:'CO + H2'},
  {label:'الحديد الناتج',equation:'2Fe2O3 + 3CO + 3H2 → 4Fe + 3CO2 + 3H2O',solid:'Fe',gas:'CO2 + H2O'}
 ];
 return{route,stage,...stages[stage]};
}
