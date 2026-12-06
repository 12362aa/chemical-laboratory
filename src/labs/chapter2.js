import {chemHTML,escapeHTML as h} from './kit.js';
import {anions,cations,qualitativeResult,titrationState,titrationConcentration,indicators,hydrateAnalysis,gravimetricMass,moleRelationships,aluminiumElectronMoles} from '../chemistry/chapter2.js';
import {labShell,svg,svgText,testTube,particleCloud,fieldSelect as select,labButton as button,plainChem} from './chapter1.js';

const drop=(x,y,color='#c5d9e9',opacity=1)=>`<path d="M${x} ${y}q-9 17 0 23q9-6 0-23Z" fill="${color}" fill-opacity="${opacity}" stroke="#8193a8" stroke-width="1"/>`;
const bubbles=(x,y,p,count=12,color='none')=>Array.from({length:count},(_,i)=>`<circle cx="${x+Math.sin(i*3.7)*27}" cy="${y-((i*19+p*100)%124)}" r="${3+i%3}" fill="${color}" stroke="#8998aa" stroke-opacity=".65" stroke-width="1.3"/>`).join('');
function qualitative(host,lesson){
 const kind=lesson.lab.type==='cations'?'cation':'anion';
 const group={'anions-hcl':'hcl','anions-halides':'sulfuric','anions-barium':'barium'}[lesson.lab.type];
 const items=kind==='cation'?cations:group?anions.filter(a=>a.group===group):anions;
 const get=s=>items.find(i=>i.id===s.id),getTest=s=>get(s).tests.find(t=>t.key===s.key);
 function result(s){
  if(!s.added)return{observation:'العينة جاهزة. اختر اختبارًا موثقًا ثم أضف الكاشف إلى الأنبوبة.',equations:[]};
  return qualitativeResult(kind,s.id,s.key,{excess:s.follow==='excess',acid:s.follow==='acid',ammonia:s.follow==='ammonia',air:s.follow==='air',disturb:s.follow==='disturb',prolongedGas:s.follow==='prolonged',heat:s.follow==='heat',light:s.follow==='light',nitric:s.follow==='nitric',carbonatedWater:s.follow==='carbonated',copper:s.follow==='copper'});
 }
 function following(s){
  const t=getTest(s),list=[['none','لا اختبار إضافيًا']];
  if(t.excessSoluble)list.push(['excess','إضافة وفرة NaOH']);
  if(t.ammonia)list.push(['ammonia','إضافة محلول النشادر']);
  if(t.acidSoluble!==undefined)list.push(['acid','إضافة HCl المخفف']);
  if(t.air)list.push(['air','التعرض للهواء']);
  if(t.excessGasClears)list.push(['prolonged','استمرار مرور CO2 في ماء الجير']);
  if(t.ring)list.push(['disturb','اختبر أثر الرج أو التسخين']);
  if(s.id==='sulfite'&&s.key==='silver')list.push(['heat','تسخين الراسب']);
  if(['chloride','bromide'].includes(s.id)&&s.key==='silver')list.push(['light','التعرض للضوء']);
  if(t.nitricSoluble)list.push(['nitric',s.id==='copper'?'إضافة HNO3 الساخن':'إضافة HNO3']);
  if(t.carbonatedWater)list.push(['carbonated','إضافة ماء يحتوي CO2']);
  if(s.id==='nitrate'&&s.key==='concentrated')list.push(['copper','إضافة خراطة Cu']);
  return list;
 }
 function refreshFollow(s){const follow=host.querySelector('[data-control=follow]');follow.innerHTML=following(s).map(([v,t])=>`<option value="${v}">${h(plainChem(t))}</option>`).join('');follow.disabled=!s.added||following(s).length===1;}
 function refresh(s){host.querySelector('[data-control=test]').innerHTML=get(s).tests.map(t=>`<option value="${t.key}">${h(plainChem(t.reagent))}</option>`).join('');refreshFollow(s);}
 return labShell(host,lesson,{
  initial:()=>({id:items[0].id,key:items[0].tests[0].key,added:false,follow:'none'}),
  controls:s=>select(kind==='cation'?'الكاتيون المختبر':'الأنيون المختبر','sample',items.map(i=>[i.id,`${i.name} ${i.symbol}`]),s.id)+
   select('الكاشف والشرط الموثقان','test',get(s).tests.map(t=>[t.key,t.reagent]),s.key)+
   select('أجر اختبارًا إضافيًا بعد الإضافة','follow',following(s),s.follow).replace('<select','<select disabled')+button('add','أضف الكاشف إلى العينة'),
  act:(s,a,v)=>{
   if(a==='sample'){s.id=v;s.key=get(s).tests[0].key;s.added=false;s.follow='none';refresh(s);}
   if(a==='test'){s.key=v;s.added=false;s.follow='none';refreshFollow(s);}
   if(a==='follow'&&s.added)s.follow=v;
   if(a==='add'){s.added=true;refreshFollow(s);}
   host.querySelector('[data-action=add]').disabled=s.added;return s;
  },
  draw:(s,p)=>{
   const t=getTest(s),r=result(s),has=s.added,flame=t.flame;
   const original=qualitativeResult(kind,s.id,s.key);
   const forming=has&&r.precipitate,vanishing=has&&r.dissolved&&original.precipitate;
   const additional=s.follow!=='none';
   const amount=forming?(additional?1:p):vanishing?1-p:0;
   let solidColor=vanishing?original.color:r.color;
   if(additional&&!r.dissolved&&/^#[0-9a-f]{6}$/i.test(original.color)&&/^#[0-9a-f]{6}$/i.test(r.color)){const rgb=[1,3,5].map(i=>Math.round(parseInt(original.color.slice(i,i+2),16)*(1-p)+parseInt(r.color.slice(i,i+2),16)*p));solidColor=`rgb(${rgb.join(',')})`;}
   const reagentColor=s.key==='iodine'?'#a86b35':s.key==='permanganate'?'#8750aa':'#d8e5ef';
   let apparatus='';
   if(flame){
    apparatus=`<path d="M260 310h170v20H260Zm67-98h35v98h-35" fill="#8d96a1" stroke="#5d6673" stroke-width="3"/><path d="M309 211q-18-45 12-80q-4 29 20 39q-9-47 17-80q-4 45 18 71q23 32-4 53Z" fill="${has?flame:'#aab6cb'}" opacity="${has?.85:.25}" transform="translate(0,${has?Math.sin(p*11)*3:0})"/><path d="M367 112L527 65" stroke="#a6aab2" stroke-width="6"/>${has?'<circle cx="368" cy="112" r="8" fill="#d9d8d1"/>':''}${svgText(559,55,'عينة ملح كالسيوم',17)}${svgText(530,273,has?'لهب أحمر طوبي':'أدخل العينة في اللهب',18)}${svgText(350,354,'اختبار جاف مستقل عن الترسيب',18)}`;
   }else{
    apparatus=`<path d="M216 309h178" stroke="#8692a2" stroke-width="9"/><path d="M245 310v26m120-26v26" stroke="#8692a2" stroke-width="7"/>${testTube(245,94,135,211,'#dce4f0')}<path d="M257 208h111v77q-2 18-19 18h-74q-18 0-18-18Z" fill="#f1f4f7" fill-opacity=".18"/>`;
    if(has&&r.fade)apparatus+=`<path d="M257 208h111v77q-2 18-19 18h-74q-18 0-18-18Z" fill="${reagentColor}" fill-opacity="${(1-p)*.65}"/>`;
    if(amount>0&&original.precipitate!=='S')apparatus+=`<path d="M258 ${300-29*amount}q55-8 110 0v${29*amount}H258Z" fill="${solidColor}" stroke="#a5a4aa" stroke-width=".8"/>${particleCloud(312,267,Math.ceil(amount*14),solidColor,p)}`;
    if(has&&original.precipitate==='S')apparatus+=particleCloud(312,248,Math.ceil(24*p),'#e8cf55',p);
    if(has&&r.copperEnhanced)apparatus+='<path d="M281 285l17-7 13 11 19-8 16 12" fill="none" stroke="#aa8463" stroke-width="5"/>';
    if(has&&t.ring){
     apparatus+=`<path d="M257 229h111v66H257Z" fill="#d5d0c5" fill-opacity="${.38*(r.ring?1:1-p)}"/><path d="M257 207h111v22H257Z" fill="#cbdce7" fill-opacity="${.22*(r.ring?1:1-p)}"/><path d="M257 229h111" stroke="#885334" stroke-width="${11*(r.ring?p:1-p)}"/>${svgText(524,225,r.ring?'حلقة عند الحد الفاصل':'اختلطت الطبقتان؛ زالت الحلقة',16)}<path d="M383 229h32" stroke="currentColor"/>`;
    }
    if(has&&r.gas){
     const gasColor=s.id==='nitrite'?'none':r.gasColor||'none';
     apparatus+=bubbles(312,265,p,14,gasColor);
     if(t.cloud||t.detector){
      apparatus+='<path d="M378 116h94v44" fill="none" stroke="#93a0b1" stroke-width="7"/>';
      if(t.excessGasClears){
       apparatus+=`<path d="M447 171v116q0 18 18 18h63q18 0 18-18V171" fill="#dce4f0" fill-opacity=".18" stroke="#8999ae" stroke-width="3"/><path d="M472 158v113" stroke="#93a0b1" stroke-width="6"/><path d="M454 240h85v48q0 10-13 10h-59q-13 0-13-10Z" fill="${r.cloud?'#f5f2e7':'#eef3f7'}" fill-opacity="${r.cleared?.88-.73*p:r.cloud?.15+.73*p:.15}"/>${bubbles(485,285,p,6)}${svgText(501,342,r.cleared?'زالت العكارة في وفرة CO2':'ماء الجير: CaCO3 أبيض',16)}`;
      }else if(s.id==='chloride'){
       apparatus+=`<path d="M531 124l-45 49" stroke="#acb3c0" stroke-width="8"/>${particleCloud(478,171,14,'#edeae1',p)}${svgText(540,303,'سحب NH4Cl بيضاء',17)}${svgText(537,332,'ساق مبللة بالنشادر',16)}`;
      }else{
       const before=s.id==='sulfite'?'#d88f3b':s.id==='iodide'?'#e9e5d8':'#e9e5d8';
       apparatus+=`<rect x="449" y="167" width="58" height="97" rx="3" fill="${before}" stroke="#a3a2a8"/><rect x="451" y="${262-63*p}" width="54" height="${63*p}" fill="${t.detector||'#dfcb54'}"/>${svgText(520,304,s.id==='sulfide'?'أسيتات الرصاص: سواد PbS':s.id==='sulfite'?'ثاني الكرومات: برتقالي → أخضر':'ورقة نشا مبللة',16)}`;
      }
     }else{
      apparatus+=`<path d="M376 115h62" stroke="#93a0b1" stroke-width="7"/>${particleCloud(459,111,r.copperEnhanced?18:11,r.gasColor||'#d9dfe6',p)}${svgText(526,209,s.id==='nitrite'?'NO عديم اللون → NO2 بني':r.gas,18)}`;
     }
    }
    apparatus+=`<g transform="translate(0,${has?p*32:0})"><path d="M297 31h30v30l-15 23-15-23Z" fill="${reagentColor}" stroke="#8896a9" stroke-width="2"/>${has?drop(312,88,reagentColor):''}</g>`;
    if(s.follow==='heat'||s.key==='heatmagnesium'||s.key==='concentrated')apparatus+=`<path d="M289 349q-17-24 6-39q-4 16 10 23q-4-24 12-39q-4 25 15 41q7 9 0 14Z" fill="#df9c54" opacity="${has?.9:.2}"/>`;
    apparatus+=svgText(126,120,'الكاشف المختار',16)+svgText(126,153,t.reagent.length>24?'تفصيله في الضابط أعلاه':t.reagent,16)+svgText(312,365,!has?'العينة قبل إضافة الكاشف':r.dissolved?'اختفى الراسب في الاختبار التالي':r.precipitate?r.precipitate:r.ring?'حلقة بنية':'لاحظ الجهاز والدليل',17);
   }
   return svg(`${svgText(358,25,`${get(s).name} — ${get(s).symbol}`,22)}${apparatus}`,'جهاز كشف نوعي تتغير فيه القطرات والراسب أو الغاز وكاشفه أو طبقتا الحلقة أو لهب الكالسيوم وفق العينة المختارة');
  },
  readings:s=>{const r=result(s);return{'العينة':`${get(s).name} ${get(s).symbol}`,'الكاشف والشرط':getTest(s).reagent,'المشاهدة الموثقة':r.observation,'المعادلات':r.equations?.join(' ؛ ')||'لا معادلة إضافية لهذا الاختبار الوصفي','الخطوة الإضافية':following(s).find(([v])=>v===s.follow)?.[1]||'لا يوجد'};},
  note:'كل اختيار يمثل كشفًا بعينه من جداول الباب: المادة والكاشف والشرط واللون محددة في القراءة. الزجاج شفاف بتظليل محايد؛ ألوان الرواسب والغازات والكواشف فقط تحمل معنى كيميائيًا. تغيير اختبار التأكيد يعيد تمثيل أثره على عينة مماثلة، ولا يعني عكس تفاعل تم بالفعل. القطرات والجسيمات انتقال بصري رمزي وليست حجومًا أو سرعات مقيسة. لا تُشم الغازات ولا تحضر هذه التجارب منزليًا.'
 });
}
function foundations(host,lesson){
 return labShell(host,lesson,{
 initial:()=>({sample:'CO2',mass:4.4,volume:100,ions:.2}),
 controls:s=>select('العلاقة المراد دراستها','sample',[['CO2','غاز CO2 عند STP'],['O2','غاز O2 عند STP'],['NaOH','مذاب NaOH في محلول'],['Al','اختزال Al3+ إلى Al']],s.sample)+
 `<div class="control-field" data-foundation-field="mass" ${s.sample==='Al'?'hidden':''}><label for="ch12-foundation-mass">كتلة العينة g</label><input id="ch12-foundation-mass" type="number" data-control="mass" min="0" max="1000" step="0.1" value="${s.mass}"></div><div class="control-field" data-foundation-field="volume" ${s.sample!=='NaOH'?'hidden':''}><label for="ch12-foundation-volume">حجم المحلول mL</label><input id="ch12-foundation-volume" type="number" data-control="volume" min="1" max="5000" step="1" value="${s.volume}"></div><div class="control-field" data-foundation-field="ions" ${s.sample!=='Al'?'hidden':''}><label for="ch12-foundation-ions">كمية Al3+ بوحدة mol</label><input id="ch12-foundation-ions" type="number" data-control="ions" min="0" max="10" step="0.1" value="${s.ions}"></div>`,
 act:(s,a,v,event)=>{if(a==='sample'){s.sample=v;for(const key of ['mass','volume','ions'])host.querySelector(`[data-foundation-field=${key}]`).hidden=key==='mass'?v==='Al':key==='volume'?v!=='NaOH':v!=='Al';}else if(['mass','volume','ions'].includes(a)){const n=Number(v),max={mass:1000,volume:5000,ions:10}[a];if(Number.isFinite(n)&&n>=0&&(a!=='volume'||n>0)&&n<=max)s[a]=n;else event.target.value=s[a];}return s;},
 draw:(s,p)=>{
  const a=moleRelationships(s.sample==='Al'?'Al':s.sample,s.mass,s.volume);
  if(s.sample==='Al')return svg(`${svgText(360,32,'نسبة الاختزال: ثلاث إلكترونات لكل أيون',23)}<circle cx="179" cy="174" r="63" fill="#c4d5e4" fill-opacity=".2" stroke="#8da0b6" stroke-width="3"/>${svgText(179,184,'Al³⁺',32)}<path d="M277 174H448" stroke="currentColor" stroke-width="3"/><path d="M431 160l21 14-21 14" fill="none" stroke="currentColor" stroke-width="3"/>${Array.from({length:3},(_,i)=>`<circle cx="${278+p*154}" cy="${139+i*35}" r="10" fill="#c79b5e"/>${svgText(278+p*154,144+i*35,'−',17)}`).join('')}<circle cx="542" cy="174" r="63" fill="#b7c1cb" fill-opacity=".45" stroke="#8793a0" stroke-width="3"/>${svgText(542,184,'Al',32)}${svgText(180,290,`${s.ions.toFixed(2)} mol من الأيونات`,20)}${svgText(533,290,`${aluminiumElectronMoles(s.ions).toFixed(2)} mol إلكترونات لازمة`,20)}${svgText(359,342,'عدد الرموز ثابت للتوضيح؛ الكمية الحقيقية في القراءة',17)}`,'نموذج انتقال ثلاثة إلكترونات إلى أيون ألومنيوم مع حساب كمية الإلكترونات');
  if(s.sample==='NaOH'){
   const level=280-Math.min(180,s.volume/5000*180);
   return svg(`${svgText(360,32,'من كتلة المذاب إلى تركيز المحلول',23)}<path d="M249 74v207q0 25 24 25h173q24 0 24-25V74" fill="#d6e1ed" fill-opacity=".15" stroke="#8b9eb4" stroke-width="3"/><path d="M260 ${level}h199v${299-level}H260Z" fill="#d8e5ef" fill-opacity=".3"/>${particleCloud(361,Math.min(274,level+45),s.mass>0?16:0,'#c29a69',p)}${svgText(119,163,`${s.mass.toFixed(1)} g NaOH`,21)}${svgText(598,163,`${s.volume} mL`,21)}${svgText(360,343,`M = ${a.moles.toFixed(4)} ÷ ${(s.volume/1000).toFixed(3)} L`,22)}`,'وعاء محلول يتغير منسوبه مع الحجم وتظهر فيه رموز مذاب مع حساب التركيز');
  }
  const height=70+Math.min(180,a.gasLitresSTP/22.4*35);
  return svg(`${svgText(360,32,'غاز عند STP: تحويل الكتلة إلى كمية وحجم',23)}<path d="M122 279h465v37H122Z" fill="#919eae"/><rect x="194" y="82" width="309" height="195" rx="15" fill="#d6e1ed" fill-opacity=".16" stroke="#879ab1" stroke-width="3"/><path d="M${220+height} 93v171" stroke="#929ca9" stroke-width="13"/><path d="M${220+height} 177h78" stroke="#929ca9" stroke-width="10"/>${particleCloud(281,183,s.mass>0?20:0,'#bac9da',p)}${svgText(124,155,`${s.mass.toFixed(1)} g`,22)}${svgText(595,155,s.sample,25)}${svgText(356,353,`${a.gasLitresSTP.toFixed(3)} L عند STP`,24)}`,'حجرة غاز بمكبس يتحرك نوعيًا مع الكمية وقراءة حجم محسوب عند STP');
 },
 readings:s=>{
  if(s.sample==='Al')return{'الأيونات':`${s.ions} mol Al3+`,'إلكترونات الاختزال':`${aluminiumElectronMoles(s.ions).toFixed(3)} mol إلكترونات`,'عدد الإلكترونات':(aluminiumElectronMoles(s.ions)*6.02e23).toExponential(4),'المعادلة':'Al3+ + 3e^- → Al'};
  const a=moleRelationships(s.sample,s.mass,s.volume);
  return{'الكتلة المولية':`${a.molarMass} g/mol`,'كمية المادة':`${a.moles.toFixed(5)} mol`,'عدد الجسيمات':a.particles.toExponential(4),'القياس المحسوب':s.sample==='NaOH'?`${a.molarity.toFixed(5)} mol/L`:`${a.gasLitresSTP.toFixed(5)} L عند STP`,'كثافة الغاز عند STP':s.sample==='NaOH'?'لا تطبق علاقة الغاز على المحلول':`${a.gasDensitySTP.toFixed(5)} g/L`};
 },
 note:'تطبيق علاقات صفحة المراجعة: عدد أفوجادرو 6.02×10^23 والحجم المولي 22.4 L/mol عند STP فقط. منسوب المحلول يتبع حجمه، وموضع المكبس والجسيمات رمزيان غير مدرجين؛ لا يمثلان مقياس جهاز فعلي. مدخل كمية Al3+ مستقل عن كتلة العينة، ومدخل حجم المحلول يخص NaOH فقط.'
 });
}
function titration(host,lesson){return labShell(host,lesson,{
 initial:()=>({volume:0,indicator:'bromothymol',sample:'sodium',increment:1,prepared:false,lastAction:''}),
 controls:s=>select('العينة داخل الدورق','sample',[['sodium','25mL NaOH،مجهول للمتعلم'],['calcium','20mL Ca(OH)2،مجهول للمتعلم']],s.sample)+select('الدليل','indicator',Object.entries(indicators).map(([k,v])=>[k,v.name]),s.indicator)+select('حجم الإضافة mL','increment',[[.1,'0.1mL'],[.5,'0.5mL'],[1,'1mL'],[5,'5mL']],s.increment)+button('transfer','انقل عينة جديدة بالماصة')+button('deliver','أضف من السحاحة').replace('<button','<button disabled'),
 act:(s,a,v)=>{if(a==='sample'){s.sample=v;s.volume=0;s.prepared=false;host.querySelector('[data-action=deliver]').disabled=true;}if(a==='indicator'){s.indicator=v;s.lastAction='indicator';}if(a==='increment')s.increment=Number(v);if(a==='transfer'){s.prepared=true;s.volume=0;s.lastAction='transfer';host.querySelector('[data-action=deliver]').disabled=false;}if(a==='deliver'&&s.prepared){s.volume=Math.min(50,Math.round((s.volume+s.increment)*10)/10);s.lastAction='deliver';host.querySelector('[data-action=deliver]').disabled=s.volume>=50;}return s;},
 draw:(s,p)=>{const calcium=s.sample==='calcium',v=titrationState({acidM:calcium?.5:.1,baseM:calcium?.3125:.084,baseMl:calcium?20:25,acidMl:s.volume,acidCoefficient:calcium?2:1}),color=indicators[s.indicator][v.medium][1],level=48+s.volume*3;
 return svg(`<path d="M172 31v292h95" stroke="#6d8379" stroke-width="8" fill="none"/><path d="M173 72h143" stroke="#6d8379" stroke-width="8"/><rect x="298" y="32" width="34" height="190" rx="5" fill="#c4dcd8" fill-opacity=".25" stroke="#72968b" stroke-width="3"/><path d="M303 ${level}h24v${Math.max(0,215-level)}h-24Z" fill="#9bc1cc" fill-opacity=".68"/>${Array.from({length:11},(_,i)=>`<path d="M327 ${48+i*15}h${i%2?8:13}" stroke="currentColor"/>${i%2?'':svgText(359,54+i*15,i*5,13)}`).join('')}<path d="M315 222v19l8 14" stroke="#72968b" stroke-width="5" fill="none"/><path d="M300 231h32" stroke="#b47a4b" stroke-width="6"/>${s.volume>0&&s.lastAction==='deliver'?`<path d="M322 ${253+p*30}q-7 12 0 15q7-3 0-15" fill="#9bc1cc"/>`:''}<path d="M298 270h48v18l49 52q8 15-10 15H260q-18 0-10-15l48-52Z" fill="#bdd6ce" fill-opacity=".18" stroke="#72968b" stroke-width="3"/><path d="M279 310h88l24 32q4 9-8 9H263q-12 0-8-9Z" fill="${color}" opacity="${s.prepared?.83:0}"/><path d="M275 324q42 ${319+Math.sin(p*7)*4} 90 0" stroke="#f0eee4" stroke-opacity=".6" fill="none"/>${s.prepared&&s.lastAction==='transfer'?`<path d="M478 140l-106 105" stroke="#9ca9b9" stroke-width="5"/><ellipse cx="430" cy="188" rx="11" ry="25" transform="rotate(45 430 188)" fill="#dce4ef" fill-opacity=".5" stroke="#9ca9b9"/>${drop(363,244+p*29)}`:''}${svgText(505,64,calcium?'HCl 0.5mol/L':'HCl 0.1mol/L',19)}${svgText(513,136,`${s.volume.toFixed(1)}mL مضاف`,21)}${svgText(516,202,s.prepared?indicators[s.indicator][v.medium][0]:'انقل العينة بالماصة',21)}${svgText(512,246,v.medium==='neutral'?'التعادل الستوكيومتري':v.medium==='base'?'بقيت القاعدة':'حمض زائد',17)}`,'سحاحة ينخفض فيها المنسوب وتضاف منها قطرات تغير دليل الدورق');
 },
 readings:s=>{const calcium=s.sample==='calcium',acidM=calcium?.5:.1,baseMl=calcium?20:25,acidCoefficient=calcium?2:1,v=titrationState({acidM,baseM:calcium?.3125:.084,baseMl,acidMl:s.volume,acidCoefficient});return{'حجم المضاف':`${s.volume.toFixed(1)}mL`,'حجم العينة':`${baseMl}mL`,'حالة الدليل':s.prepared?indicators[s.indicator][v.medium][0]:'انقل العينة أولًا بالماصة','حساب من الحجم الحالي':s.volume?`${titrationConcentration(acidM,s.volume,acidCoefficient,baseMl,1).toFixed(4)}mol/L؛يعتمد فقط إذا كانت هذه نقطة النهاية`:'أضف القياسي حتى يتغير الدليل','المعادلة':calcium?'2HCl + Ca(OH)2 → CaCl2 + 2H2O':'HCl + NaOH → NaCl + H2O'};},
 note:'هذا حساب ستوكيومتري مثالي عند التعادل،لا منحنىpH ولا مجال انقلاب أو سرعة قطرات حقيقية. الألوان حالات الجدول الحمضي/القاعدي/المتعادل. استخدم إضافات أصغر قرب النهاية ثم سجل الحجم؛لا تعتمد تركيزًا محسوبًا من حجم تجاوز النهاية.'
});}
function gravimetry(host,lesson){
 const samples={source:{initial:2.6903,dry:2.2923,label:'بيانات المصدر مع تصحيح الطرح'},practice:{initial:2.44,dry:2.08,label:'مسألة أصلية: 2.44 g ثم 2.08 g'}};
 const crucible=(x,y,solid=true)=>`<path d="M${x} ${y}h121l-17 54h-87Z" fill="#d4c9b9" stroke="#948b80" stroke-width="3"/><path d="M${x+9} ${y+7}h103" fill="none" stroke="#f5f0e9" stroke-width="4"/>${solid?`<path d="M${x+20} ${y+32}h80l-5 15h-70Z" fill="#f4f1e8"/>`:''}`;
 return labShell(host,lesson,{
 initial:()=>({mode:'hydrate',stage:0,sample:'source',precipitate:2.33}),
 controls:s=>select('طريقة التحليل','method',[['hydrate','ماء التبلر: تطاير وثبات كتلة'],['precipitation','BaSO4: ترسيب وفصل ووزن']],s.mode)+
 select('بيانات المتهدر دون كتلة البوتقة','hydrateSample',Object.entries(samples).map(([k,v])=>[k,v.label]),s.sample)+
 select('كتلة BaSO4 النهائية بعد التجفيف g','precipitate',[[1.165,'1.165 g'],[2.33,'2.330 g'],[4.66,'4.660 g']],s.precipitate).replace('<div class="control-field">','<div class="control-field" hidden>')+button('advance','نفّذ المرحلة التالية'),
 act:(s,a,v)=>{
  if(a==='method'){
   s.mode=v;s.stage=0;
   host.querySelector('[data-control=hydrateSample]').closest('.control-field').hidden=v!=='hydrate';
   host.querySelector('[data-control=precipitate]').closest('.control-field').hidden=v!=='precipitation';
  }
  if(a==='hydrateSample'){s.sample=v;s.stage=0;}
  if(a==='precipitate'){s.precipitate=Number(v);s.stage=0;}
  if(a==='advance')s.stage=Math.min(4,s.stage+1);
  host.querySelector('[data-action=advance]').disabled=s.stage===4;return s;
 },
 draw:(s,p)=>{
  const hydrate=s.mode==='hydrate',sample=samples[s.sample],done=s.stage===4,heating=hydrate?[1,3].includes(s.stage):s.stage===3;
  const reading=hydrate?(s.stage===0?sample.initial.toFixed(4):[2,4].includes(s.stage)?sample.dry.toFixed(4):'انتظار التبريد'):done?s.precipitate.toFixed(3):'صفر البوتقة';
  let apparatus=`${svgText(198,31,'ميزان العينة بعد تصفير البوتقة',21)}<path d="M74 285h249v47H74Z" fill="#8390a1"/><path d="M99 274h200" stroke="#78869b" stroke-width="9"/><rect x="115" y="296" width="166" height="27" rx="4" fill="#e6e8eb"/>${svgText(198,316,reading+(Number.isFinite(Number(reading))?' g':''),17,'class="ch12-balance-reading"')}`;
  if(hydrate){
   const onBalance=[0,2,4].includes(s.stage),x=onBalance?(s.stage===0?139:450-311*p):139+311*p,y=onBalance?(s.stage===0?216:163+53*p):216-53*p;
   apparatus+=`<path d="M439 225h142M463 225l-21 85m115-85 21 85" fill="none" stroke="#7c8796" stroke-width="5"/>${heating&&p>.45?`<path d="M483 280q-21-37 8-60q-4 24 14 34q-5-32 16-54q-5 35 15 58q10 13 1 23Z" fill="#d99450"/>${bubbles(509,149,p,11)}`:''}${crucible(x,y)}${svgText(512,52,heating?'تسخين على الحامل':'تبريد قبل وضعها على الميزان',19)}${svgText(512,336,s.stage===3?'إعادة دورة التسخين':done?'الكتلة الثانية مساوية للأولى':s.stage===2?'قراءة جافة أولى؛ لم تثبت بعد':'تطاير الماء خارج الميزان',17)}${svgText(355,365,`BaCl2.xH2O — ${s.stage+1}/5`,20)}`;
  }else if(s.stage<=1){
   apparatus+=`${testTube(449,95,134,188,'#dce4ef')}<path d="M461 184h110v80q-2 13-16 13h-77q-17 0-17-13Z" fill="#f0f3f6" fill-opacity=".15"/><path d="M499 49h30v31l-15 19-15-19Z" fill="#dce5ef" stroke="#8d9caf"/>${s.stage===1?drop(514,106+p*32)+`<path d="M462 ${268-p*24}h108v28H462Z" fill="#f4f1e8" fill-opacity="${p}"/>${particleCloud(513,235,Math.ceil(p*18),'#f4f1e8',p)}`:''}${svgText(515,32,'BaCl2 ثم Na2SO4',21)}${svgText(515,331,s.stage===1?'تكوّن راسب BaSO4 الأبيض':'محلول العينة قبل الإضافة',18)}`;
  }else if(s.stage===2){
   apparatus+=`<path d="M430 59h88v79h-88Z" fill="#dce4ef" fill-opacity=".15" stroke="#8d9caf" stroke-width="3" transform="rotate(-30 488 109)"/><path d="M500 129q19 4 30 28" fill="none" stroke="#dce5ef" stroke-width="7"/><path d="M461 156h148l-61 83v32h-27v-32Z" fill="#dce4ef" fill-opacity=".17" stroke="#8a9caf" stroke-width="3"/><path d="M475 165h120l-61 68Z" fill="#eee9df"/><path d="M494 172h80l-40 42Z" fill="#f9f6ee"/>${drop(534,267+p*25)}<path d="M504 296h60v12l28 34h-116l28-34Z" fill="#dce4ef" fill-opacity=".18" stroke="#8a9caf" stroke-width="2"/>${svgText(531,32,'ورق ترشيح عديم الرماد',20)}${svgText(528,364,'الراسب على الورق؛ الراشح منفصل',17)}`;
  }else if(s.stage===3){
   apparatus+=`<path d="M439 225h142M463 225l-21 85m115-85 21 85" fill="none" stroke="#7c8796" stroke-width="5"/>${crucible(450,166)}<path d="M483 280q-21-37 8-60q-4 24 14 34q-5-32 16-54q-5 35 15 58q10 13 1 23Z" fill="#d99450"/>${svgText(515,51,'تجفيف الراسب وحرق الورق',20)}${svgText(515,335,'لا تعتمد كتلة الراسب الرطب',18)}`;
  }else{
   apparatus+=`${crucible(450-311*p,163+53*p)}${svgText(512,118,'بعد التبريد وثبات الكتلة',20)}${svgText(512,166,'وزن صورة BaSO4 الجافة',20)}${svgText(511,310,'ورق عديم الرماد لا يضيف بقايا',17)}`;
  }
  return svg(apparatus,'تسلسل معمل تحليل كتلي بميزان وبوتقة وحامل تسخين أو ترسيب وترشيح ثم تجفيف ووزن');
 },
 readings:s=>{
  const sample=samples[s.sample],a=hydrateAnalysis(sample.initial,sample.dry,208);
  return s.mode==='hydrate'?{
   'المرحلة':['وزن العينة المتهدرتة بعد تصفير البوتقة','تسخين خارج الميزان','تبريد ووزن أول','إعادة التسخين والتبريد للتحقق','وزن ثانٍ مطابق: ثبتت الكتلة'][s.stage],
   'الكتلة اللامائية':s.stage>=2?`${sample.dry.toFixed(4)} g؛ ${s.stage===4?'تكررت القراءة واعتمدت':'قراءة أولى لا تعتمد وحدها'}`:'انتظار التبريد والوزن',
   'الماء المفقود':s.stage===4?`${a.waterMass.toFixed(4)} g؛ ${a.waterPercent.toFixed(4)}%`:'يحسب بعد ثبات الكتلة',
   'النسبة المولية x':s.stage===4?`${a.ratio.toFixed(4)}؛ النتيجة تقارب 2`:'(فقد الكتلة/18) ÷ (كتلة اللامائي/208)',
   'خطوة الحساب':s.sample==='source'?'2.6903 − 2.2923 = 0.3980 g':'قيم مسألة أصلية للمقارنة'
  }:{
   'المرحلة':['عينة BaCl2 في محلول','إضافة Na2SO4 وتكوين الراسب','ترشيح الراسب وفصل الراشح','تجفيف وحرق الورق في بوتقة','تبريد ثم وزن الصورة الجافة'][s.stage],
   'كتلة الراسب الجاف':s.stage===4?`${s.precipitate.toFixed(3)} g BaSO4`:'لا تقرأ الكتلة قبل التجفيف والتبريد',
   'كتلة BaCl2 المستنتجة':s.stage===4?`${gravimetricMass(s.precipitate,'BaSO4','BaCl2').toFixed(3)} g`:'كتلة BaSO4 × 208/233',
   'المعادلة':'BaCl2 + Na2SO4 → BaSO4 + 2NaCl'
  };
 },
 note:'التحليل مراحل تعليمية بلا زمن تسخين مزعوم. تصفر كتلة البوتقة؛ تعرض الشاشة كتلة العينة وحدها. لا يسخن شيء فوق الميزان. في المتهدر يفترض أن الفقد ماء فقط؛ تعاد دورة التسخين والتبريد والوزن وتطابق القراءتان قبل الحساب. في الترسيب تفصل الصورة ثم تجفف وتبرد قبل الوزن. الانتقالات مبطأة ورمزية.'
 });
}
export function mountLab(host,lesson){if(lesson.lab.type==='analysis-plan')return foundations(host,lesson);if(lesson.lab.type==='titration')return titration(host,lesson);if(lesson.lab.type==='gravimetry')return gravimetry(host,lesson);return qualitative(host,lesson);}
