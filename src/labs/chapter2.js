import {publishOperation} from './operation.js';
import {chemHTML,escapeHTML as h} from './kit.js';
import {anions,cations,qualitativeResult,titrationState,titrationConcentration,indicators,hydrateAnalysis,gravimetricMass,moleRelationships,aluminiumElectronMoles} from '../chemistry/chapter2.js';
import {labShell,svg,svgText,testTube,particleCloud,fieldSelect as select,labButton as button,plainChem,gasBubbles,burner} from './chapter1.js';

const drop=(x,y,color='#c5d9e9',opacity=1)=>`<path d="M${x} ${y}q-9 17 0 23q9-6 0-23Z" fill="${color}" fill-opacity="${opacity}" stroke="#8193a8" stroke-width="1"/>`;
const sampleLiquid='M163 211H217V283Q217 307 190 307Q163 307 163 283Z';

function sampleTube({closed, color, opacity, wave}) {
 return `<defs><clipPath id="ch2-sample-liquid"><path d="${sampleLiquid}"/></clipPath></defs>
 <ellipse cx="175" cy="347" rx="108" ry="11" fill="#152938" opacity=".19" filter="url(#ch12-shadow)"/>
 <path d="M55 330H222L254 348H83Z" fill="#75828a" stroke="#465b65" stroke-width="1.4"/>
 <path d="M83 348H254V357H83L55 340V330Z" fill="#475b65" stroke="#374a53" stroke-width="1.2"/>
 <path d="M102 116V333" stroke="url(#ch12-metal)" stroke-width="11"/>
 <ellipse cx="102" cy="334" rx="11" ry="4" fill="#80939c"/>
 <path d="M103 159H183" stroke="url(#ch12-metal)" stroke-width="8"/>
 <rect x="93" y="146" width="21" height="26" rx="4" fill="#455862" stroke="#80959d"/>
 <path d="M80 159H100" stroke="#7b919b" stroke-width="5"/><rect x="74" y="152" width="11" height="14" rx="2" fill="#354751"/>
 ${testTube(153,101,74,212)}
 <path d="${sampleLiquid}" fill="${color}" fill-opacity="${opacity}"/>
 <path d="M163 211Q190 ${217+wave} 217 211" fill="none" stroke="#e3f4f9" stroke-opacity=".62" stroke-width="1.4"/>
 <path d="M146 157H162M219 157H233" stroke="url(#ch12-metal)" stroke-width="7" stroke-linecap="round"/>
 <path d="M145 155Q151 169 161 164M220 164Q230 168 234 155" stroke="#45565f" stroke-width="3" fill="none"/>
 ${closed?'<path d="M161 90H219L215 106H165Z" fill="#786960" stroke="#51453d" stroke-width="1.4"/><path d="M167 94H212M169 100H212" stroke="#a18a76" stroke-width="1.2"/>':''}`;
}

function precipitateLayer(amount, color, progress, seeded) {
 const top=307-25*amount;
 const sediment=`<path d="M162 ${top}Q175 ${top-3} 189 ${top}T218 ${top}V308H162Z" fill="${color}" fill-opacity=".93"/>`;
 const grains=Array.from({length:26},(_,i)=>{
  const released=Math.max(0,Math.min(1,(progress-i/46)*2.4));
  const settled=seeded?1:released*released;
  const x=190+Math.sin(i*2.399)*(4+18*settled);
  const y=210+settled*(top-209+(i%7));
  const radius=1.05+(i%5)*.3;
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}" fill-opacity="${seeded?.65:Math.min(.8,released*1.9)}"/><circle cx="${x-.4}" cy="${y-.4}" r=".5" fill="#fff" opacity="${seeded?.36:released*.4}"/>`;
 }).join('');
 return `<g data-precipitate-layer clip-path="url(#ch2-sample-liquid)">${sediment}${grains}</g>`;
}

function sampleLamp(progress) {
 return `<g data-sample-lamp aria-hidden="true">
  <defs><linearGradient id="ch2-light-beam" x1="1" x2="0"><stop stop-color="#fff1b0" stop-opacity=".72"/><stop offset="1" stop-color="#fff1b0" stop-opacity="0"/></linearGradient></defs>
  <path d="M174 272L407 248V275L174 307Z" fill="url(#ch2-light-beam)" opacity="${Math.min(1,progress*3)}"/>
  <g transform="translate(-23 4)">
   <ellipse cx="497" cy="323" rx="40" ry="6" fill="#304753" opacity=".15"/>
   <path d="M461 310q36-11 70 0l6 10h-82Z" fill="url(#ch12-metal)" stroke="#647d88"/>
   <path d="M498 310v-28q0-23-22-23h-15" stroke="#495c68" stroke-width="8" fill="none"/>
   <path d="M498 307v-25q0-21-22-21h-15" stroke="#b9cbd3" stroke-width="2" fill="none"/>
   <path d="M474 250q-12-13-30-9l-17 6v30l17 6q17 4 30-10Z" fill="url(#ch12-metal)" stroke="#59707f" stroke-width="1.6"/>
   <ellipse cx="427" cy="262" rx="5" ry="15" fill="#ecdb9a" stroke="#8c805a" stroke-width="1.5"/>
   <ellipse cx="427" cy="262" rx="3" ry="11" fill="#fff5ce" opacity="${Math.min(1,progress*4)}"/>
  </g>
 </g>`;
}

function samplePipette(color, progress, delivering, wallSide) {
 const x=wallSide?207:190;
 const fall=Math.min(1,progress/.22);
 return `<g transform="translate(${x} 0)" aria-hidden="true">
  <path d="M-7 44Q-13 36-6 25H6Q13 36 7 44Z" fill="#4b626f" stroke="#324959"/>
  <path d="M-6 43H6V67L2 80V90H-2V80L-6 67Z" fill="url(#ch12-glass)" stroke="#839aa8" stroke-width="1.5"/>
  <path d="M-4 53H4V65L1 76H-1L-4 65Z" fill="${color}" stroke="#9aafbd" stroke-width=".6"/>
  <path d="M-3 45V65" stroke="#fff" stroke-opacity=".85"/>
  ${delivering&&fall<1?drop(0,89+fall*fall*99,color):''}
  ${delivering&&fall>=.92?`<ellipse cx="0" cy="211" rx="${7+(fall-.92)*88}" ry="2.8" fill="none" stroke="#f7fbff" stroke-width="1.6"/>`:''}
 </g>`;
}

