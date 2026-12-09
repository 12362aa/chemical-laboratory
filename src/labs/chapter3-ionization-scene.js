import {weakIonization} from '../chemistry/chapter3.js';

export const IONIZATION_SAMPLES = Object.freeze({
  acetic: Object.freeze({name:'حمض الخليك',constant:1.8e-5,constantSymbol:'Kₐ',neutral:'CH₃COOH',residue:'CH₃COO',ion:'CH₃COO⁻',positive:'H₃O⁺',negative:'CH₃COO⁻',equation:'CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺',base:false}),
  hcn: Object.freeze({name:'حمض الهيدروسيانيك',constant:7.2e-10,constantSymbol:'Kₐ',neutral:'HCN',residue:'CN',ion:'CN⁻',positive:'H₃O⁺',negative:'CN⁻',equation:'HCN + H₂O ⇌ CN⁻ + H₃O⁺',base:false}),
  base: Object.freeze({name:'قاعدة ضعيفة B — ثابت معطى',constant:4e-6,constantSymbol:'Kᵦ',neutral:'B',residue:'B',ion:'BH⁺',positive:'BH⁺',negative:'OH⁻',equation:'B + H₂O ⇌ BH⁺ + OH⁻',base:true}),
});

const bound=(value,min,max,fallback)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
const smooth=value=>{const q=bound(value,0,1,0);return q*q*(3-2*q);};
const lerp=(a,b,p)=>a+(b-a)*p;
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=value=>Number(value.toPrecision(5)).toString();

/**
 * Volumes are relative to the original solution, for which C=0.1 mol/L.
 * Solute-equivalent fractions, rather than a false microscopic population,
 * preserve the same amount while alpha changes. Time controls the explanatory
 * delivery only; it is neither a reaction rate nor a measured relaxation time.
 */
export function ionizationFrameState(state={}) {
  const acid=IONIZATION_SAMPLES[state.acid]?state.acid:'acetic',spec=IONIZATION_SAMPLES[acid];
  const volume=bound(Number(state.volume),1,10,1),time=bound(Number(state.phase),0,1e8,0);
  const elapsedActionAge=bound(Number(state.actionAge),0,1e8,3),actionAge=Math.min(3,elapsedActionAge),from=state.ionizationFrom;
  const previousVolume=bound(Number(from?.volume),1,10,volume);
  // Decreasing the slider defines a new comparison sample; it must not depict
  // withdrawing solution while claiming to preserve every solute molecule.
  const dilutionAction=Boolean(from&&(!from.acid||from.acid===acid)&&volume>previousVolume&&['water','volume'].includes(state.actionKind));
  const transitioning=dilutionAction&&actionAge<2.6;
  const arrival=transitioning?smooth((actionAge-.45)/.6):1;
  const settling=transitioning?smooth((actionAge-1.05)/1.55):1;
  const displayedVolume=transitioning?lerp(previousVolume,volume,arrival):volume;
  const concentration=.1/displayedVolume,equilibrium=weakIonization(concentration,spec.constant);
  const previousAlpha=bound(Number(from?.alpha),0,1,weakIonization(.1/previousVolume,spec.constant).alpha);
  const alpha=transitioning?lerp(previousAlpha,equilibrium.alpha,settling):equilibrium.alpha;
  const ion=concentration*alpha,remaining=concentration*(1-alpha);
  // Keep the selected proton where the last frame left it when water is added.
  // After settling, continue from the ionized endpoint rather than jumping to
  // the unrelated global cycle. Use elapsed age so exchange keeps moving.
  const previousTransfer=bound(Number(from?.selectedTransfer),0,1,0);
  const cycle=(dilutionAction?Math.max(0,elapsedActionAge-2.6)+4:time)%8;
  const selectedTransfer=transitioning?lerp(previousTransfer,1,settling):cycle<4?smooth((cycle-.8)/2.4):1-smooth((cycle-4.8)/2.4);
  const direction=transitioning?'ionizing':cycle<4?'ionizing':'recombining';
  const target=weakIonization(.1/volume,spec.constant);
  const forwardActivity=settling===1,reverseActivity=settling===1;
  return {
    acid,spec,volume,displayedVolume,previousVolume,actionAge,time,transitioning,arrival,settling,
    phase:!transitioning?'equilibrium':actionAge<.45?'water-travelling':actionAge<1.05?'water-arriving':'ionization-adjusting',
    pouring:transitioning&&actionAge<1.05,dropProgress:bound(actionAge/.45,0,1,1),
    concentration,constant:spec.constant,alpha,ion,remaining,equilibriumAlpha:equilibrium.alpha,targetAlpha:target.alpha,
    approximateIon:equilibrium.approximateIon,smallFraction:alpha<.05,
    totalSoluteEquivalent:1,neutralSoluteEquivalent:1-alpha,ionizedSoluteEquivalent:alpha,
    positiveEquivalent:alpha,negativeEquivalent:alpha,netChargeEquivalent:0,
    selectedTransfer,direction,forwardActivity,reverseActivity,
    selectedNeutralEquivalent:1-selectedTransfer,selectedIonizedEquivalent:selectedTransfer,
    selectedPositiveEquivalent:selectedTransfer,selectedNegativeEquivalent:selectedTransfer,
    waterY:337-(48+(displayedVolume-1)*13),
  };
}

