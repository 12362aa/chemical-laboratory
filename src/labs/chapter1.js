import {publishOperation} from './operation.js';
import {escapeHTML as h,chemHTML,createNotebook} from './kit.js';
import {elements,orbitalState,ironReactions,oxideReactions,furnaceState,oreIronFraction,superscript} from '../chemistry/chapter1.js';
import {elementPhoto} from './element-photos.js';
import {mountElementSpecimenScene,specimenTurnAngle,specimenFallback} from './element-specimen-scene.js';
import {mountSteelmakingScene} from './chapter1-steelmaking-scene.js';
import {mountReductionFurnaceScene} from './chapter1-reduction-scene.js';
import {mountAlloyScene,alloyFrameState} from './chapter1-alloy-scene.js';
import {mountIronScene} from './chapter1-iron-scene.js';
import {mountPreparationScene,preparationIllustration} from './chapter1-preparation-scene.js';
import {mountPropertiesScene} from './chapter1-properties-scene.js';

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
const apparatusDefs=`<defs>
 <linearGradient id="ch12-glass" x1="0" x2="1"><stop stop-color="#789aa9" stop-opacity=".22"/><stop offset=".07" stop-color="#f8fdff" stop-opacity=".7"/><stop offset=".16" stop-color="#c3dce6" stop-opacity=".12"/><stop offset=".69" stop-color="#d0e4e9" stop-opacity=".05"/><stop offset=".93" stop-color="#9db8c4" stop-opacity=".25"/><stop offset="1" stop-color="#e9f4f7" stop-opacity=".7"/></linearGradient>
 <linearGradient id="ch12-metal" x1="0" x2="1"><stop stop-color="#536371"/><stop offset=".18" stop-color="#c5d1d7"/><stop offset=".39" stop-color="#f2f5f5"/><stop offset=".51" stop-color="#a2b1ba"/><stop offset=".88" stop-color="#647783"/><stop offset="1" stop-color="#c5d0d6"/></linearGradient>
 <linearGradient id="ch12-porcelain" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffdf7"/><stop offset=".35" stop-color="#ebe7db"/><stop offset="1" stop-color="#c5beae"/></linearGradient>
 <linearGradient id="ch12-bench" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aebac0" stop-opacity=".19"/><stop offset="1" stop-color="#71838f" stop-opacity=".35"/></linearGradient>
 <radialGradient id="ch12-iron-ball" cx=".28" cy=".22"><stop stop-color="#eef6f7"/><stop offset=".35" stop-color="#9cb4c0"/><stop offset=".72" stop-color="#567381"/><stop offset="1" stop-color="#344d5a"/></radialGradient>
 <radialGradient id="ch12-copper-ball" cx=".28" cy=".22"><stop stop-color="#ffdab8"/><stop offset=".35" stop-color="#c9976a"/><stop offset="1" stop-color="#805036"/></radialGradient>
 <radialGradient id="ch12-flame"><stop stop-color="#fff9d4"/><stop offset=".4" stop-color="#f7c95e"/><stop offset="1" stop-color="#d67832" stop-opacity=".75"/></radialGradient>
 <filter id="ch12-shadow" x="-35%" y="-35%" width="170%" height="180%"><feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#162934" flood-opacity=".16"/></filter>
 </defs>`;
export const svg=(body,label,{width=720,height=370,bench=height-33}={})=>`<svg class="ch12-apparatus${height>width?' ch12-apparatus--tall':''}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${h(label)}" style="width:100%;height:auto;display:block;overflow:visible">${apparatusDefs}<path d="M18 ${bench}H${width-18}L${width} ${bench+13}H0Z" fill="url(#ch12-bench)"/><path d="M0 ${bench+13}H${width}" stroke="#80939e" stroke-opacity=".3"/>${body}</svg>`;
export function labShell(host,lesson,{controls,initial,draw,act,readings,note,photoCredit,sceneRenderer,onFrame,readingsFollowMotion=false,continuousMotion=()=>true}){
 const abort=new AbortController(),motion=matchMedia('(prefers-reduced-motion: reduce)');
 // Result progress is bounded; the motion clock keeps running independently.
 // Pausing never repeats an addition or reverses a completed chemical change.
 let state=initial(),phase=1,clock=0,paused=motion.matches,raf=0,last=0,alive=true;
 host.dataset.ch12='';
 host.innerHTML=`<style>
 [data-ch12] [hidden]{display:none!important}[data-ch12] [data-magnetic-controls],[data-ch12] [data-catalysis-controls]{display:contents}[data-ch12] .ch12-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.75rem}
 [data-ch12] svg{color:var(--ink,#25243a);font-family:inherit}[data-theme=dark] [data-ch12] svg{color:#e8eee8}
 [data-ch12] .ch12-balance-reading{fill:#25243a}
 [data-ch12] .ch12-output{min-height:3em;line-height:1.8;overflow-wrap:anywhere}
 [data-ch12] button,[data-ch12] select,[data-ch12] input{min-height:44px;max-width:100%}
 [data-ch12] .ch12-status{margin:.6rem 0;font-size:.9rem}
 [data-ch12] .ch12-credit{margin:.6rem 0;font-size:.8rem;line-height:1.65;color:var(--muted);overflow-wrap:anywhere}
 [data-ch12] .lab-viewport{overflow:hidden;touch-action:pan-y;background:radial-gradient(ellipse at 48% 20%,#fdfefee0,transparent 75%),linear-gradient(170deg,#dce6eb50,#c2cdd526);border:1px solid #9bafbb45;box-shadow:inset 0 -20px 35px #8295a211}
 [data-theme=dark] [data-ch12] .lab-viewport{background:radial-gradient(ellipse at 48% 20%,#63808b26,transparent 75%),linear-gradient(170deg,#1d2c3c,#202937)}
 [data-ch12] .lab-scene{padding:10px 4px 0;margin-inline:auto}[data-ch12] .lab-scene svg text{paint-order:stroke;stroke:var(--panel,#fff);stroke-width:2px;stroke-linejoin:round}
 [data-ch12] .ch12-apparatus--tall{max-width:470px;margin-inline:auto}
 [data-ch12] .lab-scene svg .ch12-balance-reading{stroke:none}
 [data-ch12] .ch12-surface{fill:none;stroke:#f7fdff;stroke-opacity:.75;stroke-width:1.5}
 [data-ch12] .lab-viewport:focus-visible{outline:3px solid var(--accent,#705a91);outline-offset:3px}
 [data-ch12] .ch12-controls label{display:block;margin-bottom:.3em}
 [data-ch12] .ch12-controls select,[data-ch12] .ch12-controls input{width:100%}
 </style><div class="lab-toolbar"><button type="button" class="secondary" data-action="pause"></button><button type="button" class="secondary" data-action="step">خطوة حركة</button><button type="button" class="secondary" data-action="reset">إعادة الضبط</button><button type="button" class="secondary" data-action="record">سجل الملاحظة</button></div>
 <div class="lab-controls ch12-grid ch12-controls">${controls(state)}</div>
 <p class="ch12-status">راقب الجهاز أثناء التشغيل؛ تبقى حركة الغاز أو اللهب مستمرة حيث توجد الظاهرة، وتستقر نتيجة الإضافة. الحركة مبطأة ورمزية؛ ليست ساعة تفاعل. مسافة للإيقاف، وسهم يمين لخطوة، وR لإعادة الضبط.</p>
 <div class="lab-viewport" tabindex="0" role="region" aria-label="جهاز ${h(lesson.lab.title)}"><div class="lab-scene"></div></div>${photoCredit?'<p class="ch12-credit"></p>':''}
 <div class="readings ch12-grid"></div><p class="lab-note">${h(note||'الرسم نموذج تعليمي؛ الحركة مبطأة والجسيمات رمزية وليست أبعادًا أو سرعة تفاعل مقيسة. الأزرار والاختيارات تدعم اللمس ولوحة المفاتيح.')}</p><div data-notebook></div>`;
 const scene=host.querySelector('.lab-scene'),out=host.querySelector('.readings'),viewport=host.querySelector('.lab-viewport');
 const credit=host.querySelector('.ch12-credit');
 const nb=createNotebook(host.querySelector('[data-notebook]'),lesson.id);
 let markup='',currentCredit='',currentReadings='';
 let device=null;
 try {device=sceneRenderer?.(scene)??null;} catch { /* Keep the device available as an illustrated simulation. */ }
 function render(updateReadings=true){
  if(!alive)return;
  if(device&&!device.render(state,phase,clock)){device.dispose();device=null;}
  if(!device){
   const nextMarkup=draw(state,phase,clock);
   if(nextMarkup!==markup){scene.innerHTML=nextMarkup;markup=nextMarkup;}
  }
  onFrame?.(state,phase,clock);
  if(lesson.id==='1-4'||lesson.id==='2-6'||lesson.id==='2-7')publishOperation(host,phase,state);
  host.dataset.motion=paused?'paused':'running';
  if(updateReadings&&credit){const nextCredit=photoCredit(state);if(nextCredit!==currentCredit){credit.innerHTML=nextCredit;currentCredit=nextCredit;}}
  if(updateReadings||readingsFollowMotion){
   const nextReadings=Object.entries(readings(state,phase)).map(([k,v])=>`<div class="reading"><span>${h(k)}</span><strong class="ch12-output">${chemHTML(v)}</strong></div>`).join('');
   if(nextReadings!==currentReadings){out.innerHTML=nextReadings;currentReadings=nextReadings;}
  }
  const pause=host.querySelector('[data-action=pause]');
  pause.textContent=paused?'تشغيل الحركة':'إيقاف الحركة';pause.setAttribute('aria-pressed',String(paused));
 }
 function loop(t){
  raf=0;if(!alive||paused||document.hidden)return;
  if(!last)last=t;
  if(t-last>=40){const delta=Math.min(.18,(t-last)/1000);phase=Math.min(1,phase+delta/1.8);clock+=delta;render(false);last=t;}
  if(phase<1||continuousMotion(state))raf=requestAnimationFrame(loop);
 }
 function animate(){cancelAnimationFrame(raf);raf=0;last=0;if(!paused&&!document.hidden&&(phase<1||continuousMotion(state)))raf=requestAnimationFrame(loop);}
 function handle(event){
  const button=event.target.closest('[data-action]');
  if(event.type==='click'&&!button)return;
  const action=button?.dataset.action||event.target.dataset.control;if(!action)return;
  if(action==='pause'){paused=!paused;render(false);animate();return;}
  if(action==='step'){paused=true;cancelAnimationFrame(raf);raf=0;phase=Math.min(1,phase+.1);clock+=.25;render(false);return;}
  if(action==='reset'){cancelAnimationFrame(raf);state=initial();phase=1;clock=0;host.querySelector('.ch12-controls').innerHTML=controls(state);render();animate();return;}
  if(action==='record'){nb.record(lesson.title,readings(state,phase));return;}
  const next=act(state,action,event.target.value,event,phase);if(next===false)return;if(next)state=next;
  phase=motion.matches?1:0;render();animate();
 }
 host.addEventListener('click',handle,{signal:abort.signal});
 host.addEventListener('change',handle,{signal:abort.signal});
 viewport.addEventListener('keydown',event=>{
  if(event.target!==viewport)return;
  const action=event.code==='Space'?'pause':event.code==='ArrowRight'?'step':event.code==='KeyR'?'reset':null;
  if(action){event.preventDefault();host.querySelector(`[data-action=${action}]`).click();}
 },{signal:abort.signal});
 const change=()=>{if(motion.matches){paused=true;phase=1;cancelAnimationFrame(raf);raf=0;}render(false);};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else animate();},{signal:abort.signal});
 motion.addEventListener?.('change',change);render();animate();
 return()=>{alive=false;abort.abort();cancelAnimationFrame(raf);motion.removeEventListener?.('change',change);nb.destroy();device?.dispose();host.removeAttribute('data-ch12');host.removeAttribute('data-motion');};
}
const select=(label,key,options,value)=>`<div class="control-field"><label for="ch12-${key}">${h(label)}</label><select id="ch12-${key}" data-control="${key}">${options.map(([v,t])=>`<option value="${h(v)}" ${String(value)===String(v)?'selected':''}>${h(plainChem(t))}</option>`).join('')}</select></div>`;
export const fieldSelect=select;
const button=(action,label)=>`<button type="button" class="primary" data-action="${action}">${h(label)}</button>`;
export const labButton=button;
const glass=(x,y,w=105,height=190,liquid='#d4deeb')=>`<g filter="url(#ch12-shadow)"><path d="M${x+5} ${y}V${y+height-25}Q${x+5} ${y+height} ${x+30} ${y+height}H${x+w-30}Q${x+w-5} ${y+height} ${x+w-5} ${y+height-25}V${y}" fill="url(#ch12-glass)" stroke="#829ba8" stroke-width="2.2"/><path d="M${x+10} ${y+5}V${y+height-27}Q${x+10} ${y+height-6} ${x+31} ${y+height-6}H${x+w-31}Q${x+w-10} ${y+height-6} ${x+w-10} ${y+height-27}V${y+5}" fill="${liquid}" fill-opacity=".045" stroke="#c2d8df" stroke-opacity=".5"/><path d="M${x+17} ${y+12}V${y+height-37}" stroke="#fff" stroke-opacity=".75" stroke-linecap="round" stroke-width="4"/><path d="M${x+w-17} ${y+17}V${y+height-35}" stroke="#d8edf4" stroke-opacity=".55" stroke-width="1.4"/><ellipse cx="${x+w/2}" cy="${y}" rx="${w/2-3}" ry="4" fill="url(#ch12-glass)" stroke="#8199a7" stroke-width="1.7"/></g>`;
export const testTube=glass;
export function particleCloud(x,y,count,color,phase=1){return Array.from({length:count},(_,i)=>{const a=i*2.399,xx=x+Math.cos(a)*(10+i%5*7)+Math.sin(phase*1.2+i)*3,yy=y+Math.sin(a)*(10+i%4*6)+Math.cos(phase*.9+i*2)*3;return`<circle cx="${xx}" cy="${yy}" r="${2+i%3}" fill="${color}" opacity=".8"/><circle cx="${xx-.7}" cy="${yy-.8}" r=".7" fill="#fff" opacity=".45"/>`;}).join('');}
export function gasBubbles(x,y,width,height,time,count=12,color='none'){return Array.from({length:count},(_,i)=>{const t=(time*.32+i/count)%1,xx=x+((i*19.71)%width)+Math.sin(time*2+i)*2,yy=y-t*height,r=2+(i%3)+t*1.4;return`<circle cx="${xx}" cy="${yy}" r="${r}" fill="${color}" fill-opacity=".24" stroke="#9bb8c4" stroke-opacity="${.85-t*.45}" stroke-width="1.2"/><path d="M${xx-r*.4} ${yy-r*.4}q1 -1 2 0" stroke="#fff" stroke-opacity=".75" fill="none"/>`;}).join('');}
export function burner(x,y,time,active=true){const f=active?1+Math.sin(time*15)*.06:0;return `<g><ellipse cx="${x}" cy="${y+33}" rx="33" ry="7" fill="#495b67"/><path d="M${x-10} ${y-1}v32h20V${y-1}" fill="url(#ch12-metal)" stroke="#647680"/><ellipse cx="${x}" cy="${y}" rx="11" ry="4" fill="#455764"/>${active?`<g transform="translate(${x} ${y}) scale(1 ${f})"><path d="M-12 -3C-29 -27-10 -39-8 -66C-2 -52 6 -40 7 -24C17 -40 20 -27 17 -15Q14 -2 8 0Z" fill="url(#ch12-flame)"/><path d="M-7 -2Q-13 -20 0 -35Q14 -15 6 0Z" fill="#6cbbef" opacity=".85"/><path d="M-3 -2Q-7 -14 0 -22Q7 -10 3 0Z" fill="#d6f5ff"/></g>`:''}</g>`;}

