// Electrochemistry film • individual cutaways; only the metal path carries electrons.
import {ice,aqua,coral,gold,mauve,white,ink,silver,copper,carbon,clamp,mix,ease,mod,wave,
  linear,shape,box,oval,line,halo,pearl,label,arrow,bead,metal,vat,bubble,wire,bulb,setup} from './equilibriumArt.js';
export const shots={
 '4-1':[
  'يُغمر الخارصين في محلول كبريتات النحاس. تذوب ذرات خارصين ويظهر النحاس على السطح ويبهت الأزرق.',
  'بعد فصل نصفي التفاعل، تُكمل القنطرة الملحية مسار الأيونات. الإلكترونات تعبر السلك من الخارصين إلى النحاس.',
  'تهبط أيونات الكبريتات نحو نصف خلية الخارصين، والصوديوم نحو نصف خلية النحاس، لحفظ التعادل الكهربي.'],
 '4-2':[
  'يُقاس فرق الجهد بالمقارنة. راقب غاز الهيدروجين عند البلاتين في القطب القياسي ذي الجهد الصفري.',
  'مقارنة الخارصين بالهيدروجين تحدد موضعه على السلم. جهد اختزاله القياسي سالب.',
  'نستبدل بالنصف المرجعي قطب النحاس في محلول أيوناته. اطرح جهد اختزال الخارصين من جهد اختزال النحاس.'],
 '4-3':[
  'مقطع مرسوم لخلية الزئبق المغلقة. تنخفض كمية الخارصين وأكسيد الزئبق أثناء التشغيل.',
  'في خلية الوقود القلوية يصل الهيدروجين إلى الأنود والأكسجين إلى الكاثود. يمر الإلكترون في الدائرة الخارجية.',
  'يتجه الهيدروكسيد من الكاثود إلى الأنود عبر الوسط القلوي. يتكوّن ماء يستمر خروجه مع استمرار الإمداد.'],
 '4-4':[
  'عند تفريغ المركم يسري الإلكترون من لوح الرصاص إلى لوح ثاني أكسيد الرصاص عبر الحمل.',
  'تتراكم كبريتات الرصاص على اللوحين. يقل تركيز الحمض فتغوص عوامة الهيدروميتر أكثر.',
  'يعكس الشاحن التحول. يعود الرصاص وثاني أكسيد الرصاص وترتفع كثافة الحمض فتطفو العوامة أعلى.'],
 '4-5':[
  'نكشف طبقات الخلية. يعزل الفاصل القطبين كهربائيًّا وتسمح مسامه بعبور أيونات الليثيوم.',
  'في التفريغ تغادر الأيونات الجرافيت نحو أكسيد الكوبلت داخل الخلية، وتصل الإلكترونات عبر الحمل الخارجي.',
  'يعكس الشاحن مسار الإلكترونات خارجيًّا، وتعود أيونات الليثيوم إلى طبقات الجرافيت.'],
 '4-6':[
  'تحت قطرة الماء يتأكسد الحديد في موضع، وتسري الإلكترونات في الفلز نحو موضع اختزال الأكسجين.',
  'خدش في غطاء القصدير يكشف الحديد الأنشط. يصبح الحديد أنودًا وتتجمع نواتج التآكل حول الخدش.',
  'نقارن بالخدش نفسه في غطاء الخارصين. يفقد الخارصين الإلكترونات ويحمي الحديد ما دام متصلًا وموجودًا.'],
 '4-7':[
  'مصدر خارجي يفرض التفاعل في خلية افتراضية مغلقة. الأنود موجب والكاثود سالب.',
  'عند الكاثود تكتسب أيونات النحاس إلكترونات وتنمو طبقة من النحاس الفلزي.',
  'عند الأنود تتأكسد أيونات الكلوريد. يقابل تكوين جزيء كلور ترسيب ذرة نحاس في النموذج.'],
 '4-8':[
  'تُوصّل الخلايا على التوالي فتمر الشحنة نفسها في كل واحدة. تتبع تراكم الكتل مع الشحنة.',
  'قارن نواتج مرور فاراداي واحد. الفضة أحادية الشحنة والنحاس ثنائي والألومنيوم ثلاثي.',
  'تقسم الكتلة المولية على عدد الإلكترونات اللازمة لكل ذرة. لذلك تختلف كتل النواتج عند الشحنة نفسها.'],
 '4-9':[
  'يُغمر الإبريق النظيف في المحلول المحتوي على أيونات الفضة ويُوصل بالقطب السالب.',
  'عند الأنود الموجب تفقد ذرات الفضة إلكترونات وتذوب، فتُعوض أيونات الفضة المستهلكة.',
  'تُختزل أيونات الفضة على الإبريق. يزداد مقدار الطلاء بزيادة الشحنة، والسُّمك في الرسم مكبّر.'],
 '4-10':[
  'في مقطع فرن الاستخلاص تُختزل أيونات الألومنيوم عند البطانة الكربونية السالبة ويتجمع الألومنيوم السائل في القاع.',
  'تتأكسد أيونات الأكسيد عند قضبان الكربون الموجبة. يستهلك الأكسجين الكربون وتتكوّن أكاسيده.',
  'في حوض التنقية ينتقل النحاس من الأنود غير النقي إلى الكاثود. تهبط الفضة والذهب طينًا أنوديًّا.']
};
const blue=['#207ec4b7','#206fb6dd','#153e80'],water=['#42789c70','#23577990','#164564bd'];
const seq=(s,re)=>!s.live&&re.test((s.text||'')+' '+(s.equation||''));
function terminal(g,x,y,positive){
  oval(g,x,y,15,15,positive?'#b64038':'#20618b',positive?coral:ice);
  label(g,x,y+1,positive?'+':'−',white,25);
}
// Only energized pieces are animated. Paths stop at the terminals of a DC source.
function circuit(g,x,u,y,p,reverse=false,read='',active=true){
  const mid=(x+u)*.5;
  const n=active?5:0;
  wire(g,[[x,y],[x,61],[mid-55,61]],p*.8,n,reverse?-1:1);
  wire(g,[[mid+55,61],[u,61],[u,y]],p*.8,n,reverse?-1:1);
  terminal(g,x,y,false);terminal(g,u,y,true);
  if(reverse||read){
    box(g,mid-78,23,156,76,'#1d3143',11,silver[2]);
    box(g,mid-67,34,134,52,'#061e27',5,'#376574',1);
    label(g,mid,61,read||'شاحن',aqua,25,125);
    if(reverse){terminal(g,mid-76,61,false);terminal(g,mid+76,61,true)}
  }else{
    line(g,[[mid-63,61],[mid-20,61],[mid-9,80],[mid+9,80],[mid+20,61],[mid+63,61]],silver[1],6);
    bulb(g,mid,45,active?.97:0);
  }
  if(active&&u-x>390){
    const x1=x+(mid-x-75)*.54,x2=u-(u-mid-75)*.54;
    for(const a of [x1,x2]){
      arrow(g,a+(reverse?24:-24),27,a+(reverse?-24:24),27,ice,2);
      label(g,a-48,28,'e⁻',ice,20);
    }
  }
}
function strip(g,x,y,w,h,cs,deposit,q){
  metal(g,x,y,w,h,cs);
  if(!deposit||q<=0)return;
  const t=(h-45)*q;
  metal(g,x-5,y+h-t,w+10,t,deposit);
  for(let i=0;i<12;i++){
    const u=x+4+(w-8)*mod(.618*i);
    const a=y+h-t+4*Math.sin(i*7.5);
    pearl(g,u,a,4,deposit[2]);
  }
}
function daniell(g,s,p,k){
  const reference=s.key==='4-2';
  const nickel=seq(s,/Ni|0\.53|0\.23/);
  const she=reference&&!nickel&&(s.live?k<2:seq(s,/هيدروجين|SHE|مرجع|بلاتين/));
  const direct=!reference&&(s.live?k===0:seq(s,/غمس|يُغمر|يبهت|الأزرق|سطحه/));
  if(direct){
    const pos=ease(p,.03,.4),q=ease(p,.22,.95);
    vat(g,53,137,348,266,198,blue,()=>{
      g.save();g.globalAlpha=q*.74;box(g,59,198,336,198,'#b6dcf9',8);g.restore();
      const y=12+94*pos;
      strip(g,190+10*q,y,84-20*q,252,silver,copper,.72*q);
      label(g,232,y+23,'Zn',white,24);
      for(let j=0;j<3;j++){
        if(pos<.49)break;
        const f=mod(1.65*p+.332*j),Y=238+j*51;
        pearl(g,278+80*f,Y,9,silver[1]);
        pearl(g,98+89*f,Y,9,'#42a4ff');
      }
    });
    label(g,222,435,'CuSO₄',ice,26);
    for(const side of [0,1]){
      const Y=129+183*side,c=side?aqua:gold;
      label(g,639,Y-43,side?'اختزال':'أكسدة',c,25);
      label(g,639,Y+64,side?'Cu²⁺ + 2e⁻ → Cu':'Zn → Zn²⁺ + 2e⁻',white,27);
      const t=ease(p,.2,.95);
      pearl(g,639,Y,31,side?copper[2]:silver[2]);
      for(const d of [-1,1])bead(g,639+d*(41+90*(side?1-t:t)),Y,'−',ice,15);
    }return;
  }
  const disconnected=seq(s,/قطع السلك|بإزالة|توقف العمل|إزالة القنطرة|تنقطع/);
  const f=disconnected?1-ease(p,.16,.5):!reference&&s.live&&k===1?ease(p,.01,.32):1;
  const active=f>.91;
  const q=disconnected?Math.min(.32,p):s.live&&k===2?.4+.45*p:.4*p;
  const code=she?'Pt':nickel?'Ni':'Cu';
  const cs=she?carbon:nickel?silver:copper;
  const read=she?'0.76 V':nickel?'0.53 V':'1.10 V';
  circuit(g,145,735,128,p,false,active?read:'—',active);
  for(let i=0;i<2;i++){
    const X=49+466*i,Y=161,W=315;
    const plateX=i?735:145;
    const half=i?(she?'H⁺':nickel?'Ni²⁺':'Cu²⁺'):'Zn²⁺';
    vat(g,X,Y,W,232,212,i&&!she?nickel?['#47ad79a2','#24764ea7']:blue:water,()=>{
      const w=i?she?45:50+23*q:79-23*q;
      metal(g,plateX-w/2,143,w,209,i?cs:silver);
      label(g,plateX,183,i?code:'Zn',white,24);
      if(i&&she){
        for(let j=0;j<11;j++)bubble(g,696+11*wave(j*.11+p),338-124*mod(2*p+j*.196),4+j%4);
        line(g,[[616,143],[616,328],[687,328]],'#aacaca',5);
        label(g,591,184,'H₂',ice);label(g,621,120,'E° = 0 V',gold,21);
      }else if(active)for(let j=0;j<3;j++){
        const a=mod(p*1.32+.213*j);
        pearl(g,i?626+78*a:180+79*a,256+44*j,8,i?cs[2]:silver[1]);
      }
      label(g,plateX+(i?-107:98),366,half,white,23);
    });
  }
  const y=328-(1-f)*146;
  for(const [w,col] of [[48,'#b3eafa'],[42,'#356d83'],[34,'#11374f']]){
    g.beginPath();g.moveTo(313,y);g.lineTo(313,180);g.bezierCurveTo(313,96,567,96,567,180);g.lineTo(567,y);
    shape(g,null,col,w);
  }
  if(active){
    for(let i=0;i<2;i++){
      const x=i?567:313,c=i?coral:ice;
      for(let j=0;j<3;j++)pearl(g,x,169+153*mod(p*1.27+j/3),7,c);
      label(g,x,233,i?'Na⁺':'SO₄²⁻',c,21,77);
      arrow(g,x,260,x,312,c,2.5);
    }
  }
  label(g,440,158,'Na₂SO₄',white,20);
  label(g,220,433,she?'E° = −0.76 V':'Zn → Zn²⁺ + 2e⁻',gold,25);
  label(g,658,433,she?'1 atm  •  1 mol/L  •  1 cm²':code+'²⁺ + 2e⁻ → '+code,aqua,24);
}

