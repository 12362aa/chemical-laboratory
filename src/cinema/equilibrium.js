// Equilibrium film • qualitative motion, with calculations tied to chapter3.js.
import {ice,aqua,coral,gold,mauve,white,ink,silver,clamp,mix,ease,mod,wave,linear,
  shape,box,oval,line,halo,pearl,label,arrow,bead,metal,vat,bubble,bulb,setup} from './equilibriumArt.js';
export const shots={
 '3-1':[
  'تغادر جزيئات الماء سطح السائل داخل الوعاء المغلق، فيزداد ضغط البخار.',
  'مع ازدياد البخار يعود مزيد من الجزيئات إلى السائل، فيقترب معدل التكثيف من معدل التبخير.',
  'تساوى المعدلان. تابع الجزيئين ذهابًا وإيابًا رغم ثبات ضغط البخار المشبع.'],
 '3-2':[
  'كتلة الخارصين واحدة في الوعاءين. أيّهما يعرض للحمض مساحة أكبر؟',
  'تبدأ فقاعات الهيدروجين على أسطح الحبيبات الكثيرة، فيتقدم تفاعل المسحوق أسرع.',
  'بعد استهلاك الكتلتين مع وفرة الحمض تتساوى كمية الغاز، رغم اختلاف زمن الوصول إليها.'],
 '3-3':[
  'قارن عيّنتين متماثلتين من خليط الاتزان الأحمر. سنحتفظ بإحداهما للمقارنة.',
  'تصل قطرات كلوريد الحديد الثلاثي إلى العيّنة الثانية، فيزداد تكوّن الثيوسيانات الحمراء.',
  'يشتد الاحمرار وتستقر التراكيز الجديدة. ثابت الاتزان يحتفظ بقيمته عند ثبوت الحرارة.'],
 '3-4':[
  'في الدورق المغلق يرجّح التبريد اتحاد جزيئات ثاني أكسيد النيتروجين، فيبهت اللون البني.',
  'يزداد التفكك عند التسخين. يعود اللون البني المحمر مع زيادة نسبة ثاني أكسيد النيتروجين.',
  'قارن طريقين للتفاعل نفسه. يخفض الحفّاز حاجز الطاقة للاتجاهين ويبقى فرق طاقتي البداية والنهاية ثابتًا.'],
 '3-5':[
  'في معادلة تكوين النشادر يدخل مول من النيتروجين مع ثلاثة مولات من الهيدروجين. عدّ مولات الغاز.',
  'يضغط المكبس الخليط عند ثبات الحرارة. يقل الحجم قبل أن يكتمل تغير التركيب.',
  'يرجّح الضغط اتجاه تكوين مولين من النشادر. تحقّق من بقاء عدد ذرات كل عنصر.'],
 '3-6':[
  'في البنزين تبقى جزيئات كلوريد الهيدروجين دون تأيّن ملحوظ. راقب المصباح.',
  'في الماء ينتقل البروتون إلى جزيء ماء، فتظهر أيونات الهيدرونيوم والكلوريد ويضيء المصباح بقوة.',
  'عند التركيز المولاري نفسه يتأين جزء صغير من حمض الخليك في الماء، فتخفت الإضاءة.'],
 '3-7':[
  'تتبّع كمية ثابتة من حمض ضعيف. درجة التأين هي نصيب المتأين من المقدار الأصلي.',
  'يزداد الحجم تدريجيًا أثناء التخفيف. ترتفع نسبة التأين وينخفض تركيز الحمض الكلي.',
  'عند بلوغ التركيز عُشر قيمته تزداد درجة التأين بنحو جذر عشرة، ويقل تركيز الهيدرونيوم بالعامل نفسه تقريبًا.'],
 '3-8':[
  'ينتقل بروتون بين جزيئَي ماء، فينشأ أيون هيدرونيوم وأيون هيدروكسيد معًا.',
  'عند ٢٥ درجة مئوية يتساوى التركيزان في الماء النقي. يقف المؤشر عند سبعة.',
  'هبوط الرقم الهيدروجيني درجة واحدة يعني عشرة أمثال تركيز الهيدرونيوم. فكم يصبح بعد درجتين؟'],
 '3-9':[
  'تترك الأيونات سطح البلورة. راقب عدد كل نوع في الوحدة الذائبة من بروميد الرصاص.',
  'عند التشبع يعود من الأيونات إلى البلورة ما يعادل ما يتركها، ويبقى صلب في القاع.',
  'كل وحدة تعطي أيون رصاص وأيوني بروميد. عند تربيع تركيز البروميد ربّع معامل الذوبانية أيضًا.']
};
const water=['#458db8b0','#1f668da0','#103f64ce'];
const seq=(s,re)=>!s.live&&re.test((s.text||'')+' '+(s.equation||''));
const step=s=>Math.min(2,Math.max(0,Number(s.step)||0));
function axes(g,x,y,w,h,t,b='الزمن'){
  for(let i=1;i<=4;i++)line(g,[[x,y-h*i/4],[x+w,y-h*i/4]],'#daeaff29',1.4);
  arrow(g,x,y,x,y-h-15,ice);arrow(g,x,y,x+w+7,y,ice);
  label(g,x+w*.5,y-h-28,t,ice,22,w);label(g,x+w*.6,y+28,b,ice,22,w*.8);
}
function trace(g,x,y,w,h,end,f,c){
  const pts=[],steps=Math.max(2,Math.ceil(end*70));
  for(let i=0;i<=steps;i++){const a=i*end/steps;pts.push([x+w*a,y-h*f(a)])}
  line(g,pts,c,4);pearl(g,...pts.at(-1),7,c);
}
function flow(g,x,u,y,t,txt,col){
  arrow(g,x,y,u,y,col,3);
  for(let j=0;j<3;j++)pearl(g,mix(x,u,mod(t+j/3)),y,6,col);
  label(g,(x+u)/2,y-25,txt,col,22,Math.abs(x-u));
}
function waterMol(g,x,y,r,a){
  pearl(g,x,y,r,coral);
  for(const d of [-.91,.91])pearl(g,x+1.13*r*Math.cos(a+d),y+1.13*r*Math.sin(a+d),r*.59,white);
}
function drop(g,x,level,p,col){
  metal(g,x-22,12,44,36);
  box(g,x-14,44,28,54,'#c4dbeb35',6,ice);
  box(g,x-9,48,18,47,col,4);
  line(g,[[x-14,93],[x-4,113],[x+4,113],[x+14,93]],ice,2,col);
  if(p<.82)oval(g,x,116+(level-116)*(p/.82)**2,7,10,col,'#ffffffaa',1);
  else oval(g,x,level,8+220*(p-.82),4+29*(p-.82),null,ice,1.6);
}
function phase(g,s,p,k){
  const litmus=seq(s,/عباد|أستر|إيثانول|الإيثيل|C2H5OH|CH3COO/);
  if(litmus||seq(s,/AgCl|ترسيب|Mg|ماغنسيوم/)){
    const gas=!litmus&&seq(s,/Mg|ماغنسيوم/)&&!seq(s,/AgCl/);
    const q=ease(p,.19,.9);
    vat(g,68,146,308,254,219,water,()=>{
      if(litmus){
        const y=56+127*ease(p,.04,.36);
        box(g,196,y,43,162,'#3f7bff',3,'#becbfc');
        if(y+162>219)box(g,196,219,43,y-57,'#dd425a',2);
        label(g,220,365,'يبقى بعض الحمض',white,21,265);
      }else if(gas){
        metal(g,119,305+q*10,188-68*q,26);
        for(let i=0;i<13;i++)bubble(g,138+(i*43%106)+6*wave(i*.2+p),304-77*mod(i*.33+p*3),4+i%4);
      }else{
        drop(g,222,218,mod(3*p),'#c8eeff');
        for(let i=0;i<73;i++){
          const z=clamp((p-.23-(i%17)*.028)*2.6);
          if(z)oval(g,222+Math.sin(i*7.1)*115*ease(z*2),220+z*(155-i%16),5+(i%6),4,white+'b3');
        }
        oval(g,222,380,126*q,10*q,white+'c5');
      }
    });
    if(litmus){
      label(g,636,82,'حمض الخليك + الإيثانول',aqua,26);
      label(g,636,339,'إستر + ماء',gold,26);
      for(const dir of [-1,1]){
        arrow(g,636+dir*66,212+dir*86,636+dir*66,212-dir*86,dir>0?aqua:gold,4);
        pearl(g,636+dir*66,212+86*dir*(1-2*mod(p*2)),9,white);
      }
      label(g,636,415,'تفاعل انعكاسي',mauve,26);
    }else{
      label(g,623,145,gas?'Mg + 2HCl':'Ag⁺ + Cl⁻',white,29);
      flow(g,482,764,243,p*1.2,gas?'يتصاعد الهيدروجين':'يتكوّن راسب أبيض',aqua);
      label(g,623,307,gas?'MgCl₂ + H₂ ↑':'AgCl ↓',white,31);
      label(g,623,401,'تام نسبيًّا',gold,25);
    }return;
  }
  const concentrations=seq(s,/تركيز|تراكيز|منحني|0\.8|0\.2|الاتزان الكيميائي/);
  const progress=s.live?(k+p)/3:p;
  const dense=ease(progress,0,.64), level=231+11*dense;
  vat(g,48,78,357,311,level,water,()=>{
    for(let i=0;i<32;i++)waterMol(g,84+(i%8)*39+5*wave(p+1.7*i),275+25*Math.floor(i/8)+4*wave(p*2.7+i*.08),8,6*p+4.3*i);
    for(let i=0;i<10;i++){
      const a=clamp(dense*10-i);if(!a)continue;
      waterMol(g,83+(i%5)*67+15*wave(i*.53+p),127+Math.floor(i/5)*59+15*wave(p*2+i*.43),a*10,p*5-i);
    }
    arrow(g,165,267,165,125,gold);arrow(g,291,125,291,267,aqua);
    for(let i=0;i<2;i++){
      waterMol(g,165,268-135*mod(p*2+i*.5),11,2+p*5);
      if(dense>i*.5+.08)waterMol(g,291,130+135*mod((p+k)*2+i*.5),11,p*6);
    }
  });
  metal(g,38,53,376,34);
  label(g,222,433,'تبادل مستمر عبر السطح',ice,24);
  const x=495,y=352,w=317,h=220;
  const pressure=seq(s,/ضغط البخار/);
  axes(g,x,y,w,h,concentrations?'التركيز (mol/L)':pressure?'ضغط البخار':'المعدل');
  if(concentrations){
    trace(g,x,y,w,h,p,t=>.98-.18*ease(t,0,.64),gold);
    trace(g,x,y,w,h,p,t=>.02+.18*ease(t,0,.64),aqua);
    label(g,772,145,'0.8',gold);label(g,772,278,'0.2',aqua);
    label(g,655,429,'تركيزان ثابتان ومختلفان',white,23);
  }else if(pressure){
    trace(g,x,y,w,h,p,t=>.85*ease(t,0,.67),gold);
    label(g,655,426,'ثبات الضغط عند التشبع',gold);
  }else{
    trace(g,x,y,w,h,progress,()=>.74,gold);
    trace(g,x,y,w,h,progress,t=>.74*ease(t,0,.64),aqua);
    label(g,580,155,'التبخير',gold);label(g,588,303,'التكثيف',aqua);
    label(g,655,429,dense===1?'تساوى المعدّلان':'يزداد معدل التكثيف',white,23);
  }
}

