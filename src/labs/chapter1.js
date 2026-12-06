import {escapeHTML as h,chemHTML,createNotebook} from './kit.js';
import {elements,orbitalState,ironReactions,oxideReactions,furnaceState,oreIronFraction,superscript} from '../chemistry/chapter1.js';

// Plain Unicode labels for native <option> and SVG <text>; HTML is reserved
// for the separate readings. Directional isolation keeps each formula LTR in RTL.
export function plainChem(value){
 const sup=n=>String(n).replace(/[\d+−-]/g,d=>d==='+'?'⁺':d==='-'||d==='−'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
 const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
 const pattern=/\[Ar\](?:\s*[1-7][spdf](?:\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+))*(?:\s*)|(?<![A-Za-z0-9])(?:[1-7][spdf]|d)(?:\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?(?![A-Za-z0-9])|(?:\d+)?e(?:\^-|⁻)|(?:[A-Z][a-z]?(?:\d+|[₀₁₂₃₄₅₆₇₈₉]+)?|\([^()\s]*\)(?:\d+|[₀₁₂₃₄₅₆₇₈₉]+)?|\[[^\]\s]*\](?:\d+|[₀₁₂₃₄₅₆₇₈₉]+)?)+(?:\^\d*[+−-]|[+−-]|[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])?|\d+(?:\.\d+)?\s*(?:mol\/L|g\/cm³|g\/mol|kJ\/mol|mL|mol|atm|°C|%|g|L|V|C|A|s)?/g;
 return String(value).replace(pattern,token=>{
  if(/^\[Ar\]|^(?:[1-7][spdf]|d)(?:\d|[⁰¹²³⁴⁵⁶⁷⁸⁹]|$)/.test(token))return '\u2066'+token.replace(/([spdf])(\d+)/g,(_,orbital,n)=>orbital+sup(n))+'\u2069';
  if(/^(?:\d+)?e(?:\^-|⁻)$/.test(token))return '\u2066'+token.replace('^-','⁻')+'\u2069';
  if(/^\d/.test(token))return '\u2066'+token+'\u2069';
  let body=token,charge='';
  const unicode=body.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])$/);
  const explicit=!unicode&&body.match(/\^(\d*[+−-])$/);
  const single=!unicode&&!explicit&&body.match(/^([A-Z][a-z]?)(\d*)([+−-])$/);
  const complex=!unicode&&!explicit&&!single&&body.match(/^(\[.+\])(\d*)([+−-])$/);
  if(unicode){charge=unicode[1];body=body.slice(0,unicode.index);}
  else if(explicit){charge=explicit[1];body=body.slice(0,explicit.index);}
  else if(single){body=single[1];charge=(single[2]||'')+single[3];}
  else if(complex){body=complex[1];charge=(complex[2]||'')+complex[3];}
  else if(/[+−-]$/.test(body)){charge=body.slice(-1);body=body.slice(0,-1);}
  return '\u2066'+body.replace(/\d+/g,sub)+sup(charge)+'\u2069';
 });
}
export const svgText=(x,y,text,size=17,other='')=>{
 const direction=/[\u0621-\u064a]/.test(String(text))?'rtl':'ltr';
 const runs=plainChem(text).split(/(\u2066[^\u2069]*\u2069)/g);
 const content=runs.map(run=>run.startsWith('\u2066')?`<tspan direction="ltr" unicode-bidi="embed">${h(run.slice(1,-1))}</tspan>`:h(run)).join('');
 return`<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-size="${size}" direction="${direction}" unicode-bidi="embed" ${other}>${content}</text>`;
};
export const svg=(body,label)=>`<svg viewBox="0 0 720 370" role="img" aria-label="${h(label)}" style="width:100%;height:auto;display:block;overflow:visible">${body}</svg>`;
export function labShell(host,lesson,{controls,initial,draw,act,readings,note}){
 const abort=new AbortController(),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let state=initial(),phase=1,paused=motion.matches,raf=0,last=0,alive=true;
 host.dataset.ch12='';
 host.innerHTML=`<style>
 [data-ch12] [hidden]{display:none!important}[data-ch12] [data-magnetic-controls],[data-ch12] [data-catalysis-controls]{display:contents}[data-ch12] .ch12-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.75rem}
 [data-ch12] svg{color:var(--text,#25243a);font-family:inherit}[data-theme=dark] [data-ch12] svg{color:#e8eee8}
 [data-ch12] .ch12-balance-reading{fill:#25243a}
 [data-ch12] .ch12-output{min-height:3em;line-height:1.8;overflow-wrap:anywhere}
 [data-ch12] button,[data-ch12] select,[data-ch12] input{min-height:44px;max-width:100%}
 [data-ch12] .ch12-status{margin:.6rem 0;font-size:.9rem}
 [data-ch12] .lab-viewport{overflow:hidden;touch-action:pan-y}
 [data-ch12] .lab-viewport:focus-visible{outline:3px solid var(--accent,#705a91);outline-offset:3px}
 [data-ch12] .ch12-controls label{display:block;margin-bottom:.3em}
 [data-ch12] .ch12-controls select,[data-ch12] .ch12-controls input{width:100%}
 </style><div class="lab-toolbar"><button type="button" class="secondary" data-action="pause"></button><button type="button" class="secondary" data-action="step">خطوة حركة</button><button type="button" class="secondary" data-action="reset">إعادة الضبط</button><button type="button" class="secondary" data-action="record">سجل الملاحظة</button></div>
 <div class="lab-controls ch12-grid ch12-controls">${controls(state)}</div>
 <p class="ch12-status">الحركة انتقال بصري رمزي؛ ليست ساعة تفاعل. داخل الجهاز: مسافة للإيقاف والتشغيل، وسهم يمين لخطوة، وR لإعادة الضبط.</p>
 <div class="lab-viewport" tabindex="0" role="region" aria-label="جهاز ${h(lesson.lab.title)}"><div class="lab-scene"></div></div>
 <div class="readings ch12-grid"></div><p class="lab-note">${h(note||'الرسم نموذج تعليمي؛ الحركة مبطأة والجسيمات رمزية وليست أبعادًا أو سرعة تفاعل مقيسة. الأزرار والاختيارات تدعم اللمس ولوحة المفاتيح.')}</p><div data-notebook></div>`;
 const scene=host.querySelector('.lab-scene'),out=host.querySelector('.readings'),viewport=host.querySelector('.lab-viewport');
 const nb=createNotebook(host.querySelector('[data-notebook]'),lesson.id);
 function render(updateReadings=true){
  if(!alive)return;
  scene.innerHTML=draw(state,phase);
  if(updateReadings)out.innerHTML=Object.entries(readings(state)).map(([k,v])=>`<div class="reading"><span>${h(k)}</span><strong class="ch12-output">${chemHTML(v)}</strong></div>`).join('');
  const pause=host.querySelector('[data-action=pause]');
  pause.textContent=paused?'تشغيل الحركة':'إيقاف الحركة';pause.setAttribute('aria-pressed',String(paused));
 }
 function loop(t){
  if(!alive||paused)return;
  if(!last||t-last>=40){phase=Math.min(1,phase+.025);render(false);last=t;}
  if(phase<1)raf=requestAnimationFrame(loop);
 }
 function animate(){cancelAnimationFrame(raf);last=0;if(!paused&&phase<1)raf=requestAnimationFrame(loop);}
 function handle(event){
  const button=event.target.closest('[data-action]');
  if(event.type==='click'&&!button)return;
  const action=button?.dataset.action||event.target.dataset.control;if(!action)return;
  if(action==='pause'){paused=!paused;if(!paused&&phase===1)phase=0;render(false);animate();return;}
  if(action==='step'){paused=true;cancelAnimationFrame(raf);phase=phase===1?.1:Math.min(1,phase+.1);render(false);return;}
  if(action==='reset'){cancelAnimationFrame(raf);state=initial();phase=1;host.querySelector('.ch12-controls').innerHTML=controls(state);render();return;}
  if(action==='record'){nb.record(lesson.title,readings(state));return;}
  const next=act(state,action,event.target.value,event);if(next)state=next;
  phase=motion.matches?1:0;render();animate();
 }
 host.addEventListener('click',handle,{signal:abort.signal});
 host.addEventListener('change',handle,{signal:abort.signal});
 viewport.addEventListener('keydown',event=>{
  if(event.target!==viewport)return;
  const action=event.code==='Space'?'pause':event.code==='ArrowRight'?'step':event.code==='KeyR'?'reset':null;
  if(action){event.preventDefault();host.querySelector(`[data-action=${action}]`).click();}
 },{signal:abort.signal});
 const change=()=>{if(motion.matches){paused=true;phase=1;cancelAnimationFrame(raf);}render(false);};
 motion.addEventListener?.('change',change);render();
 return()=>{alive=false;abort.abort();cancelAnimationFrame(raf);motion.removeEventListener?.('change',change);nb.destroy();host.removeAttribute('data-ch12');};
}
const select=(label,key,options,value)=>`<div class="control-field"><label for="ch12-${key}">${h(label)}</label><select id="ch12-${key}" data-control="${key}">${options.map(([v,t])=>`<option value="${h(v)}" ${String(value)===String(v)?'selected':''}>${h(plainChem(t))}</option>`).join('')}</select></div>`;
export const fieldSelect=select;
const button=(action,label)=>`<button type="button" class="primary" data-action="${action}">${h(label)}</button>`;
export const labButton=button;
const glass=(x,y,w=105,height=190,liquid='#d4deeb')=>`<path d="M${x} ${y}h${w}m-${w-5} 0v${height-25}q0 25 25 25h${w-60}q25 0 25-25V${y}" fill="${liquid}" fill-opacity=".25" stroke="#8190a6" stroke-width="3"/><path d="M${x+14} ${y+12}v${height-50}" stroke="white" stroke-opacity=".5" stroke-width="5"/>`;
export const testTube=glass;
export function particleCloud(x,y,count,color,phase=1){return Array.from({length:count},(_,i)=>{const a=i*2.399;return`<circle cx="${x+Math.cos(a)*(10+i%5*7)}" cy="${y+Math.sin(a)*(10+i%4*6)-phase*(i%3)*8}" r="${3+i%3}" fill="${color}" opacity=".8"/>`;}).join('');}