function fuel(g,s,p,k){
  const button=s.live?k===0:seq(s,/زئبق|Hg|أولية|1\.35|جافة/);
  if(button){
    const q=ease(p,.06,.92);
    oval(g,286,343,210,45,'#030c14b0');
    metal(g,77,135,416,206);
    oval(g,285,337,207,37,linear(g,84,335,492,335,silver));
    oval(g,285,140,208,46,'#8695a2','#d1f7ff',4);
    oval(g,285,122,179,44,linear(g,150,95,435,173,silver),ice);
    terminal(g,285,118,false);
    box(g,99,179,371,155,'#122731',18);
    box(g,103,182,363,72,'#58717e',8);
    for(let j=0;j<85;j++){
      const x=119+18*(j%19),y=196+11*Math.floor(j/19);
      pearl(g,x,y,6,mod(j*.578)>q?'#bccbd7':'#f6f1d7');
    }
    box(g,103,250,363,14,ice,4);
    box(g,103,266,363,64,'#983623',7);
    for(let j=0;j<62;j++)pearl(g,119+(j%19)*18,279+13*Math.floor(j/19),7,mod(j*.578)>q?'#ed632a':silver[2]);
    label(g,278,214,'Zn  →  ZnO');label(g,278,297,'HgO  →  Hg');
    terminal(g,285,360,true);
    label(g,668,121,'1.35 V',gold,32);
    label(g,668,210,'KOH',ice,28);
    line(g,[[468,257],[569,257]],ice,2);
    label(g,669,257,'فاصل',white,23);
    label(g,668,314,'مخزون يتناقص',coral,24);
    box(g,559,347,220,18,carbon[1],6);
    box(g,559,347,220*(1-q),18,gold,6);
    label(g,286,427,'مقطع تخطيطي لخلية مغلقة',ice,23);return;
  }
  const f=s.live&&k===1?ease(p,.06,.19):1;
  circuit(g,268,612,129,p,false,'1.23 V',f>.5);
  box(g,148,147,584,231,'#263750',23,silver[2],4);
  box(g,278,150,327,223,linear(g,278,0,605,0,water),4);
  for(let i=0;i<2;i++){
    const x=i?612:268,sign=i?1:-1;
    box(g,x-26,143,52,231,linear(g,x-26,0,x+26,0,carbon),9,silver[2]);
    for(let j=0;j<33;j++)oval(g,x+(j%3-1)*15,153+21*Math.floor(j/3),5,6,'#030a13');
    metal(g,i?729:45,223,106,33);
    label(g,x+sign*157,187,i?'O₂':'H₂',i?coral:ice,28);
    if(f>.1)for(let j=0;j<8;j++){
      const t=mod(p*1.46+j*.13);
      const X=x+sign*(195-156*t),Y=239+wave(j*.28+p)*Math.max(0,136*t-84);
      pearl(g,X,Y,8,i?coral:white);pearl(g,X+10,Y+3,8,i?coral:white);
    }
    label(g,x+sign*74,330,i?'اختزال':'أكسدة',i?aqua:gold,21);
  }
  label(g,440,191,'KOH',ice,25);arrow(g,541,287,337,287,ice);
  if(f>.5)for(let i=0;i<3;i++)bead(g,558-235*mod(p*1.65+i/3),243,'OH⁻',ice,25);
  line(g,[[182,377],[182,399],[120,399]],silver[2],12);
  const d=mod((p-.65)*2);
  if(f>.4)oval(g,120,408+46*d*d,6,10,ice);
  oval(g,120,457,32,5,'#5cc3f075',ice,1);
  label(g,437,422,'2H₂ + O₂ → 2H₂O',white,28);
}
function lead(g,s,p,k){
  if(seq(s,/ست خلايا|6×|12\.30|السيارة/)){
    for(let i=0;i<6;i++){
      const x=52+i*132;
      box(g,x,154,117,163,'#25354a',8,silver[2]);
      for(let j=0;j<5;j++)metal(g,x+10+j*21,177,12,102,j%2?copper:silver);
      line(g,[[x+16,179],[x+16,131]],silver[1],7);
      line(g,[[x+100,179],[x+100,131]],silver[1],7);
      if(i!==5)line(g,[[x+100,131],[x+100,103],[x+148,103],[x+148,131]],gold,6);
      terminal(g,x+16,131,false);terminal(g,x+100,131,true);
      label(g,x+58,342,'2.05 V',ice,22);
      if(p>i/6)halo(g,x+58,218,82,gold,.31);
    }
    label(g,439,425,'6 × 2.05 = 12.30 V',gold,31);
    return;
  }
  const charge=s.live?k===2:seq(s,/للشحن|أثناء الشحن|عند الشحن|جهد أكبر|يعود|2PbSO4 \+ 2H2O/);
  const q=charge?1-ease(p,.1,.94):s.live?(k+p)/2:p;
  circuit(g,152,495,128,p,charge,charge?'شاحن':'');
  vat(g,53,150,543,245,201,water,()=>{
    for(let i=0;i<=1;i++){
      const x=i?495:152;
      box(g,x-46,141,92,229,i?'#744037':'#506170',7,silver[2]);
      for(let j=0;j<27;j++){
        const u=x-27+27*(j%3),v=216+17*Math.floor(j/3);
        box(g,u-12,v-7,24,14,mod(j*.74)<q?'#d7e2e8':i?'#443432':'#8c9daa',3,ink,1);
      }
      label(g,x,177,i?'PbO₂':'Pb',white,22);
      if(q>.22)label(g,x,295,'PbSO₄',white,22);
    }
    for(let i=0;i<3;i++)box(g,314+9*i,181,5,198,silver[3],2);
    label(g,322,268,'H₂SO₄',ice,23);
    for(let j=0;j<8;j++){
      const y=225+34*Math.floor(j/2),sgn=j%2?1:-1;
      const f=mod(p*1.3+j*.21);
      pearl(g,324+sgn*(32+89*(charge?1-f:f)),y,6,gold);
    }
  });
  label(g,322,438,charge?'شحن':'تفريغ',gold,26);
  const X=736,Y=65+65*q;
  vat(g,663,127,146,266,209,water,()=>{
    box(g,X-13,Y,26,162,'#cfebef',10,ice,2);
    for(let j=0;j<13;j++)line(g,[[X-12,Y+10+j*10],[X+(j%2?1:10),Y+10+j*10]],'#5b6773',2);
    oval(g,X,Y+177,41,58,'#7193a0',white,2);
    oval(g,X,Y+202,29,21,carbon[0]);
    arrow(g,628,209,X-14,209,coral);
  });
  label(g,X,35,'الهيدروميتر',ice,23);
  label(g,X,437,charge?'تزداد الكثافة':'تقلّ الكثافة',aqua,23);
}
function lithium(g,s,p,k){
  const charge=s.live?k===2:seq(s,/يشحن|أثناء الشحن|عكس|عند الشحن|تعود/);
  const cut=s.live&&k===0;
  const gap=cut?112*(1-ease(p,.06,.82)):0;
  const d=charge?1-p:cut?0:p;
  const x=184+gap,u=696-gap;
  if(!cut)circuit(g,x,u,124,p,charge,charge?'شاحن':'3 V');
  else label(g,440,60,'مقطع مكبّر عبر طبقات الخلية',ice,27,540);
  box(g,51,145,778,252,'#39678652',17,'#547e97');
  metal(g,x-86,134,23,245,copper);
  metal(g,u+63,134,23,245);
  for(let j=0;j<7;j++){
    const y=165+j*34;
    line(g,[[x-64,y],[x+63,y]],'#567083',7);
    for(let i=0;i<7;i++)pearl(g,x-55+18*i,y,9,'#748596');
    for(let i=0;i<6;i++)pearl(g,u-54+20*i,y,10,(i+j)%2?coral:'#a89ae8');
    if(j<6){
      const q=clamp(6*d-j);
      const X=mix(x-31,u+21,q);
      if(q===1||q===0)pearl(g,X,y+17,10,gold);
      else bead(g,X,y+17,'Li⁺',gold,23);
    }
  }
  for(let j=0;j<7;j++)metal(g,418,152+j*34,44,24);
  label(g,440,121,'الفاصل',ice,23);
  if(!cut){
    const v=charge?-1:1;
    arrow(g,440-v*115,215,440+v*115,215,gold);
    label(g,440,259,'Li⁺',gold,25);
  }
  label(g,440,352,'LiPF₆',ice,25);
  label(g,x,431,cut?'LiC₆':charge?'C₆ → LiC₆':'LiC₆ → C₆',white,25);
  label(g,u,431,cut?'CoO₂':charge?'LiCoO₂ → CoO₂':'CoO₂ → LiCoO₂',white,25);
}