function rate(g,s,p,k){
  if(seq(s,/0\.60|0\.36|0\.24|0\.020|الثواني|المتوسط|12 s|الزمن/)){
    axes(g,124,366,465,252,'تركيز المتفاعل (mol/L)','الزمن (s)');
    const t=ease(p,.1,.82);
    const x=130+445*t,y=126+96*t;
    line(g,[[130,126],[575,126],[575,222]],'#abd6ed77',2);
    trace(g,130,366,445,240,t,x=>1-.4*x,coral);
    label(g,78,126,'0.60',coral);label(g,78,222,'0.36',coral);
    label(g,130,394,'0');label(g,575,394,'12');label(g,x,y-25,(.6-.24*t).toFixed(2),gold);
    arrow(g,611,126,611,222,gold);
    label(g,741,145,'ΔC',gold,28);label(g,741,195,'−0.24 mol/L',gold);
    label(g,741,278,'|ΔC| / Δt',aqua,26);label(g,741,331,'0.020 mol/(L·s)',aqua,23,220);return;
  }
  if(seq(s,/AgCl|ترسيب/))return phase(g,s,p,k);
  const T=s.live?k+p:p*3;
  const t=clamp((T-.89)/1.94);
  for(let side=0;side<2;side++){
    const x=53+side*240;
    const d=1-(1-clamp(t*(side?2:1)))**2;
    label(g,x+96,63,side?'مسحوق':'قطعة',side?aqua:gold,24);
    const fall=58*(1-ease(T,.65,1));
    vat(g,x,113,192,245,182,water,()=>{
      const r=Math.sqrt(1-d);
      if(side)for(let i=0;i<32;i++){
        const u=x+36+(i%8)*17,v=338-Math.floor(i/8)*10*r;
        metal(g,u-6*r,v-7*r-fall,12*r,8*r);
      }else metal(g,x+96-49*r,342-32*r-fall,98*r,32*r);
      if(t>0&&d<1)for(let i=0;i<(side?29:10);i++){
        const j=mod(3*p+.381*i);
        bubble(g,x+96+(side?57:45)*wave(.71*i+.05*p),306-j*114,(3+i%4)*ease(1-d,0,.08));
      }
    });
    label(g,x+96,395,'Zn + 2HCl',ice);
  }
  axes(g,557,358,270,230,'كمية الهيدروجين');
  for(const a of [1,2])trace(g,557,358,270,230,t,u=>.89*(1-(1-clamp(a*u))**2),a===1?gold:aqua);
  label(g,744,123,'المسحوق',aqua,21);
  label(g,736,279,'القطعة',gold,21);
  label(g,433,443,t===1?'كمية نهائية واحدة':'كتلتان متساويتان وحمض كافٍ',white,24);
}
function mass(g,s,p,k){
  if(seq(s,/I2|HI|0\.221|1\.563|50\.02/)){
    const pts=[[156, '#d4a7ff','I₂','0.221'],[383,ice,'H₂','0.221'],[710,aqua,'HI','1.563']];
    label(g,430,43,'تراكيز الاتزان بالمول لكل لتر',ice,25,450);
    for(const [x,c,t,n] of pts){
      box(g,x-54,92,108,242,'#142431',13,'#5f869b');
      const h=+n*134*ease(p,.06,.78);
      box(g,x-50,330-h,100,h,linear(g,x,333,x,90,[c+'9b',c]),10);
      label(g,x,305-h,n,white);label(g,x,366,t,c,27);
    }
    label(g,263,218,'+',white,33);label(g,545,218,'⇌',gold,45);
    label(g,430,430,'Kc = [HI]² / ([I₂] [H₂])',gold,29);return;
  }
  if(seq(s,/AgCl/))return salt(g,s,p,1);
  const t=s.live?k+p:3*p;
  const a=ease(t,1.25,2.35),x=558;
  label(g,239,78,'عينة المقارنة',ice,26);
  label(g,685,64,t<1?'العينة الثانية':'FeCl₃',gold,27);
  if(t>=1&&t<2)drop(g,x,210,mod(3*t),gold);
  else if(t>=2){
    flow(g,480,649,135,p,'ثبات الحرارة',gold);
  }
  for(let i=0;i<2;i++){
    const u=119+i*319;
    vat(g,u,151,240,232,210,water,()=>{
      const z=i*a;
      box(g,u+6,210,228,162,linear(g,u,205,u,372,['#c63531','#951d13','#6e171b']),8);
      oval(g,u+120,210,113,9,'#e45647','#ff978b');
      if(i&&t>1.24){
        g.save();g.globalAlpha=z;
        box(g,u+6,210,228,162,linear(g,u,207,u,371,['#b50513','#77030c','#420208']),8);
        oval(g,u+120,210,113,9,'#c30b1a','#ff5d6b');g.restore();
        for(let j=0;j<10;j++){
          const v=mod(1.8*t+j*.2);
          oval(g,u+120+v*66*wave(j*.625+p),221+128*v,7+v*15,6+v*12,'#ff00001a');
        }
      }else{
        for(let j=0;j<7;j++)oval(g,u+46+21*j,293+45*wave(.32*j+p),9,14,'#ee594518');
      }
      label(g,u+120,t<1?183:306,'Fe(SCN)₃',white,24);
    });
  }
  if(t<1){
    // Trace the same depth in both samples before any reagent is added.
    const v=ease(t,.05,.74);
    const y=229+122*v;
    for(const x of [239,558]){
      const width=43+55*ease(t,.01,.27);
      box(g,x-width,y-5,width*2,10,'#ffdf904a',4);
      line(g,[[x-width,y],[x+width,y]],'#ffedba',3);
      for(const side of [-1,1])line(g,[[x+side*width,y-12],[x+side*width,y+12]],gold,3);
    }
    if(t>.30){
      g.save();g.globalAlpha=ease(t,.3,.38);
      label(g,398,y,'=',gold,36);g.restore();
    }
  }
  label(g,397,429,seq(s,/أسس|معامل|Kc|k1/)?'Kc = k₁ / k₂':a===1?'تركيب جديد وقيمة ثابتة لـ Kc':'قارن شدة الاحمرار',gold,27,534);
}
function energy(g,s,p,k){
  if(seq(s,/حف[اّ]|حاجز|طاقة التنشيط|طريق/)||s.live&&k===2){
    const x=114,y=383,w=662,h=292;
    axes(g,x,y,w,h,'الطاقة','مسار التفاعل');
    for(let i=0;i<=1;i++){
      const f=t=>.355-.22*ease(t,.3,.78)+(i?.36:.68)*Math.sin(Math.PI*ease(t,.12,.88))**2;
      const col=i?aqua:coral;
      trace(g,x,y,w,h,1,f,col);
      const t=mod(p*1.15+(i?.15:0));
      pearl(g,x+t*w,y-h*f(t),11,col);
    }
    label(g,592,145,'دون حفّاز',coral,21);line(g,[[532,143],[490,104]],coral,1.5);
    label(g,447,235,'مع حفّاز',aqua,21);
    label(g,186,247,'المتفاعلات',white,21);
    label(g,713,314,'النواتج',white,21);
    line(g,[[132,279],[793,279]],'#ffffff5b',2);
    arrow(g,793,279,793,343,gold);label(g,824,312,'ΔH',gold);return;
  }
  if(seq(s,/ضوء|فيلم|فضة|Ag\+/)){
    const q=ease(p,.08,.87);
    bulb(g,150,213,.5+.49*wave(p*.5));
    for(let i=0;i<5;i++){
      const b=118+i*48;
      line(g,[[185,213],[499,b]],'#ffde702e',4);
      pearl(g,185+314*mod(2*p+i*.57),mix(213,b,mod(2*p+i*.57)),6,gold);
    }
    box(g,495,63,271,306,'#c9ba99',14,silver[1]);
    for(let i=0;i<56;i++){
      const burnt=mod(i*.261)<q;
      pearl(g,522+(i%7)*36,93+Math.floor(i/7)*35,11,burnt?'#282931':'#ffedab');
    }
    label(g,283,84,'ضوء ساقط',gold);label(g,629,407,'حبيبات بروميد الفضة',ice);
    label(g,252,391,'Ag⁺ + e⁻ → Ag',white,28);return;
  }
  const heating=s.live?k===1:seq(s,/تسخين|يسخن|يزداد البني/);
  const q=heating?ease(p,.06,.93):.67*(1-ease(p,.06,.93));
  const x=232,y=247;
  halo(g,x,y,196,heating?'#ff6326':'#49abff',.25);
  vat(g,43,156,378,236,221,heating?['#fa8b5249','#f2603244']:water,()=>{
    box(g,192,59,80,111,'#d6eaf529',4,ice);
    metal(g,179,45,106,28);
    oval(g,x,y,125,124,linear(g,107,122,335,365,['#797f8544','#a2806322','#7b483447']),ice,3);
    oval(g,x,y,120,119,'rgba(151,55,11,'+(.06+.89*q)+')');
    for(let i=0;i<29;i++){
      const a=4.23*i+p*.54,r=83*Math.sqrt(mod(i*.731));
      oval(g,x+Math.cos(a)*r,y+Math.sin(a)*r,22,20,'rgba(195,76,22,'+(.02+.15*q)+')');
    }
    oval(g,x-74,y-71,18,10,'#ffffff92');
    label(g,x,252,'NO₂ / N₂O₄',white,26);
  });
  label(g,x,433,heating?'حمّام ساخن':'حمّام بارد',heating?coral:ice,25);
  const dist=23+q*91;
  for(const dir of [-1,1]){
    const X=640+dir*dist,Y=207+wave(p*1.7)*10;
    line(g,[[X,Y-7],[X+dir*44,Y-65],[X,Y],[X+dir*44,Y+55]],ice,7);
    pearl(g,X,Y,26,'#659cee');pearl(g,X+dir*44,Y-65,23,coral);pearl(g,X+dir*44,Y+55,23,coral);
  }
  if(q<.25)line(g,[[640-dist+22,207+wave(p*1.7)*10],[640+dist-22,207+wave(p*1.7)*10]],ice,6);
  label(g,640,80,'2NO₂  ⇌  N₂O₄',gold,28);
  label(g,640,332,heating?'تفكّك':'اتحاد',white,25);
  label(g,640,400,heating?'يزداد البني':'يبهت اللون',heating?coral:ice,25);
}