function gasObservation(s, t, r, progress, time) {
 if(t.excessGasClears){
  return `<path d="M190 93V72Q190 59 203 59H398Q411 59 411 72V280" fill="none" stroke="#8faab5" stroke-width="7" stroke-linecap="round"/><path d="M190 93V72Q190 59 203 59H398Q411 59 411 72V280" fill="none" stroke="#edfaff" stroke-opacity=".66" stroke-width="2"/>
  ${testTube(361,152,101,169)}
  <path d="M373 240Q411 248 451 240V289Q451 314 411 314Q373 314 373 289Z" fill="#f7f5e3" fill-opacity="${r.cleared?.82-.65*progress:.17+.65*progress}"/>
  <path d="M411 155V280" stroke="#8faab5" stroke-width="5"/><path d="M411 156V279" stroke="#edfaff" stroke-opacity=".66" stroke-width="1.5"/>
  ${gasBubbles(397,282,24,40,time,6)}
  ${svgText(412,344,r.cleared?'عاد ماء الجير رائقًا':'ماء الجير يتعكّر',17)}`;
 }
 if(s.id==='chloride'&&s.key==='concentrated'){
  return `<path d="M195 90L349 44" stroke="#819fae" stroke-width="6" stroke-linecap="round"/><path d="M207 85L345 44" stroke="#e2f5fb" stroke-width="2" stroke-linecap="round"/>
  <circle cx="194" cy="89" r="5" fill="#d5ebef"/>${particleCloud(198,82,12,'#f2f1e8',time)}${svgText(396,109,'سحب بيضاء عند الساق',17)}`;
 }
 const vapor=r.gasColor||'#e2edf0';
 const fumes=Array.from({length:r.copperEnhanced?16:9},(_,i)=>{
  const age=(time*.27+i/11)%1;
  return `<ellipse cx="${190+age*97+Math.sin(i*2.4+age*9)*10}" cy="${98-age*62}" rx="${3+age*14}" ry="${2+age*6}" fill="${vapor}" opacity="${Math.sin(age*Math.PI)*(r.copperEnhanced?.52:.29)}"/>`;
 }).join('');
 if(t.detector){
  const before=s.id==='sulfite'?'#d88f3b':'#e9e5d8';
  const caption=s.id==='sulfide'?'أسيتات الرصاص تتحول للأسود':s.id==='sulfite'?'ثاني الكرومات يتغير للأخضر':'ورقة نشا مبللة';
  return fumes+`<path d="M219 74L347 37" stroke="#697b83" stroke-width="3"/>
  <g transform="translate(222 69) rotate(-16)"><rect y="-6" width="66" height="16" rx="2" fill="${before}" stroke="#a3a2a8"/><rect y="-5" width="${30*progress}" height="14" rx="1" fill="${t.detector}"/></g>${svgText(402,121,caption,17)}`;
 }
 return fumes+svgText(394,114,s.id==='nitrite'?'يتحوّل NO إلى NO₂ عند الفوهة':r.gas,17);
}
function qualitative(host,lesson,mountScene){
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
  if(t.lightColor)list.push(['light','التعرض للضوء']);
  if(t.nitricSoluble)list.push(['nitric',s.id==='copper'?'إضافة HNO3 الساخن':'إضافة HNO3']);
  if(t.carbonatedWater)list.push(['carbonated','إضافة ماء يحتوي CO2']);
  if(s.id==='nitrate'&&s.key==='concentrated')list.push(['copper','إضافة خراطة Cu']);
  return list;
 }
 function refreshFollow(s){const follow=host.querySelector('[data-control=follow]');follow.innerHTML=following(s).map(([v,t])=>`<option value="${v}">${h(plainChem(t))}</option>`).join('');follow.disabled=!s.added||following(s).length===1;}
 function refresh(s){host.querySelector('[data-control=test]').innerHTML=get(s).tests.map(t=>`<option value="${t.key}">${h(plainChem(t.reagent))}</option>`).join('');refreshFollow(s);}
 return labShell(host,lesson,{
  sceneRenderer:mountScene&&((container)=>{
   const scene=mountScene(container);
   return scene&&{render:(s,phase,clock)=>{
    const t=getTest(s),r=result(s),original=qualitativeResult(kind,s.id,s.key);
    return scene.render(qualitativeFrameState({state:s,test:t,result:r,original,phase,clock}));
   },dispose:scene.dispose};
  }),
  onFrame:(s,p)=>publishOperation(host,p,{gas:s.added&&Boolean(result(s).gas)}),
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
  draw:(s,p,time)=>{
   const t=getTest(s),r=result(s),has=s.added,flame=t.flame;
   // The reagent reaches the sample before a precipitate, gas, or flame response appears.
   const progress=has?Math.max(0,Math.min(1,(p-.18)/.82)):0;
   const original=qualitativeResult(kind,s.id,s.key);
   const forming=has&&r.precipitate,vanishing=has&&r.dissolved&&original.precipitate;
   const additional=s.follow!=='none';
   const amount=forming?(additional?1:progress):vanishing?1-progress:0;
   let solidColor=vanishing?original.color:r.color;
   if(additional&&!r.dissolved&&/^#[0-9a-f]{6}$/i.test(original.color)&&/^#[0-9a-f]{6}$/i.test(r.color)){const rgb=[1,3,5].map(i=>Math.round(parseInt(original.color.slice(i,i+2),16)*(1-progress)+parseInt(r.color.slice(i,i+2),16)*progress));solidColor=`rgb(${rgb.join(',')})`;}
   const reagentColor=s.key==='iodine'?'#a86b35':s.key==='permanganate'?'#8750aa':'#d8e5ef';
   let apparatus='';
   if(flame){
    const sampleX=372-111*progress,sampleY=170+24*progress;
    apparatus=`<ellipse cx="257" cy="347" rx="71" ry="10" fill="#203344" opacity=".14"/>
    <path d="M256 316Q355 290 397 326T514 342" stroke="#62686a" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M319 315Q356 303 386 326" stroke="#a2a3a0" stroke-width="2" fill="none"/>
    ${burner(257,308,time)}
    ${has?`<path d="M239 289Q227 270 253 226Q249 252 270 264Q285 281 267 295Z" transform="translate(${Math.sin(time*11)*3} ${Math.sin(time*17)*2})" fill="${flame}" opacity="${progress*.77}"/>`:''}
    <path d="M${sampleX} ${sampleY}l132-70" stroke="url(#ch12-metal)" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="${sampleX-2}" cy="${sampleY+3}" rx="5" ry="3.7" fill="#e5ded0" stroke="#6f7c89" stroke-width="1.4"/>
    ${svgText(407,236,has&&progress===1?'اللهب أحمر طوبي':'عينة ملح كالسيوم',19)}
    ${svgText(284,398,'اختبار اللهب',18)}`;
   }else{
    const heating=s.follow==='heat'||s.key==='heatmagnesium'||s.key==='concentrated';
    const openGas=s.id==='chloride'&&s.key==='concentrated';
    const closed=has&&Boolean(t.excessGasClears)&&!openGas;
    const wave=has&&p<1?Math.sin(p*27)*(1-p)*5:0;
    if(heating)apparatus+=burner(190,337,time,has);
    apparatus+=sampleTube({closed,color:has&&r.fade?reagentColor:'#d0e4e9',opacity:has&&r.fade?.16+.61*(1-progress):.2,wave});
    if(s.follow==='light')apparatus+=sampleLamp(progress);
    if(amount>0&&original.precipitate!=='S')apparatus+=precipitateLayer(amount,solidColor,progress,additional);
    if(has&&original.precipitate==='S'&&progress>0)apparatus+=`<g clip-path="url(#ch2-sample-liquid)">${particleCloud(190,257,Math.ceil(24*progress),'#e8cf55',time)}</g>`;
    if(has&&r.copperEnhanced)apparatus+='<path d="M173 286l8-7 8 11 10-8 7 9" fill="none" stroke="#aa8463" stroke-width="4"/>';
    if(has&&(progress>0||additional)&&t.ring){
     const interfaceY=233+(r.ring?0:Math.sin(p*18)*p*9);
     apparatus+=`<g clip-path="url(#ch2-sample-liquid)"><path d="M163 ${interfaceY}H217V309H163Z" fill="#d5d0c5" fill-opacity="${.45*(r.ring?1:1-progress)}"/><path d="M163 211H217V${interfaceY}H163Z" fill="#cbdce7" fill-opacity="${.3*(r.ring?1:1-progress)}"/><path d="M163 ${interfaceY}Q190 ${interfaceY+wave+3} 217 ${interfaceY}" fill="none" stroke="#885334" stroke-width="${7*(r.ring?progress:1-progress)}"/></g><path d="M222 ${interfaceY}H298" stroke="currentColor" opacity=".55"/>${svgText(412,interfaceY+5,r.ring?'حلقة عند الحد الفاصل':'اختلطت الطبقتان وزالت الحلقة',17)}`;
    }
    if(has&&(progress>0||additional)&&r.gas){
     apparatus+=`<g clip-path="url(#ch2-sample-liquid)">${gasBubbles(173,287,33,74,time,Math.max(1,Math.ceil(14*(additional?1:progress))))}</g>`;
     if(progress>.22||additional)apparatus+=gasObservation(s,t,r,progress,time);
    }
    const deliversLiquid=!additional||['excess','acid','ammonia','nitric','carbonated'].includes(s.follow);
    if(deliversLiquid&&(!has||p<.28))apparatus+=samplePipette(reagentColor,p,has,s.key==='ring');
    const observation=!has?'العينة قبل إضافة الكاشف':p<.23?'يصل الكاشف إلى العينة':vanishing&&p<1?'يذوب الراسب':r.dissolved?'العينة بعد ذوبان الراسب':r.precipitate||'العينة بعد الاختبار';
    apparatus+=svgText(285,398,observation,18);
   }
   return svg(`${svgText(285,28,`${get(s).name} — ${get(s).symbol}`,22)}${apparatus}`,'جهاز كشف نوعي تتغير فيه القطرات والراسب أو الغاز وكاشفه أو طبقتا الحلقة أو لهب الكالسيوم وفق العينة المختارة',{width:570,height:420,bench:367});
  },
  readings:s=>{const r=result(s);return{'العينة':`${get(s).name} ${get(s).symbol}`,'الكاشف والشرط':getTest(s).reagent,'المشاهدة الموثقة':r.observation,'المعادلات':r.equations?.join(' ؛ ')||'لا معادلة إضافية لهذا الاختبار الوصفي','الخطوة الإضافية':following(s).find(([v])=>v===s.follow)?.[1]||'لا يوجد'};},
  note:'كل اختيار يمثل كشفًا بعينه من جداول الباب: المادة والكاشف والشرط واللون محددة في القراءة. الزجاج شفاف بتظليل محايد؛ ألوان الرواسب والغازات والكواشف فقط تحمل معنى كيميائيًا. تغيير اختبار التأكيد يعيد تمثيل أثره على عينة مماثلة، ولا يعني عكس تفاعل تم بالفعل. القطرات والجسيمات انتقال بصري رمزي وليست حجومًا أو سرعات مقيسة. لا تُشم الغازات ولا تحضر هذه التجارب منزليًا.'
 });
}
/** The renderer receives observations from chemistry; it does not infer reactions. */
export function qualitativeFrameState({state:s,test:t,result:r,original,phase=1,clock=0}){
 const added=Boolean(s.added),additional=s.follow!=='none';
 return {
  added,phase,clock,flame:Boolean(t.flame),flameColor:t.flame,
  gas:added&&Boolean(r.gas),gasColor:r.gasColor,
  cleared:Boolean(r.cleared),gasClears:Boolean(t.excessGasClears),fade:Boolean(r.fade),
  closed:added&&Boolean(t.excessGasClears),
  detector:Boolean(t.detector),detectorColor:t.detector,
  detectorInitialColor:s.id==='sulfite'?'#d88f3b':'#e9e5d8',
  chlorideCloud:added&&s.id==='chloride'&&s.key==='concentrated',
  precipitate:Boolean((r.precipitate&&r.precipitate!=='S')||(original.precipitate&&r.dissolved)),
  dissolving:Boolean(original.precipitate&&r.dissolved),
  seededPrecipitate:additional&&Boolean(original.precipitate)&&!r.dissolved,
  sulfurSuspension:r.precipitate==='S'||original.precipitate==='S',
  productColor:r.color||original.color,initialColor:additional?original.color:r.color,
  reagentColor:s.key==='iodine'?'#a86b35':s.key==='permanganate'?'#8750aa':'#d8e5ef',
  ringTest:Boolean(t.ring),ring:Boolean(r.ring),
  light:added&&s.follow==='light',copper:added&&Boolean(r.copperEnhanced),
  heating:added&&(s.follow==='heat'||s.key==='heatmagnesium'||s.key==='concentrated'),
  delivering:!additional||['excess','acid','ammonia','nitric','carbonated'].includes(s.follow),
 };
}
function foundations(host,lesson){
 return labShell(host,lesson,{
 initial:()=>({sample:'CO2',mass:4.4,volume:100,ions:.2}),
 controls:s=>select('العلاقة المراد دراستها','sample',[['CO2','غاز CO2 عند STP'],['O2','غاز O2 عند STP'],['NaOH','مذاب NaOH في محلول'],['Al','اختزال Al3+ إلى Al']],s.sample)+
 `<div class="control-field" data-foundation-field="mass" ${s.sample==='Al'?'hidden':''}><label for="ch12-foundation-mass">كتلة العينة g</label><input id="ch12-foundation-mass" type="number" data-control="mass" min="0" max="1000" step="0.1" value="${s.mass}"></div><div class="control-field" data-foundation-field="volume" ${s.sample!=='NaOH'?'hidden':''}><label for="ch12-foundation-volume">حجم المحلول mL</label><input id="ch12-foundation-volume" type="number" data-control="volume" min="1" max="5000" step="1" value="${s.volume}"></div><div class="control-field" data-foundation-field="ions" ${s.sample!=='Al'?'hidden':''}><label for="ch12-foundation-ions">كمية Al3+ بوحدة mol</label><input id="ch12-foundation-ions" type="number" data-control="ions" min="0" max="10" step="0.1" value="${s.ions}"></div>`,
 act:(s,a,v,event)=>{if(a==='sample'){s.sample=v;for(const key of ['mass','volume','ions'])host.querySelector(`[data-foundation-field=${key}]`).hidden=key==='mass'?v==='Al':key==='volume'?v!=='NaOH':v!=='Al';}else if(['mass','volume','ions'].includes(a)){const n=Number(v),max={mass:1000,volume:5000,ions:10}[a];if(Number.isFinite(n)&&n>=0&&(a!=='volume'||n>0)&&n<=max)s[a]=n;else event.target.value=s[a];}return s;},
 draw:(s,p,time)=>{
  const a=moleRelationships(s.sample==='Al'?'Al':s.sample,s.mass,s.volume);
  if(s.sample==='Al')return svg(`${svgText(360,32,'نسبة الاختزال: ثلاث إلكترونات لكل أيون',23)}<circle cx="179" cy="174" r="63" fill="#c4d5e4" fill-opacity=".2" stroke="#8da0b6" stroke-width="3"/>${svgText(179,184,'Al³⁺',32)}<path d="M277 174H448" stroke="currentColor" stroke-width="3"/><path d="M431 160l21 14-21 14" fill="none" stroke="currentColor" stroke-width="3"/>${Array.from({length:3},(_,i)=>`<circle cx="${278+p*154}" cy="${139+i*35}" r="10" fill="#c79b5e"/>${svgText(278+p*154,144+i*35,'−',17)}`).join('')}<circle cx="542" cy="174" r="63" fill="#b7c1cb" fill-opacity=".45" stroke="#8793a0" stroke-width="3"/>${svgText(542,184,'Al',32)}${svgText(180,290,`${s.ions.toFixed(2)} mol من الأيونات`,20)}${svgText(533,290,`${aluminiumElectronMoles(s.ions).toFixed(2)} mol إلكترونات لازمة`,20)}${svgText(359,342,'عدد الرموز ثابت للتوضيح؛ الكمية الحقيقية في القراءة',17)}`,'نموذج انتقال ثلاثة إلكترونات إلى أيون ألومنيوم مع حساب كمية الإلكترونات');
  if(s.sample==='NaOH'){
   const level=280-Math.min(180,s.volume/5000*180);
   return svg(`${svgText(360,32,'من كتلة المذاب إلى تركيز المحلول',23)}<path d="M249 74v207q0 25 24 25h173q24 0 24-25V74" fill="#d6e1ed" fill-opacity=".15" stroke="#8b9eb4" stroke-width="3"/><path d="M260 ${level}h199v${299-level}H260Z" fill="#d8e5ef" fill-opacity=".3"/>${particleCloud(361,Math.min(274,level+45),s.mass>0?16:0,'#c29a69',time)}${svgText(119,163,`${s.mass.toFixed(1)} g NaOH`,21)}${svgText(598,163,`${s.volume} mL`,21)}${svgText(360,343,`M = ${a.moles.toFixed(4)} ÷ ${(s.volume/1000).toFixed(3)} L`,22)}`,'وعاء محلول يتغير منسوبه مع الحجم وتظهر فيه رموز مذاب مع حساب التركيز');
  }
  const height=70+Math.min(180,a.gasLitresSTP/22.4*35);
  return svg(`${svgText(360,32,'غاز عند STP: تحويل الكتلة إلى كمية وحجم',23)}<path d="M122 279h465v37H122Z" fill="#919eae"/><rect x="194" y="82" width="309" height="195" rx="15" fill="#d6e1ed" fill-opacity=".16" stroke="#879ab1" stroke-width="3"/><path d="M${220+height} 93v171" stroke="#929ca9" stroke-width="13"/><path d="M${220+height} 177h78" stroke="#929ca9" stroke-width="10"/>${particleCloud(281,183,s.mass>0?20:0,'#bac9da',time)}${svgText(124,155,`${s.mass.toFixed(1)} g`,22)}${svgText(595,155,s.sample,25)}${svgText(356,353,`${a.gasLitresSTP.toFixed(3)} L عند STP`,24)}`,'حجرة غاز بمكبس يتحرك نوعيًا مع الكمية وقراءة حجم محسوب عند STP');
 },
 readings:s=>{
  if(s.sample==='Al')return{'الأيونات':`${s.ions} mol Al3+`,'إلكترونات الاختزال':`${aluminiumElectronMoles(s.ions).toFixed(3)} mol إلكترونات`,'عدد الإلكترونات':(aluminiumElectronMoles(s.ions)*6.02e23).toExponential(4),'المعادلة':'Al3+ + 3e^- → Al'};
  const a=moleRelationships(s.sample,s.mass,s.volume);
  return{'الكتلة المولية':`${a.molarMass} g/mol`,'كمية المادة':`${a.moles.toFixed(5)} mol`,'عدد الجسيمات':a.particles.toExponential(4),'القياس المحسوب':s.sample==='NaOH'?`${a.molarity.toFixed(5)} mol/L`:`${a.gasLitresSTP.toFixed(5)} L عند STP`,'كثافة الغاز عند STP':s.sample==='NaOH'?'لا تطبق علاقة الغاز على المحلول':`${a.gasDensitySTP.toFixed(5)} g/L`};
 },
 note:'تطبيق علاقات صفحة المراجعة: عدد أفوجادرو 6.02×10^23 والحجم المولي 22.4 L/mol عند STP فقط. منسوب المحلول يتبع حجمه، وموضع المكبس والجسيمات رمزيان غير مدرجين؛ لا يمثلان مقياس جهاز فعلي. مدخل كمية Al3+ مستقل عن كتلة العينة، ومدخل حجم المحلول يخص NaOH فقط.'
 });
}
function titrationFrame(state, phase) {
 const calcium=state.sample==='calcium';
 const acidM=calcium?.5:.1,baseM=calcium?.3125:.084,baseMl=calcium?20:25;
 const acidCoefficient=calcium?2:1;
 const transfer=state.lastAction==='transfer'&&phase<1;
 const deliver=state.lastAction==='deliver'&&phase<1;
 const clamp=value=>Math.max(0,Math.min(1,value));
 const dose=state.volume-state.previousVolume;
 const shown=deliver?state.previousVolume+dose*clamp((phase-.1)/.8):state.volume;
 const medium=titrationState({acidM,baseM,baseMl,acidMl:shown,acidCoefficient}).medium;
 const fill=state.prepared?(transfer?clamp((phase-.3)/.47):1):0;
 const color=indicators[state.indicator][medium][1];
 return {calcium,acidM,baseMl,acidCoefficient,phase,transfer,deliver,shown,medium,fill,color,dose};
}