const elementUses={Sc:'سبيكة خفيفة وصلبة مع Al للطائرات؛ ومصابيح التصوير الليلي.',Ti:'متانة مع كثافة منخفضة نسبيًا للطيران؛ وTiO2 للحماية من الأشعة فوق البنفسجية.',V:'صلب قاسٍ مقاوم للتآكل للزنبركات؛ وV2O5 حفاز التلامس.',Cr:'طلاء واقٍ بطبقة أكسيد غير مسامية؛ وCr2O3 صبغة.',Mn:'سبائك السكك وعبوات المشروبات؛ وMnO2 للعمود الجاف وللحفز.',Fe:'البناء والأدوات؛ وحفاز مجزأ لتحضير النشادر.',Co:'قابلية للتمغنط؛ ونظير الكوبلت ذي العدد الكتلي 60 في استخدامات إشعاعية.',Ni:'حفاز هدرجة الزيوت؛ وبطاريات وسبائك ملفات التسخين.',Cu:'موصل للكابلات؛ وسبائك العملات والبرونز.',Zn:'جلفنة لحماية الفلزات؛ وZnS للطلاءات المضيئة.'};
function mountElements(host,lesson){return labShell(host,lesson,{
 initial:()=>({symbol:'Fe',turned:false,angle:0,turnStarted:0,lastClock:0}),
 controls:s=>select('العنصر على منضدة الفحص','element',elements.map(e=>[e.symbol,`${e.name} ${e.symbol}`]),s.symbol)+button('turn','أدر العينة للفحص')+button('next','استعرض العنصر التالي'),
 act:(s,a,v)=>{if(a==='element'||a==='next'){s.symbol=a==='element'?v:elements[(elements.findIndex(e=>e.symbol===s.symbol)+1)%elements.length].symbol;host.querySelector('[data-control=element]').value=s.symbol;s.turned=false;s.angle=0;s.turnStarted=s.lastClock;}if(a==='turn'){s.angle=specimenTurnAngle(s,s.lastClock);s.turnStarted=s.lastClock;s.turned=!s.turned;}return s;},
 sceneRenderer:mountElementSpecimenScene,
 onFrame:(s,p,clock)=>{s.lastClock=clock;const turn=host.querySelector('[data-action=turn]');turn.textContent=s.turned?'ثبّت العينة للفحص':'أدر العينة للفحص';turn.setAttribute('aria-pressed',String(s.turned));},
 continuousMotion:s=>s.turned,
 draw:(s,p,clock)=>{const e=elements.find(e=>e.symbol===s.symbol),photo=elementPhoto(s.symbol);return svg(`${svgText(360,31,'منضدة فحص العناصر',23)}<ellipse cx="354" cy="293" rx="174" ry="24" fill="#314653" opacity=".12"/><path d="M166 274h369l28 36H142Z" fill="url(#ch12-porcelain)" stroke="#9ba9ad" stroke-width="2"/><path d="M142 310h421v13H142Z" fill="#aab7ba"/>${specimenFallback(s,clock)}<g><rect x="528" y="91" width="128" height="137" rx="8" fill="var(--panel,#fff)" stroke="#9eb0ba"/><image href="${h(photo.url)}" x="535" y="98" width="114" height="76" preserveAspectRatio="xMidYMid slice"/><rect x="535" y="98" width="114" height="76" fill="none" stroke="#9eb0ba" stroke-width="1"/>${svgText(592,193,e.name,19)}${svgText(592,218,s.symbol,28)}</g>${svgText(343,357,'افحص العنصر، ثم اربط خواصه باستخداماته',18)}`,'عينة فلزية تمثيلية تدور حول محورها الرأسي فوق طبق الفحص، وبجانبها صورة مرجعية محلية للعنصر؛ الشكل لا يحدد نقاء العنصر أو أبعاده');},
 photoCredit:s=>{const photo=elementPhoto(s.symbol);return `الصورة المحلية: ${h(photo.description)} — تصوير ${h(photo.author)}. <a href="${h(photo.source)}" target="_blank" rel="noreferrer">المصدر</a>؛ ${photo.licenseUrl?`<a href="${h(photo.licenseUrl)}" target="_blank" rel="noreferrer">${h(photo.license)}</a>`:h(photo.license)}. الصورة مصغّرة للعرض.`;},
 readings:s=>({'العنصر':elements.find(e=>e.symbol===s.symbol).name,'الرمز':s.symbol,'الاستخدام المقرر':elementUses[s.symbol],'حالة العينة':s.turned?'الدوران مفعّل؛ ثبّت العينة أو أوقف الحركة لفحص الوجه':'العينة ثابتة؛ أدرها لرؤية أوجهها','طريقة الفهم':'انتقل بين العناصر وقارن الاستخدام بالخاصية في شرح الدرس.'}),
 note:'زر أدر العينة يشغّل دورانًا مستمرًا حول المحور الرأسي؛ يمكن تثبيت المنظور أو إيقاف الحركة والتقدم خطوة خطوة. العينات مرسومة من الصفر على منضدة افتراضية؛ شكل القطعة وملمسها تمثيليان ولا يحددان نقاء عنصر أو أبعاده. لا يُستدل من لمعان الرسم على خاصية غير مذكورة في الشرح.'
});}
function propertiesExplanation(s,time){
 if(s.mode==='catalysis'){
  const peak=s.catalyst?156:65,t=.03+.94*(time*.18%1),x=(1-t)**3*65+3*(1-t)**2*t*140+3*(1-t)*t*t*235+t**3*342,y=(1-t)**3*237+3*(1-t)**2*t*peak+3*(1-t)*t*t*peak+t**3*278;
  return svg(`${svgText(200,29,'نفس البداية ونفس النهاية',24)}<path d="M43 297H369M44 297V55" fill="none" stroke="currentColor" stroke-width="2"/><path d="M65 237C140 65 235 65 342 278" fill="none" stroke="#bd8155" stroke-opacity=".5" stroke-width="3"/><path d="M65 237C140 156 235 156 342 278" fill="none" stroke="#368d7d" stroke-opacity=".5" stroke-width="3"/><path d="M65 237C140 ${peak} 235 ${peak} 342 278" fill="none" stroke="${s.catalyst?'#368d7d':'#bd8155'}" stroke-width="5"/>${s.started?`<circle cx="${x}" cy="${y}" r="7" fill="#d9b252" stroke="currentColor"/>`:''}${svgText(200,337,s.catalyst?'طاقة تنشيط أقل بالحفاز':'طاقة تنشيط أعلى دون حفاز',21)}${svgText(200,375,'مسار نوعي؛ ليس محور زمن',20)}`,'مسارا طاقة لهما نفس البداية والنهاية وحاجزان مختلفان مع الحفاز ودونه',{width:400,height:400,bench:398});
 }
 const o=orbitalState(s.symbol,s.charge),boxes=o.occupancy.map((n,i)=>`<rect x="${38+i*66}" y="123" width="59" height="59" rx="5" fill="#9abcb0" fill-opacity=".16" stroke="#8190a6"/>${svgText(67+i*66,163,n===2?'↑↓':n===1?'↑':'',29)}`).join('');
 return svg(`${svgText(200,36,`${s.symbol}${s.charge?superscript(s.charge)+'⁺':''}`,29)}${svgText(200,79,o.configuration,25)}${boxes}<rect x="170" y="214" width="59" height="59" rx="5" fill="#9abcb0" fill-opacity=".16" stroke="#8190a6"/>${svgText(200,255,o.s===2?'↑↓':o.s===1?'↑':'',29)}${svgText(200,307,'أوربيتال 4s',21)}${svgText(200,351,`${o.unpaired} إلكترونات مفردة إجمالًا`,22)}${svgText(200,388,'إشغال أوربيتالات؛ ليست مسارات',19)}`,'صناديق إشغال أوربيتالات 3d و4s وعدد الإلكترونات المفردة الذي يحدد نوع الاستجابة',{width:400,height:415,bench:412});
}
function propertiesApparatus(s,p,time){
 if(s.mode==='catalysis'){
  const q=s.animateCatalyst?p:1;
  return svg(`${svgText(200,34,'تحلل H2O2 وإطلاق O2',23)}<path d="M169 90v55l-77 169q-13 30 23 36h169q35-6 22-36l-77-169V90" fill="url(#ch12-glass)" stroke="#829ba8" stroke-width="2.4"/><ellipse cx="199" cy="90" rx="30" ry="5" fill="url(#ch12-glass)" stroke="#829ba8"/><path d="M133 231h132l38 87q9 25-27 26H122q-27-1-20-23Z" fill="#bad4de" opacity=".2"/><path d="M173 153l-58 163" stroke="#fff" stroke-width="4" opacity=".7"/>${s.catalyst?Array.from({length:15},(_,i)=>`<circle cx="${180+(i%5-2)*10*q}" cy="${q<1?87+q*243+Math.floor(i/5)*5:330+Math.floor(i/5)*4}" r="4" fill="#343b3e"/>`).join(''):''}${s.started?gasBubbles(132,329,126,93,time,s.catalyst?17:6)+gasBubbles(184,140,30,82,time,5):''}${svgText(200,389,s.catalyst?'MnO2 باقٍ في القاع':'أضف الحفاز أو ابدأ المقارنة',21)}`,'دورق زجاجي يضاف إليه الحفاز وتسري فقاعات الأكسجين من السائل إلى العنق',{width:400,height:415,bench:362});
 }
 const o=orbitalState(s.symbol,s.charge),shift=s.magnet?(o.unpaired?Math.min(42,o.unpaired*8):-15)*p:0;
 return svg(`<path d="M334 74v274M229 74h105M310 350h48l16 16h-81Z" stroke="url(#ch12-metal)" stroke-width="9" fill="url(#ch12-metal)"/><path d="M122 119v126h160V119" stroke="url(#ch12-metal)" stroke-width="30" fill="none"/><path d="M122 119v43m160-43v43" stroke="${s.magnet?'#a65a4c':'#7d8d98'}" stroke-width="26"/><path d="M229 76v22L${202+shift} 180" fill="none" stroke="#617984" stroke-width="2"/>${glass(180+shift,182,47,88)}${particleCloud(203+shift,241,5,'#658f9b',time)}${svgText(200,37,'استجابة نوعية للمجال',24)}${svgText(200,316,s.magnet?o.unpaired?'انجذاب للمجال':'تنافر ضعيف مع المجال':'المجال مفصول',21)}${svgText(200,402,'الإزاحة رمزية غير مقيسة',21)}`,'أنبوبة عينة معلقة بين قطبي مغناطيس؛ تتحرك نوعيًا وفق وجود إلكترونات مفردة',{width:400,height:425,bench:368});
}
function mountOrbitals(host,lesson){let drawOrbitals;
 const property=lesson.lab.type==='properties';
 return labShell(host,lesson,{
 initial:()=>({symbol:'Fe',charge:property?3:0,magnet:true,catalyst:false,animateCatalyst:false,started:false,mode:'magnetism'}),
 continuousMotion:s=>!property||s.mode==='catalysis'&&s.started,
 controls:s=>(property?select('نوع التجربة','mode',[['magnetism','ميزان الاستجابة المغناطيسية'],['catalysis','تحلل H2O2 ومسار الطاقة']],s.mode):'')+
 `<div data-magnetic-controls>${select('العنصر','element',elements.map(e=>[e.symbol,`${e.name} ${e.symbol}`]),s.symbol)}${select('الحالة الموثقة','charge',[[0,'ذرة متعادلة'],...elements.find(e=>e.symbol===s.symbol).states.map(n=>[n,`حالة تأكسد +${n}`])],s.charge)}${button('magnet','تفعيل/فصل المغناطيس')}</div>`+
 (property?`<div data-catalysis-controls hidden>${button('catalyst','أضف/أزل MnO2')}${button('react','ابدأ تحلل H2O2')}</div>`:''),
 act:(s,a,v)=>{
  s.animateCatalyst=false;
  if(a==='element'){
   s.symbol=v;s.charge=0;
   host.querySelector('[data-control=charge]').innerHTML=[[0,'ذرة متعادلة'],...elements.find(e=>e.symbol===v).states.map(n=>[n,`حالة تأكسد +${n}`])].map(([n,t])=>`<option value="${n}">${t}</option>`).join('');
  }
  if(a==='charge')s.charge=Number(v);
  if(a==='mode')s.mode=v;
  if(a==='magnet')s.magnet=!s.magnet;
  if(a==='catalyst'){s.catalyst=!s.catalyst;s.animateCatalyst=s.catalyst;s.started=true;s.mode='catalysis';host.querySelector('[data-control=mode]').value='catalysis';}
  if(a==='react'){s.started=true;s.mode='catalysis';host.querySelector('[data-control=mode]').value='catalysis';}
  if(property){host.querySelector('[data-magnetic-controls]').hidden=s.mode!=='magnetism';host.querySelector('[data-catalysis-controls]').hidden=s.mode!=='catalysis';}
  return s;
 },
 draw:drawOrbitals=(s,p,time)=>{
  if(property)return `<div class="properties-panels"><div>${propertiesApparatus(s,p,time)}</div><div>${propertiesExplanation(s,time)}</div></div>`;
  if(property&&s.mode==='catalysis'){
   const peak=s.catalyst?153:53,t=.03+.94*(time*.18%1),x=(1-t)**3*370+3*(1-t)**2*t*445+3*(1-t)*t*t*510+t**3*641;
   const y=(1-t)**3*224+3*(1-t)**2*t*peak+3*(1-t)*t*t*peak+t**3*271;
   return svg(`${svgText(181,33,'تحلل فوق أكسيد الهيدروجين',21)}${glass(111,74,145,206)}<path d="M126 161h115v99q-2 18-20 18h-75q-20 0-20-18Z" fill="#9dbdc8" opacity=".28"/><ellipse cx="183" cy="161" rx="57" ry="5" fill="#d2e8ee" opacity=".55"/>${s.catalyst?'<path d="M130 266q14-5 23 0t22 0t22 0t22 0l16 2v8H130Z" fill="#343b3e"/>':''}${s.started?gasBubbles(139,260,85,93,time,s.catalyst?17:6):''}${svgText(181,310,s.catalyst?'MnO2 موجود':'دون MnO2',19)}${svgText(181,340,s.started?'O2 يتصاعد في النموذج':'ابدأ التفاعل أو أضف الحفاز',17)}<path d="M349 293H674M350 293V58" fill="none" stroke="currentColor" stroke-width="2"/><path d="M370 224C445 53 510 53 641 271" fill="none" stroke="#bd8155" stroke-opacity=".35" stroke-width="3"/><path d="M370 224C445 153 510 153 641 271" fill="none" stroke="#368d7d" stroke-opacity=".35" stroke-width="3"/><path d="M370 224C445 ${peak} 510 ${peak} 641 271" fill="none" stroke="${s.catalyst?'#368d7d':'#bd8155'}" stroke-width="5"/>${s.started?`<circle cx="${x}" cy="${y}" r="8" fill="#d9b252" stroke="currentColor"/>`:''}${svgText(515,37,'مساران؛ الطرفان ثابتان',21)}${svgText(510,330,s.catalyst?'حاجز أقل بالحفاز':'حاجز أعلى دون حفاز',18)}${svgText(512,357,'مسار التفاعل — مقارنة نوعية',16)}`,'وعاء تحلل يتصاعد منه الأكسجين ومسارا طاقة بارتفاعين مختلفين ونقطتي بداية ونهاية ثابتتين');
  }
  const o=orbitalState(s.symbol,s.charge),shift=s.magnet?(o.unpaired?Math.min(42,o.unpaired*8):-15)*p:0;
  const boxes=o.occupancy.map((n,i)=>`<rect x="${45+i*54}" y="109" width="48" height="53" rx="5" fill="#9abcb0" fill-opacity=".16" stroke="#8190a6"/>${svgText(69+i*54,145,n===2?'↑↓':n===1?'↑':'',25)}`).join('');
  return svg(`${svgText(177,37,`${s.symbol}${s.charge?superscript(s.charge)+'⁺':''}`,29)}${svgText(177,75,o.configuration,23)}${boxes}<rect x="151" y="194" width="50" height="46" rx="4" fill="#9abcb0" fill-opacity=".16" stroke="#8190a6"/>${svgText(176,224,o.s===2?'↑↓':o.s===1?'↑':'',24)}${svgText(176,263,'أوربيتال 4s',17)}${svgText(176,302,`${o.unpaired} إلكترونات مفردة إجمالًا`,18)}<path d="M650 58V320" stroke="url(#ch12-metal)" stroke-width="9"/><path d="M534 58H653" stroke="#687f8c" stroke-width="7"/><path d="M617 320h66l12 14h-91Z" fill="url(#ch12-metal)" stroke="#667a85"/><path d="M468 107v120h125V107" fill="none" stroke="url(#ch12-metal)" stroke-width="31" filter="url(#ch12-shadow)"/><path d="M468 107v45m125-45v45" stroke="${s.magnet?'#ac5d4c':'#7d8d98'}" stroke-width="26"/><path d="M468 108v13m125-13v13" stroke="#cbd9df" stroke-width="27"/><path d="M532 63V89L${532+shift} 164" stroke="#617984" stroke-width="2"/>${glass(504+shift,166,58,84)}${particleCloud(533+shift,218,6,'#658f9b',time)}${svgText(530,286,s.magnet?(o.unpaired?'انجذاب نحو المجال':'تنافر ضعيف مع المجال'):'المجال مفصول',17)}${svgText(524,313,'إزاحة رمزية غير مقيسة',16)}${svgText(358,363,'يغادر 4s أولًا؛ الأسهم إشغال وليست مسارات إلكترون',17)}`,'صناديق إشغال أوربيتالات 3d و4s وميزان استجابة مغناطيسية نوعي');
 },
 sceneRenderer:property?scene=>{
  const canvas=document.createElement('canvas');canvas.className='properties-canvas';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','جهاز الاستجابة المغناطيسية أو تحلل فوق أكسيد الهيدروجين بالحفاز');
  const apparatus=document.createElement('div'),fallback=document.createElement('div'),explanation=document.createElement('div'),panels=document.createElement('div'),style=document.createElement('style');
  panels.className='properties-panels';apparatus.append(canvas,fallback);panels.append(apparatus,explanation);
  style.textContent='.properties-panels{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;align-items:center}.properties-canvas{display:block;width:100%;height:420px;border-radius:10px}.properties-panels>div{min-width:0}.properties-panels svg{max-height:460px}@media(max-width:700px){.properties-panels{grid-template-columns:1fr;gap:.5rem}.properties-canvas{height:340px}}';
  scene.replaceChildren(style,panels);
  const three=mountPropertiesScene(canvas);if(!three){canvas.hidden=true;}
  let usable=Boolean(three),lastFrame=null,lastDiagram='';
  const device={render(s,p,time){lastFrame={s:{...s},p,time};if(usable)usable=three.render({mode:s.mode,state:s,orbital:orbitalState(s.symbol,s.charge),progress:p,time});canvas.hidden=!usable;fallback.hidden=usable;if(!usable)fallback.innerHTML=propertiesApparatus(s,p,time);const diagram=propertiesExplanation(s,time);if(diagram!==lastDiagram){explanation.innerHTML=diagram;lastDiagram=diagram;}return true;},dispose(){canvas.removeEventListener('properties-render-unavailable',onLost);three?.dispose();}};
  function onLost(){usable=false;if(lastFrame)device.render(lastFrame.s,lastFrame.p,lastFrame.time);}canvas.addEventListener('properties-render-unavailable',onLost);return device;
 }:undefined,
 readings:s=>{
  if(property&&s.mode==='catalysis')return{'التفاعل':'2H2O2 → 2H2O + O2','الحفاز':s.catalyst?'MnO2 موجود؛ طاقة تنشيط أقل':'دون حفاز؛ طاقة تنشيط أعلى','المقارنة':'النواتج وطاقة الطرفين ثابتة؛ الحفاز يؤثر في المسار والسرعة ولا يغير كمية الناتج النهائية لنفس المتفاعل.','الحدود':'التقدم والنقطة المتحركة رمزيان؛ لا يمثلان زمنًا أو ثابت سرعة.'};
  const o=orbitalState(s.symbol,s.charge);
  return{'التوزيع الإلكتروني':o.configuration,'الإلكترونات المفردة':o.unpaired,'الاستجابة':o.magnetism,'خاصية واستخدام':elementUses[s.symbol],'التصنيف':o.transition?'عنصر انتقالي؛ التصنيف يشمل الذرة والحالات الموثقة':'Zn لا يحقق التعريف المقرر'};
 },
 note:'الصناديق والأسهم تمثل إشغال الأوربيتالات فقط؛ لا تصف مسارات إلكترونات حقيقية. حالات الأيونات مقيدة بالمذكور في الباب، مع قصر الحديد على +2 و+3. إزاحة العينة ومنحنى الطاقة نوعيان بلا عزم أو طاقة أو سرعة مقيسة.'
 });
}
export function reductionFurnaceScene({route,stage,phase,time,oreColor,ore,gas}){
 const blast=route==='blast',active=stage>0,iron=stage===3;
 const down=active?(time*5)%8:0;
 const reduced=iron?Math.max(.32,Math.min(1,phase)):0;
 const burden=Array.from({length:6},(_,row)=>Array.from({length:5},(_,column)=>{
  const x=251+column*35+(row%2?16:0),y=112+row*31+down;
  const becomesIron=iron&&row>=3&&((row*5+column)%5)/5<reduced;
  const isCoke=blast&&row%2===1;
  const color=becomesIron?'url(#ch1-furnace-iron)':isCoke?'url(#ch1-furnace-coke)':'url(#ch1-furnace-ore)';
  const rx=becomesIron?9:10+(column%2),ry=becomesIron?7:8+(row%2);
  return `<g transform="translate(0 ${Math.sin(time*1.7+row+column)*.8})"><ellipse cx="${x}" cy="${y+1}" rx="${rx+1}" ry="${ry+1}" fill="#101719" opacity=".34"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${becomesIron?'#d4dde0':isCoke?'#53585a':'#dc9b79'}" stroke-opacity=".72" stroke-width="1.1"/>${isCoke?'':`<ellipse cx="${x-3}" cy="${y-3}" rx="2.4" ry="1.5" fill="#fff3e8" opacity=".44"/>`}${becomesIron?`<path d="M${x-rx+2} ${y+ry-2}h${rx*1.1}" stroke="#f4f7f7" stroke-opacity=".8" stroke-width="1.1"/>`:''}</g>`;
 }).join('')).join('');
 const gasRise=active?Array.from({length:6},(_,i)=>{
  const travel=(time*34+i*31)%162,x=i%2?229:414,y=278-travel,r=2+i%2;
  return `<g><circle cx="${x}" cy="${y}" r="${r+2}" fill="${stage===1?'#f1ba65':'#b6d3dc'}" opacity=".11"/><circle cx="${x}" cy="${y}" r="${r}" fill="${stage===1?'#f1ba65':'#c4d8df'}" opacity=".8"/><path d="M${x-1} ${y-r*.35}q1-1 2 0" stroke="#fff" stroke-width=".8" opacity=".8"/></g>`;
 }).join(''):'';
 const exhaust=active?`<path d="M435 97h63q15 0 15-15V68" fill="none" stroke="url(#ch1-furnace-pipe)" stroke-width="14" stroke-linejoin="round"/><path d="M442 94h55q8 0 8-9V73" fill="none" stroke="#cbd7db" stroke-opacity=".4" stroke-width="2"/><path d="M489 82l9-9 8 9" fill="none" stroke="#dfbf7c" stroke-width="2.3"/>${svgText(575,67,gas||'غازات ناتجة',17)}`:'';
 const inlet=blast?`<path d="M57 284h124q10 0 10 9" fill="none" stroke="url(#ch1-furnace-pipe)" stroke-width="15" stroke-linecap="round"/><path d="M62 279h114" stroke="#d5e1e5" stroke-opacity=".42" stroke-width="2"/>${svgText(107,261,'هواء داخل',16)}<path d="M185 278v25m9-25v25" stroke="#d5c2a2" stroke-width="7"/>`:`<g data-reduction-inlet="CO + H2"><path d="M57 284h124q10 0 10 9" fill="none" stroke="url(#ch1-furnace-pipe)" stroke-width="15" stroke-linecap="round"/><path d="M62 279h114" stroke="#d5e1e5" stroke-opacity=".42" stroke-width="2"/>${svgText(112,246,'غاز الاختزال الداخل',15)}${svgText(112,266,'CO + H2',17)}<path d="M185 278v25m9-25v25" stroke="#d5c2a2" stroke-width="7"/></g>`;
 const hotGlow=blast&&active?`<g data-coke-combustion><ellipse cx="320" cy="282" rx="77" ry="30" fill="url(#ch1-furnace-heat)" opacity="${.5+.12*Math.sin(time*3)}"/>${Array.from({length:7},(_,i)=>`<path d="M${236+i*22} ${291+(i%2)*6}q-10-15 3-27q-2 12 9 15q4 6-2 12Z" fill="url(#ch1-furnace-flame)" opacity="${.68+.2*Math.sin(time*4+i)}"/>`).join('')}</g>`:'';
 const pool=iron?`<g data-solid-iron>${svgText(320,308,'حديد صلب Fe؛ كما في معادلة الاختزال',13)}</g>`:'';
 const stageText=blast?['شحنة الهيماتيت والكوك','احتراق الكوك في الهواء','يتكون CO من تفاعل CO₂ مع الكوك','يختزل CO الخام ويتكون الحديد'][stage]:['يجهز الغاز الطبيعي CH4 خارج مفاعل الاختزال','يتكون مزيج CO وH₂','يمر الغاز المختزل بالخام','ينتج الحديد الصلب ويتحول الغاز'][stage];
 const stageShort=blast?['شحنة الخام والكوك','احتراق الكوك','تكوين CO','اختزال الخام'][stage]:['تغذية الغاز الطبيعي','تكوين CO وH₂','تماس الغاز بالخام','ناتج الحديد'][stage];
 const secondLegend=blast?'الكوك':'الغاز المختزل';
 return `<defs>
  <linearGradient id="ch1-furnace-shell" x1="0" x2="1"><stop stop-color="#25343a"/><stop offset=".2" stop-color="#89969a"/><stop offset=".42" stop-color="#405158"/><stop offset=".72" stop-color="#b0b8b9"/><stop offset="1" stop-color="#35444b"/></linearGradient>
  <linearGradient id="ch1-furnace-pipe" x1="0" x2="1"><stop stop-color="#35474e"/><stop offset=".3" stop-color="#b7c0c2"/><stop offset=".6" stop-color="#596a70"/><stop offset="1" stop-color="#27383f"/></linearGradient>
  <linearGradient id="ch1-furnace-brick" x2="0" y2="1"><stop stop-color="#bd8265"/><stop offset=".22" stop-color="#6f4034"/><stop offset=".75" stop-color="#482f2e"/><stop offset="1" stop-color="#bb7652"/></linearGradient>
  <linearGradient id="ch1-furnace-heat" x2="0" y2="1"><stop stop-color="#bd5a34" stop-opacity=".06"/><stop offset=".7" stop-color="#f39b32" stop-opacity=".8"/><stop offset="1" stop-color="#ffe08a" stop-opacity=".94"/></linearGradient>
  <linearGradient id="ch1-furnace-flame" x2="0" y2="1"><stop stop-color="#fff5bb"/><stop offset=".35" stop-color="#ffc957"/><stop offset="1" stop-color="#e55d31" stop-opacity=".3"/></linearGradient>
  <linearGradient id="ch1-furnace-iron" x2="0" y2="1"><stop stop-color="#d3dcde"/><stop offset=".32" stop-color="#66777d"/><stop offset=".72" stop-color="#aebbc0"/><stop offset="1" stop-color="#53636a"/></linearGradient>
  <radialGradient id="ch1-furnace-ore" cx="34%" cy="28%"><stop stop-color="#d5906d"/><stop offset=".46" stop-color="#98533e"/><stop offset="1" stop-color="#492d29"/></radialGradient>
  <radialGradient id="ch1-furnace-coke" cx="32%" cy="26%"><stop stop-color="#697174"/><stop offset=".45" stop-color="#30393c"/><stop offset="1" stop-color="#141d20"/></radialGradient>
  <clipPath id="ch1-furnace-cavity"><path d="M226 83H414V190Q414 215 436 242L448 281Q451 296 435 308H205Q189 296 192 281L204 242Q226 215 226 190Z"/></clipPath>
 </defs>
 <ellipse cx="322" cy="342" rx="177" ry="12" fill="#21313a" opacity=".18"/>
 <!-- Heavy shell and ring stiffeners around a front cutaway -->
 <path d="M205 66H435V192Q435 218 459 244L472 284Q477 321 454 334H184Q161 321 166 284L179 244Q203 218 203 192V66Z" fill="url(#ch1-furnace-shell)" stroke="#35464d" stroke-width="4" filter="url(#ch12-shadow)"/>
 <path d="M213 72H427V194Q427 219 450 246L460 282Q464 314 446 324H192Q174 314 178 282L188 246Q211 219 211 194Z" fill="url(#ch1-furnace-brick)" stroke="#d7b59a" stroke-opacity=".58" stroke-width="2"/>
 <path d="M226 83H414V190Q414 215 436 242L448 281Q451 296 435 308H205Q189 296 192 281L204 242Q226 215 226 190Z" fill="#172327" stroke="#d8b69b" stroke-width="3"/>
 ${Array.from({length:5},(_,i)=>`<path d="M${215-i%2*4} ${107+i*39}H${426+i%2*5}M${224+i%2*3} ${128+i*39}h77m19 0h105" stroke="#dfa98b" stroke-opacity=".25" stroke-width="1.2"/>`).join('')}
 <g clip-path="url(#ch1-furnace-cavity)">${hotGlow}${gasRise}${burden}${pool}</g>
 <!-- Continuous shell bands and bolted vertical frame -->
 <path d="M202 72H438M202 192H438M176 249Q320 269 462 249M172 317Q320 332 468 317" fill="none" stroke="#26343a" stroke-width="9"/>
 <path d="M202 69H438M202 189H438M176 246Q320 266 462 246M172 314Q320 329 468 314" fill="none" stroke="#d9e0e1" stroke-opacity=".46" stroke-width="2"/>
 ${Array.from({length:10},(_,i)=>{const y=82+i*24,x=i%2?210:430;return`<circle cx="${x}" cy="${y}" r="3.1" fill="#d9e0e1" stroke="#43545b" stroke-width="1.4"/>`;}).join('')}
 <!-- Bell-and-hopper charging throat -->
 <path d="M235 52H405L389 78H251Z" fill="url(#ch1-furnace-shell)" stroke="#43545a" stroke-width="2.5"/><path d="M253 57H387L378 73H262Z" fill="#172327" stroke="#a8b0b2" stroke-opacity=".6"/><path d="M273 36H367L396 52H244Z" fill="url(#ch1-furnace-shell)" stroke="#43545a" stroke-width="2.5"/><path d="M290 27H350V38H290Z" fill="#56676e" stroke="#202e34" stroke-width="2"/><path d="M320 38v26" stroke="#d0d7d8" stroke-width="4"/><path d="M301 64h38l-9 11h-20Z" fill="#9da8aa" stroke="#26373e" stroke-width="2"/>
 <path d="M223 79H417" stroke="#dfe5e5" stroke-opacity=".58" stroke-width="3"/>
 ${inlet}${exhaust}
 ${active?`<path d="M${blast?205:205} 285h33" stroke="#bd5c38" stroke-opacity=".8" stroke-width="3"/>`:''}
 ${svgText(599,39,blast?'فرن الاختزال':'مفاعل مدركس',16)}
 <g><rect x="510" y="103" width="178" height="56" rx="10" fill="var(--panel,#fff)" fill-opacity=".91" stroke="#9caeae"/><circle cx="529" cy="123" r="6" fill="#a35a43"/>${svgText(596,128,'خام الهيماتيت',15)}<circle cx="529" cy="144" r="6" fill="${blast?'#30393c':'#90bec7'}"/>${svgText(596,149,secondLegend,15)}</g>
 <g><rect x="510" y="170" width="178" height="44" rx="8" fill="var(--panel,#fff)" fill-opacity=".91" stroke="#9caeae"/>${svgText(599,198,stageShort,15)}</g>
 <path d="M523 272q55 27 111 0" fill="none" stroke="#8b969b" stroke-width="7"/><path d="M537 270q42-12 82 0" stroke="${oreColor}" stroke-width="14" stroke-linecap="round"/><path d="M530 279q10 28 97 30" fill="none" stroke="#e6e8e6" stroke-opacity=".36" stroke-width="2"/>${svgText(578,245,'مقارنة عينة الخام',15)}${svgText(579,327,ore,16)}
 ${svgText(320,359,stageText,16)}`;
}