function corrosion(g,s,p,k){
  const mg=seq(s,/Mg|التضحية|مواسير/);
  const mode=s.live?k:mg?3:seq(s,/Zn|الخارصين/)?2:seq(s,/Sn|القصدير/)?1:0;
  const q=s.live&&!k?ease(p,.07,.23):1;
  const sacrifice=mode>1;
  const t=ease(p,.21,.91);
  const x=mode===2?295:mode===3?165:mode===1?422:306;
  const h=159*q;
  metal(g,73,305,731,89,mode?carbon:silver);
  label(g,mode===3?106:164,356,'Fe',white,29);
  if(mode===1||mode===2){
    const thick=mode===1?24:24-11*t;
    for(const [X,W] of [[80,317],[460,337]])metal(g,X,305-thick,W,thick);
    label(g,123,258,mode===1?'Sn':'Zn',gold,27);
  }
  if(mode===3){
    metal(g,118,277+22*t,102,69-22*t);
    line(g,[[163,277],[163,215],[75,215],[75,306]],gold,4);
    label(g,164,253,'Mg',gold,25);
  }
  const foot=mode===1||mode===2?281:305;
  g.beginPath();g.moveTo(111,foot);
  g.bezierCurveTo(250,foot-1.42*h,612,foot-1.36*h,765,foot);
  if(mode===1||mode===2){g.lineTo(461,281);g.lineTo(461,305);g.lineTo(397,305);g.lineTo(397,281)}
  g.closePath();shape(g,linear(g,0,110,0,320,['#92faff4a','#197dbc86']),ice,2);
  if(q<1)oval(g,436,48+76*q,16*(1-q),22*(1-q),ice);
  if(q>.6){
    const a=mod(2*p);
    arrow(g,x,348,653,348,ice,3);
    for(let i=0;i<7;i++)bead(g,mix(x,653,mod(a+i/7)),348,'−',ice,13);
    label(g,474,375,'e⁻',ice,22);
    for(let i=0;i<3;i++){
      const v=mod(p*1.7+i*.333);
      pearl(g,x+wave(i*.2+p)*14,281-72*v,10,coral);
      pearl(g,628-60*v,275-69*v,10,aqua);
    }
    if(!sacrifice){
      for(let i=0;i<63*t;i++){
        const X=x+58*Math.cos(i*1.83),Y=305-45*mod(i*.31);
        pearl(g,X,Y,3+9*mod(i*.67),i%2?'#8d4020':'#c76129');
      }
    }
    label(g,mode===3?250:x,188,mode===3?'Mg²⁺':mode===2?'Zn²⁺':'Fe²⁺',coral,26);
    label(g,603,203,'OH⁻',aqua,25);
    arrow(g,611,109,612,171,white);
    label(g,616,84,'O₂',white);
  }
  label(g,420,43,mode===0?'خلية موضعية':mode===1?'غطاء قصدير مخدوش':mode===2?'غطاء خارصين مخدوش':'مغنيسيوم مضحٍّ',ice,25);
  label(g,438,439,sacrifice?'الحديد كاثود محمي':'تآكل الحديد عند الأنود',sacrifice?aqua:coral,25);
}
function jug(g,x,y,q){
  const cs=linear(g,x-80,0,x+88,0,['#502d22','#f3b786','#ac6c42','#e89f6b','#6b3622']);
  const coat=linear(g,x-80,0,x+88,0,silver);
  const body=c=>{
    g.beginPath();g.moveTo(x+48,y-26);g.bezierCurveTo(x+131,y-100,x+127,y+50,x+58,y+33);
    shape(g,null,c,13);
    g.beginPath();g.moveTo(x-33,y-63);g.lineTo(x+34,y-63);
    g.bezierCurveTo(x+32,y-19,x+113,y+11,x+46,y+59);
    g.lineTo(x-47,y+59);g.bezierCurveTo(x-75,y+45,x-71,y+11,x-119,y-44);
    g.lineTo(x-98,y-47);g.lineTo(x-62,y-15);g.closePath();
    shape(g,c,'#ffffffb7',1.7);
    oval(g,x,y-62,36,7,c,ice);
    oval(g,x,y+61,54,6,c,white);
    oval(g,x-25,y,11,22,'#ffffff3b');
  };
  body(cs);
  if(q>0){
    g.save();g.beginPath();g.rect(x-140,y+70-147*q,285,147*q);g.clip();body(coat);g.restore();
  }
}
function bath(g,s,p,k){
  const plating=s.key==='4-9',refine=s.key==='4-10';
  const t=s.live?k+p:3*p;
  const submerge=plating?ease(t,.08,.72):1;
  const on=t>(plating?.77:.21)||refine;
  const fraction=refine?.12+.8*p:ease(t,plating?.8:.21,2.97);
  const bathColor=plating?water:refine?blue:['#2795a3b4','#24737ec7','#114669'];
  circuit(g,205,675,123,p,true,'DC',on);
  vat(g,65,145,750,249,198,bathColor,()=>{
    const a=plating?170+128*submerge:294;
    if(plating){
      line(g,[[205,137],[205,a-59]],silver[2],7);
      jug(g,205,a,fraction);
    }else strip(g,169-fraction*8,138,72+fraction*16,215,refine?copper:carbon,copper,.9*fraction);
    const w=68-(plating||refine?23*fraction:0);
    metal(g,675-w/2,138,w,215,plating?silver:refine?copper:carbon);
    if(!plating&&!refine){
      box(g,69,151,742,16,'#a6dcf176',5,ice);
      if(on)for(let i=0;i<18;i++){
        const v=mod(1.4*p+.153*i);
        bubble(g,675+(i%2?1:-1)*(43+10*wave(p*2+i*.72)),346-v*161,3+i%5);
      }
      label(g,675,253,'Cl₂',gold,25);
      label(g,205,268,'Cu',white,25);
    }
    if(refine){
      for(let i=0;i<23;i++){
        const Y=350+26*mod(1.13*p+.52*i);
        pearl(g,667+31*wave(.13*i),Y,5,i%2?gold:silver[1]);
      }
      label(g,525,343,'Zn²⁺  •  Fe²⁺',white,22);
      label(g,682,375,'Au + Ag',gold,21);
    }
    if(on){
      const x1=plating?350:282,x2=595;
      arrow(g,x2,275,x1,275,aqua);
      for(let i=0;i<3;i++){
        const d=mod(1.34*p+i/3);
        const X=mix(x2,x1,d);
        bead(g,X,237,plating?'Ag⁺':'Cu²⁺',aqua,26);
      }
      if(!plating&&!refine){
        arrow(g,x1,304,x2,304,gold);
        for(let i=0;i<4;i++)bead(g,mix(x1,x2,mod(1.6*p+i/4)),345,'Cl⁻',gold,21);
      }
    }
    if(plating||refine)label(g,430,178,plating?'AgNO₃':'CuSO₄',white,25);
  });
  label(g,204,435,plating?'الإبريق كاثود':refine?'نحاس نقي':'اختزال النحاس',aqua,24);
  label(g,669,435,plating?'الفضة أنود':refine?'نحاس غير نقي':'أكسدة الكلوريد',gold,24);
}
function faraday(g,s,p,k){
  const iron=seq(s,/55\.86|Fe3|18\.62|5\.6 g|29022/),goldCell=seq(s,/Au|10000|65\.66|ذهب|Cl2/);
  if(iron||goldCell){
    const z=iron?5.6*3*96500/55.86:10000;
    const t=ease(p,.08,.86);
    label(g,443,59,'m = Q × M / (z × 96500)',white,29,570);
    const rows=iron?[['Fe³⁺',55.86/3,ice]]:[['Au³⁺',196.98/3,gold],['Cl₂',70.90/2,ice]];
    rows.forEach(([ion,e,c],i)=>{
      const y=151+126*i;
      label(g,126,y,ion,c,28);
      box(g,208,y-20,398,38,'#1b3444',7,silver[2]);box(g,211,y-17,392*t*e/rows[0][1],32,c,4);
      label(g,728,y,(t*z*e/96500).toFixed(3)+' g',c,27);
      label(g,402,y+52,'M / z = '+e.toFixed(2),white,23);
    });
    label(g,440,423,'Q = '+(z*t).toFixed(2)+' C',aqua,28);return;
  }
  const t=s.live?k===0?p:1:p;
  const cols=[['CuSO₄',31.75,copper,'Cu',2],['AgNO₃',107.88,silver,'Ag',1],['AlCl₃',9,silver,'Al',3]];
  wire(g,[[118,176],[118,53],[369,53]],p,6,-1);
  wire(g,[[511,53],[752,53],[752,176]],p,6,-1);
  box(g,359,22,162,63,'#1d3751',12,silver[2]);
  terminal(g,364,53,false);terminal(g,515,53,true);
  label(g,440,54,'DC',white,26);
  for(const [j,[name,m,cs,tag,z]] of cols.entries()){
    const x=44+270*j;
    if(j<2)wire(g,[[x+168,172],[x+168,110],[x+344,110],[x+344,172]],p,5,-1);
    vat(g,x,176,240,142,218,j===0?blue:j===2?['#bf6733','#893529']:water,()=>{
      metal(g,x+54,157,40,140,carbon);metal(g,x+148,157,40,140,carbon);
      metal(g,x+45,295-t*60,58,60*t,cs);
      label(g,x+120,270,tag,white,22);
    });
    terminal(g,x+74,153,false);terminal(g,x+168,153,true);
    label(g,x+120,354,(j===2?'مصهور ':'')+name,ice,24);
    label(g,x+120,395,(m*t).toFixed(2)+' g',gold,25);
    if(k===2)label(g,x+120,438,'z = '+z,white,22);
  }
  label(g,441,121,'Q = '+Math.round(96500*t)+' C',aqua,21,180);
}