function pressure(g,s,p,k){
  if(seq(s,/جزئي|2O2|NO2|0\.2 atm|3\.2|2 atm/)){
    const parts=[['N₂',.2,mauve],['O₂',1,aqua],['NO₂',2,coral]];
    label(g,440,55,'مساهمات الغازات في الضغط الكلي',ice,27,535);
    let pos=80;
    for(const [i,[name,val,c]] of parts.entries()){
      const x=157+i*286;
      label(g,x,124,name,c,30);label(g,x,166,val+' atm',white,25);
      const w=720*val/3.2,t=ease(p,.06+i*.13,.6+i*.15);
      const u=mix(x-w*.25,pos,t),v=200+t*98;
      box(g,u,v,w*(.5+.5*t),68,linear(g,0,v,0,v+68,[c,c+'7a']),6,c,2);
      pos+=w;
    }
    label(g,440,415,'0.2 + 1 + 2 = 3.2 atm',gold,30);return;
  }
  const t=s.live?k+p:p*3,move=ease(t,1.1,1.8),split=ease(t,2.1,2.86);
  const y=88+117*move;
  box(g,59,63,433,345,'#75e4ff18',18,ice);
  metal(g,242,21,66,y-12);metal(g,67,y,417,38);
  for(let i=0;i<2;i++)line(g,[[70,y+9+i*18],[478,y+9+i*18]],'#172130',4);
  const cy=mix(y+37,408,.5);
  const N='#709ffc';
  const n1=[mix(255,161,split),cy+wave(t*2)*7],n2=[mix(292,388,split),cy+wave(t*2)*7];
  for(let j=0;j<6;j++){
    const a=Math.floor(j/2)*Math.PI*2/3,S=j%2?1:-1;
    const B=j<3?n1:n2;
    const u=274+130*Math.cos(a)+S*12,v=cy+(85-33*move)*Math.sin(a)+10*wave(j+t);
    const b=2.09*(j%3)+t*.5;
    const X=mix(u,B[0]+29*Math.cos(b),split),Y=mix(v,B[1]+29*Math.sin(b),split);
    if(split>.6)line(g,[[X,Y],B],silver[2],5);
    pearl(g,X,Y,12,white);
  }
  for(const pt of [n1,n2])pearl(g,...pt,21,N);
  label(g,276,444,'N₂ + 3H₂ ⇌ 2NH₃',gold,29);
  label(g,684,93,'مولات الغاز',ice,26);label(g,684,152,'1 + 3 = 4',white,33);
  arrow(g,684,191,684,265,aqua,5);
  label(g,684,313,'2 mol NH₃',aqua,31);
  label(g,684,395,move?'الضغط يرجح العدد الأقل':'عند ثبوت الحرارة',gold,23,334);
}
function conducting(g,s,p,k){
  const saltMode=seq(s,/NaCl|تفكك أيوني/);
  const v=s.live?k:seq(s,/البنزين|النقي/)?0:seq(s,/خليك|ضعيف|CH3COOH/)?2:1;
  const q=ease(p,.15,.25),bright=(saltMode||v===1?1:v===2?.21:0)*q;
  line(g,[[109,230],[109,89],[365,89],[365,230]],silver[2],6);
  box(g,129,64,60,50,'#233e53',6,silver[2]);
  label(g,159,90,'~',white,34);
  bulb(g,255,53,bright);
  vat(g,42,156,397,238,202,water,()=>{
    metal(g,96,133,28,209);metal(g,351,133,28,209);
    for(let j=0;j<8;j++){
      const X=159+(j%4)*52+6*wave(p+j*.31),Y=259+76*Math.floor(j/4)+9*wave(1.3*p-j*.12);
      if(saltMode||v===1||v===2&&j===1){
        bead(g,X,Y-14,'+',coral,14);bead(g,X,Y+17,'−',aqua,14);
      }else{
        pearl(g,X,Y,15,v===2?mauve:'#a2ea7c');pearl(g,X+14,Y+5,9,white);
      }
    }
  });
  label(g,240,437,saltMode?'NaCl':v===2?'CH₃COOH':'HCl',gold,26);
  const x=658;
  label(g,x,83,saltMode?'تفكك الملح في الماء':v===0?'في البنزين':v===2?'حمض ضعيف في الماء':'حمض قوي في الماء',ice,27,350);
  const d=ease(p,.12,.74);
  if(saltMode){
    for(let j=0;j<4;j++)bead(g,x+(j%2?1:-1)*(29+d*78),223+(j>1?1:-1)*(29+d*48),j===0||j===3?'Na⁺':'Cl⁻',j===0||j===3?coral:aqua,29);
  }else if(!v){
    pearl(g,646,216+wave(p)*7,55,'#b2dd58');pearl(g,715,216+wave(p)*7,30,white);
    label(g,656,330,'جزيئات متعادلة',white);
  }else{
    if(v===1)pearl(g,535,221,36,'#b2dd58');
    else bead(g,545,221,d>.3?'CH₃COO⁻':'CH₃COO',aqua,58);
    waterMol(g,752,221,40,0);
    pearl(g,mix(v===1?585:616,697,d),221-19*wave(p*.5),21,white);
    if(d>.8){
      if(v===1)label(g,532,290,'Cl⁻',aqua,25);
      label(g,752,290,'H₃O⁺',coral,25);
    }
    label(g,661,135,'انتقال بروتون',gold,22);
  }
  label(g,x,403,bright>.5?'إضاءة قوية':bright?'إضاءة خافتة':'المصباح مطفأ',bright?gold:white,26);
}
function dilution(g,s,p,k){
  const basic=seq(s,/NH3|OH−|Kb|قاعدة/),hcn=seq(s,/HCN|7\.2|8\.5|8\.485/);
  const mixT=s.live?ease(k+p,1.15,1.93):ease(p,.13,.86);
  const ratio=1+9*mixT,base=399,level=base-24*ratio;
  vat(g,52,124,333,base-124,level,water,()=>{
    if(mixT>0&&mixT<1){
      box(g,208,18,17,level-15,linear(g,208,0,225,0,['#7ec7f1','#ecfaff','#529cd5']),6);
      oval(g,216,level,42+9*wave(4*p),7,null,ice);
      for(let i=0;i<7;i++)bubble(g,161+i*16,level+5+18*mod(p*3+i*.3),3);
    }
    for(let j=0;j<16;j++){
      const Y=level+9+(base-level-20)*mod(j*.46+.07*wave(p)+.02*wave(j*.122+p));
      pearl(g,86+17*j,Y,6,j<1+mixT*2?coral:ice);
    }
  });
  if(s.live&&k===0){
    // Magnified view of a fixed sample. Distinguish a dissociated pair from whole molecules.
    line(g,[[83,370],[121,259],[146,235]],ice,2);
    oval(g,221,165,135,107,'#0e2339',ice,3);
    const progress=ease(p,.12,.55);
    for(let i=0;i<8;i++){
      const u=i*Math.PI/4;
      const x=221+(96+10*wave(i*.31+p))*Math.cos(u+.28*p);
      const y=165+(71+7*wave(i*.51+p))*Math.sin(u+.28*p);
      const r=u+p*4;
      line(g,[[x,y],[x+12*Math.cos(r),y+12*Math.sin(r)]],ice,5);
      pearl(g,x,y,10,ice);pearl(g,x+12*Math.cos(r),y+12*Math.sin(r),6,white);
    }
    const d=10+32*progress;
    for(const side of [-1,1]){
      const x=221+side*d,y=165+8*side*wave(p);
      pearl(g,x,y,18,side===1?coral:aqua);
      if(progress>.24)label(g,x,y,side>0?'+':'−',white,23);
    }
    label(g,221,318,'تصوير مكبّر للتأيّن',ice,23);
  }
  label(g,214,439,'V / V₀ = '+ratio.toFixed(1),white);
  const v=Math.sqrt(ratio);
  const vars=[['C / C₀',1/ratio,ice],['α / α₀',v,gold],[basic?'[OH⁻] / [OH⁻]₀':'[H₃O⁺] / [H₃O⁺]₀',1/v,aqua]];
  label(g,635,40,'مقارنة بالقيمة الأولى',white,25);
  for(const [i,[t,n,c]] of vars.entries()){
    const y=103+93*i;
    label(g,552,y,t,c,22,212);
    box(g,451,y+20,370,23,'#162738',7,'#567488');
    box(g,452,y+21,n*115,21,c,5);
    label(g,746,y,(i?'≈ ':'')+n.toFixed(2),white,23);
    line(g,[[567,y+15],[567,y+49]],white,2);
  }
  label(g,632,385,hcn?'HCN  •  Ka = 7.2 × 10⁻¹⁰':basic?'[OH⁻] ≈ √(Kb C)':'α ≈ √(Ka / C)',gold,25);
  label(g,632,432,'تقريب صالح للتأيّن الضعيف',ice,22);
}
function acidity(g,s,p,k){
  if(s.live?k===0:seq(s,/بروتون|2H2O|التأين الذاتي/)){
    const a=ease(p,.15,.72);
    waterMol(g,589,218,67,0);
    pearl(g,277,218,67,coral);
    pearl(g,207,268,40,white);
    pearl(g,mix(362,504,a),218-39*Math.sin(Math.PI*a),40,white);
    label(g,277,350,a>.5?'OH⁻':'H₂O',ice,32);
    label(g,589,350,a>.5?'H₃O⁺':'H₂O',gold,32);
    flow(g,286,574,106,p,'انتقال بروتون',white);
    label(g,433,423,'2H₂O ⇌ H₃O⁺ + OH⁻',white,28);return;
  }
  const compare=seq(s,/حمضيًا.*قاعديًا/);
  const neutral=s.live?k===1:!compare&&seq(s,/النقي|متعاد|التعادل/);
  const v=neutral?7:seq(s,/قاعد|10\^-9 أصغر/)?9:5;
  const t=neutral?7:compare?mix(5,7,ease(p,.08,.42))+2*ease(p,.57,.91):mix(7,v,ease(p,.08,.86));
  const bar=['#f56c55','#ff9c56','#ffc857','#e9d676','#bccf77','#97d775','#76e49d','#5de7bd','#4ce4d8','#45cdda','#5da8ea','#7285e7','#8d76e6','#a369e4','#bb65de'];
  label(g,440,52,'pH   •   25 °C',ice,28);
  for(let j=0;j<15;j++){
    const x=62+54*j;
    box(g,x-25,140,50,42,bar[j],5);label(g,x,210,String(j),white,22);
  }
  const x=62+54*t;
  if(neutral){
    const approach=ease(p,.045,.46);
    for(const [sign,c] of [[-1,coral],[1,aqua]]){
      const u=440+sign*(27+313*(1-approach));
      const w=313*approach;
      if(w)box(g,sign<0?100:780-w,100,w,6,c,3);
      arrow(g,u+30*sign,103,u,103,c,5);
      const a=440+203*sign;
      line(g,[[a,400],[a-sign*173*approach,400]],c,4);
      oval(g,a-sign*173*approach,400,6,6,c);
    }
    if(approach>=1){
      const glow=.55+.28*wave(2*p);
      halo(g,440,102,50,aqua,glow);
      label(g,440,400,'=',gold,29);
    }
    arrow(g,440,88-23*(1-approach),440,132,white,4);
  }else arrow(g,x,79+4*wave(2*p),x,132,white,4);
  const n=Math.round(t),sc=(a,b)=>Math.pow(10,a-b).toFixed(2);
  label(g,440,259,'pH = '+t.toFixed(2)+'          pOH = '+(14-t).toFixed(2),gold,27,580);
  label(g,237,327,'[H₃O⁺]  (mol/L)',coral,24);label(g,643,327,'[OH⁻]  (mol/L)',aqua,24);
  label(g,237,378,sc(n,t)+' × 10⁻'+('⁰¹²³⁴⁵⁶⁷⁸⁹'[n]),white,29);
  label(g,643,378,sc(t,n)+' × 10⁻'+('⁰¹²³⁴⁵⁶⁷⁸⁹'[14-n]),white,29);
  label(g,440,435,t===7?'متعادل':t<7?'حمضي':'قاعدي',bar[n],25);
}