const elementUses={Sc:'سبيكة خفيفة وصلبة مع Al للطائرات؛ ومصابيح التصوير الليلي.',Ti:'متانة مع كثافة منخفضة نسبيًا للطيران؛ وTiO2 للحماية من الأشعة فوق البنفسجية.',V:'صلب قاسٍ مقاوم للتآكل للزنبركات؛ وV2O5 حفاز التلامس.',Cr:'طلاء واقٍ بطبقة أكسيد غير مسامية؛ وCr2O3 صبغة.',Mn:'سبائك السكك وعبوات المشروبات؛ وMnO2 للعمود الجاف وللحفز.',Fe:'البناء والأدوات؛ وحفاز مجزأ لتحضير النشادر.',Co:'قابلية للتمغنط؛ ونظير الكوبلت ذي العدد الكتلي 60 في استخدامات إشعاعية.',Ni:'حفاز هدرجة الزيوت؛ وبطاريات وسبائك ملفات التسخين.',Cu:'موصل للكابلات؛ وسبائك العملات والبرونز.',Zn:'جلفنة لحماية الفلزات؛ وZnS للطلاءات المضيئة.'};
function mountOrbitals(host,lesson){
 const property=lesson.lab.type==='properties';
 return labShell(host,lesson,{
 initial:()=>({symbol:'Fe',charge:property?3:0,magnet:true,catalyst:false,started:false,mode:'magnetism'}),
 controls:s=>(property?select('نوع التجربة','mode',[['magnetism','ميزان الاستجابة المغناطيسية'],['catalysis','تحلل H2O2 ومسار الطاقة']],s.mode):'')+
 `<div data-magnetic-controls>${select('العنصر','element',elements.map(e=>[e.symbol,`${e.name} ${e.symbol}`]),s.symbol)}${select('الحالة الموثقة','charge',[[0,'ذرة متعادلة'],...elements.find(e=>e.symbol===s.symbol).states.map(n=>[n,`حالة تأكسد +${n}`])],s.charge)}${button('magnet','تفعيل/فصل المغناطيس')}</div>`+
 (property?`<div data-catalysis-controls hidden>${button('catalyst','أضف/أزل MnO2')}${button('react','ابدأ تحلل H2O2')}</div>`:''),
 act:(s,a,v)=>{
  if(a==='element'){
   s.symbol=v;s.charge=0;
   host.querySelector('[data-control=charge]').innerHTML=[[0,'ذرة متعادلة'],...elements.find(e=>e.symbol===v).states.map(n=>[n,`حالة تأكسد +${n}`])].map(([n,t])=>`<option value="${n}">${t}</option>`).join('');
  }
  if(a==='charge')s.charge=Number(v);
  if(a==='mode')s.mode=v;
  if(a==='magnet')s.magnet=!s.magnet;
  if(a==='catalyst'){s.catalyst=!s.catalyst;s.started=true;s.mode='catalysis';host.querySelector('[data-control=mode]').value='catalysis';}
  if(a==='react'){s.started=true;s.mode='catalysis';host.querySelector('[data-control=mode]').value='catalysis';}
  if(property){host.querySelector('[data-magnetic-controls]').hidden=s.mode!=='magnetism';host.querySelector('[data-catalysis-controls]').hidden=s.mode!=='catalysis';}
  return s;
 },
 draw:(s,p)=>{
  if(property&&s.mode==='catalysis'){
   const peak=s.catalyst?153:53,t=.03+.94*p,x=(1-t)**3*370+3*(1-t)**2*t*445+3*(1-t)*t*t*510+t**3*641;
   const y=(1-t)**3*224+3*(1-t)**2*t*peak+3*(1-t)*t*t*peak+t**3*271;
   return svg(`${svgText(181,33,'تحلل فوق أكسيد الهيدروجين',21)}${glass(111,74,145,206)}<path d="M126 161h115v99q-2 18-20 18h-75q-20 0-20-18Z" fill="#9dbdc8" opacity=".4"/>${s.catalyst?'<path d="M130 266h105v10H130Z" fill="#343b3e"/>':''}${s.started?particleCloud(183,187,13,'#99b5bf',p):''}${svgText(181,310,s.catalyst?'MnO2 موجود':'دون MnO2',19)}${svgText(181,340,s.started?'O2 يتصاعد في النموذج':'ابدأ التفاعل أو أضف الحفاز',17)}<path d="M349 293H674M350 293V58" fill="none" stroke="currentColor" stroke-width="2"/><path d="M370 224C445 53 510 53 641 271" fill="none" stroke="#bd8155" stroke-opacity=".35" stroke-width="3"/><path d="M370 224C445 153 510 153 641 271" fill="none" stroke="#368d7d" stroke-opacity=".35" stroke-width="3"/><path d="M370 224C445 ${peak} 510 ${peak} 641 271" fill="none" stroke="${s.catalyst?'#368d7d':'#bd8155'}" stroke-width="5"/>${s.started?`<circle cx="${x}" cy="${y}" r="8" fill="#d9b252" stroke="currentColor"/>`:''}${svgText(515,37,'مساران؛ الطرفان ثابتان',21)}${svgText(510,330,s.catalyst?'حاجز أقل بالحفاز':'حاجز أعلى دون حفاز',18)}${svgText(512,357,'مسار التفاعل — مقارنة نوعية',16)}`,'وعاء تحلل يتصاعد منه الأكسجين ومسارا طاقة بارتفاعين مختلفين ونقطتي بداية ونهاية ثابتتين');
  }
  const o=orbitalState(s.symbol,s.charge),shift=s.magnet?(o.unpaired?Math.min(42,o.unpaired*8):-15)*p:0;
  const boxes=o.occupancy.map((n,i)=>`<rect x="${45+i*54}" y="109" width="48" height="53" rx="5" fill="#9abcb0" fill-opacity=".16" stroke="#8190a6"/>${svgText(69+i*54,145,n===2?'↑↓':n===1?'↑':'',25)}`).join('');
  return svg(`${svgText(177,37,`${s.symbol}${s.charge?superscript(s.charge)+'⁺':''}`,29)}${svgText(177,75,o.configuration,23)}${boxes}<rect x="151" y="194" width="50" height="46" fill="#9abcb0" fill-opacity=".16" stroke="#8190a6"/>${svgText(176,224,o.s===2?'↑↓':o.s===1?'↑':'',24)}${svgText(176,263,'أوربيتال 4s',17)}${svgText(176,302,`${o.unpaired} إلكترونات مفردة إجمالًا`,18)}<path d="M468 107v120h125V107" fill="none" stroke="${s.magnet?'#bd7351':'#8c9893'}" stroke-width="28"/><path d="M454 112h28m97 0h28" stroke="#608da1" stroke-width="10"/><path d="M532 42v47" stroke="currentColor" stroke-width="2"/><g transform="translate(${shift},0)"><path d="M530 89v80" stroke="currentColor" stroke-width="2"/>${glass(504,166,58,84)}${particleCloud(533,218,6,'#658f9b',p)}</g>${svgText(530,286,s.magnet?(o.unpaired?'انجذاب نحو المجال':'تنافر ضعيف مع المجال'):'المجال مفصول',17)}${svgText(524,324,'إزاحة رمزية غير مقيسة',16)}${svgText(358,360,'يغادر 4s أولًا؛ الأسهم إشغال وليست مسارات إلكترون',17)}`,'صناديق إشغال أوربيتالات 3d و4s وميزان استجابة مغناطيسية نوعي');
 },
 readings:s=>{
  if(property&&s.mode==='catalysis')return{'التفاعل':'2H2O2 → 2H2O + O2','الحفاز':s.catalyst?'MnO2 موجود؛ طاقة تنشيط أقل':'دون حفاز؛ طاقة تنشيط أعلى','المقارنة':'النواتج وطاقة الطرفين ثابتة؛ الحفاز يؤثر في المسار والسرعة ولا يغير كمية الناتج النهائية لنفس المتفاعل.','الحدود':'التقدم والنقطة المتحركة رمزيان؛ لا يمثلان زمنًا أو ثابت سرعة.'};
  const o=orbitalState(s.symbol,s.charge);
  return{'التوزيع الإلكتروني':o.configuration,'الإلكترونات المفردة':o.unpaired,'الاستجابة':o.magnetism,'خاصية واستخدام':elementUses[s.symbol],'التصنيف':o.transition?'عنصر انتقالي؛ التصنيف يشمل الذرة والحالات الموثقة':'Zn لا يحقق التعريف المقرر'};
 },
 note:'الصناديق والأسهم تمثل إشغال الأوربيتالات فقط؛ لا تصف مسارات إلكترونات حقيقية. حالات الأيونات مقيدة بالمذكور في الباب، مع قصر الحديد على +2 و+3. إزاحة العينة ومنحنى الطاقة نوعيان بلا عزم أو طاقة أو سرعة مقيسة.'
 });
}
function mountFurnace(host,lesson){return labShell(host,lesson,{
 initial:()=>({route:'blast',stage:0,ore:'Fe2O3',steelMethod:'oxygen',prepOre:'FeCO3'}),
 controls:s=>select('المسار الصناعي','route',[['prepare','تجهيز الخام والتحميص'],['blast','الفرن العالي: الكوك وCO'],['midrex','مدركس: الغاز الطبيعي'],['steel','من الحديد إلى الصلب']],s.route)+
 select('طبق مقارنة مستقل؛ شحنة الفرن هيماتيت','ore',[['Fe2O3','هيماتيت Fe2O3'],['Fe3O4','مجنتيت Fe3O4'],['FeCO3','سيدريت FeCO3'],['2Fe2O3.3H2O','ليمونيت 2Fe2O3.3H2O']],s.ore)+
 select('عينة مسار التجهيز','prepOre',[['FeCO3','سيدريت FeCO3'],['2Fe2O3.3H2O','ليمونيت 2Fe2O3.3H2O']],s.prepOre).replace('<div class="control-field">','<div class="control-field" hidden>')+
 select('طريقة صناعة الصلب','steelMethod',[['oxygen','محول أكسجيني'],['open','فرن مفتوح'],['electric','فرن كهربي']],s.steelMethod).replace('<div class="control-field">','<div class="control-field" hidden>')+button('advance','شغّل المرحلة التالية'),
 act:(s,a,v)=>{
  if(a==='route'){s.route=v;s.stage=0;host.querySelector('[data-control=steelMethod]').closest('.control-field').hidden=v!=='steel';host.querySelector('[data-control=prepOre]').closest('.control-field').hidden=v!=='prepare';host.querySelector('[data-control=ore]').closest('.control-field').hidden=['prepare','steel'].includes(v);}
  if(a==='ore')s.ore=v;if(a==='steelMethod')s.steelMethod=v;if(a==='prepOre'){s.prepOre=v;s.stage=0;}
  if(a==='advance')s.stage=Math.min(s.route==='prepare'?4:3,s.stage+1);host.querySelector('[data-action=advance]').disabled=s.stage===(s.route==='prepare'?4:3);return s;
 },
 draw:(s,p)=>{
  const f=furnaceState(s.route,s.stage,s.prepOre);
  if(s.route==='prepare'){
   const roast=s.stage===4,color=roast?'#b5533d':s.prepOre==='FeCO3'?'#aaa18a':'#d0b85d';
   const grains=Array.from({length:s.stage===0?7:24},(_,i)=>{
    let x=266+i%6*33,y=183+Math.floor(i/6)*28,r=s.stage===0?18:s.stage===1?18-10*p:s.stage===2?8+5*p:12;
    if(s.stage===2){x=286+i%4*42+(i%3-1)*4;y=190+Math.floor(i/4)*15;}
    return`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#82858d" stroke-width="1"/>`;
   }).join('');
   const impurities=Array.from({length:10},(_,i)=>`<circle cx="${s.stage===3?295+p*270+i%4*14:280+i%5*32}" cy="${s.stage===3?214+p*62+Math.floor(i/4)*12:231+Math.floor(i/5)*22}" r="5" fill="#737983"/>`).join('');
   let apparatus=`<path d="M236 280h255" stroke="#8993a3" stroke-width="7"/>${grains}${s.stage<=3?impurities:''}`;
   if(s.stage===1)apparatus+=`<path d="M229 ${108+p*25}h268v28h-268Z" fill="#909ba9"/><path d="M246 ${135+p*25}l12 17 12-17 12 17 12-17 12 17 12-17 12 17 12-17 12 17 12-17 12 17 12-17 12 17 12-17 12 17" stroke="#697789" stroke-width="7" fill="none"/>`;
   if(s.stage===2)apparatus+='<path d="M227 119h271v170H227Z" fill="none" stroke="#a29a8d" stroke-width="10"/><path d="M230 293q25-58 50 0m142 0q24-58 48 0" fill="#d39a52"/>';
   if(s.stage===3)apparatus+='<path d="M533 293q55 26 110 0" stroke="#929cab" stroke-width="5" fill="none"/>';
   if(roast)apparatus+=`<path d="M227 119h271v170H227Z" fill="none" stroke="#a29a8d" stroke-width="10"/><path d="M313 326q-18-44 11-67q-4 26 15 36q-5-34 18-59q-5 39 19 64q10 15 1 26Z" fill="#d39a52"/>${particleCloud(364,112,18,'#cbd2da',p)}${svgText(565,126,f.gas,21)}<path d="M116 198h111" stroke="#94a1b2" stroke-width="7"/>${svgText(121,168,'هواء',18)}`;
   return svg(`${svgText(360,33,'تجهيز الخام قبل الاختزال',23)}${apparatus}${svgText(360,358,f.label,19)}${svgText(575,242,s.stage===3?'شوائب مفصولة':s.stage===4?'غاز يغادر العينة':'',17)}`,'خام يتكسر ثم تتجمع دقائقه وتفصل شوائبه قبل تحميصه وخروج الماء أو ثاني أكسيد الكربون');
  }
  if(s.route==='steel'){
   const heat=s.stage===1;
   let energy=s.steelMethod==='oxygen'?`<path d="M360 55v116" fill="none" stroke="#8b96a6" stroke-width="18"/>${heat?Array.from({length:6},(_,i)=>`<circle cx="${350+i%3*10}" cy="${175+(i*13+p*55)%64}" r="4" fill="#cbd5df"/>`).join(''):''}${svgText(508,83,'رمز نفخ O2',18)}`:
    s.steelMethod==='electric'?`<path d="M294 61v100m91-100v100m91-100v100" stroke="#697685" stroke-width="13"/>${heat?'<path d="M292 166l20 23-21 12 25 22m67-57-18 24 17 13-20 21m111-58-20 23 20 12-25 22" stroke="#d7bd80" stroke-width="5" fill="none"/>':''}${svgText(508,83,'تسخين كهربي رمزي',18)}`:
    `${heat?'<path d="M158 227q40-47 78 0q-17-5-25 14q-29-8-53-14" fill="#d49b57"/>':''}${svgText(505,84,'معالجة في فرن مفتوح',18)}`;
   const impurities=s.stage===0?12:s.stage===1?Math.ceil(12*(1-p)):0;
   const grains=Array.from({length:impurities},(_,i)=>`<circle cx="${282+i%6*29}" cy="${243+Math.floor(i/6)*14-(s.stage===1?p*76:0)}" r="5" fill="#666a72"/>`).join('');
   return svg(`${svgText(360,31,'مرحلة الصلب: إزالة ثم إضافة',23)}<path d="M241 178h279l-38 118H280Z" fill="#898d95" fill-opacity=".18" stroke="#7d8796" stroke-width="4"/><path d="M266 227h228l-20 58H287Z" fill="#a8afb7"/>${grains}${energy}${s.stage===2?Array.from({length:9},(_,i)=>`<circle cx="${154+p*190+i%3*12}" cy="${105+p*121+Math.floor(i/3)*9}" r="5" fill="#c0a16d"/>`).join(''):''}${s.stage===3?'<path d="M489 267q50-3 62 53" fill="none" stroke="#acb2bb" stroke-width="13"/><path d="M530 312h103l-13 34h-77Z" fill="#c0c4cc" stroke="#7c8796" stroke-width="3"/>':''}${svgText(360,353,f.label,18)}`,'نموذج مفاهيمي لصناعة الصلب يميز وسيلة المعالجة وإزالة الشوائب ثم إضافة العناصر؛ ليس مخطط فرن هندسيًا');
  }
  const iron=s.stage===3,oreColor={'Fe2O3':'#a8523e','Fe3O4':'#292f36','FeCO3':'#aaa18a','2Fe2O3.3H2O':'#d0b85d'}[s.ore];
  return svg(`<defs><linearGradient id="ch12-heat" x2="0" y2="1"><stop stop-color="#b75b37"/><stop offset="1" stop-color="#e0b05c"/></linearGradient></defs><path d="M228 53h250l-34 75v150l40 44H222l40-44V128Z" fill="#8a8174" fill-opacity=".16" stroke="#7f8379" stroke-width="4"/><path d="M265 131h175v147H265Z" fill="url(#ch12-heat)" opacity="${s.stage?.28:.04}"/>${Array.from({length:30},(_,i)=>`<circle cx="${285+i%6*26}" cy="${151+Math.floor(i/6)*26+(iron?p*32:0)}" r="9" fill="${iron?'#8f9ca4':'#a55b46'}"/>`).join('')}<path d="M85 250h170M455 94h150" stroke="#8a96a8" stroke-width="14" fill="none"/>${s.stage?Array.from({length:7},(_,i)=>`<circle cx="${100+((i*23+p*120)%150)}" cy="250" r="5" fill="#e8bb63"/>`).join(''):''}${svgText(113,218,s.route==='blast'?'غاز من الكوك':'CO + H2',18)}${svgText(575,70,'غازات ناتجة',17)}${svgText(351,40,s.route==='blast'?'الفرن العالي':'مدركس',22)}${svgText(352,351,iron?'Fe: ناتج الاختزال':f.solid,19)}<path d="M527 272q55 27 111 0" fill="none" stroke="#9aa3b0" stroke-width="5"/><path d="M541 269q42-12 82 0" stroke="${oreColor}" stroke-width="12"/>${svgText(584,229,'طبق مقارنة الخام',16)}${svgText(584,318,s.ore,18)}`,'خام هيماتيت وغاز مختزل متحرك وطبق منفصل لمقارنة الخامات');
 },
 readings:s=>{const f=furnaceState(s.route,s.stage,s.prepOre);return{'المرحلة':`${s.stage+1}/${s.route==='prepare'?5:4}: ${f.label}`,'التفاعل أو المهمة':f.equation||f.label,'الغاز أو الطريقة':s.route==='steel'?{oxygen:'محول أكسجيني',open:'فرن مفتوح',electric:'فرن كهربي'}[s.steelMethod]:f.gas||'لم يبدأ',...(s.route==='prepare'?{'حديد نظري في المادة الحالية':`${(oreIronFraction(f.solid)*100).toFixed(2)}%؛ في المركب النقي`}:s.route==='steel'?{'المهمتان':'إزالة الشوائب ثم إضافة العناصر المناسبة للخواص'}:{'حديد نظري في طبق المقارنة':`${(oreIronFraction(s.ore)*100).toFixed(2)}%؛ يختلف عن الخام المختلط`})};},
 note:'الرسم شرح مفاهيمي غير هندسي. المراحل لا تقيس زمنًا أو تدفقًا. في العالي ومدركس التفاعل الرئيس للهيماتيت؛ اختيار خام آخر يغير طبق المقارنة وحسابه فقط. في مسار التجهيز تختار عينة سيدريت أو ليمونيت فعلية داخل النموذج. في الصلب تمثل الأدوات وسيلة المعالجة المذكورة، لا تفاصيل تصميم فرن صناعي أو كميات إضافات لم يعطها المصدر.'
});}
function mountAlloy(host,lesson){return labShell(host,lesson,{
 initial:()=>({kind:'pure',hammer:false}),controls:s=>select('بنية الشبكة','kind',[['pure','حديد نقي'],['interstitial','بينية:Fe/C'],['substitution','استبدالية:Fe/Cr'],['compound','مركب بينفلزي:Fe3C']],s.kind)+button('hammer','طبّق طرقة نوعية'),
 act:(s,a,v)=>{if(a==='kind'){s.kind=v;s.hammer=false;}if(a==='hammer')s.hammer=!s.hammer;return s;},
 draw:(s,p)=>{const shift=s.hammer?(s.kind==='pure'?48:12)*p:0;let balls='';for(let row=0;row<4;row++)for(let col=0;col<8;col++){const other=s.kind==='substitution'&&(row*8+col)%7===2;balls+=`<circle cx="${153+col*57+(row%2)*20+(row<2?shift:0)}" cy="${120+row*51}" r="22" fill="${other?'#b77d51':'#7295a4'}" stroke="#405b69" stroke-width="2"/>`;if(s.kind==='interstitial'&&row<3&&col<7&&(row+col)%3===0)balls+=`<circle cx="${180+col*57}" cy="${145+row*51}" r="9" fill="#d5ae59" stroke="#8b6d35"/>`;if(s.kind==='compound'&&(row+col)%3===0)balls+=`<path d="M${153+col*57} ${120+row*51}l32 27" stroke="#c2a45b" stroke-width="5"/><circle cx="${182+col*57}" cy="${145+row*51}" r="8" fill="#d5ae59"/>`;}
 return svg(`${svgText(360,38,'نموذج شبكة بلورية',24)}${balls}<path d="M68 98h55v45H68Z" fill="#9b8170"/><path d="M70 142v72" stroke="#8d684a" stroke-width="14"/><path d="M77 91v-${s.hammer?3:30}" stroke="#ba7853" stroke-width="7"/>${svgText(360,340,s.kind==='pure'?'انزلاق أسهل للطبقات':s.kind==='interstitial'?'ذرات صغيرة تعيق الانزلاق':s.kind==='substitution'?'ذرات بديلة في مواضع الفلز':'تمثيل اتحاد كيميائي لا مجرد فجوات',19)}`,'طبقات ذرية تتحرك عند الطرق وتعيقها الذرات المضافة');},
 readings:s=>({'النوع':{pure:'فلز نقي',interstitial:'سبيكة بينية',substitution:'سبيكة استبدالية',compound:'مركب بينفلزي'}[s.kind],'الطرقة':s.hammer?'مطبقة':'لم تطبق','الدليل':s.kind==='pure'?'انزلاق الطبقات أسهل نسبيًا':'البنية المضافة تغير حرية الانزلاق؛ليست صلابة مقيسة','مثال':{pure:'Fe',interstitial:'Fe/C',substitution:'Fe/Cr',compound:'Fe3C'}[s.kind]}),note:'حجوم الذرات والمسافات والانزلاق رمزية للمقارنة؛ليست شبكة ذات أبعاد مقيسة أو اختبار صلابة. المركب البينفلزي ممثل بروابط للتفرقة المفهومية،لا كبنية بلورية منشورة.'
});}
function mountIron(host,lesson){
 const oxide=lesson.lab.type==='oxides',catalog=oxide?oxideReactions:ironReactions;
 const initialColors={FeO:'#242c33',Fe2O3:'#b5533d',Fe3O4:'#242c33','Fe(OH)3':'#a94f36'};
 const dissolves=r=>oxide?['acid2','acid3','acid4'].includes(r.id):['hcl','dilute','concentrated'].includes(r.id);
 const requiresHeat=r=>oxide?/°C|تسخين|ساخن|أعلى/.test(r.conditions):r.needsHeat;
 return labShell(host,lesson,{
 initial:()=>({id:catalog[0].id,added:false,heated:false,removed:false}),
 controls:s=>select(oxide?'السهم والعامل والشرط':'المادة المضافة','reaction',catalog.map(r=>[r.id,oxide?`${r.from} → ${r.to}`:r.label]),s.id)+button('heat','تفعيل/فصل التسخين')+button('add',oxide?'نفّذ التحويل':'أضف المادة')+(!oxide?button('scratch','أزل الطبقة الواقية بالحك'):''),
 act:(s,a,v)=>{
  if(a==='reaction'){s.id=v;s.added=false;s.heated=false;s.removed=false;}
  if(a==='heat')s.heated=!s.heated;
  if(a==='add'){s.added=true;s.removed=false;}
  if(a==='scratch'&&s.id==='passive'&&s.added)s.removed=true;
  return s;
 },
 draw:(s,p)=>{
  const r=catalog.find(r=>r.id===s.id),heat=requiresHeat(r),works=s.added&&(!heat||s.heated),solution=dissolves(r),precipitate=oxide&&r.id==='precipitate',passive=r.id==='passive'&&!s.removed;
  const source=oxide?r.from:'Fe',target=oxide?r.to:r.product,originalColor=initialColors[source]||'#b6bac1';
  const powderOpacity=precipitate?0:works&&solution?1-p:1;
  const powderColor=works&&!solution?(oxide?r.color:['air','steam'].includes(r.id)?'#242c33':'#b6bac1'):originalColor;
  let reagent='';
  if(s.added&&!(oxide&&['oxalate','hydroxide','sulfate'].includes(r.id))){
   const gasFeed=!oxide&&['air','steam','chlorine'].includes(r.id)||oxide&&/partial|full|low|oxidize/.test(r.id);
   if(gasFeed)reagent=`<path d="M85 147h165v81" fill="none" stroke="#91a0b3" stroke-width="7"/>${Array.from({length:9},(_,i)=>`<circle cx="${104+(i*17+p*111)%138}" cy="147" r="4" fill="none" stroke="#91a0b3"/>`).join('')}${svgText(129,116,!oxide?{air:'هواء',steam:'بخار ماء',chlorine:'Cl2'}[r.id]:r.id.startsWith('oxidize')?'هواء':r.equation.includes('H2')?'H2':'CO',18)}`;
   else if(r.id==='sulfur')reagent=Array.from({length:8},(_,i)=>`<circle cx="${330+i%4*13}" cy="${55+p*198+Math.floor(i/4)*12}" r="5" fill="#dfcb58"/>`).join('');
   else reagent=`<path d="M340 40h33v32l-16 20-17-20Z" fill="#dce5ef" stroke="#92a0b2"/><path d="M356 ${94+p*91}q-10 18 0 24q10-6 0-24Z" fill="#dce5ef" stroke="#92a0b2"/>`;
  }
  const gas=works&&r.gas;
  return svg(`${svgText(356,30,oxide?`${source} → ${target}`:'حجرة تفاعل الحديد الافتراضية',23)}${glass(254,83,210,208)}${solution||precipitate||!oxide&&['hcl','dilute','concentrated','passive'].includes(r.id)?'<path d="M268 217h181v52q0 15-18 15H286q-18 0-18-15Z" fill="#e8edf3" fill-opacity=".18"/>':''}<path d="M272 263q88-25 174 0v15H272Z" fill="${powderColor}" opacity="${powderOpacity}"/>${works&&precipitate?`<path d="M272 ${279-19*p}q88-15 174 0v18H272Z" fill="#a94f36" opacity="${p}"/>`:''}${works&&passive?'<path d="M275 257q85-25 168 0" stroke="#535b65" stroke-width="5" fill="none"/>':''}${gas?particleCloud(357,210,20,'#c1c8d1',p):''}${reagent}<path d="M280 299h160" stroke="#8896a8" stroke-width="6"/>${s.heated?'<path d="M320 335q20-70 40 0q-2-32 20-42q-3 30 18 42Z" fill="#d79449"/>':''}${svgText(579,145,works?solution?'ذاب الصلب في الحمض':precipitate?'تكوّن راسب بني محمر':'ناتج التحول':'نفّذ الشرط أولًا',17)}${svgText(579,192,gas||'',17)}${svgText(359,361,s.removed?'أزيلت الطبقة الواقية افتراضيًا':heat?(s.heated?'شرط التسخين مفعّل':'يتطلب تسخينًا كما في القراءة'):'التسخين ليس شرط هذا الاختيار',17)}`,'وعاء يتحول فيه الصلب أو يذوب أو يترسب، مع مدخل غاز أو مادة أو قطرات وفق التفاعل');
 },
 readings:s=>{
  const r=catalog.find(r=>r.id===s.id),works=s.added&&(!requiresHeat(r)||s.heated);
  return{'الشروط':r.conditions,'الحالة':s.removed?'أزيلت طبقة الأكسيد افتراضيًا؛ اختر HCl المخفف لاختبار الحديد المكشوف':!s.added?'اختر المسار ثم أضف المادة أو نفذ التحويل':!works?'أضيفت المادة؛ يلزم تفعيل التسخين':dissolves(r)?'ذاب الصلب؛ الملح الناتج في المحلول':'تم التحول في النموذج','المعادلة':works?(r.equation||r.conditions):'تظهر بعد تحقيق الشرط','الناتج':works?(r.to||r.product):oxide?r.from:'Fe'};
 },
 note:'الحرارة مفتاح للشرط المكتوب وليست درجة مخترعة. الألوان الدالة: FeO وFe3O4 أسودان، وFe2O3 أحمر، وFe(OH)3 بني محمر. المحاليل الأخرى شفافة دون إسناد لون غير موثق؛ اختفاء الصلب مع الحمض ذوبان، وليس راسب ملح جديد. الغاز الداخل منفصل عن الغاز الناتج، والحركة رمزية بلا كمية أو سرعة مقيسة.'
 });
}
export function mountLab(host,lesson){if(['elements','orbitals','properties'].includes(lesson.lab.type))return mountOrbitals(host,lesson);if(lesson.lab.type==='furnace')return mountFurnace(host,lesson);if(lesson.lab.type==='alloy')return mountAlloy(host,lesson);return mountIron(host,lesson);}
