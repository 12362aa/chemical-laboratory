export const FARADAY = 96500;
function nonNegative(v,name){if(!Number.isFinite(v)||v<0)throw new RangeError(`${name} must be finite and non-negative`);return v;}
function positive(v,name){nonNegative(v,name);if(v===0)throw new RangeError(`${name} must be positive`);return v;}
export const electrodes = [
  {id:'Mg',name:'الماغنسيوم',reduction:-2.375,z:2,molarMass:24.3,color:'#8f9aa5'},
  {id:'Al',name:'الألومنيوم',reduction:-1.670,z:3,molarMass:27,color:'#b8c0c8'},
  {id:'Zn',name:'الخارصين',reduction:-.76,z:2,molarMass:65.4,color:'#8f9aa5'},
  {id:'Fe',name:'الحديد',reduction:-.409,z:2,molarMass:55.86,color:'#717d89'},
  {id:'Ni',name:'النيكل',reduction:-.230,z:2,molarMass:58.7,color:'#b2b8b4'},
  {id:'Pb',name:'الرصاص',reduction:-.126,z:2,molarMass:207.2,color:'#707782'},
  {id:'Sn',name:'القصدير',reduction:-.147,z:2,molarMass:118.7,color:'#b8c0c7'},
  {id:'H',name:'الهيدروجين القياسي',reduction:0,z:2,molarMass:2,color:'#d3e8ed'},
  {id:'Cu',name:'النحاس',reduction:.34,z:2,molarMass:63.5,color:'#b66d39'},
  {id:'Ag',name:'الفضة',reduction:.8,z:1,molarMass:107.88,color:'#d4d9df'},
  {id:'Au',name:'الذهب',reduction:1.42,z:3,molarMass:196.98,color:'#d6b54d'},
];
export function cellPotential(anodeReduction,cathodeReduction){if(!Number.isFinite(anodeReduction)||!Number.isFinite(cathodeReduction))throw new RangeError('potentials must be finite');return cathodeReduction-anodeReduction;}
export function galvanicCell(first,second){
  const a=typeof first==='string'?electrodes.find(e=>e.id===first):first,b=typeof second==='string'?electrodes.find(e=>e.id===second):second;
  if(!a||!b)throw new RangeError('unknown electrode');
  const anode=a.reduction<=b.reduction?a:b,cathode=anode===a?b:a;
  const emf=cellPotential(anode.reduction,cathode.reduction);
  return {anode,cathode,emf,spontaneous:emf>0,electronDirection:`${anode.id} → ${cathode.id}`,currentDirection:`${cathode.id} → ${anode.id}`};
}
export const electricCharge=(current,seconds)=>nonNegative(current,'current')*nonNegative(seconds,'time');
export const equivalentMass=(molarMass,z)=>positive(molarMass,'molar mass')/positive(z,'electrons');
export const depositedMass=(charge,molarMass,z)=>nonNegative(charge,'charge')*equivalentMass(molarMass,z)/FARADAY;
export const requiredCharge=(mass,molarMass,z)=>nonNegative(mass,'mass')/equivalentMass(molarMass,z)*FARADAY;
export const electrolysisTime=(charge,current)=>nonNegative(charge,'charge')/positive(current,'current');
export const molesOfElectrons=charge=>nonNegative(charge,'charge')/FARADAY;
export function seriesDeposits(charge){return[{id:'Cu',mass:depositedMass(charge,63.5,2),equivalent:31.75},{id:'Ag',mass:depositedMass(charge,107.88,1),equivalent:107.88},{id:'Al',mass:depositedMass(charge,27,3),equivalent:9}];}
export function finiteDaniellTransfer(zincMoles,copperIonMoles,requestedMoles){
  const transfer=Math.min(nonNegative(zincMoles,'zinc'),nonNegative(copperIonMoles,'copper ion'),nonNegative(requestedMoles,'transfer'));
  return{transfer,zincLeft:zincMoles-transfer,copperIonLeft:copperIonMoles-transfer,electronMoles:2*transfer,copperDeposited:transfer,stopped:zincMoles-transfer===0||copperIonMoles-transfer===0};
}
export function batteryState(fraction,mode='discharge'){
  nonNegative(fraction,'fraction');if(fraction>1)throw new RangeError('fraction must not exceed one');
  return{chargedFraction:fraction,sulfateFraction:1-fraction,acidTrend:mode==='charge'?'يزداد تركيز الحمض':'يقل تركيز الحمض',densityLabel:fraction>=.95?'1.28–1.30 g/cm³ (مشحونة)':fraction<=.15?'أقل من 1.20 g/cm³ (تحتاج شحنًا)':'كثافة بين الحالتين؛ لا قراءة عددية مفترضة',cellVoltage:2.05,seriesVoltage:6*2.05,mode};
}
export function corrosionTarget(coating='none',scratched=true,sacrificial=false){
  if(sacrificial)return{metal:'Mg',ironProtected:true,reason:'الماغنسيوم أنود مضحٍّ يتآكل بدل الحديد ما دام متصلًا وموجودًا.'};
  if(coating!=='none'&&!scratched)return{metal:null,ironProtected:true,reason:'الغطاء السليم يعزل الحديد عن الوسط.'};
  if(coating==='Zn')return{metal:'Zn',ironProtected:true,reason:'الخارصين الأنشط أنود يتآكل أولًا حتى مع الخدش.'};
  return{metal:'Fe',ironProtected:false,reason:coating==='Sn'?'الحديد الأنشط أنود عند الخدش؛ القصدير كاثود في الخلية الموضعية.':'الحديد يتأكسد في الخلايا الموضعية بوجود الماء والأكسجين.'};
}
export const electrolysisRoles=()=>({anode:{sign:'+',process:'أكسدة',attracts:'أنيونات'},cathode:{sign:'−',process:'اختزال',attracts:'كاتيونات'}});
