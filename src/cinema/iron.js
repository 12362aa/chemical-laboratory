import {tau,sin,cos,clamp,ease,rand,lerp,mix,grad,finish,oval,box,path,line,label,glow,bead,bench,metal,tube,gas} from './analysisGlass.js';
export const shots={
 '1-1':[
 'عبر الدورة الرابعة نتابع عناصر السلسلة الأولى من السكانديوم إلى الخارصين. تستوعب أوربيتالات 3d عشرة إلكترونات.',
 'يستجيب سطح الكروم للهواء بتكوين طبقة أكسيد متماسكة، فيحمي الفلز تحتها. من هنا تأتي فائدة الطلاء بالكروم.',
 'في كابل النحاس تتحرك إلكترونات التوصيل تحت تأثير المجال. لاحظ تعدد الشعيرات النحاسية داخل العازل.'
 ],
 '1-2':[
 'الحديد المتعادل له إلكترونان في 4s وستة في 3d. شُغلت الأوربيتالات الخمسة فرادى قبل بدء الازدواج.',
 'يغادر إلكترونا 4s أولًا فيتكون أيون الحديد الثنائي، ويبقى في 3d ستة إلكترونات.',
 'يفقد الأيون الثنائي إلكترونًا من الزوج في 3d. تصبح الأوربيتالات الخمسة نصف ممتلئة في أيون الحديد الثلاثي.'
 ],
 '1-3':[
 'نقارن الأيونات في المركبات الثلاثة. ازدياد عدد الإلكترونات المفردة يقوّي الانجذاب في المقارنة الدراسية.',
 'يتغيّر مسار التفاعل في وجود الحفاز. تنخفض طاقة التنشيط وتظل طاقتا البداية والنهاية كما هما.',
 'نلاحظ فقاعات الأكسجين في نموذج تحلّل فوق أكسيد الهيدروجين. يسهّل ثاني أكسيد المنجنيز هذا التحلل.'
 ],
 '1-4':[
 'تبدأ الرحلة بالتجهيز. يتفتت الخام الكبير في الكسّارة، وتُجمع الدقائق الناعمة بالتلبيد لتلائم الشحن.',
 'في الفرن العالي يهبط الخام ويصعد الغاز المختزل. يأخذ أول أكسيد الكربون الأكسجين من أكسيد الحديد.',
 'في المحوّل الأكسجيني تتأكسد الشوائب في الحديد المنصهر. تُضبط الإضافات وفق خواص الصلب المطلوبة.'
 ],
 '1-5':[
 'تدخل ذرات الكربون الصغيرة في فجوات شبكة الحديد. عند محاولة إزاحة الطبقات تتعطل حركتها نسبيًا.',
 'تحل بعض ذرات الكروم محل ذرات حديد متقاربة الحجم. راقب موضع الذرة البديلة في الصف نفسه.',
 'في السيمنتيت يحدث اتحاد كيميائي. يوضّح النموذج نسبة ثلاث ذرات حديد إلى ذرة كربون في الصيغة.'
 ],
 '1-6':[
 'مع بخار الماء عند 500°C يتحول سطح الحديد إلى الأكسيد المغناطيسي المختلط وينطلق الهيدروجين.',
 'في حمض الهيدروكلوريك المخفف يتآكل الحديد تدريجيًا. تظهر فقاعات الهيدروجين ويتكوّن ملح الحديد الثنائي.',
 'يغطّي أكسيد رقيق سطح الحديد في حمض النيتريك المركّز، فيعوق وصول الحمض إلى الفلز ويحدث الخمول الظاهري.'
 ],
 '1-7':[
 'نتعرف على الأكسيد الأسود المغناطيسي من انجذابه. يشترك معه أكسيد الحديد الثنائي في اللون الأسود.',
 'عند الاختزال الجزئي للهيماتيت بأول أكسيد الكربون في المدى 230–300°C، يتكوّن الأكسيد المغناطيسي الأسود.',
 'في الاختزال الكامل يفقد الهيماتيت الأكسجين ويظهر الحديد الفلزي. لاحظ انتقال الأكسجين إلى الغاز المختزل.'
 ]
};
const amber='#ffc58a',teal='#8aeadb',snow='#e9f4f5',steel='#8399ae',cu='#d88755',coke='#383744',hot='#ff7835',oxide='#a23420',dark='#222530';
const row=['Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn'];
const has=(s,r)=>!s.live&&r.test(s.text||'');
function pointer(g,x,y,X,Y,txt,color=teal){
 const dir=X<x?1:-1;
 line(g,[x,y,X+dir*129,Y,X+dir*110,Y],color,1.5);oval(g,x,y,4,4,color);label(g,txt,X,Y,23,color,203)
}
function periodic(g,p){
 const w=41,ox=70,oy=33;
 for(let i=0;i<18;i++){
  for(let j=0;j<7;j++){
   if((j===0&&i>0&&i<17)||(j>0&&j<3&&i>1&&i<12))continue;
   let c=i<2?'#59999c':i<12?'#c69460':'#748eae';
   const active=j===3&&i>1&&i<12,f=clamp(11*p-i+2);
   box(g,ox+i*w,oy+j*33,37,29,active?mix('#655442',amber,f):c+'4d',4,c+'7d',1)
  }
 }
 label(g,'s',108,17,22,teal);label(g,'d',350,103,26,amber);label(g,'p',697,37,23,'#b0cef6');
 const q=ease(p)*9;
 for(let i=0;i<10;i++){
   const x=86+79*i,a=clamp(1-Math.abs(i-q));
   line(g,[x,331,ox+(i+2)*w+18,162],'#ceaf8148',1);
   const y=368-14*a;
   glow(g,x,y,56,'#b9753444');
   box(g,x-35,y-36,70,82,grad(g,x-35,y-36,x+21,y+60,mix('#6e655e','#c89153',a),'#142333'),7,mix('#7d8c90',amber,a));
   label(g,String(21+i),x,y-15,20,amber);label(g,row[i],x,y+17,27,snow)
 }
 label(g,'السلسلة الانتقالية الأولى',440,451,25,amber)
}
function cable(g,p){
 for(let i=0;i<7;i++){
  const y=221+(i-3)*21,dy=(i-3)*20;
  g.beginPath();g.moveTo(100,y);g.bezierCurveTo(400,y+28,475,y-20,756,y+dy);
  g.strokeStyle='#8e4d2e';g.lineWidth=22;g.stroke();g.strokeStyle='#da8850';g.lineWidth=17;g.stroke();g.strokeStyle='#f9b076';g.lineWidth=7;g.stroke();
  oval(g,756,y+dy,8,11,'#f4b875','#955333',2);
  for(let j=0;j<6;j++){
    const a=(p*1.26+j/6+rand(i+2))%1;
    const px=100*(1-a)**3+1200*(1-a)**2*a+1425*(1-a)*a*a+756*a**3;
    const py=y+84*(1-a)**2*a-60*(1-a)*a*a+dy*a**3;
    if(px<287)continue;
    glow(g,px,py,13,'#e1fbffbf');oval(g,px,py,4,4,'#ecffff')
  }
 }
 const cs=grad(g,0,120,0,320,'#064847','#288683','#0b404e','#063139','#0b434b');
 box(g,35,125,255,203,cs,13,'#649d99');
 g.beginPath();g.ellipse(290,226,31,101,0,Math.PI/2,3*Math.PI/2);finish(g,'#1c5257','#79a099');
 line(g,[56,164,258,164],'#76bec199',6);
 label(g,'Cu',163,229,38,snow);pointer(g,654,151,471,67,'شعيرات النحاس');
 label(g,'حركة إلكترونات التوصيل',440,431,27,amber)
}
function film(g,p,cr){
 const a=ease(p,.13,.66);
 const y=244;
 for(let j=0;j<3;j++)for(let i=0;i<11;i++){
   bead(g,118+64*i,278+57*j,32,cr?'#93aac6':steel)
 }
 for(let j=0;j<20;j++){
  const v=(p*1.3+rand(j))%1,x=130+j*32+sin(j*1.9+v*4)*12;
  const yy=lerp(34+rand(j)*38,y-39,v)-a*17*v;
  g.save();g.globalAlpha*=sin(Math.PI*v);bead(g,x,yy,10,cr?'#e47357':'#9ce3eb');g.restore()
 }
 box(g,85,y-16,710*a,17,grad(g,0,y-16,0,y+1,'#d1fcf4','#648989','#1e454a'),5);
 pointer(g,198,239,170,157,'غشاء أكسيد رقيق');
 box(g,324,362,229,69,'#101f33e0',9);label(g,cr?'Cr':'Fe',438,399,35);
 label(g,cr?'سطح الكروم':'الخمول الظاهري للحديد',440,451,25,amber)
}
function arrow(g,x,y,up,col){
 const r=up?-1:1;
 line(g,[x,y-22*r,x,y+22*r],col,4);
 path(g,[x,y+30*r,x-9,y+14*r,x+9,y+14*r],col)
}
function spin(g,s,p){
 const n=s.eqIndex;
 const isMn=n===1||has(s,/Mn2\+|Mn3\+/);
 const special=n==null&&has(s,/Cr[ :]|Cu:|Zn[ :]/);
 const pair=has(s,/Cr.*Cu/);
 const metal=pair?(p<.5?'Cr':'Cu'):has(s,/Zn[ :]/)?'Zn':has(s,/Cu:/)?'Cu':'Cr';
 const build=pair?(p*2)%1:p;
 const d=s.step||0;
 const a=ease(p,.09,.43),b=ease(p,.43,.79);
 const isFe=!isMn;
 let init=isFe?6:5;
 const lostD=d===2||n!=null;
 const name=isFe?'Fe':'Mn';
 let state=lostD?(b<.65?'²⁺':'³⁺'):d===1?(b>.65?'²⁺':a>.65?'⁺':''):'';
 if(special){init=metal==='Cr'?5:10;state=''}
 const symbol=special?metal:name;
 label(g,symbol+state,440,62,42,amber);
 label(g,'3d',313,145,28,teal);label(g,'4s',739,145,28,teal);
 for(let i=0;i<6;i++){
   const x=i===5?739:101+106*i;
   box(g,x-47,196,94,94,grad(g,x,196,x,290,'#35636d8c','#152f4380'),10,'#77b8c4',2);
   line(g,[x-39,293,x+39,293],'#c3edf0',2)
 }
 function flight(i,x,j,amount,up,fill=1){
   if(!fill)return;
   g.save();g.globalAlpha*=fill;
   const y=243-174*amount-55*(1-fill);
   const X=x+(up?-18:18)+amount*(56+6*j);
   if(amount===1)label(g,'e⁻',X,y,23,amber);
   else arrow(g,X,y,up,up?teal:amber);
   g.restore()
 }
 for(let i=0;i<init;i++){
   const v=!special&&lostD&&i===init-1?b:0;
   flight(i,101+106*(i%5),0,v,i<5,special?ease(build,.053*i,.053*i+.14):d===0&&n==null?ease(p,.08*i,.08*i+.19):1)
 }
 if(special||!lostD){
   for(let i=0;i<(symbol==='Cr'||symbol==='Cu'?1:2);i++)flight(i,739,i,special?0:d===1?i===0?b:a:0,!i,special?ease(build,.64+.1*i,.78+.1*i):1)
 }
 const count=init-(!special&&lostD&&b>.65?1:0);
 label(g,'[Ar]   3d'+String(count).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c])+(special?symbol==='Zn'?'  4s²':'  4s¹':lostD?'':d===1?(b>.65?'':a>.65?'  4s¹':'  4s²'):'  4s²'),440,366,30);
 label(g,special?'توزيع الذرة':lostD?'فقد إلكترون من 3d':d===1?'فقد إلكتروني 4s':'خمسة أوربيتالات في 3d',440,426,25,amber)
}
function magnets(g,p){
 const a=ease(p,.14,.81);
 for(let i=0;i<3;i++){
  const x=151+i*286;
  label(g,['TiO₂','Cr₂O₃','FeCl₃'][i],x,52,31,amber);
  const count=[0,3,5][i];
  for(let j=0;j<5;j++){
    const X=x+(j-2)*43;
    box(g,X-20,93,39,68,'#132a39',4,'#94b6c8');if(j<count)arrow(g,X,126,true,teal)
  }
  const mx=x+73,cy=277;
  box(g,mx-28,cy-48,56,99,grad(g,mx-28,0,mx+28,0,'#ae4333','#e76646','#912921'),5);
  label(g,'N',mx,cy,25);
  const xx=x-68+a*[-14,28,61][i];
  line(g,[x-68,191,xx,cy-4],snow,2);bead(g,xx,cy,25,[snow,'#419663','#ba7a49'][i]);
  label(g,['تنافر','انجذاب','انجذاب أقوى'][i],x,380,24,teal);
  label(g,['3d⁰','3d³','3d⁵'][i],x,435,25,snow)
 }
}
function energy(g,p){
 line(g,[92,51,92,384,820,384],'#d5efee',2);label(g,'الطاقة',90,24,22);label(g,'مسار التفاعل',440,435,24);
 const f=(t,h)=>305+52*ease(t)-h*sin(Math.PI*t)**2;
 for(let i=0;i<2;i++){
   const h=i===0?236:129,color=i===0?amber:teal;
   const points=[];
   for(let j=0;j<=78;j++)points.push(110+j*8.7,f(j/78,h));
   line(g,points,color,4);
   const a=ease(p);
   bead(g,110+a*678.6,f(a,h),12,color);
   label(g,i?'مع الحفاز':'بدون حفاز',i?620:681,i?173:81,24,color)
 }
 line(g,[110,305,431,305],'#c1e1ed88',1);
 line(g,[430,305,430,204],teal,2);line(g,[450,305,450,95],amber,2)
}
function oxygen(g,p){
 bench(g);
 tube(g,242,p,{r:83,add:false,bubbles:true,title:'H₂O₂',foot:'تحلل فوق أكسيد الهيدروجين'});
 for(let i=0;i<17;i++)bead(g,242+90*(rand(i)-.5),355-19*rand(i+4),7,coke);
 pointer(g,259,347,526,338,'MnO₂',amber);
 const y=237-p*122;
 bead(g,597,y,36,'#db4c34');bead(g,654,y,36,'#db4c34');label(g,'O₂',626,y-64,31);
 pointer(g,274,248,456,182,'أكسجين')
}
function catalysis(g,p,n){
 const isNH=n===0,wet=n===2;
 const q=ease(p,.1,.8);
 const species=isNH?['N₂ + 3H₂','2NH₃']:wet?['SO₃ + H₂O','H₂SO₄']:['2SO₂ + O₂','2SO₃'];
 const A=isNH?'#5c96dd':'#e4b44f',B=isNH?snow:'#da5a48';
 const atoms=[];
 const targets=[[-32,24],[32,24],[0,-42]];
 if(wet){
  atoms.push([259,144,440,203,A,38]);
  for(let i=0;i<4;i++){
    const ang=Math.PI*.5*i+.58;
    atoms.push([i===3?639:259+60*cos(2.09*i),i===3?174:144+60*sin(2.09*i),440+62*cos(ang),203+62*sin(ang),B,29]);
  }
  atoms.push([613,202,510,260,snow,15],[663,202,360,146,snow,15])
 }else{
  for(let j=0;j<2;j++){
    const x=283+314*j;
    atoms.push([isNH?198+56*j:184+513*j,153,x,169,A,30]);
    for(let i=0;i<3;i++){
      const X=isNH?442+129*i+31*j:i<2?184+513*j+(i?33:-33):413+j*52;
      const Y=isNH?146+(i%2)*29:i<2?185:116;
      atoms.push([X,Y,x+targets[i][0]*1.3,169+targets[i][1]*1.3,B,isNH?16:24])
    }
  }
  for(let j=0;j<12;j++)bead(g,88+64*j,345,32,isNH?steel:'#bd7a29');
  label(g,isNH?'Fe':'V₂O₅',440,414,28,amber)
 }
 for(const [x,y,X,Y,c,r] of atoms){
   bead(g,lerp(x,X,q),lerp(y,Y,q)+(wet?0:109)*sin(q*Math.PI),r,c);
 }
 label(g,species[Number(q>.5)],440,49,28,teal)
}
function ore(g,x,y,r,c,n){
 const rock=[];
 for(let i=0;i<8;i++){const a=tau*i/8,b=.7+rand(n+i)*.4;rock.push(x+r*b*cos(a),y+r*b*sin(a))}
 path(g,rock,grad(g,x-r,y-r,x+r,y+r,mix(c,snow,.49),c,mix(c,'#090b17',.68)),mix(c,snow,.18),1);
 path(g,[x,y,...rock.slice(2,8)],'#0a0c202c');
 path(g,[x,y,...rock.slice(8,14)],'#f7d3ab23')
}
function crusher(g,p){
 const u=ease(p,.06,.51),v=ease(p,.35,.95);
 bench(g,383);
 for(let i=0;i<7;i++)ore(g,217+rand(i+4)*99,28+u*112-38*rand(i),32,oxide,i);
 for(let j=0;j<2;j++){
  const x=189+j*149;
  g.save();g.translate(x,170);g.rotate((j?-1:1)*5*p);
  for(let k=0;k<11;k++){g.rotate(tau/11);box(g,-12,-71,24,26,'#879b9d',3)}
  oval(g,0,0,58,58,metal(g,-58,116),'#b2c1d6');
  oval(g,0,0,38,38,'#3a4250','#ced7e4',2);box(g,-14,-14,28,28,metal(g,-14,28));g.restore()
 }
 path(g,[40,37,65,37,120,129,102,138],metal(g,40,80));
 path(g,[484,37,464,37,405,129,422,138],metal(g,405,80));
 box(g,105,339,690,44,'#373c43',22,'#8ba0ab',3);
 for(let i=0;i<13;i++)bead(g,134+52*i,361,16,steel);
 for(let i=0;i<47;i++){
   const a=clamp((u-.35-rand(i)*.33)*2.2);
   if(a===0)continue;
   ore(g,257+rand(i+31)*41+v*(168+113*rand(i+3)),206+a*(89+37*rand(i)),6+6*rand(i),oxide,i)
 }
 for(let j=0;j<6;j++){
  const a=clamp(v*2-j/7);if(a>0)ore(g,590+37*(j%4),312-33*Math.floor(j/4),a*22,oxide,35+j);
 }
 glow(g,593,262,112,'#ff6a313f');
 label(g,'تكسير',262,430,24,teal);label(g,'تلبيد الدقائق',672,430,24,amber)
}
function furnace(g,p,m){
 const outline=m?[344,39,536,39,556,90,556,272,496,389,384,389,324,272,324,90]:
  [357,39,523,39,585,282,552,347,552,406,328,406,328,347,295,282];
 const gasTag=m?'CO + H₂':'CO';
 path(g,outline,'#5d3e33','#9eacb7',33);path(g,outline,'#301d1c','#c38452',17);
 g.save();g.clip();
 box(g,274,45,323,389,grad(g,0,48,0,413,'#473634','#8f3926','#ff6926','#fadc58'));
 for(let j=0;j<62;j++){
  const u=(rand(j+9)+.91*p)%1;
  const x=440+(rand(j+183)-.5)*(m?143:140+94*u);
  const c=j%3!==0||m?mix(oxide,steel,ease(u,.21,.8)):coke;
  ore(g,x,36+300*u,11+rand(j)*12,c,j)
 }
 for(let j=0;j<21;j++){
  const u=(rand(j)+1.85*p)%1,x=440+sin(j+u*6)*76,y=323-260*u;
  g.save();g.globalAlpha*=sin(Math.PI*u);line(g,[x-6,y+7,x,y,x+6,y+7],amber,3);g.restore()
 }
 if(m){for(let j=0;j<15;j++)ore(g,403+72*rand(j+9),335+51*rand(j+2),14,steel,j)}
 else{
  box(g,305,347,276,78,'#ff941d');oval(g,440,346,120,14,'#ffce42');
  glow(g,440,345,139,'#ffbf269f')
 }
 g.restore();
 if(m)box(g,394,381,92,38,metal(g,394,92));
 else{
  box(g,538,375,112,22,'#a34224');
  box(g,540,377,118,8,'#ffd658');glow(g,635,383,41,'#ffaa2961')
 }
 for(let j=0;j<2;j++){
   const x=j?548:228;
   box(g,x,291,104,29,metal(g,x,104));
   for(let k=0;k<3;k++){
    let a=(p*4+k/3)%1;
    glow(g,j?640-a*116:243+a*116,305,18,'#ffad3fea')
   }
 }
 label(g,m?'مدركس':'الفرن العالي',440,449,26,amber);
 pointer(g,390,94,164,84,'الخام يهبط');
 pointer(g,473,204,721,191,gasTag);
 label(g,m?'غازات مختزلة':'هواء ساخن',125,307,24,amber);
 label(g,m?'حديد إسفنجي':'حديد منصهر',746,385,23,amber);
 label(g,m?'CO₂ + H₂O':'CO₂',718,68,26,teal)
}
function converter(g,p){
 const v=ease(p,.03,.33);
 const shape=[314,83,183,223,218,348,306,411,574,411,662,348,697,223,566,83];
 path(g,shape,'#3d2526','#92a6a9',38);
 path(g,shape,'#47251f','#ae6742',23);
 g.save();g.clip();
 box(g,193,276,506,147,grad(g,0,258,0,415,'#ffe263','#ff8a16','#da3311'));
 for(let i=0;i<46;i++){
  const u=(rand(i)+p*3)%1;
  const x=441+(rand(i+8)-.5)*355*u;
  const y=292-127*sin(u*Math.PI)*rand(i+3)*v;
  glow(g,x,y,21,'#ffb22899');oval(g,x,y,3,6,'#fff5ad')
 }
 glow(g,440,275,192,'#ff7f2fb7');g.restore();
 const y=91+74*v;
 box(g,413,-9,54,y+10,metal(g,413,54));box(g,410,y-11,60,16,'#9eaaaa');
 for(let j=0;j<8;j++){
  const v=(p*4+j/8)%1;
  for(let d of [-1,1])glow(g,440+d*v*33,lerp(y,267,v),14+v*9,'#aff9ffbf')
 }
 gas(g,340,162,p,'#cbcbd1',.89);gas(g,532,150,p,'#e8c4a3',.73);
 label(g,'O₂',524,49,30,teal);pointer(g,399,357,146,333,'حديد منصهر',amber);
 label(g,'محوّل أكسجيني',440,449,25,amber)
}
function alloy(g,p,d){
 const a=ease(p,.07,.57),b=ease(p,.56,.85);
 if(d===2){
  label(g,'Fe₃C',440,49,35,amber);
  for(let j=0;j<3;j++){
   let x=194+j*245,y=235;
   for(let k=0;k<3;k++){
    const angle=tau*k/3+.28+p*.47;
    let X=x+(101-41*a)*cos(angle),Y=y+(134-74*a)*sin(angle);
    line(g,[x,y,X,Y],steel,7*a+.3);bead(g,X,Y,31,steel);label(g,'Fe',X,Y,22)
   }
   bead(g,x,y,22,coke);label(g,'C',x,y,20)
  }
  label(g,'نسبة الذرات في السيمنتيت',440,410,24,snow);
  label(g,'تمثيل للصيغة',440,449,22,teal);return
 }
 for(let j=0;j<4;j++)for(let i=0;i<9;i++){
   const x=136+i*76+(j<2?b*7:0),y=132+69*j;
   const sw=d===1&&(j===0&&i===3||j===2&&i===5);
   if(sw){
     g.save();g.globalAlpha*=1-a;bead(g,x+69*a,y-55*a,35,steel);g.restore();
     bead(g,x,y-91*(1-a),35,'#ca885f')
   }else bead(g,x,y,35,steel);
 }
 if(!d)for(let i=0;i<4;i++){
   const x=174+i*152,y=234-181*(1-a);
   bead(g,x,y,15,'#384049');oval(g,x,y,15,15,null,'#ffbf78',2.5);
   if(a>.95&&i===2){line(g,[x,y+18,x+3,375,449,394],amber,2)}
 }
 label(g,d?'Cr':'C',440,409,26,amber);
 label(g,d?'استبدال بعض ذرات الحديد':'ذرات صغيرة تشغل الفجوات',440,452,24,snow)
}
function magnetite(g,p){
 bench(g,363);
 for(let j=0;j<3;j++){
  const x=148+291*j;
  box(g,x-104,328,208,39,metal(g,x-104,208),17);
  oval(g,x,328,104,19,'#506166','#a6c9cc',3);
  const a=ease(p,.06,.55),b=ease(p,.29,.68);
  let y=115+a*60;
  box(g,x-79,y-45,158,45,metal(g,x-79,158),5);
  box(g,x-79,y,79,44,'#bf4332');box(g,x,y,79,44,'#4181b1');
  label(g,'N',x-40,y+22,22);label(g,'S',x+40,y+22,22);
  for(let k=0;k<40;k++){
    const X=x+131*(rand(k)-.5);
    const rise=j===2?b*clamp(rand(k+20)*2.1):0;
    const Y=lerp(320-33*rand(k+2),y+48+rand(k+3)*19,rise);
    ore(g,X,Y,8+rand(k+23)*6,j===1?oxide:dark,k)
  }
  label(g,['FeO','Fe₂O₃','Fe₃O₄'][j],x,417,29,j===2?amber:snow)
 }
}
// Parallel visual channels for solid and gas. Labels identify the substances in a schematic sample.
const solids={
 'FeO':dark,'Fe₂O₃':oxide,'Fe₃O₄':dark,'Fe':steel,'FeS':dark,'FeCl₃':'#834123',
 'Fe(OH)₃':'#ad4324','FeC₂O₄':'#ccae59','FeSO₄':'#97be9f','FeCO₃':'#a7a080',
 '2Fe₂O₃·3H₂O':'#be9441','C':coke,'S':'#ecc441','P':'#a64c41','P₂O₅':snow
};
const roasting=[
 ['FeCO₃','FeO','','CO₂'],['FeO','Fe₂O₃','O₂',''],['2Fe₂O₃·3H₂O','Fe₂O₃','','H₂O'],['S','','O₂','SO₂'],
 ['P','P₂O₅','O₂',''],['C','','O₂','CO₂'],['C','','CO₂','CO'],['Fe₂O₃','Fe','CO','CO₂'],
 ['','','CH₄ + CO₂ + H₂O','CO + H₂'],['Fe₂O₃','Fe','CO + H₂','CO₂ + H₂O']
];
const heated=[
 ['Fe','Fe₃O₄','O₂',''],['Fe','Fe₃O₄','H₂O','H₂'],['Fe','FeCl₃','Cl₂',''],['Fe','FeS','S','']
];
const conversions=[
 null,['Fe₂O₃','FeO','CO','CO₂'],['Fe₃O₄','FeO','CO','CO₂'],['Fe₂O₃','Fe','H₂','H₂O'],
 ['FeC₂O₄','FeO','','CO + CO₂'],['Fe₂O₃','FeO','H₂','H₂O'],['Fe₃O₄','FeO','H₂','H₂O'],['FeO','Fe₂O₃','O₂',''],
 null,['Fe(OH)₃','Fe₂O₃','','H₂O'],['FeSO₄','Fe₂O₃','','SO₂ + SO₃'],null,
 ['Fe₂O₃','Fe₃O₄','CO','CO₂'],null,['Fe₃O₄','Fe₂O₃','O₂',''],['Fe₂O₃','Fe','CO','CO₂']
];
function transformation(g,p,[a,b,c,d],condition=''){
 const u=ease(p,.13,.78);
 label(g,condition||'تحوّل كيميائي',440,45,26,amber,796);
 const y=232;
 const steelFrame=grad(g,0,158,0,303,'#dbeaf174','#8095a113','#fff9da0e','#afbbc528','#b6d5dd80');
 box(g,65,158,751,146,steelFrame,29,'#a0cfd9',3);
 for(let i=0;i<2;i++){
   let x=i===0?197:655;
   box(g,x,132,31,201,metal(g,x,31),7);
   box(g,x-9,328,49,27,metal(g,x-9,49),4);
 }
 box(g,237,327,405,35,metal(g,237,405));
 for(let j=0;j<17;j++){
  const x=251+23*j;
  glow(g,x,310,44+5*sin(p*43+j),'#ff852993');
  box(g,x,312,13,14,'#ffb043',4)
 }
 glow(g,440,249,161,'#fb692e68');
 for(let i=0;i<43;i++){
  const q=(p*1.38+rand(i))%1;
  if((!c&&q<.5)||(!d&&q>=.5))continue;
  if(c==='S')continue;
  let x=85+713*q;
  const y=180+rand(i+3)*53+sin(15*q+i)*14;
  const color=q>.5?teal:amber;
  g.save();g.globalAlpha*=sin(q*Math.PI);line(g,[x-8,y-4,x,y,x-8,y+4],color,2);g.restore()
 }
 if(a){
   path(g,[281,253,598,253,575,288,312,288],metal(g,281,317));
   for(let i=0;i<81;i++){
    const x=303+rand(i)*268;
    let q=ease(p,.05+rand(i)*.24,.6+rand(i+4)*.26);
    let h=b?1:1-q;
    if(h<.01)continue;
    let color=mix(solids[a],solids[b]||solids[a],q);
    if(c==='S'&&i%3===1)color=mix(solids.S,solids[b],q);
    ore(g,x,252-(6+rand(i+16)*46)*(1-Math.abs(x-441)/190)*h,(6+rand(i+9)*7)*h,color,i)
   }
 }
 if(c)label(g,c,137,102,26,amber,238);
 if(d)label(g,d,723,102,26,teal,238);
 if(a&&b){
  label(g,a,227,418,28,snow);
  line(g,[342,418,527,418],amber,3);path(g,[527,418,506,410,506,426],amber);
  g.save();g.globalAlpha*=.4+.6*u;label(g,b,656,418,30,snow);g.restore()
 }else if(a)label(g,a,440,418,28,snow);
 else label(g,'مزيج الاختزال في مدركس',440,417,25,teal)
}
function acid(g,p,n){
 const both=n===6;
 bench(g);tube(g,236,p,{iron:true,bubbles:true,add:false,to:both?'#b5ab68':'#96c4ae',title:both?'SO₂':'H₂',foot:'غاز متصاعد'});
 label(g,n===4?'HCl':'H₂SO₄',606,88,32,amber);
 label(g,both?'مركّز ساخن':'مخفف',606,136,24);
 const q=ease(p,.1,.67);
 for(let i=0;i<(both?2:1);i++){
   const x=both?525+i*173:609;
   bead(g,x,255-13*q,37,i?'#ae7638':'#72ab93');label(g,i?'Fe³⁺':'Fe²⁺',x,255-13*q,24);
   label(g,i?'Fe₂(SO₄)₃':n===4?'FeCl₂':'FeSO₄',x,343,28,teal)
 }
}
function wetOxide(g,p,n){
 const precip=n===0,divalent=n===8,both=n===13;
 bench(g);
 const z=precip?{title:'Fe(OH)₃',foot:'راسب بني محمر',solid:'#9b4222',gel:true,from:'#bc884d',to:'#aac7d8'}:
  {title:divalent?'FeO':both?'Fe₃O₄':'Fe₂O₃',foot:'ذوبان الأكسيد',solid:divalent||both?dark:oxide,dissolve:true,to:divalent?'#96c4ae':'#b3a05d'};
 tube(g,242,p,z);
 label(g,precip?'NH₄OH':'H₂SO₄',600,81,32,amber);
 label(g,precip?'ترسيب الهيدروكسيد':both?'ملحان من الأكسيد المختلط':'ملح وماء',601,145,25);
 const q=ease(p,.1,.86);
 if(!precip){
  for(let k=0;k<(both?2:1);k++){
   const x=both?502+k*182:605;
   bead(g,x,279-28*q,43,k||!divalent&&!both?'#ae743b':'#72a793');
   label(g,k||!divalent&&!both?'Fe³⁺':'Fe²⁺',x,279-28*q,25,snow);
   label(g,k||!divalent&&!both?'Fe₂(SO₄)₃':'FeSO₄',x,361,27,teal)
  }
 }else for(let i=0;i<30;i++)ore(g,608+(rand(i)-.5)*(311-140*q),280+(rand(i+8)-.5)*(157-61*q)+53*q,13,oxide,i)
}
function dispatch(g,s,p){
 const d=s.step||0,n=s.eqIndex;
 if(s.key==='1-1'){
  if(has(s,/النحاس|CuSO4/))return cable(g,p);
  if(has(s,/الكروم|الطلاء/))return film(g,p,true);
  if(!s.live&&s.section<3)return periodic(g,p);
  return d===0?periodic(g,p):d===1?film(g,p,true):cable(g,p)
 }
 if(s.key==='1-2')return spin(g,s,p);
 if(s.key==='1-3'){
   if(n!=null)return n===3?oxygen(g,p):catalysis(g,p,n);
   if(has(s,/حفاز|التنشيط/))return energy(g,p);
   if(has(s,/المجال|المغناطيس/))return magnets(g,p);
   return d===0?magnets(g,p):d===1?energy(g,p):oxygen(g,p)
 }
 if(s.key==='1-4'){
   if(n!=null)return transformation(g,p,roasting[n],s.conditions);
   if(has(s,/مدركس|الطبيعي/))return furnace(g,p,true);
   if(has(s,/خام|التكسير/) && !has(s,/الفرن/))return crusher(g,p);
   if(has(s,/الفرن العالي/))return furnace(g,p,false);
   if(has(s,/تحميص|FeCO3/))return transformation(g,p,roasting[0]);
   return d===0?crusher(g,p):d===1?furnace(g,p,false):converter(g,p)
 }
 if(s.key==='1-5')return alloy(g,p,has(s,/الاستبدالية/)?1:has(s,/بينفلزية|السيمنتيت/)?2:has(s,/الفجوات|البينية/)?0:d);
 if(s.key==='1-6'){
   if(n!=null)return n<4?transformation(g,p,heated[n],s.conditions):acid(g,p,n);
   if(has(s,/الخمول|HNO3/))return film(g,p,false);
   if(has(s,/الكلور/))return transformation(g,p,heated[2]);
   if(has(s,/المركز الساخن/))return acid(g,p,6);
   return d===0?transformation(g,p,heated[1],'500°C'):d===1?acid(g,p,4):film(g,p,false)
 }
 if(n!=null)return conversions[n]?transformation(g,p,conversions[n],s.conditions):wetOxide(g,p,n);
 if(has(s,/FeSO4|أكسيدين/))return transformation(g,p,conversions[10]);
 if(has(s,/الأوكسالات|أوكسالات/))return transformation(g,p,conversions[4]);
 if(has(s,/الأحماض|الملح|أملاح/))return wetOxide(g,p,has(s,/Fe3O4/)?13:has(s,/FeO/)?8:11);
 return d===0?magnetite(g,p):transformation(g,p,conversions[d===1?12:15],d===1?'230–300°C':'اختزال كامل')
}
export function draw(g,s,p){
 g.save();g.lineCap='round';g.lineJoin='round';
 try{dispatch(g,s,p)}finally{g.restore()}
}