function mountFurnace(host,lesson){let drawFurnace;return labShell(host,lesson,{
 initial:()=>({route:'blast',stage:0,ore:'Fe2O3',steelMethod:'oxygen',prepOre:'FeCO3'}),
 continuousMotion:s=>s.route!=='prepare'||[2,4].includes(s.stage),
 controls:s=>select('المسار الصناعي','route',[['prepare','تجهيز الخام والتحميص'],['blast','الفرن العالي: الكوك وCO'],['midrex','مدركس: الغاز الطبيعي'],['steel','من الحديد إلى الصلب']],s.route)+
 select('طبق مقارنة مستقل؛ شحنة الفرن هيماتيت','ore',[['Fe2O3','هيماتيت Fe2O3'],['Fe3O4','مجنتيت Fe3O4'],['FeCO3','سيدريت FeCO3'],['2Fe2O3.3H2O','ليمونيت 2Fe2O3.3H2O']],s.ore)+
 select('عينة مسار التجهيز','prepOre',[['FeCO3','سيدريت FeCO3'],['2Fe2O3.3H2O','ليمونيت 2Fe2O3.3H2O']],s.prepOre).replace('<div class="control-field">','<div class="control-field" hidden>')+
 select('طريقة صناعة الصلب','steelMethod',[['oxygen','محول أكسجيني'],['open','فرن مفتوح'],['electric','فرن كهربي']],s.steelMethod).replace('<div class="control-field">','<div class="control-field" hidden>')+button('advance','شغّل المرحلة التالية'),
 act:(s,a,v)=>{
  if(a==='route'){s.route=v;s.stage=0;host.querySelector('[data-control=steelMethod]').closest('.control-field').hidden=v!=='steel';host.querySelector('[data-control=prepOre]').closest('.control-field').hidden=v!=='prepare';host.querySelector('[data-control=ore]').closest('.control-field').hidden=['prepare','steel'].includes(v);}
  if(a==='ore')s.ore=v;if(a==='steelMethod'){s.steelMethod=v;s.stage=0;host.querySelector('[data-action=advance]').disabled=false;}if(a==='prepOre'){s.prepOre=v;s.stage=0;}
  if(a==='advance')s.stage=Math.min(s.route==='prepare'?4:3,s.stage+1);host.querySelector('[data-action=advance]').disabled=s.stage===(s.route==='prepare'?4:3);return s;
 },
 draw:drawFurnace=(s,p,time)=>{
  const f=furnaceState(s.route,s.stage,s.prepOre);
  if(s.route==='prepare')return preparationIllustration(s,p,time,host.clientWidth,{svg,svgText,burner});
  if(s.route==='steel'){
   const heat=s.stage===1;
   let energy=s.steelMethod==='oxygen'?`<path d="M360 55v116" fill="none" stroke="url(#ch12-metal)" stroke-width="18"/>${heat?Array.from({length:6},(_,i)=>`<circle cx="${350+i%3*10}" cy="${175+(i*13+time*55)%64}" r="4" fill="#cbd5df"/>`).join(''):''}${svgText(508,83,'رمز نفخ O2',18)}`:
    s.steelMethod==='electric'?`<path d="M294 61v100m91-100v100m91-100v100" stroke="#697685" stroke-width="13"/>${heat?'<path d="M292 166l20 23-21 12 25 22m67-57-18 24 17 13-20 21m111-58-20 23 20 12-25 22" stroke="#d7bd80" stroke-width="5" fill="none"/>':''}${svgText(508,83,'تسخين كهربي رمزي',18)}`:
    `${heat?'<path d="M158 227q40-47 78 0q-17-5-25 14q-29-8-53-14" fill="#d49b57"/>':''}${svgText(505,84,'معالجة في فرن مفتوح',18)}`;
   const impurities=s.stage===0?12:s.stage===1?Math.ceil(12*(1-p)):0;
   const grains=Array.from({length:impurities},(_,i)=>`<circle cx="${282+i%6*29}" cy="${243+Math.floor(i/6)*14-(s.stage===1?p*76:0)}" r="5" fill="#666a72"/>`).join('');
   return svg(`${svgText(360,31,'مرحلة الصلب: إزالة ثم إضافة',23)}<path d="M241 178h279l-38 118H280Z" fill="#898d95" fill-opacity=".18" stroke="#7d8796" stroke-width="4"/><path d="M266 227h228l-20 58H287Z" fill="#a8afb7"/>${grains}${energy}${s.stage===2?Array.from({length:9},(_,i)=>`<circle cx="${154+p*190+i%3*12}" cy="${105+p*121+Math.floor(i/3)*9}" r="5" fill="#c0a16d"/>`).join(''):''}${s.stage===3?'<path d="M489 267q50-3 62 53" fill="none" stroke="#acb2bb" stroke-width="13"/><path d="M530 312h103l-13 34h-77Z" fill="#c0c4cc" stroke="#7c8796" stroke-width="3"/>':''}${svgText(360,353,f.label,18)}`,'نموذج مفاهيمي لصناعة الصلب يميز وسيلة المعالجة وإزالة الشوائب ثم إضافة العناصر؛ ليس مخطط فرن هندسيًا');
  }
  const gasLabel=f.gas?`الجريان الغازي: ${f.gas}`:'لا يظهر جريان غاز قبل تشغيل المرحلة';
  const oreColor={Fe2O3:'#995644',Fe3O4:'#3d4549',FeCO3:'#9b9477','2Fe2O3.3H2O':'#c0a35a'}[s.ore]||'#995644';
  return svg(reductionFurnaceScene({route:s.route,stage:s.stage,phase:p,time,oreColor,ore:s.ore,gas:gasLabel}),`${s.route==='blast'?'مقطع تفاعلي لفرن اختزال خام الحديد':'مقطع تفاعلي لمفاعل مدركس'}؛ تظهر الشحنة الصلبة ومسار الغازات ومناطق التفاعل على الجهاز نفسه`,{width:720,height:380,bench:363});
 },
 sceneRenderer:scene=>{
  const canvas=document.createElement('canvas'),reductionCanvas=document.createElement('canvas'),preparationCanvas=document.createElement('canvas');
  canvas.className='steelmaking-canvas';reductionCanvas.className='reduction-canvas';preparationCanvas.className='preparation-canvas';
  for(const item of [canvas,reductionCanvas,preparationCanvas]){item.hidden=true;item.setAttribute('role','img');}
  canvas.setAttribute('aria-label','مشهد ثلاثي الأبعاد تعليمي لطرق صناعة الصلب');
  reductionCanvas.setAttribute('aria-label','مقطع مجسم في الفرن العالي أو مفاعل مدركس يبين الشحنة ومسار الغاز والناتج');
  preparationCanvas.setAttribute('aria-label','تجهيز الخام: قطع خام وكسارة وتلبيد وفصل شوائب ثم حجرة تحميص في الهواء');
  const legend=document.createElement('p');legend.className='reduction-legend';legend.hidden=true;
  const fallback=document.createElement('div');
  fallback.className='steelmaking-fallback';
  const style=document.createElement('style');
  style.textContent='.steelmaking-canvas,.reduction-canvas,.preparation-canvas{display:block;width:100%;height:420px;max-width:100%;border-radius:10px}.reduction-legend{font-size:.88rem;line-height:1.9;margin:.65rem .5rem;overflow-wrap:anywhere}@media(max-width:600px){.steelmaking-canvas,.reduction-canvas,.preparation-canvas{height:340px}}';
  scene.replaceChildren(style,canvas,reductionCanvas,preparationCanvas,legend,fallback);
  let steel,reduction,preparation,steelAttempted=false,reductionAttempted=false,preparationAttempted=false,fallbackMarkup='',lastFrame=null,disposed=false;
  const device={
   render(s,p,time){
    if(disposed)return false;lastFrame={s:{...s},p,time};
    const steelRoute=s.route==='steel',reductionRoute=['blast','midrex'].includes(s.route),preparationRoute=s.route==='prepare';
    canvas.hidden=!steelRoute;reductionCanvas.hidden=!reductionRoute;preparationCanvas.hidden=!preparationRoute;
    if(steelRoute&&!steelAttempted){steelAttempted=true;try{steel=mountSteelmakingScene(canvas);}catch{steel=null;}}
    if(reductionRoute&&!reductionAttempted){reductionAttempted=true;try{reduction=mountReductionFurnaceScene(reductionCanvas);}catch{reduction=null;}}
    if(preparationRoute&&!preparationAttempted){preparationAttempted=true;try{preparation=mountPreparationScene(preparationCanvas);}catch{preparation=null;}}
    let webgl=false;
    if(steelRoute&&steel){webgl=steel.render(s,p,time);if(!webgl){steel.dispose();steel=null;}}
    if(reductionRoute&&reduction){webgl=reduction.render({route:s.route,stage:s.stage,progress:p,time});if(!webgl){reduction.dispose();reduction=null;}}
    if(preparationRoute&&preparation){webgl=preparation.render({stage:s.stage,ore:s.prepOre,progress:p,time});if(!webgl){preparation.dispose();preparation=null;}}
    canvas.hidden=!webgl||!steelRoute;reductionCanvas.hidden=!webgl||!reductionRoute;preparationCanvas.hidden=!webgl||!preparationRoute;
    legend.hidden=!webgl||(!reductionRoute&&!preparationRoute);
    if(!legend.hidden){const f=furnaceState(s.route,s.stage,s.prepOre);legend.textContent=preparationRoute?[
     'خام مختلط: قطع العينة مختلفة الأحجام ومعها شوائب رمادية؛ الأعداد والأحجام تمثيلية.',
     'تتحرك فكوك الكسارة وتتفتت القطع إلى أحجام أصغر مناسبة؛ لا تتغير الصيغة الكيميائية بالتكسير.',
     'تتقارب الحبيبات الدقيقة وتتماسك في تجمعات أكبر بفعل المعالجة الحرارية؛ هذا هو التلبيد.',
     'الوعاء الخلفي للخام المحتفظ به، والأمامي للشوائب الرمادية المفصولة. هذا تمثيل لنتيجة التركيز؛ يذكر الكتاب التوتر السطحي والفصل المغناطيسي أو الكهربي، ولا يحدد هذا الرسم آلة أو كفاءة فصل.',
     `تسخين في الهواء داخل حجرة مفتوحة في الرسم لإظهار العينة؛ يخرج ${s.prepOre==='FeCO3'?'CO₂':'بخار H₂O'} ويتكون Fe₂O₃. مواضع الأجزاء تعليمية وليست تصميمًا صناعيًا.`
    ][s.stage]:s.route==='blast'?`شحنة الهيماتيت البنية والكوك الأسود؛ الهواء يدخل أسفل الفرن، والغاز يصعد عكس اتجاه الشحنة. ${s.stage===3?'القطع الرمادية تمثل الحديد الصلب Fe في معادلة الاختزال بالكتاب.':'المرحلة الحالية: '+f.label+'.'}`:`الوعاء الجانبي يمثل تحضير CO وH₂ من الغاز الطبيعي؛ يدخل المزيج إلى مفاعل الاختزال وتخرج CO₂ وH₂O بعد نزع الأكسجين. ${s.stage===3?'القطع الرمادية تمثل الحديد الصلب Fe في معادلة الاختزال بالكتاب.':'المرحلة الحالية: '+f.label+'.'}`;}
    fallback.hidden=webgl;
    if(!webgl){const next=drawFurnace(s,p,time);if(next!==fallbackMarkup){fallback.innerHTML=next;fallbackMarkup=next;}}
    return true;
   },
   dispose(){disposed=true;fallbackResize.disconnect();reductionCanvas.removeEventListener('reduction-render-unavailable',onReductionLost);preparationCanvas.removeEventListener('preparation-render-unavailable',onReductionLost);canvas.removeEventListener('webglcontextlost',onSteelLost);steel?.dispose();reduction?.dispose();preparation?.dispose();}
  };
  function onReductionLost(){if(lastFrame&&!disposed)device.render(lastFrame.s,lastFrame.p,lastFrame.time);}
  function onSteelLost(event){event.preventDefault();steel?.dispose();steel=null;if(lastFrame&&!disposed)device.render(lastFrame.s,lastFrame.p,lastFrame.time);}
  reductionCanvas.addEventListener('reduction-render-unavailable',onReductionLost);
  preparationCanvas.addEventListener('preparation-render-unavailable',onReductionLost);
  canvas.addEventListener('webglcontextlost',onSteelLost);
  let fallbackWidth=0;const fallbackResize=new ResizeObserver(()=>{const w=scene.clientWidth;if(w!==fallbackWidth){fallbackWidth=w;if(lastFrame&&!disposed&&lastFrame.s.route==='prepare'&&!fallback.hidden)device.render(lastFrame.s,lastFrame.p,lastFrame.time);}});fallbackResize.observe(scene);
  return device;
 },
 readings:s=>{const f=furnaceState(s.route,s.stage,s.prepOre);return{'المرحلة':`${s.stage+1}/${s.route==='prepare'?5:4}: ${f.label}`,'التفاعل أو المهمة':f.equation||f.label,'الغاز أو الطريقة':s.route==='steel'?{oxygen:'محول أكسجيني',open:'فرن مفتوح',electric:'فرن كهربي'}[s.steelMethod]:f.gas||'لم يبدأ',...(s.route==='prepare'?{'حديد نظري في المادة الحالية':`${(oreIronFraction(f.solid)*100).toFixed(2)}%؛ في المركب النقي`}:s.route==='steel'?{'المهمتان':'إزالة الشوائب ثم إضافة العناصر المناسبة للخواص'}:{'حديد نظري في طبق المقارنة':`${(oreIronFraction(s.ore)*100).toFixed(2)}%؛ يختلف عن الخام المختلط`})};},
 note:'الرسم شرح مفاهيمي غير هندسي. المراحل لا تقيس زمنًا أو تدفقًا. في العالي ومدركس التفاعل الرئيس للهيماتيت؛ اختيار خام آخر يغير طبق المقارنة وحسابه فقط. في مسار التجهيز تختار عينة سيدريت أو ليمونيت فعلية داخل النموذج. في الصلب تمثل الأدوات وسيلة المعالجة المذكورة، لا تفاصيل تصميم فرن صناعي أو كميات إضافات لم يعطها المصدر.'
});}
function mountAlloy(host,lesson){let drawAlloy;return labShell(host,lesson,{
 initial:()=>({kind:'pure',hammer:false}),controls:s=>select('بنية الشبكة','kind',[['pure','حديد نقي'],['interstitial','بينية:Fe/C'],['substitution','استبدالية:Fe/Cr'],['compound','مركب بينفلزي:Fe3C']],s.kind)+button('hammer','طبّق طرقة نوعية'),
 act:(s,a,v)=>{if(a==='kind'){s.kind=v;s.hammer=false;}if(a==='hammer')s.hammer=true;host.querySelector('[data-action=hammer]').textContent=s.hammer?'أعد تطبيق الطرقة':'طبّق طرقة نوعية';return s;},
 continuousMotion:()=>false,
 draw:drawAlloy=(s,p)=>{
  const f=alloyFrameState({...s,progress:p}),shift=f.slip*46,top=315+f.deformation*40,hammerY=140+f.hammerDrop*127+f.deformation*40;
  const portrait=(host.querySelector('.lab-viewport')?.clientWidth||host.clientWidth)<600;
  let balls='';
  if(f.isComposition){
   balls=`${[[179,180],[301,180],[240,286]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="32" fill="url(#ch12-iron-ball)"/>${svgText(x,y+6,'Fe',18)}`).join('')}<circle cx="240" cy="222" r="16" fill="url(#ch12-copper-ball)"/>${svgText(240,228,'C',14)}${svgText(240,365,'Fe₃C: ثلاث ذرات حديد لكل كربون',23)}${svgText(240,403,'تركيب كيميائي؛ ليست شبكة بلورية',22)}`;
  }else{
   for(let row=0;row<4;row++)for(let col=0;col<7;col++){
    const other=s.kind==='substitution'&&(row*7+col)%7===2,x=37+col*57+(row%2)*15+(row<2?shift:0),y=158+row*55;
    balls+=`<circle cx="${x}" cy="${y}" r="22" fill="${other?'url(#ch12-copper-ball)':'url(#ch12-iron-ball)'}" stroke="#405b69" stroke-width="1"/>`;
    if(s.kind==='interstitial'&&row<3&&col<6&&(row+col)%3===0)balls+=`<circle cx="${66+col*57+(row<2?shift:0)}" cy="${185+row*55}" r="8" fill="url(#ch12-copper-ball)" stroke="#8b6d35"/>`;
   }
   balls+=svgText(240,396,s.kind==='pure'?'انزلاق الطبقات أسهل نسبيًا':s.kind==='interstitial'?'ذرات صغيرة في الفجوات تعوق الانزلاق':'ذرات بديلة تعوق الانزلاق',23);
  }
  const metal=`<path d="M87 355h178l35 27-87 10v50h-92v-50l-51-9Z" fill="url(#ch12-metal)" stroke="#526b77" stroke-width="3"/><path d="M112 442h112l22 20H90Z" fill="url(#ch12-metal)" stroke="#526b77" stroke-width="3"/><path d="M113 ${top}h113l13 ${355-top}H102Z" fill="#aebdc6" stroke="#405d6c" stroke-width="3"/><path d="M121 ${top+6}h100" stroke="#f4f8fa" stroke-width="3"/><g data-alloy-phase="${f.phase}" data-alloy-slip="${f.slip.toFixed(3)}" data-alloy-contact="${f.contact}"><path d="M171 ${hammerY-107}v108" stroke="#956842" stroke-width="14" stroke-linecap="round"/><path d="M113 ${hammerY}h118l7 11v26l-7 11H113l-7-11v-26Z" fill="url(#ch12-metal)" stroke="#526b77" stroke-width="3"/></g>`;
  const caption=f.phase==='contact'?'تلامس المطرقة العينة':f.phase==='settled'?'انتهت الطرقة؛ يمكن إعادتها':'هبوط ثم تلامس ثم ارتداد';
  const key=`<circle cx="135" cy="438" r="10" fill="url(#ch12-iron-ball)"/>${svgText(185,445,'Fe حديد',20)}${s.kind!=='pure'?`<circle cx="290" cy="438" r="${s.kind==='interstitial'||s.kind==='compound'?6:10}" fill="url(#ch12-copper-ball)"/>${svgText(345,445,s.kind==='substitution'?'Cr كروم':'C كربون',20)}`:''}`;
  const panel=`${svgText(240,39,f.isComposition?'تركيب المركب البينفلزي':'تكبير مفاهيمي للطبقات',25)}<rect x="10" y="76" width="460" height="390" rx="15" fill="var(--panel,#fff)" fill-opacity=".3" stroke="#78919b" stroke-opacity=".5"/>${balls}${key}`;
  return svg(portrait?`${svgText(240,31,'عينة فلزية فوق سندان',25)}<g transform="translate(125 40) scale(.65 .6)">${metal}</g>${svgText(240,348,caption,23)}<g transform="translate(0 355)">${panel}</g>`:`${svgText(177,22,'عينة فلزية فوق سندان',21)}${metal}${svgText(177,498,caption,17)}<g transform="translate(420 0)">${panel}</g>`,'مطرقة تهبط حتى تلامس العينة على السندان، ثم تنزلق الطبقات بمقدار نوعي وفق البنية وترتد المطرقة؛ المركب البينفلزي ممثل بالتركيب فقط',portrait?{width:480,height:840,bench:825}:{width:960,height:520,bench:480});
 },
 sceneRenderer:scene=>{
  const canvas=document.createElement('canvas');canvas.className='alloy-canvas';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','طرقة على عينة فلزية وتكبير مفاهيمي منفصل للطبقات أو تركيب Fe3C');
  const fallback=document.createElement('div'),style=document.createElement('style');
  style.textContent='.alloy-canvas{display:block;width:100%;height:460px;max-width:100%;border-radius:10px}@media(max-width:600px){.alloy-canvas{height:620px}}';
  scene.replaceChildren(style,canvas,fallback);
  const three=mountAlloyScene(canvas);
  let usable=Boolean(three),lastFrame=null,fallbackMarkup='';
  const observer=new ResizeObserver(()=>{if(lastFrame&&!usable)device.render(lastFrame.s,lastFrame.p,lastFrame.time);});
  const device={render(s,p,time){lastFrame={s:{...s},p,time};if(usable)usable=three.render({...s,progress:p,time});canvas.hidden=!usable;fallback.hidden=usable;if(!usable){const next=drawAlloy(s,p);if(next!==fallbackMarkup){fallback.innerHTML=next;fallbackMarkup=next;}}return true;},dispose(){observer.disconnect();canvas.removeEventListener('alloy-render-unavailable',onLost);three?.dispose();}};
  function onLost(){usable=false;if(lastFrame)device.render(lastFrame.s,lastFrame.p,lastFrame.time);}
  observer.observe(scene);canvas.addEventListener('alloy-render-unavailable',onLost);return device;
 },
 readings:s=>({'النوع':{pure:'فلز نقي',interstitial:'سبيكة بينية',substitution:'سبيكة استبدالية',compound:'مركب بينفلزي'}[s.kind],'الطرقة':s.hammer?'مطبقة':'لم تطبق','الدليل':s.kind==='pure'?'انزلاق الطبقات أسهل نسبيًا':s.kind==='compound'?'اتحاد كيميائي؛ نموذج للتركيب وليس لشبكته البلورية':'البنية المضافة تغير حرية الانزلاق؛ ليست صلابة مقيسة','مثال':{pure:'Fe',interstitial:'Fe/C',substitution:'Fe/Cr',compound:'Fe3C'}[s.kind]}),note:'حجوم الذرات والمسافات والانزلاق رمزية للمقارنة؛ ليست شبكة ذات أبعاد مقيسة أو اختبار صلابة. المركب البينفلزي يمثل نسبة التركيب الكيميائي فقط؛ لا يزعم شبكة بلورية أو مقارنة ميكانيكية لمركب Fe₃C.'
});}
function mountIron(host,lesson){let drawIron;
 const oxide=lesson.lab.type==='oxides',catalog=oxide?oxideReactions:ironReactions;
 const initialColors={FeO:'#242c33',Fe2O3:'#b5533d',Fe3O4:'#242c33','Fe(OH)3':'#a94f36'};
 const dissolves=r=>oxide?['acid2','acid3','acid4'].includes(r.id):['hcl','dilute','concentrated'].includes(r.id);
 const requiresHeat=r=>oxide?/°C|تسخين|ساخن|أعلى/.test(r.conditions):r.needsHeat;
 return labShell(host,lesson,{
 onFrame:(s,p)=>{if(!oxide)publishOperation(host,p,{...s,gas:s.reacted&&Boolean(catalog.find(r=>r.id===s.id)?.gas)});},
 initial:()=>({id:catalog[0].id,added:false,heated:false,removed:false,reacted:false,animateReaction:false}),
 controls:s=>select(oxide?'السهم والعامل والشرط':'المادة المضافة','reaction',catalog.map(r=>[r.id,oxide?`${r.from} → ${r.to}`:r.label]),s.id)+button('heat','تفعيل/فصل التسخين')+button('add',oxide?'نفّذ التحويل':'أضف المادة')+(!oxide?button('scratch','أزل الطبقة الواقية بالحك'):''),
 act:(s,a,v)=>{
  const wasReacted=s.reacted;
  if(a==='reaction'){s.id=v;s.added=false;s.heated=false;s.removed=false;s.reacted=false;}
  if(a==='heat')s.heated=!s.heated;
  if(a==='add'){s.added=true;s.removed=false;}
  if(a==='scratch'&&s.id==='passive'&&s.added)s.removed=true;
  if(s.added&&(!requiresHeat(catalog.find(r=>r.id===s.id))||s.heated))s.reacted=true;
  s.animateReaction=!wasReacted&&s.reacted;
  return s;
 },
 draw:drawIron=(s,p,time)=>{
  const r=catalog.find(r=>r.id===s.id),heat=requiresHeat(r),works=s.reacted,q=works?(s.animateReaction?Math.max(0,Math.min(1,p)):1):0,solution=dissolves(r),precipitate=oxide&&r.id==='precipitate',passive=!oxide&&r.id==='passive',beaker=solution||precipitate||passive;
  const source=oxide?r.from:'Fe',target=oxide?r.to:r.product,originalColor=initialColors[source]||'#b6bac1';
  const gas=works&&(!heat||s.heated)?r.gas||'':'',gasFeed=!oxide&&['air','steam','chlorine'].includes(r.id)||oxide&&/partial|full|low|oxidize/.test(r.id);
  const inlet=!gasFeed?'':!oxide?{air:'هواء',steam:'H2O بخار',chlorine:'Cl2'}[r.id]:r.id.startsWith('oxidize')?'هواء':r.equation.includes('H2')?'H2':'CO';
  const dots=(count,x,y,span,rise)=>Array.from({length:count},(_,i)=>{const f=(time*.35+i/count)%1;return`<circle cx="${x+(i*29%span)}" cy="${y-f*rise}" r="3.4" fill="none" stroke="#7e9fac" stroke-width="1.8"/>`;}).join('');
  let device='';
  if(beaker){
   const solid=solution&&works?1-q:1;
   const powder=precipitate?'':`<g transform="translate(180 273) scale(${Math.cbrt(Math.max(0,solid))})"><path d="M-54-13q54-23 108 0v11H-54Z" fill="${originalColor}" stroke="#576773" stroke-width="1.5"/></g>`;
   device=`${glass(100,105,160,180)}<path d="M112 207h136v57q0 11-17 11h-102q-17 0-17-11Z" fill="#c8e0e6" fill-opacity=".23"/>${powder}${precipitate&&works?`<path d="M113 ${273-23*q}q67-14 134 0v${8+16*q}H113Z" fill="#a94f36" opacity="${q}"/>${q<.98?Array.from({length:22},(_,i)=>`<circle cx="${124+i*23%114}" cy="${217+i*13%42-q*9}" r="2.4" fill="#a94f36" opacity="${q}"/>`).join(''):''}`:''}${passive&&works&&!s.removed?'<path d="M126 259q54-23 108 0" fill="none" stroke="#53636c" stroke-width="6"/>':''}${passive&&s.removed?'<path d="M142 260l28-6 22 6 28-7M217 255l38-51" fill="none" stroke="url(#ch12-metal)" stroke-width="4"/>':''}${gas?dots(12,125,265,108,65):''}<g><rect x="171" y="45" width="18" height="27" rx="9" fill="#54616c"/><path d="M177 72v24l3 10 3-10V72" fill="url(#ch12-glass)" stroke="#829ba8" stroke-width="2"/>${s.added&&p<1?`<path d="M180 ${111+p*85}q-5 9 0 13q5-4 0-13Z" fill="#b9d6df"/>`:''}</g><path d="M92 294h176m-155 0-16 57m150-57 16 57" fill="none" stroke="url(#ch12-metal)" stroke-width="6"/>${burner(180,344,time,s.heated)}`;
  }else{
   const powder=Array.from({length:30},(_,i)=>`<circle cx="${126+i%15*7.5}" cy="${190+Math.floor(i/15)*6}" r="4.6" fill="${works&&i/30<q?r.color:originalColor}" stroke="#53636c" stroke-width=".6"/>`).join('');
   const incoming=s.added&&gasFeed?Array.from({length:10},(_,i)=>`<circle cx="${28+(time*26+i*25)%255}" cy="177" r="2.8" fill="#9cc6d4"/>`).join(''):'';
   const outgoing=gas?Array.from({length:6},(_,i)=>{const f=(time*.35+i/6)%1;return`<circle cx="${293+f*39}" cy="${177-f*50}" r="3" fill="none" stroke="#7e9fac" stroke-width="1.7"/>`;}).join(''):'';
   device=`<path d="M87 338h36m-18 0V127m132 211h36m-18 0V127" fill="none" stroke="url(#ch12-metal)" stroke-width="7"/><path d="M55 150h250v61H55Z" fill="url(#ch12-glass)" stroke="#829ba8" stroke-width="2.4"/><ellipse cx="55" cy="180" rx="8" ry="31" fill="#53636c"/><ellipse cx="305" cy="180" rx="8" ry="31" fill="#53636c"/><path d="M55 178H28v69H12M305 178h24v-53h18" fill="none" stroke="#8ba6b0" stroke-width="7"/><path d="M64 156h231" stroke="#fff" stroke-opacity=".65" stroke-width="4"/><ellipse cx="105" cy="180" rx="10" ry="35" fill="none" stroke="url(#ch12-metal)" stroke-width="5"/><ellipse cx="255" cy="180" rx="10" ry="35" fill="none" stroke="url(#ch12-metal)" stroke-width="5"/><path d="M117 198q63 20 126 0" fill="url(#ch12-porcelain)" stroke="#b9b7ad" stroke-width="3"/>${powder}${!oxide&&r.id==='sulfur'&&s.added&&q<.98?Array.from({length:9},(_,i)=>`<circle cx="${133+i*11}" cy="184" r="${4*(1-q)}" fill="#dfcb58"/>`).join(''):''}${incoming}${outgoing}${burner(180,310,time,s.heated)}${svgText(180,89,'عينة صلبة على قارب',21)}`;
  }
  const status=!works?'أضف المادة وحقق الشرط':solution?'ذاب الصلب في المحلول':precipitate?'تكوّن راسب بني محمر':passive?s.removed?'أزيلت الطبقة الواقية بالحك':'طبقة واقية؛ الحديد باقٍ':'الناتج باقٍ بعد التحول';
  const caption=[oxide?`${source} → ${target}`:r.label,inlet?`الغاز الداخل: ${inlet}`:'',gas?`الغاز الناتج: ${gas}`:'',heat?(s.heated?'شرط التسخين مفعّل':works?'فُصل التسخين؛ الناتج باقٍ':'يتطلب التسخين كما في القراءة'):''].filter(Boolean).join(' — ');
  return`<div class="iron-fallback" data-apparatus="${beaker?'beaker':'tube'}" data-reaction="${h(r.id)}" data-reacted="${works}" data-gas-flow="${Boolean(gas)}" data-product-fraction="${q.toFixed(3)}" data-frame="${time.toFixed(3)}" style="max-width:470px;margin-inline:auto">${svg(`${svgText(180,30,beaker?'بيكر وقطارة':'أنبوبة تسخين على حاملين',22)}${device}${svgText(180,402,status,20)}`,beaker?'بيكر شفاف وقطارة؛ الذوبان أو الترسيب أو الخمول على العينة':'أنبوبة أفقية بحاملين وقارب عينة ومدخل ومخرج منفصلين للغاز',{width:360,height:430,bench:362})}<p style="margin:.5rem;padding:.6rem;line-height:1.9;text-align:center;overflow-wrap:anywhere;background:var(--panel,#fff);border-radius:8px">${chemHTML(caption)}</p></div>`;
 },
 sceneRenderer:scene=>{
  const canvas=document.createElement('canvas');canvas.className='iron-canvas';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','جهاز تفاعل الحديد: وعاء وقطارة أو أنبوبة تسخين على حاملين مع مسار الغاز');
  const fallback=document.createElement('div'),caption=document.createElement('p'),style=document.createElement('style');
  caption.className='iron-scene-caption';caption.setAttribute('aria-live','off');
  style.textContent='.iron-canvas{display:block;width:100%;height:420px;max-width:100%;border-radius:10px}.iron-scene-caption{margin:.5rem;padding:.65rem;line-height:1.9;text-align:center;overflow-wrap:anywhere;background:var(--panel,#fff);border-radius:8px}@media(max-width:600px){.iron-canvas{height:340px}}';
  scene.replaceChildren(style,canvas,fallback,caption);
  const three=mountIronScene(canvas);if(!three)return null;
  let usable=true,lastFrame=null,lastCaption='';
  const device={render(s,p,time){
   lastFrame={s:{...s},p,time};const reaction=catalog.find(r=>r.id===s.id);
   if(usable)usable=three.render({reaction,oxide,state:s,progress:p,time});
   canvas.hidden=!usable;fallback.hidden=usable;caption.hidden=!usable;
   if(!usable)fallback.innerHTML=drawIron(s,p,time);
   const heat=requiresHeat(reaction),gas=s.reacted&&(!heat||s.heated)?reaction.gas:'',gasFeed=!oxide&&['air','steam','chlorine'].includes(reaction.id)||oxide&&/partial|full|low|oxidize/.test(reaction.id);
   const inlet=!gasFeed?'':!oxide?{air:'هواء',steam:'H2O بخار',chlorine:'Cl2'}[reaction.id]:reaction.id.startsWith('oxidize')?'هواء':reaction.equation.includes('H2')?'H2':'CO';
   const label=[oxide?`${reaction.from} → ${reaction.to}`:reaction.label,inlet?`الغاز الداخل: ${inlet}`:'',gas?`الغاز الناتج: ${gas}`:'',s.removed?'أزيلت الطبقة الواقية بالحك':!s.reacted?'أضف المادة وحقق الشرط المكتوب':dissolves(reaction)?'ذاب الصلب في المحلول':oxide&&reaction.id==='precipitate'?'تكوّن راسب بني محمر':'الناتج باقٍ بعد التحول'].filter(Boolean).join(' — ');
   if(label!==lastCaption){caption.innerHTML=chemHTML(label);lastCaption=label;}return true;
  },dispose(){canvas.removeEventListener('iron-render-unavailable',onLost);three.dispose();}};
  function onLost(){usable=false;if(lastFrame)device.render(lastFrame.s,lastFrame.p,lastFrame.time);}
  canvas.addEventListener('iron-render-unavailable',onLost);return device;
 },
 readings:s=>{
  const r=catalog.find(r=>r.id===s.id),works=s.reacted;
  return{'الشروط':r.conditions,'الحالة':s.removed?'أزيلت طبقة الأكسيد افتراضيًا؛ اختر HCl المخفف لاختبار الحديد المكشوف':!s.added?'اختر المسار ثم أضف المادة أو نفذ التحويل':!works?'أضيفت المادة؛ يلزم تفعيل التسخين':dissolves(r)?'ذاب الصلب؛ الملح الناتج في المحلول':'تم التحول في النموذج','المعادلة':works?(r.equation||r.conditions):'تظهر بعد تحقيق الشرط','الناتج':works?(r.to||r.product):oxide?r.from:'Fe'};
 },
 note:'الحرارة مفتاح للشرط المكتوب وليست درجة مخترعة. الألوان الدالة: FeO وFe3O4 أسودان، وFe2O3 أحمر، وFe(OH)3 بني محمر. المحاليل الأخرى شفافة دون إسناد لون غير موثق؛ اختفاء الصلب مع الحمض ذوبان، وليس راسب ملح جديد. الغاز الداخل منفصل عن الغاز الناتج، والحركة رمزية بلا كمية أو سرعة مقيسة.'
 });
}
export function mountLab(host,lesson){if(lesson.lab.type==='elements')return mountElements(host,lesson);if(['orbitals','properties'].includes(lesson.lab.type))return mountOrbitals(host,lesson);if(lesson.lab.type==='furnace')return mountFurnace(host,lesson);if(lesson.lab.type==='alloy')return mountAlloy(host,lesson);return mountIron(host,lesson);}