function extraction(g,s,p,k){
  if(s.live?k===2:seq(s,/تنقية|أنود غير|نقي|شوائب|Cu|ذهب|Au/))return bath(g,s,p,k);
  const hot=seq(s,/أكسجين|أنود|قضبان|CO/ )||s.live&&k===1;
  const t=s.live?(k+p)/2:p;
  const y=359-52*t;
  halo(g,428,219,330,'#ed6726',.34);
  box(g,51,125,777,292,'#48382f',18,'#998575',4);
  box(g,72,134,735,265,'#161e24',13,'#696763',4);
  box(g,101,177,678,y-172,linear(g,107,177,107,350,['#ffb542','#e36315','#a83019']),5);
  box(g,101,y,678,56+52*t-42,linear(g,107,y,107,376,silver),4);
  line(g,[[105,y],[779,y]],white,3);
  for(let j=0;j<6;j++){
    const x=151+j*104;
    const dy=t*37;
    metal(g,x,22,55,231-dy,carbon);
    terminal(g,x+27,34,true);
    if(hot){
      for(let i=0;i<5;i++){
        const u=mod(p*1.83+i/5+j*.23);
        bubble(g,x+69+6*wave(p+j*.25),242-dy-95*u,4+i);
      }
    }
  }
  terminal(g,70,376,false);
  for(let i=0;i<4;i++){
    const X=168+179*i;
    const u=mod(p*1.3+i*.24);
    if(hot)bead(g,X,295-84*u,'O²⁻',gold,23);
    else bead(g,X,mix(221,y-18,u),'Al³⁺',ice,26);
  }
  label(g,440,105,hot?'CO + CO₂':'Al₂O₃  •  Na₃AlF₆  •  CaF₂',gold,26,532);
  label(g,440,(y+373)*.5,'Al',white,24);
  label(g,440,448,hot?'تستهلك الأنودات الكربونية':'البطانة الكربونية كاثود سالب',white,24,478);
}
const artwork=[daniell,daniell,fuel,lead,lithium,corrosion,bath,faraday,bath,extraction];
export function draw(g,s,p){
  setup(g);
  try{
    const index=Number(s.key.split('-')[1])-1;
    const k=Math.min(2,Math.max(0,Number(s.step)||0));
    artwork[index](g,s,clamp(p),k);
  }finally{g.restore()}
}