function salt(g,s,p,k){
  const sulfate=seq(s,/Ag2SO4|كبريتات الفضة|1\.4×|1\.0976/);
  const binary=seq(s,/AgCl|BaSO4/)&&!sulfate;
  const barium=seq(s,/BaSO4/)&&!seq(s,/AgCl/);
  const A=sulfate||binary&&!barium?'Ag⁺':barium?'Ba²⁺':'Pb²⁺';
  const B=sulfate||barium?'SO₄²⁻':binary?'Cl⁻':'Br⁻';
  const n=sulfate?2:1,m=sulfate||binary?1:2;
  const formula=sulfate?'Ag₂SO₄':barium?'BaSO₄':binary?'AgCl':'PbBr₂';
  const sat=!s.live||k>0;
  vat(g,45,101,410,303,148,water,()=>{
    for(let j=0;j<36;j++){
      const x=100+(j%9)*37,y=375-26*Math.floor(j/9);
      pearl(g,x,y,15,j%(n+m)<n?coral:ice);
    }
    for(let j=0;j<n+m;j++){
      for(let i=0;i<(sat?2:1);i++){
        const t=i?1-mod(p*.95):mod(p*.95);
        const X=104+j*46+i*169+wave(.5*j+p)*10;
        pearl(g,X,mix(294,188,t),14,j<n?coral:ice);
      }
    }
    arrow(g,94,280,94,179,gold);if(sat)arrow(g,405,179,405,280,aqua);
  });
  label(g,250,55,formula,white,30);label(g,250,440,sat?'سرعتان متساويتان':'تفكّك إلى أيونات',ice,25);
  label(g,670,80,'تركيز الأيونات عند التشبّع',ice,24);
  for(const [i,[ion,amt,c]] of [[A,n,coral],[B,m,aqua]].entries()){
    const y=163+i*97;
    for(let j=0;j<amt;j++)bead(g,557+j*83,y+4*wave(p+i*.3),ion,c,37);
    label(g,753,y,'= '+(amt>1?'2s':'s'),c,28);
  }
  label(g,674,352,binary?'Ksp = s × s':sulfate?'Ksp = (2s)² × s':'Ksp = s × (2s)²',white,27);
  label(g,674,414,binary?'Ksp = s²':'Ksp = 4s³',gold,30);
}
const artwork=[phase,rate,mass,energy,pressure,conducting,dilution,acidity,salt];
export function draw(g,s,p){
  setup(g);
  try{
    const index=Number(s.key.split('-')[1])-1;
    artwork[index](g,s,clamp(p),step(s));
  }finally{g.restore()}
}
