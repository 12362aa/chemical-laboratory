import {hydro} from './organicHydro.js';
import {aryl} from './organicAryl.js';
import {acidScenes,ester} from './organicAcid.js';
import {tau,pi,sin,cos,cold,warm,pale,lilac,ramp,mix,lerp,label,note,tag,oval,lens,fade,model,atom,aromatic,turn,bond,spot,line,arrow} from './organicInk.js';
export {shots} from './organicShots.js';

// eqIndex follows the order in chapter5.js. A negative entry selects another camera.
const equations={
  1:[0,1],2:[1],3:[0,1,2],4:[2,-1],5:[0,2],6:[0,1,2,-1,-1],
  7:[-1,-1,1],8:[3,0,1,4,2,-1],9:[0,1,2],10:[0,-1,1,2,-1,-1],11:[2],
  12:[-1,1,3,2],13:[-1,-1],14:[2,1,0,3,4,5,-1],15:[-1,-1],
  16:[-1,0,1,2],17:[1,-1,-1,2],18:[-1,-1,-1,3,4],19:[1,1],20:[-1,3,1],
  21:[1,2],22:[0,2],23:[-1,0,1,-1,-1,-1,-1],24:[0,-1,2],
  25:[0,0],26:[0,1,2,1,2],27:[1,1,1],28:[0,1,2,2]
};
function indexFor(s,n) {
  if(s.live)return s.step;
  if(s.equation)return equations[n][s.eqIndex]??-1;
  const t=s.text||'';
  const match=(...list)=>list.findIndex(re=>re&&re.test(t));
  const ix=(()=>{
    switch(n) {
      case 1:return match(null,/يوريا|فوهلر|سيانات/,/تكافؤ/);
      case 2:return match(/إيثانول/,/إيثر/,/بنتان|C5H12/);
      case 3:return match(/أكسدة|CuO/,/كبريتات/,/الجير/);
      case 4:return match(/أطول/,/ترقيم|الأرقام|التسمية/,/عضو|CH2/);
      case 5:return match(/كربونات|الجير الصودي/,/جمع|إزاحة|حوض/,/احتراق/);
      case 6:return match(/UV|البداية/,/الإحلال|إحلال/,/التكسير|تكسير/);
      case 7:return match(/سيجما|التسمية|σ/,/نزع|الماء من/,/غاسلة|جمع/);
      case 8:return match(/Br2|البروم/,/ماركونيكوف|HBr|البروبين/,/باير|قلوي|KMnO4/,/هدرجة/,/هيدرة/);
      case 9:return match(/PE/,/Cl|PVC/,/PTFE|فلورو/,/PP|البروبين/);
      case 10:return match(/الغسل|الكربيد|CaC2/,/الهدرجة|الإشباع|الثلاثية/,/Br2/);
      case 11:return match(/60|سيكلوبروبان/,/90|سيكلوبيوتان/,/بنتان|هكسان/);
      case 12:return match(/أروماتي|مشتركة|متمركزة/,/إيثاين/,/كربوكسيل|بنزوات/,/فينول|Zn/);
      case 13:return match(/أرثو/,/ميتا/,/بارا/);
      case 14:return match(/FeCl3|إحلال/,/UV/,/هدرجة|الهدرجة|سيكلوهكسان/,/فريدل/,/نيترة/,/سلفنة/);
      case 15:return match(/أولي/,/ثانوي/,/ثالثي/);
      case 16:return match(/تخمر|خميرة|الزيماز/,/هيدرة|ماركونيكوف/,/هاليد|هالوجين|KOH/);
      case 17:return match(/هيدروجينية|الغليان/,/صوديوم|Na/,/أسترة|إستر|18O/);
      case 18:return match(/الأولي|التقطير|ارتجاع/,/الثانوي|المؤكسد|البرتقالي|الثالثي/,/نزع|140|180/);
      case 19:return match(/الإيثيلين جليكول/,/جليسرول|أسترة/,/لزوجة/);
      case 20:return match(/الحلقة|الذوبان|الانصهار/,/فينوكسيد/,/NaOH/);
      case 21:return match(/FeCl3|بنفسج/,/البروم|راسب|Br2/,/باكليت|شبكة|جسور/);
      case 22:return match(/هيدروكسيل|كربونيل/,/العدد|بيوتان|التسمية/,/أوكساليك|ثنائي/);
      case 23:return match(/Mg|المغنيسيوم/,/بيكربونات|NaHCO3|الجير/,/غليان|هيدروجينية/);
      case 24:return match(/الطولوين|أكسدة/,/الفثاليك|السلسليك/,/جلايسين|أمينية|أمينو/);
      case 25:return match(/أسترة|انعكاس/,/الاسم|تسمية|يسمى/,/المكثف|الارتجاع/);
      case 26:return match(/الحمضي/,/القاعدي|قلوي|NaOH|ملح/,/أميد|أمونيا/);
      case 27:return match(/هيكل|الجزيء/,/مول|التحلل|تسخين/,/رؤوس|ذيول|تجمع/);
      case 28:return match(/داكرون|تكاثف|التيرفثاليك/,/الميثانول|الميثيل/,/أسبرين/);
      default:return -1;
    }
  })();
  return ix<0?s.step:ix;
}
// Balance camera. Molecule tokens retain every atom and are moved to the matching
// compound in the other half of the frame. This depicts accounting, not a mechanism.
function counts(source) {
  const coefficient=Number(source.match(/^\d+/)?.[0]||1);
  const tokens=source.replace(/^\d+/,'').match(/[A-Z][a-z]?|\d+|[()]/g)||[];
  const result=[];
  let group=0;
  for(let j=0;j<tokens.length;j++){
    const t=tokens[j];
    if(t==='('){group=result.length;continue}
    const mult=/^\d/.test(tokens[j+1]||'')?Number(tokens[++j]):1;
    if(t===')'){
      const block=result.slice(group);
      for(let k=1;k<mult;k++)result.push(...block);
    }else if(/[A-Z]/.test(t)){
      for(let k=0;k<mult;k++)result.push(t);
    }
  }
  return Array.from({length:coefficient},()=>result).flat();
}
const elementColors={C:'#7f98b1',H:'#e4f2fc',O:'#ff7169',N:'#87afff',Na:lilac,K:'#e2b3fc',Cl:'#9ee181',S:warm,Ca:'#77e9eb'};
const formula=t=>t.replace(/([A-Za-z)])(\d+)/g,(_,symbol,num)=>symbol+num.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]));
function balance(g,s,p) {
  const parts=s.equation.split(/\s*[⇌→]\s*/);
  const ends=[];
  for(let j=0;j<2;j++){
    const groups=parts[j].split(/\s+\+\s+/);
    const tokens={};
    groups.forEach((raw,i)=>{
      const units=counts(raw);
      const x=150+580*j,y=226+112*(i-(groups.length-1)/2);
      label(g,formula(raw),x,y-28,j===0?warm:cold,26,263);
      const gap=Math.min(26,226/units.length);
      units.forEach((ch,h)=>{
        const point=[x+gap*(h-(units.length-1)/2),y+15];
        (tokens[ch]??=[]).push(point);
        oval(g,...point,gap*.35,gap*.35,elementColors[ch]+'36',elementColors[ch],1.5);
      });
    });
    ends.push(tokens);
  }
  const names=Object.keys(ends[0]);
  for(const [j,name] of names.entries()){
    const points=ends[0][name];
    const t=ramp(p,.03+.072*j,.67+.072*j);
    for(let z=0;z<points.length;z++){
      const a=points[z],b=ends[1][name]?.[z];if(!b)continue;
      const pos=mix(a,b,t);
      pos[1]+=sin(t*pi)*(j-.5*(names.length-1))*63+sin(t*pi)*((z%5)-2)*13;
      lens(g,...pos,17,elementColors[name],.36);
      oval(g,...pos,6.5,6.5,elementColors[name],pale,1);
    }
    const x=440+126*(j-(names.length-1)/2);
    label(g,name+' × '+points.length,x,414,elementColors[name],23);
  }
  label(g,'حفظ الذرات',440,43,pale,26);
  arrow(g,361,93,158,p,cold);
}
function alternatives(g,s,p,n) {
  if(n===4){
    const t=ramp(p);
    const pos=mix([558,182],[751,147],t);
    model(g,[['CH₃',204,225],['CH₂',412,225]],[[0,1]]);
    fade(g,1-t,()=>bond(g,[447,225],pos));
    atom(g,'H',pos,21);
    fade(g,t,()=>line(g,[[446,225],[521,225]],warm,7));
    note(g,'مجموعة الإيثيل • نزع صوري لهيدروجين');
    return;
  }
  if(n===13){
    if(s.eqIndex===1)return aryl(g,s,p*3%1,n,Math.min(2,Math.floor(p*3)));
    aromatic(g,365,228,134,p,{},{spin:pi/2});
    line(g,[[513,228],[614,228]],warm,8);
    atom(g,'H',mix([635,228],[767,130],ramp(p)),24);
    note(g,'C₆H₅–');
    return;
  }
  if(n===15){
    if(!s.eqIndex)return aryl(g,s,p,20,0);
    for(const i of [0,1]){
      turn(g,226+429*i,222,[['C',0,0],['O',0,-133],['R',-119,75],[i?'R':'H',119,75]],[[0,1,2,true],[0,2],[0,3]],p);
      note(g,i?'كيتون':'ألدهيد',226+i*429,388);
    }
    return;
  }
  balance(g,s,p);
}
export function draw(g,s,p){
  const n=Number(s.key.split('-')[1]),k=indexFor(s,n);
  g.save();
  g.lineCap='round';g.lineJoin='round';
  if(k<0)alternatives(g,s,p,n);
  else if(n<=11)hydro(g,s,p,n,k);
  else if(n===17&&k===2)ester(g,p,true);
  else if(n<=21)aryl(g,s,p,n,k);
  else acidScenes(g,s,p,n,k);
  g.restore();
}