function titration(host,lesson,mountScene){return labShell(host,lesson,{
 sceneRenderer:mountScene&&((container)=>{
  const scene=mountScene(container);
  return scene&&{render:(state,phase)=>scene.render(titrationFrame(state,phase)),dispose:scene.dispose};
 }),
 readingsFollowMotion:true,
 continuousMotion:()=>false,
 onFrame:(state,phase)=>{
  const busy=phase<1&&['transfer','deliver'].includes(state.lastAction);
  for(const control of host.querySelectorAll('.ch12-controls select,[data-action=transfer]'))control.disabled=busy;
  host.querySelector('[data-action=deliver]').disabled=busy||!state.prepared||state.volume>=50;
 },
 initial:()=>({volume:0,indicator:'bromothymol',sample:'sodium',increment:1,prepared:false,lastAction:'',previousVolume:0}),
 controls:s=>select('العينة داخل الدورق','sample',[['sodium','25mL NaOH،مجهول للمتعلم'],['calcium','20mL Ca(OH)2،مجهول للمتعلم']],s.sample)+select('الدليل','indicator',Object.entries(indicators).map(([k,v])=>[k,v.name]),s.indicator)+select('حجم الإضافة mL','increment',[[.1,'0.1mL'],[.5,'0.5mL'],[1,'1mL'],[5,'5mL']],s.increment)+button('transfer','انقل عينة جديدة بالماصة')+button('deliver','أضف من السحاحة').replace('<button','<button disabled'),
 act:(s,a,v,_event,phase)=>{
  if(phase<1&&['transfer','deliver'].includes(s.lastAction))return false;
  if(a==='sample')Object.assign(s,{sample:v,volume:0,previousVolume:0,prepared:false,lastAction:'sample'});
  if(a==='indicator')Object.assign(s,{indicator:v,lastAction:'settings'});
  if(a==='increment')Object.assign(s,{increment:Number(v),lastAction:'settings'});
  if(a==='transfer')Object.assign(s,{prepared:true,volume:0,previousVolume:0,lastAction:'transfer'});
  if(a==='deliver'&&s.prepared&&s.volume<50){
   s.previousVolume=s.volume;
   s.volume=Math.min(50,Math.round((s.volume+s.increment)*10)/10);
   s.lastAction='deliver';
  }
  return s;
 },
 draw:(s,p)=>{
 const {calcium,baseMl,shown,medium,color,transfer,deliver,fill}=titrationFrame(s,p);
 const level=56+shown*4.1,swirl=(transfer||deliver)?Math.sin(p*23)*(1-p)*6:0,liquidY=604-(calcium?55:64)*fill-shown*.57;
 const reach=transfer?Math.min(1,p/.24,(1-p)/.18):0;
 const pipetteX=341-98*reach,pipetteY=400+71*reach;
 const ticks=Array.from({length:51},(_,i)=>`<path d="M261 ${56+i*4.1}h${i%5?9:17}" stroke="#5c7885" stroke-width="${i%5?.7:1.4}"/>${i%10?'':svgText(296,63+i*4.1,i,18)}`).join('');
 const pipette=`<g transform="translate(${pipetteX} ${pipetteY})" data-pipette="${transfer?'moving':'parked'}"><path d="M-6-201V-128C-30-106-29-80-6-60V-9L0 2L6-9V-60C29-80 30-106 6-128V-201Z" fill="url(#ch12-glass)" stroke="#6d929f" stroke-width="2.4"/><path d="M-3-190V-125C-22-105-22-83-3-64V-10H3V-64C22-83 22-105 3-125V-190Z" fill="#c2dce6" opacity="${transfer?1-fill:s.prepared?0:.65}"/><path d="M-9-165H9" stroke="#4d6471" stroke-width="3"/><path d="M-4-190V-132M-13-110Q-19-91-8-74" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>${svgText(-1,-89,String(baseMl),16)}<path d="M-9-201q-15-32 9-39q24 7 9 39Z" fill="#9f6678" stroke="#754253" stroke-width="2"/></g>`;
 return svg(`<ellipse cx="196" cy="617" rx="173" ry="13" fill="#233c48" opacity=".12"/><path d="M54 596H160L193 624H25Z" fill="url(#ch12-metal)" stroke="#566e7c" stroke-width="2"/><path d="M106 36V601" stroke="url(#ch12-metal)" stroke-width="12"/><path d="M107 109H232M107 249H231" stroke="url(#ch12-metal)" stroke-width="8"/><rect x="95" y="96" width="22" height="26" rx="4" fill="#637b88"/><rect x="95" y="236" width="22" height="26" rx="4" fill="#637b88"/><path d="M223 91q-18 19 0 36m42-36q18 19 0 36M223 231q-18 18 0 36m42-36q18 18 0 36" fill="none" stroke="#71838b" stroke-width="7"/><g filter="url(#ch12-shadow)"><path d="M222 40V332Q222 346 235 349V382L243 398L251 382V349Q264 346 264 332V40Z" fill="url(#ch12-glass)" stroke="#7295a3" stroke-width="2.6"/><ellipse cx="243" cy="40" rx="21" ry="4" fill="url(#ch12-glass)" stroke="#819da9"/><path d="M228 ${level}H258V332Q258 340 243 341Q228 340 228 332Z" fill="#a7cddc" opacity=".65"/><ellipse data-meniscus="burette" cx="243" cy="${level}" rx="15" ry="3" fill="#d8edf2" stroke="#5f8fa5"/><path d="M230 48V330" stroke="#fff" stroke-width="3" stroke-opacity=".85"/></g>${ticks}<path d="M224 355H264V367H224Z" fill="#e7d2ae" stroke="#947653" stroke-width="1.5"/><circle cx="244" cy="361" r="7" fill="#7d634b"/><path data-stopcock="${deliver?'open':'closed'}" d="M244 361h${deliver?25:0}m0 0v${deliver?0:20}" stroke="#8f6847" stroke-width="7" stroke-linecap="round"/>${deliver?Array.from({length:3},(_,i)=>{const t=(p*4+i/3)%1;return drop(243,399+t*61,'#bedeea',Math.sin(t*Math.PI));}).join(''):''}<g filter="url(#ch12-shadow)"><path d="M217 469H270V495L351 582Q369 608 337 613H149Q117 608 135 582L217 495Z" fill="url(#ch12-glass)" stroke="#799ba8" stroke-width="3"/><ellipse cx="243" cy="469" rx="27" ry="5" fill="url(#ch12-glass)" stroke="#7695a3"/><clipPath id="titration-liquid"><path d="M223 482H264V498L344 583Q355 602 333 605H153Q131 602 143 583L223 498Z"/></clipPath><g clip-path="url(#titration-liquid)"><path data-flask-medium="${fill>0?medium:'empty'}" d="M133 ${liquidY}Q243 ${liquidY+swirl} 354 ${liquidY}V609H133Z" fill="${color}" opacity="${.78*fill}"/><ellipse cx="243" cy="${liquidY}" rx="92" ry="${5+Math.abs(swirl)}" fill="${color}" opacity="${.58*fill}" stroke="#eef9fd" stroke-width="1.8"/><path d="M163 573q80 ${swirl} 161 0" stroke="#fff" stroke-opacity="${.45*fill}" fill="none"/></g><path d="M223 484V499L150 581M335 586L279 524" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".7"/></g>${pipette}${transfer&&p>.29&&p<.76?drop(243,476+((p*6)%1)*22,'#c2dfeb'):''}<rect x="126" y="125" width="84" height="62" rx="7" fill="var(--panel,#fff)" stroke="#8fa8b2"/>${svgText(168,150,'HCl',19)}${svgText(168,174,shown.toFixed(1)+' mL',17)}`, 'جهاز معايرة كبير: حامل بمشبكين وسحاحة مدرجة بصنبور ودورق مخروطي وماصة حجمية تنقل العينة داخل فوهة الدورق؛ يتحرك منسوب القياسي والدليل مع الإضافة',{width:390,height:640,bench:612});
 },
 readings:(s,phase)=>{
  const {calcium,acidM,baseMl,acidCoefficient,shown,medium,fill,deliver}=titrationFrame(s,phase);
  return {
   'حجم المضاف':`${shown.toFixed(deliver?2:1)} mL`,
   'المحلول القياسي':`HCl، ${acidM} mol/L`,
   'حجم العينة المطلوب نقله':`${baseMl} mL`,
   'حالة الدليل':fill>0?indicators[s.indicator][medium][0]:'انقل العينة أولًا بالماصة',
   'حساب من الحجم الحالي':shown>0?`${titrationConcentration(acidM,shown,acidCoefficient,baseMl,1).toFixed(4)} mol/L، يعتمد عند نقطة النهاية فقط`:'ابدأ بإضافة المحلول القياسي',
   'المعادلة':calcium?'2HCl + Ca(OH)2 → CaCl2 + 2H2O':'HCl + NaOH → NaCl + H2O',
  };
 },
 note:'هذا حساب ستوكيومتري مثالي عند التعادل،لا منحنىpH ولا مجال انقلاب أو سرعة قطرات حقيقية. الألوان حالات الجدول الحمضي/القاعدي/المتعادل. استخدم إضافات أصغر قرب النهاية ثم سجل الحجم؛لا تعتمد تركيزًا محسوبًا من حجم تجاوز النهاية.'
});}
const unitProgress=value=>Math.max(0,Math.min(1,Number.isFinite(value)?value:0));
/** A teaching sequence, not a heating time, flow rate, or balance measurement. */
export function gravimetryFrameState(state,phase=1){
 const mode=state.mode==='precipitation'?'precipitation':'hydrate';
 const stage=Number.isInteger(state.stage)?Math.max(0,Math.min(4,state.stage)):0;
 const progress=unitProgress(phase),hydrate=mode==='hydrate';
 const transfer=unitProgress((progress-.14)/.68);
 const pouring=!hydrate&&stage===2&&progress>.16&&progress<.82;
 const heating=(hydrate?[1,3].includes(stage):stage===3)&&progress>.34;
 const weighing=hydrate?[0,2,4].includes(stage):stage===4;
 return {mode,stage,progress,pouring,heating,
  cooling:weighing&&stage>0&&progress<.62,
  readyToWeigh:weighing&&(stage===0||progress>=.98),
  sourceRemaining:!hydrate?(stage<2?1:stage===2?1-transfer:0):0,
  filterLoad:!hydrate?(stage===2?transfer:stage>2?1:0):0,
  receiverFill:!hydrate?(stage===2?transfer:stage>2?1:0):0,
  paperRemaining:!hydrate?(stage<3?1:stage===3?1-unitProgress((progress-.34)/.6):0):0,
  precipitation:!hydrate?(stage===0?0:stage===1?unitProgress((progress-.23)/.65):1):0,
  dropping:!hydrate&&stage===1&&progress>.03&&progress<.24,
  raw:{...state}
 };
}
function gravimetry(host,lesson,mountScene){
 const samples={source:{initial:2.6903,dry:2.2923,label:'بيانات المصدر مع تصحيح الطرح'},practice:{initial:2.44,dry:2.08,label:'مسألة أصلية: 2.44 g ثم 2.08 g'}};
 const crucible=(x,y,solid=true)=>`<path d="M${x} ${y}h121l-17 54h-87Z" fill="#d4c9b9" stroke="#948b80" stroke-width="3"/><path d="M${x+9} ${y+7}h103" fill="none" stroke="#f5f0e9" stroke-width="4"/>${solid?`<path d="M${x+20} ${y+32}h80l-5 15h-70Z" fill="#f4f1e8"/>`:''}`;
 const display=(s,p)=>{const frame=gravimetryFrameState(s,p),sample=samples[s.sample]||samples.source;return frame.readyToWeigh?(s.mode==='hydrate'?(s.stage===0?sample.initial:sample.dry).toFixed(4):s.precipitate.toFixed(3))+' g':frame.cooling?'تبريد أولًا':s.stage===0?'صفر البوتقة':'—';};
 let drawGravimetry;
 return labShell(host,lesson,{
 sceneRenderer:container=>{
  const device=mountScene?.(container,{fallback:(frame,time)=>drawGravimetry(frame.raw,frame.progress,time)});
  let last=null,lastWidth=0,markup='';
  const paint=()=>{if(!last)return;const next=drawGravimetry(last.s,last.p,last.time);if(next!==markup){container.innerHTML=next;markup=next;}};
  const observer=new ResizeObserver(()=>{const width=container.clientWidth;if(width!==lastWidth){lastWidth=width;if(!device)paint();}});observer.observe(container);
  return {render(s,p,time){last={s:{...s},p,time};if(device)return device.render({...gravimetryFrameState(s,p),readout:display(s,p)},time);paint();return true;},dispose(){observer.disconnect();device?.dispose();}};
 },
 readingsFollowMotion:true,
 onFrame:(s,p)=>{host.querySelector('[data-action=advance]').disabled=s.stage===4||p<1-1e-6;},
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
 draw:drawGravimetry=(s,p,time)=>{
  const frame=gravimetryFrameState(s,p),hydrate=s.mode==='hydrate',sample=samples[s.sample],done=s.stage===4,heating=frame.heating;
  const reading=display(s,p);
  let apparatus=`${svgText(198,31,'ميزان العينة بعد تصفير البوتقة',21)}<path d="M74 285h249v47H74Z" fill="#8390a1"/><path d="M99 274h200" stroke="#78869b" stroke-width="9"/><rect x="115" y="296" width="166" height="27" rx="4" fill="#e6e8eb"/>${svgText(198,316,reading,17,'class="ch12-balance-reading"')}`;
  if(hydrate){
   const onBalance=[0,2,4].includes(s.stage),travel=onBalance?unitProgress((p-.62)/.36):unitProgress(p/.33),x=onBalance?(s.stage===0?139:450-311*travel):139+311*travel,y=onBalance?(s.stage===0?216:163+53*travel):216-53*travel;
   apparatus+=`<path d="M439 225h142M463 225l-21 85m115-85 21 85" fill="none" stroke="#7c8796" stroke-width="5"/>${burner(510,292,time,heating)}${heating&&s.stage===1?gasBubbles(480,151,57,46,time,11):''}${crucible(x,y)}${svgText(512,52,heating?'تسخين على الحامل':frame.cooling?'تبريد قبل وضعها على الميزان':s.stage===0?'العينة على الميزان':'الوزن بعد التبريد',19)}${svgText(512,336,s.stage===3?'إعادة دورة التسخين':done?'الكتلة الثانية مساوية للأولى':s.stage===2?'قراءة جافة أولى؛ لم تثبت بعد':'تطاير الماء خارج الميزان',17)}${svgText(355,365,`BaCl2.xH2O — ${s.stage+1}/5`,20)}`;
  }else if(s.stage<=1){
   apparatus+=`${testTube(449,95,134,188,'#dce4ef')}<path d="M461 184h110v80q-2 13-16 13h-77q-17 0-17-13Z" fill="#f0f3f6" fill-opacity=".15"/><path d="M499 49h30v31l-15 19-15-19Z" fill="#dce5ef" stroke="#8d9caf"/>${frame.dropping?drop(514,106+p/.24*65):''}${s.stage===1?`<path d="M462 ${268-frame.precipitation*24}h108v28H462Z" fill="#f4f1e8" fill-opacity="${frame.precipitation}"/>${particleCloud(513,235,Math.ceil(frame.precipitation*18),'#f4f1e8',p)}`:''}${svgText(515,32,'BaCl2 ثم Na2SO4',21)}${svgText(515,331,s.stage===1?'تكوّن راسب BaSO4 الأبيض':'محلول العينة قبل الإضافة',18)}`;
  }else if(s.stage===2){
   apparatus+=`<path d="M430 59h88v79h-88Z" fill="#dce4ef" fill-opacity=".15" stroke="#8d9caf" stroke-width="3" transform="rotate(${frame.pouring?-30:0} 488 109)"/>${frame.pouring?'<path d="M500 129q19 4 30 28" fill="none" stroke="#b7dce8" stroke-width="5"/>':''}<path d="M461 156h148l-61 83v32h-27v-32Z" fill="#dce4ef" fill-opacity=".17" stroke="#8a9caf" stroke-width="3"/><path d="M475 165h120l-61 68Z" fill="#eee9df"/><path d="M494 172h80l-40 42Z" fill="#f9f6ee" opacity="${frame.filterLoad}"/>${frame.pouring?drop(534,267+((time*2)%1)*25):''}<path d="M504 296h60v12l28 34h-116l28-34Z" fill="#dce4ef" fill-opacity=".18" stroke="#8a9caf" stroke-width="2"/><path d="M487 ${340-18*frame.receiverFill}h95v9h-95Z" fill="#bedce8" opacity=".6"/>${svgText(531,32,'ورق ترشيح عديم الرماد',20)}${svgText(528,364,frame.pouring?'الراشح يمر والراسب يبقى على الورق':'اكتمل الفصل؛ الراسب على الورق',17)}`;
  }else if(s.stage===3){
   apparatus+=`<path d="M439 225h142M463 225l-21 85m115-85 21 85" fill="none" stroke="#7c8796" stroke-width="5"/>${burner(510,292,time,heating)}${crucible(450,166)}${frame.paperRemaining>.01?`<path d="M475 174l37-15 33 14-32 28Z" fill="${frame.paperRemaining>.5?'#eee8d7':'#4a443c'}" opacity="${frame.paperRemaining}"/>`:''}${svgText(515,51,'تجفيف الراسب وحرق الورق',20)}${svgText(515,335,'الورق يزول؛ يبقى BaSO4 في البوتقة',17)}`;
  }else{
   const travel=unitProgress((p-.62)/.36);
   apparatus+=`${crucible(450-311*travel,163+53*travel)}${svgText(512,118,frame.cooling?'تبريد قبل الوزن':'بعد التبريد وثبات الكتلة',20)}${svgText(512,166,'وزن صورة BaSO4 الجافة',20)}${svgText(511,310,'ورق عديم الرماد لا يضيف بقايا',17)}`;
  }
  if(host.querySelector('.lab-scene').clientWidth<600){
   const balanceEnd=apparatus.indexOf('</text>',apparatus.indexOf('ch12-balance-reading'))+7;
   const balanceArt=apparatus.slice(0,balanceEnd),activeArt=apparatus.slice(balanceEnd);
   const label=s.mode==='hydrate'?['وزن العينة المتهدرتة','التسخين خارج الميزان','تبريد ثم وزن أول','إعادة التسخين','وزن ثانٍ مطابق'][s.stage]:['محلول العينة','تكوين الراسب الأبيض','الترشيح والفصل','حرق الورق وبقاء الراسب','تبريد ثم وزن الراسب'][s.stage];
   let mobile=`${svgText(180,28,label,20)}<rect x="12" y="45" width="336" height="340" rx="12" fill="none" stroke="#9aadb2" stroke-opacity=".4"/>`;
   if(frame.readyToWeigh){
    const balanceDevice=balanceArt.replace(/<text\b[\s\S]*?<\/text>/g,'');
    mobile+=`<g transform="translate(-10 34)">${balanceDevice}${svgText(198,316,reading,23,'class="ch12-balance-reading"')}</g>${crucible(129,244)}${svgText(180,100,'العينة المبردة على الكفة',17)}`;
   }else{
    const apparatusOnly=activeArt.replace(/<text\b[\s\S]*?<\/text>/g,'');
    mobile+=`<svg x="15" y="58" width="330" height="290" viewBox="380 35 290 345" preserveAspectRatio="xMidYMid meet">${apparatusOnly}</svg>${svgText(180,365,frame.pouring?'الراشح يمر؛ الراسب على الورق':heating?'التسخين على حامل مستقل':frame.cooling?'تبريد قبل نقل العينة للميزان':s.stage===2&&s.mode==='precipitation'?'اكتمل فصل الراشح والراسب':'راقب العينة في جهاز المرحلة',16)}`;
   }
   mobile+=`<rect x="30" y="403" width="300" height="115" rx="14" fill="var(--panel,#fff)" stroke="#8a9fa8"/>${svgText(180,432,'شاشة الميزان',18)}<rect x="61" y="447" width="238" height="47" rx="5" fill="#e7eddf"/>${svgText(180,478,reading,23,'class="ch12-balance-reading"')}${svgText(180,553,`${s.stage+1}/5 — ${hydrate?'ماء التبلر':'التحليل بالترسيب'}`,19)}${svgText(180,583,frame.readyToWeigh?'الكتلة المعروضة للعينة وحدها':frame.cooling?'التبريد يسبق اعتماد الكتلة':'الحركة شرح رمزي للعملية',17)}`;
   return svg(mobile,'جهاز التحليل الكتلي بتخطيط طولي للهاتف؛ جهاز المرحلة وشاشة الميزان منفصلان',{width:360,height:620,bench:612});
  }
  return svg(apparatus,'تسلسل معمل تحليل كتلي بميزان وبوتقة وحامل تسخين أو ترسيب وترشيح ثم تجفيف ووزن');
 },
 readings:(s,p)=>{
  const frame=gravimetryFrameState(s,p);
  const sample=samples[s.sample],a=hydrateAnalysis(sample.initial,sample.dry,208);
  return s.mode==='hydrate'?{
   'المرحلة':['وزن العينة المتهدرتة بعد تصفير البوتقة','تسخين خارج الميزان','تبريد ووزن أول','إعادة التسخين والتبريد للتحقق','وزن ثانٍ مطابق: ثبتت الكتلة'][s.stage],
   'الكتلة اللامائية':s.stage>=2&&frame.readyToWeigh?`${sample.dry.toFixed(4)} g؛ ${s.stage===4?'تكررت القراءة واعتمدت':'قراءة أولى لا تعتمد وحدها'}`:'انتظار التبريد والوزن',
   'الماء المفقود':s.stage===4&&frame.readyToWeigh?`${a.waterMass.toFixed(4)} g؛ ${a.waterPercent.toFixed(4)}%`:'يحسب بعد ثبات الكتلة',
   'النسبة المولية x':s.stage===4&&frame.readyToWeigh?`${a.ratio.toFixed(4)}؛ النتيجة تقارب 2`:'(فقد الكتلة/18) ÷ (كتلة اللامائي/208)',
   'خطوة الحساب':s.sample==='source'?'2.6903 − 2.2923 = 0.3980 g':'قيم مسألة أصلية للمقارنة'
  }:{
   'المرحلة':['عينة BaCl2 في محلول','إضافة Na2SO4 وتكوين الراسب','ترشيح الراسب وفصل الراشح','تجفيف وحرق الورق في بوتقة','تبريد ثم وزن الصورة الجافة'][s.stage],
   'كتلة الراسب الجاف':s.stage===4&&frame.readyToWeigh?`${s.precipitate.toFixed(3)} g BaSO4`:'لا تقرأ الكتلة قبل التجفيف والتبريد',
   'كتلة BaCl2 المستنتجة':s.stage===4&&frame.readyToWeigh?`${gravimetricMass(s.precipitate,'BaSO4','BaCl2').toFixed(3)} g`:'كتلة BaSO4 × 208/233',
   'المعادلة':'BaCl2 + Na2SO4 → BaSO4 + 2NaCl'
  };
 },
 note:'التحليل مراحل تعليمية بلا زمن تسخين مزعوم. تصفر كتلة البوتقة؛ تعرض الشاشة كتلة العينة وحدها. لا يسخن شيء فوق الميزان. في المتهدر يفترض أن الفقد ماء فقط؛ تعاد دورة التسخين والتبريد والوزن وتطابق القراءتان قبل الحساب. في الترسيب تفصل الصورة ثم تجفف وتبرد قبل الوزن. الانتقالات مبطأة ورمزية.'
 });
}
export async function mountLab(host,lesson){if(lesson.lab.type==='analysis-plan')return foundations(host,lesson);if(lesson.lab.type==='titration'){
 let mountScene;
 try {({mountTitrationScene:mountScene}=await import('./titration-scene.js'));} catch { /* The illustrated scene remains interactive. */ }
 return titration(host,lesson,mountScene);
}if(lesson.lab.type==='gravimetry'){
 let mountScene;
 try {({mountGravimetryScene:mountScene}=await import('./chapter2-gravimetry-scene.js'));} catch { /* The illustrated scene remains interactive. */ }
 return gravimetry(host,lesson,mountScene);
}let mountScene;
try {({mountQualitativeScene:mountScene}=await import('./chapter2.qualitative-scene.js'));} catch { /* The illustrated scene remains interactive. */ }
return qualitative(host,lesson,mountScene);}