/** Capture immediately BEFORE increasing the control, including an unfinished pour. */
export function captureIonizationState(state={}) {
  const f=ionizationFrameState(state);
  return {acid:f.acid,volume:f.displayedVolume,alpha:f.alpha,selectedTransfer:f.selectedTransfer};
}

export function ionizationCurve(acid='acetic') {
  const spec=IONIZATION_SAMPLES[acid]||IONIZATION_SAMPLES.acetic;
  return Array.from({length:41},(_,i)=>{const volume=1+9*i/40;return {volume,alpha:weakIonization(.1/volume,spec.constant).alpha};});
}

export function ionizationReadings(state={}) {
  const f=ionizationFrameState(state);
  return [
    ['C الحالية (mol/L)',format(f.concentration)],['α الحالية',`${format(f.alpha*100)}%`],
    [f.spec.base?'[OH−] الحالية (mol/L)':'[H₃O⁺] الحالية (mol/L)',format(f.ion)],
    ['α الاتزان للحجم الحالي',`${format(f.equilibriumAlpha*100)}%`],
    ['تقريب الجذر عند الاتزان',format(f.approximateIon)],
    [`${f.spec.constantSymbol} المعطى`,format(f.constant)],
  ];
}

const text=(x,y,value,size=18,extra='')=>`<text x="${x}" y="${y}" ${extra.includes('text-anchor=')?'':'text-anchor="middle"'} direction="${/[\u0600-\u06ff]/.test(String(value))?'rtl':'ltr'}" unicode-bidi="isolate" style="font-family:inherit;font-size:${size}px;fill:#243e50" ${extra}>${escape(value)}</text>`;
const ball=(x,y,r,color,label='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#415b6a" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ion-sphere)"/>${label?text(x,y+5,label,16):''}`;

function apparatus(f) {
  const surface=f.waterY,body='M92 163V323Q92 344 113 344H250Q272 344 272 323V163';
  let out=`<ellipse cx="182" cy="351" rx="103" ry="10" fill="#294d62" opacity=".16"/><path d="M48 353H305L320 366H34Z" fill="url(#ion-steel)" stroke="#7894a3"/><path d="${body}" fill="url(#ion-glass)" stroke="#7595a5" stroke-width="2.4"/><path d="M98 ${surface}Q183 ${surface+6} 266 ${surface}V322Q266 337 250 337H113Q98 337 98 322Z" fill="#8fc6dd" fill-opacity=".49"/><ellipse cx="182" cy="${surface}" rx="84" ry="7" fill="#c6eaf5" fill-opacity=".8" stroke="#7fbbd2" stroke-width="1.1"/>`;
  for(let i=0;i<5;i++){const y=190+i*28;out+=`<path d="M247 ${y}h${i%2?11:17}" stroke="#6e8c9d" stroke-width="1.2"/>`;}
  // These glints show liquid movement, not an inventory of molecules or ions.
  for(let i=0;i<10;i++){const x=114+(i*37)%133+Math.sin(f.time*.4+i)*2,y=surface+17+((i*29)%(Math.max(8,320-surface-20)));out+=`<ellipse cx="${x}" cy="${y}" rx="2" ry="1.3" fill="#f2fcff" fill-opacity=".66"/>`;}
  out+=`<path d="${body}" fill="url(#ion-glass)" stroke="#7797a7" stroke-width="1.6"/><path d="M104 175V315Q104 329 114 330" fill="none" stroke="#f8ffff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round"/><path d="M115 177V315" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><ellipse cx="182" cy="163" rx="91" ry="7" fill="url(#ion-glass)" stroke="#8aa7b4" stroke-width="2"/><path d="M87 162Q180 178 277 162" stroke="#c7dbe4" stroke-width="3" fill="none"/>`;
  const tilt=f.pouring?-12:0;
  out+=`<g transform="translate(77 108) rotate(${tilt})"><rect x="-23" y="-38" width="46" height="77" rx="12" fill="#e1eced" stroke="#829ba9" stroke-width="2"/><path d="M-18-3H18V26Q18 33 11 33H-11Q-18 33-18 26Z" fill="#a7d7e5" fill-opacity=".6"/><path d="M-10-38V-53H14V-39M7-53H62L86-24" fill="none" stroke="#7994a2" stroke-width="7" stroke-linejoin="round"/><path d="M8-53H62L86-24" fill="none" stroke="#e9fbff" stroke-width="3"/><rect x="-19" y="-24" width="38" height="24" rx="3" fill="#f8f7eb"/>${text(0,-7,'H₂O',16)}<path d="M-14 5V24" stroke="#fff" stroke-width="4" stroke-opacity=".7"/></g>`;
  if(f.pouring){
    const startX=156,startY=73,distance=surface-startY;
    const head=startY+distance*f.dropProgress;
    out+=`<path d="M${startX} ${head-5}q-7 8 0 11q7-3 0-11Z" fill="#7cbcd4" stroke="#effcff" stroke-width="1"/>`;
    if(f.arrival>0)for(let i=0;i<4;i++){const p=(f.time*.7+i/4)%1;out+=`<circle cx="${startX+Math.sin(i)*1.3}" cy="${startY+distance*p}" r="2.2" fill="#94cbdf"/>`;}
    if(f.arrival>0)out+=`<ellipse cx="156" cy="${surface}" rx="${9+f.arrival*17}" ry="${2+f.arrival*2}" fill="none" stroke="#f4ffff" stroke-width="1.8"/>`;
  }
  out+=text(181,391,'المذاب ثابت؛ يرتفع المنسوب بوصول الماء',18)+text(181,420,`الحجم النسبي ${format(f.displayedVolume)} ×`,19);
  return out;
}

function selectedEvent(f) {
  const q=f.selectedTransfer,base=f.spec.base,leftX=83,rightX=265,y=126;
  // One selected proton-transfer event. Labels preserve the same solute
  // residue and water oxygen; a base receives the proton, an acid donates it.
  const donorX=base?rightX-22:leftX+39,acceptorX=base?leftX+36:rightX-22;
  const protonX=lerp(donorX,acceptorX,q),waterX=rightX;
  const donorBond=base?`M${waterX} ${y}L${protonX} ${y}`:`M${leftX+25} ${y}L${protonX} ${y}`;
  const acceptorBond=base?`M${leftX+25} ${y}L${protonX} ${y}`:`M${waterX} ${y}L${protonX} ${y}`;
  let out=`<rect x="0" y="0" width="344" height="294" rx="20" fill="#f7faf9" stroke="#8aa6b4" stroke-width="1.7"/>${text(172,29,'تكبير حدث منتقى — ليس تعدادًا للمحلول',17)}${text(172,59,base?'B تستقبل H⁺ من الماء':'الحمض يمنح H⁺ للماء',18)}`;
  out+=`<path d="${donorBond}" stroke="#8d7886" stroke-width="3" opacity="${1-q}"/><path d="${acceptorBond}" stroke="#748f9e" stroke-width="3" opacity="${q}"/>`;
  out+=ball(leftX,y,base?27:36,base?'#b9a3c9':'#cad4d6',f.spec.residue);
  out+=ball(waterX,y,17,'#d7a4a6','O')+`<path d="${base?'':`M${waterX-7} ${y+12}l-14 21`}M${waterX+7} ${y+12}l14 21" stroke="#7897a7" stroke-width="3"/>`+(base?'':ball(waterX-22,y+31,9,'#d4e6ee','H'))+ball(waterX+22,y+31,9,'#d4e6ee','H')+ball(protonX,y,10,'#f1dfb9','H');
  if(q>.92){out+=text(leftX,y-44,base?'+':'−',27)+text(waterX,y-39,base?'−':'+',27);}
  out+=text(leftX,202,q>.92?f.spec.ion:q<.08?f.spec.neutral:'نقل البروتون',17)+text(waterX,202,q>.92?(base?'OH⁻':'H₃O⁺'):q<.08?'H₂O':'الماء',18);
  out+=`<path d="M135 225h66l-7-5m7 5l-7 5M201 240h-66l7-5m-7 5l7 5" fill="none" stroke="#637d8c" stroke-width="2"/>`;
  out+=text(172,272,f.transitioning?'بعد التخفيف: انتقال إلى اتزان جديد':'التأين والاتحاد مستمران عند الاتزان',17);
  return out;
}

/** Self-contained artwork body for the caller's SVG; no WebGL or animation loop. */
export function ionizationSceneBody(state={},portrait=false) {
  const f=ionizationFrameState(state),width=portrait?360:720,height=portrait?850:510;
  const apparatusTransform=portrait?'translate(8 52) scale(.94)':'translate(0 50)';
  const zoomTransform=portrait?'translate(8 504)':'translate(355 130)';
  return `<g data-ionization-phase="${f.phase}" data-volume="${f.displayedVolume.toFixed(5)}" data-alpha="${f.alpha.toPrecision(12)}" data-total-solute="1" data-net-charge="0" data-selected-transfer="${f.selectedTransfer.toFixed(5)}">
  <defs><linearGradient id="ion-glass"><stop stop-color="#80a7b9" stop-opacity=".26"/><stop offset=".08" stop-color="#fff" stop-opacity=".8"/><stop offset=".22" stop-color="#d8f2fb" stop-opacity=".09"/><stop offset=".78" stop-color="#96c6d7" stop-opacity=".12"/><stop offset=".94" stop-color="#effcff" stop-opacity=".72"/><stop offset="1" stop-color="#6590a5" stop-opacity=".4"/></linearGradient><linearGradient id="ion-steel" x2="0" y2="1"><stop stop-color="#e1ecee"/><stop offset=".4" stop-color="#95aab7"/><stop offset=".6" stop-color="#cbdbe1"/><stop offset="1" stop-color="#7b929e"/></linearGradient><radialGradient id="ion-sphere" cx=".3" cy=".2"><stop stop-color="#fff" stop-opacity=".82"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#234052" stop-opacity=".3"/></radialGradient></defs>
  <rect width="${width}" height="${height}" rx="18" fill="#e9f0f2"/>
  ${text(width/2,28,'التخفيف والتأين — ثابت المذاب، متغير الحجم',portrait?17:22)}
  ${text(width/2,portrait?56:64,f.spec.equation,portrait?16:22)}
  <g transform="${apparatusTransform}">${apparatus(f)}</g>
  <g transform="${zoomTransform}">${selectedEvent(f)}</g>
  ${text(portrait?180:527,portrait?476:110,`α الدقيقة = ${format(100*f.alpha)}%`,portrait?21:22)}
  ${portrait?'':text(527,460,`${f.spec.constantSymbol} = ${format(f.constant)} — ثابت عند نفس الحرارة`,17)}
  ${portrait?text(180,819,'التكبير غير إحصائي؛ الألوان والحركة رمزية',13)+text(180,839,'الزمن المعروض ليس سرعة تفاعل',13):text(width/2,height-17,'التكبير غير إحصائي؛ الألوان والحركة رمزية، والزمن ليس سرعة تفاعل',15)}
  </g>`;
}

export function ionizationScene(state={},portrait=false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${portrait?'0 0 360 850':'0 0 720 510'}" role="img" aria-label="كأس يضاف إليه الماء مع بقاء المذاب؛ تكبير منتقى لتبادل البروتون بين الإلكتروليت الضعيف والماء، وليس تعدادًا إحصائيًا">${ionizationSceneBody(state,portrait)}</svg>`;
}

/** Keep the quantitative curve separate from the enlarged molecular event. */
export function ionizationCurveScene(state={}) {
  const f=ionizationFrameState(state),curve=ionizationCurve(f.acid),top=curve.at(-1).alpha;
  const px=volume=>55+(volume-1)/9*272,py=alpha=>181-alpha/top*106;
  const points=curve.map(p=>`${px(p.volume)},${py(p.alpha)}`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260" role="img" aria-label="منحنى درجة التأين الدقيقة مع الحجم النسبي، بثبات المذاب وثابت التأين"><rect width="360" height="260" rx="16" fill="#f3f7f8"/>${text(180,28,'درجة التأين الدقيقة مع التخفيف',17)}<path d="M55 59V181H330" fill="none" stroke="#687e91" stroke-width="1.7"/><polyline points="${points}" fill="none" stroke="#7754a2" stroke-width="3"/><circle cx="${px(f.displayedVolume)}" cy="${py(f.alpha)}" r="5" fill="#ad6640" stroke="#fff" stroke-width="1.1"/>${[0,.5,1].map(p=>text(49,py(top*p)+4,format(top*p*100),12,'text-anchor="end"')).join('')}${[1,5,10].map(v=>text(px(v),204,String(v),13)).join('')}${text(89,55,'α (%)',13)}${text(195,229,'حجم نسبي؛ المذاب ثابت',14)}${text(180,250,'المنحنى للاتزان؛ النقطة تتبعه بعد وصول الماء واستقرار العرض',10)}</svg>`;
}
