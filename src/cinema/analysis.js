import {tau,sin,cos,clamp,ease,rand,lerp,mix,grad,finish,oval,box,path,line,label,glow,bead,bench,metal,glass,drop,tube,foam,gas} from './analysisGlass.js';

export const shots={
 '2-1':[
   'ظهور راسب أبيض مع كلوريد الباريوم مشاهدة كيفية. هل يكفي اللون لتسمية الأيون؟',
   'بعد تأكيد هوية الراسب وفصله وتجفيفه، يحدد الميزان كتلته. هنا يبدأ القياس الكمي.',
   'في مثال كبريتات الباريوم، نقسم كتلة الراسب على كتلته المولية فنحصل على عدد المولات.'
 ],
 '2-2':[
   'في عينتين منفصلتين، تعطي الكربونات والبيكربونات الغاز نفسه مع الحمض المخفف. الفوَران وحده لا يميز بينهما.',
   'نقارن عينتين جديدتين مع كبريتات المغنيسيوم على البارد. يتكون راسب الكربونات الأبيض وتبقى البيكربونات صافية.',
   'بالتسخين تتحلل بيكربونات المغنيسيوم الذائبة. نلاحظ الآن راسبًا أبيض مع تصاعد ثاني أكسيد الكربون.'
 ],
 '2-3':[
   'راقب تدرّج لون هاليدات الفضة من الأبيض في الكلوريد إلى الأبيض المصفر في البروميد، ثم الأصفر في اليوديد.',
   'في النشادر المركز، يذوب كلوريد الفضة ثم يذوب البروميد ببطء، ويبقى يوديد الفضة الأصفر.',
   'في اختبار النترات تتكوّن الحلقة البنية عند الحد الفاصل بين طبقتين. يفسد الرج أو التسخين هذه المشاهدة.'
 ],
 '2-4':[
   'تعطي الفوسفات والكبريتات راسبين أبيضين مع كلوريد الباريوم. نقارن سلوك الراسبين مع الحمض.',
   'في الحمض المخفف يختفي راسب فوسفات الباريوم، وتبقى كبريتات الباريوم موزعة في السائل ثم تترسب.',
   'للفوسفات مع نترات الفضة راسب أصفر. يذوب في النشادر بينما يظل يوديد الفضة الأصفر ظاهرًا.'
 ],
 '2-5':[
   'في محلولَي الحديد، يتكوّن هيدروكسيد الحديد الثنائي الأبيض المخضر والثلاثي البني المحمر مع هيدروكسيد الصوديوم.',
   'في عينة الألومنيوم تتجمع كتل بيضاء جيلاتينية من الهيدروكسيد. قارن قوامها بلون راسب الحديد الثلاثي.',
   'في وفرة هيدروكسيد الصوديوم يختفي راسب الألومنيوم لتكوّن ألومينات الصوديوم الذائبة، ويبقى راسب الحديد الثلاثي.'
 ],
 '2-6':[
   'معنا عينة قاعدية حجمها 40 mL ودليل فينولفثالين وردي. يتجه تدريج السحاحة نحو الأرقام الأكبر إلى أسفل.',
   'ينخفض سطح الحمض القياسي داخل السحاحة، ويكبر الحجم المضاف إلى الدورق. نراقب تغير لون الدليل قرب النهاية.',
   'اختفى اللون الوردي. فرق القراءتين هنا 12 mL من الحمض، ونحتاج لمعاملات المعادلة حتى نحسب تركيز القاعدة.'
 ],
 '2-7':[
   'في مثال الترسيب يتكون راسب كبريتات الباريوم الأبيض. لكل مول من كلوريد الباريوم مول واحد من الراسب.',
   'يحتجز ورق الترشيح الراسب ويمر الراشح إلى الوعاء. تظل مياه عالقة بالراسب في هذه المرحلة.',
   'بعد فصل الراسب وتجفيفه إلى كتلة ثابتة، نجد كتلته 4.66 g. نحولها إلى مولات قبل حساب كتلة الملح الأصلي.'
 ]
};
const white='#f6f6f4',cream='#fff0b8',yellow='#f5cf31',black='#151719',green='#c8e9cb',red='#ae4929';
const clear='#a5c7d2',blue='#218cc8',brown='#cb602e',mint='#96efdf',peach='#ffca84';
const ag=[white,cream,yellow], silver=['AgCl','AgBr','AgI'],halo=['Cl⁻','Br⁻','I⁻'];
const matches=(s,re)=>!s.live&&re.test(s.text||'');
const arrows=(g,x,y,p)=>{for(let i=0;i<3;i++){const u=(p*2+i/3)%1;g.save();g.globalAlpha*=sin(Math.PI*u);line(g,[x+u*76,y-13,x+u*76+12,y,x+u*76,y+13],mint,4);g.restore()}};
function compare(g,p,tests){
 bench(g);
 tests.forEach((z,i)=>tube(g,tests.length===3?160+i*280:230+i*420,p,z));
}
function pointer(g,x,y,x2,y2,c=mint){
 line(g,[x,y,x2,y2,x2+30,y2],c,1.6);oval(g,x,y,4,4,c)
}
function test(g,p,z){
 bench(g);tube(g,249,p,{r:80,top:125,...z});
 const x=600;
 label(g,z.name||'',x,114,31,peach,415);
 label(g,z.mark||'',x,180,27,'#edf4ec',420);
 pointer(g,304,z.ring?290:318,355,290);
 const a=ease(p,.17,.8);
 if(z.ring){
  g.save();g.beginPath();g.arc(567,306,85,0,tau);g.clip();
  box(g,479,219,176,176,'#afcfbd');box(g,479,306,176,88,'#d0e3e2');
  box(g,479,303,176,2+a*13,mix('#ceb79d','#87401c',a));
  g.restore();oval(g,567,306,85,85,null,'#e2fbfe',3);
  label(g,'تكبير الحدّ الفاصل',572,430,22);
 }else if(z.solid){
  const col=z.solid;
  g.save();g.translate(x,310);
  oval(g,0,0,146,62,'#80cbe422','#7eb4bc',2);
  g.beginPath();g.ellipse(0,0,143,60,0,0,tau);g.clip();
  for(let j=0;j<45;j++){
   let k=rand(32+j),v=rand(j);
   const q=z.dissolve?1-a:a;
   const xx=lerp((v-.5)*300,(v-.5)*155,q)+sin(20*k+8*p)*5;
   const yy=lerp((k-.5)*120,(k-.5)*49+23,q)+cos(17*v+8*p)*5;
   if(q<.05&&z.dissolve)continue;
   const r=(2+q*(z.gel?17:10))*(v+.42);
   oval(g,xx,yy,r,r*.72,col+(z.gel?'97':'de'),col+'ab',.8);
  }
  g.restore();label(g,z.dissolve?'ذوبان الراسب':'تجمّع الراسب',x,410,22,mint)
 }else if(z.to){
  for(let j=0;j<4;j++){
   const a=ease(p,.13+j*.11,.39+j*.16);
   const color=mix(z.from||clear,z.to,a);
   const xx=x-135+90*j;
   oval(g,xx,302,38,38,grad(g,xx-38,0,xx+38,0,color+'9f',color,color+'86'),'#dbffff');
   oval(g,xx-11,282,14,5,'#fff7')
  }
  label(g,'تدرّج اللون',x,389,22,mint)
 }else{
  const gasUp=z.gas||'';
  for(let j=0;j<13;j++){
   const v=(p*1.3+rand(j))%1;
   oval(g,x+(rand(6*j)-.5)*240+sin(j+6*v)*13,367-135*v,4+v*8,4+v*8,'#d6ecff33','#caedeea8');
  }
  label(g,gasUp,x,405,28,mint)
 }
}
function paper(g,p,title,chemical,gasColor,result,description){
 bench(g);
 tube(g,231,p,{title,add:false,bubbles:true,vapor:gasColor});
 const a=ease(p,.18,.82);
 box(g,123,62,216,42,grad(g,0,62,0,104,'#f3efe9','#c9c0ad'),4);
 for(let j=0;j<85;j++){
  const x=231+sin(j)*rand(j+6)*72;
  const y=102-rand(j+7)*29*a;
  oval(g,x,y,3+rand(j+2)*12,2+rand(j+10)*8,mix('#e8dec8',result,a)+'b8');
 }
 line(g,[342,82,418,82,465,129],mint,2);
 label(g,chemical,628,127,28,peach,300);
 label(g,description,620,310,26,'#e8f4f8',400);
 box(g,466,190,300,59,'#ffffffc9',5);
 for(let i=0;i<75;i++)oval(g,616+(rand(i+6)-.5)*240,220+(rand(i)-.5)*35,17,11,mix('#ebdfc6',result,a)+'ac');
}
function diluted(g,p,n){
 switch(n){
 case 0:case 1:case 4:
   bench(g);
   tube(g,205,p,{bubbles:true,add:false,title:n===4?'NaHCO₃':'Na₂CO₃',foot:'فوران'});
   tube(g,650,p,{bubbles:true,add:false,solid:white,title:'CaCO₃',foot:'تعكّر ماء الجير'});
   line(g,[205,154,205,67,650,67,650,323],'#a4c4d0b0',15);
   line(g,[205,154,205,67,650,67,650,323],'#efffff8a',2);
   box(g,149,100,112,38,metal(g,149,112),7);label(g,'CO₂',429,33,24,mint);
   arrows(g,380,68,p);break;
 case 2:case 3:case 6:
   test(g,p,{solid:white,dissolve:n===3,bubbles:n!==2,add:n!==6,name:'MgCO₃',mark:['الراسب الأبيض','يذوب في الحمض','راسب بعد التسخين'][n===2?0:n===3?1:2]});break;
 case 5:
   compare(g,p,[{solid:white,title:'CO₃²⁻',foot:'راسب على البارد'},{title:'HCO₃⁻',foot:'على البارد يظل صافيًا'}]);break;
 case 7:case 8:
   test(g,p,{from:'#e27020',to:'#27934f',add:false,bubbles:true,name:'SO₂',mark:'ثاني كرومات البوتاسيوم المحمّضة'});break;
 case 9:
   compare(g,p,[{solid:white,title:'Ag₂SO₃',foot:'راسب أبيض'},{solid:mix(white,black,ease(p,.28,.8)),present:true,add:false,title:'بعد التسخين',foot:'يسودّ الراسب'}]);break;
 case 10:case 11:
   paper(g,p,'H₂S','ورقة أسيتات الرصاص',null,black,'يسودّ موضع تكوّن PbS');break;
 case 12:case 13:
   test(g,p,{solid:black,name:n===12?'Ag₂S':'PbS',mark:'راسب أسود'});break;
 case 14:
   test(g,p,{bubbles:true,solid:'#ecdb4f',to:'#dfd88a',gel:true,name:'S + SO₂',mark:'كبريت أصفر معلّق مع الغاز'});break;
 case 15:case 19:
   test(g,p,{from:n===15?'#94501e':'#7b289a',to:clear,name:n===15?'I₂':'KMnO₄',mark:n===15?'يزول لون اليود':'يزول اللون البنفسجي'});break;
 default:
   bench(g);
   tube(g,233,p,{bubbles:true,title:'NO',foot:'عديم اللون',add:false});
   gas(g,233,124,p,brown,ease(p,.16,.64),58);
   pointer(g,278,87,415,88);
   label(g,'NO₂',605,94,36,peach);label(g,'بني محمر عند الفوهة',613,163,26);
   label(g,'يتأكسد في الهواء',614,311,28,mint);
 }
}
function halides(g,p,n){
 if(n<2){
   bench(g);tube(g,234,p,{bubbles:true,add:false,title:'HCl',foot:'غاز عديم اللون'});
   line(g,[234,90,454,19],'#cceafa9f',16);
   line(g,[234,87,454,16],'#ebffff',2);
   gas(g,233,134,p,white,ease(p,.07,.64),60);
   label(g,'NH₄Cl',614,151,36,mint);
   label(g,'سحب بيضاء قرب الساق',606,238,28);return;
 }
 if(n===2||n===5||n===8){
   const i=(n-2)/3;
   compare(g,p,[{solid:ag[i],title:silver[i],foot:['أبيض','أبيض مصفر','أصفر'][i]},
    {solid:ag[i],present:true,slow:i===1,dissolve:i<2,title:'مع النشادر المركز',foot:['يذوب','يذوب ببطء','لا يذوب'][i]}]);return
 }
 if(n<=7){
  if(n<5)paper(g,p,'Br₂','ورقة النشا المبللة',brown,'#e7c34b','تصفرّ الورقة مع البروم');
  else paper(g,p,'I₂','ورقة النشا المبللة','#b692ff','#234b91','تزرقّ الورقة مع اليود');return
 }
 if(n<=11){
   test(g,p,{bubbles:true,add:false,copper:n===11,vapor:brown,to:n===11?blue:null,name:'NO₂',mark:n===11?'تزداد الأبخرة مع خراطة النحاس':'أبخرة بنية محمرة',gas:'NO₂'});return
 }
 test(g,p,{ring:true,add:false,from:'#acbf9e',name:'FeSO₄·NO',mark:'تتكوّن الحلقة عند الحدّ الفاصل'})
}
function barium(g,p,n){
 let a=n===1;
 const salt=['Ba₃(PO₄)₂','Ag₃PO₄','BaSO₄','PbSO₄'][n];
 if(n===3)return test(g,p,{solid:white,name:salt,mark:'راسب أبيض مع أسيتات الرصاص'});
 const v={solid:a?yellow:white};
 compare(g,p,[{...v,title:salt,foot:a?'راسب أصفر':'راسب أبيض'},
  {...v,present:true,dissolve:n<2,title:a?'في النشادر':'في الحمض المخفف',foot:n<2?'يذوب الراسب':'يبقى الراسب'}]);
}
function cation(g,p,n){
 if(n===0){
   compare(g,p,[{from:blue,to:clear,solid:black,title:'CuS',foot:'راسب أسود'},
    {from:clear,to:blue,solid:black,dissolve:true,title:'في حمض النيتريك الساخن',foot:'يذوب الراسب'}]);return
 }
 if(n<4)return test(g,p,{solid:white,gel:true,dissolve:n===3,name:'Al(OH)₃',mark:n===3?'يذوب في وفرة القلوي':'راسب أبيض جيلاتيني'});
 if(n<8){
  let ferric=n>=6;
  test(g,p,{solid:ferric?red:n===4?mix(white,green,ease(p,.49,.84)):green,from:ferric?'#c08c49':'#92c2a6',to:clear,gel:true,
   name:ferric?'Fe(OH)₃':'Fe(OH)₂',mark:ferric?'بني محمر':'أبيض مخضر'});return
 }
 test(g,p,{solid:white,name:n===10?'CaSO₄':'CaCO₃',dissolve:n===9,mark:n===9?'ذوبان في ماء يحوي CO₂':'راسب أبيض'})
}
function balance(g,p,value,x=260,w=356){
 const left=x-w/2;
 const move=ease(p,.05,.47),settle=ease(p,.47,.68);
 oval(g,x,371,w/2+20,20,'#04102490');
 box(g,left,247,w,112,grad(g,left,246,left,356,'#bbcfd2','#8c9ba4','#5d6976','#314250'),20,'#b2ccd1');
 box(g,left+24,279,w-115,62,'#182324',7,'#687985',2);
 box(g,left+31,284,w-129,52,'#bcf1cb',4);
 label(g,move<1?'0.00 g':settle<1?'···':value,x-34,312,32,'#153e36',w-150);
 for(let k=0;k<2;k++)oval(g,x+w/2-47,296+k*32,17,11,k?'#b8cfd4':'#5ee2b5','#27434f',3);
 box(g,x-70,213,140,40,metal(g,x-70,140));
 oval(g,x,214,145,32,'#374857','#abc0cc');
 oval(g,x,201,145,31,metal(g,x-145,290),'#e9f0ec',2);
 oval(g,x,199,117,22,'#7f919b','#cedddf');
 const y=198-103*(1-move);
 g.save();g.translate(x,y);
 g.beginPath();g.moveTo(-92,-58);g.quadraticCurveTo(-76,5,0,5);g.quadraticCurveTo(76,5,92,-58);
 finish(g,grad(g,-92,0,92,0,'#7e949d','#e5efeb','#bfc7ce','#586978'));
 oval(g,0,-58,92,23,'#b7c1c2','#edf4f1',3);
 for(let k=0;k<95;k++){
  const u=rand(k)*2-1,v=rand(k+3);
  oval(g,u*63,-56-(1-u*u)*27*v,5,5,mix('#cadada',white,rand(k+2)))
 }g.restore()
}
function filter(g,p){
 bench(g,388);
 const x=254;
 box(g,x-111,266,222,145,glass(g,x-111,222),17,'#b5dee4',2);
 const y=378-53*p;
 box(g,x-107,y,214,407-y,grad(g,x-116,0,x+108,0,'#6d9dad','#588193a0','#73a6b8'),12);
 oval(g,x,y,106,12,'#7ebfc4ae','#d4ffff');oval(g,x,266,111,14,'#9bc5db30','#b1ccce');
 path(g,[x-153,76,x-11,201,x-11,242,x+10,250,x+10,201,x+153,76],glass(g,x-153,306),'#ceeffa',3);
 oval(g,x,76,153,23,'#95c2cd6c','#c6dde1');
 path(g,[x-138,75,x,190,x+138,75],grad(g,x-138,0,x+138,0,'#758787','#f4f2e1','#9caaad'),'#cedde2');
 oval(g,x,75,138,20,'#bac8c0','#ffffea');
 oval(g,x,75,125,17,'#80abba','#bed3d0');
 for(let i=0;i<65;i++){
   const u=rand(i),v=rand(i+232);const a=ease(p,0,1);
   oval(g,x+(u-.5)*(214-85*a),70-18*a*(1-Math.abs(u-.5))+v*12,5+v*4,4,white+'dc')
 }
 const t=(p*6)%1;
 drop(g,x,248+(y-251)*t*t,7);
 oval(g,x,y,5+t*45,1+t*6,null,'#eefcfa9c');
 pointer(g,x+86,84,477,99);label(g,'راسب على ورق الترشيح',664,103,25,white,287);
 pointer(g,x+49,y+5,477,350);label(g,'الراشح',635,351,26,mint);
 label(g,'يلزم تثبيت كتلة الراسب قبل الحساب',622,230,23,peach,410);
}
function titrate(g,s,p){
 const carbonate=s.eqIndex===3,calcium=s.eqIndex===2||matches(s,/Ca\(OH\)/),hydrochloric=calcium||s.eqIndex===1||matches(s,/HCl/);
 const demo=s.live||(!carbonate&&!hydrochloric&&!s.quiz);
 const final=demo?12:calcium&&s.context?24:null;
 let progress=s.live?[.22*p,.22+.71*p,.93+.07*ease(p,0,.53)][s.step]:ease(p,.01,.87);
 const drops=s.live?[3,7,2][s.step]:8;
 const frame=(s.live&&s.step===2?Math.min(1,p/.53):s.live?p:Math.min(1,p/.87))*drops;
 const phase=frame%1;
 const lit=s.live&&s.step===2?p>=.53:!s.live&&p>=.87;
 const x=241;
 bench(g,407);
 box(g,40,404,355,37,metal(g,40,355),12);
 box(g,79,24,17,390,metal(g,79,17),7);
 box(g,68,84,174,16,metal(g,68,174),4);
 box(g,66,73,48,37,'#637f86',5);
 box(g,x-25,-15,50,179,glass(g,x-25,50),6,'#c6e8ef',2);
 const y=13+progress*120;
 box(g,x-20,y,40,159-y,'#83c5dcc9',3);
 oval(g,x,y,20,4,'#729cae','#ddf3f4');
 for(let k=0;k<=12;k++){
  const yy=13+10*k;
  line(g,[x+21,yy,x+(k%3?8:-7),yy],'#caf3fc',1.5);
  if(k%3===0&&final)label(g,String(k*final/12),x+52,yy+2,21)
 }
 box(g,x-7,163,14,37,glass(g,x-7,14),2,'#d3eff3');
 path(g,[x-7,199,x-3,214,x+3,214,x+7,199],glass(g,x-6,12),'#def7ff');
 box(g,x-49,159,99,17,metal(g,x-49,99));
 g.save();g.translate(x,168);g.rotate(lit?0:1.56);box(g,-32,-7,64,14,'#547ab2',4,'#c8ebff');g.restore();
 const body=[x-34,249,x-34,296,x-123,398,x-114,418,x+114,418,x+123,398,x+34,296,x+34,249];
 path(g,body,glass(g,x-123,246),'#d7f7ff',2);g.save();g.clip();
 const v=375-24*progress;
 const ink=demo?mix('#ed42a4','#8aadc0',ease(p,s.live?.53:.87,s.live?.69:.97)*(s.live&&s.step!==2?0:1)):'#88b0be';
 box(g,x-120,v,240,421-v,ink+'c3');
 oval(g,x,v,89,8,ink+'de','#c0e4ef');
 if(carbonate)foam(g,x,405,120,405-v,p);
 if(!lit){
   const t=frame%1;
   oval(g,x,v,3+t*54,1+5*t,null,'#ffffff98',1.4);
   g.save();g.globalAlpha*=sin(Math.PI*t)*.6;glow(g,x+19*sin(p*31),v+17,29,'#bfe2f3b8');g.restore()
 }
 g.restore();oval(g,x,249,37,7,'#c1e0ef1f','#cef2fb',3);
 line(g,[x-24,258,x-24,302,x-97,391],'#ffffff8b',4);
 if(!lit)drop(g,x,215+(v-217)*phase*phase,6);
 const acid=hydrochloric||carbonate?'HCl':'H₂SO₄';
 const base=carbonate?'Na₂CO₃':calcium?'Ca(OH)₂':'NaOH';
 label(g,acid,610,66,35,mint);label(g,'المحلول القياسي',612,109,23);
 pointer(g,x+25,y,331,y);
 if(final){
   label(g,'ΔV = '+(lit?final:(final*progress).toFixed(1))+' mL',610,195,32,peach);
   label(g,calcium?'20 mL   Ca(OH)₂':'40 mL   NaOH',610,341,30);
 }else{
   label(g,carbonate||calcium?'2 : 1':'1 : 1',611,187,36,peach);
   label(g,'نسبة مولات الحمض إلى القاعدة',610,229,22);
   label(g,base,610,342,32);
 }
 pointer(g,346,384,404,371);
 label(g,demo?(lit?'اختفاء اللون الوردي':'فينولفثالين'):carbonate?'تصاعد CO₂':'معايرة حمض وقاعدة',610,394,24,mint)
}
function gravimetric(g,p,z,math=true){
 bench(g,368);
 balance(g,p,z,238);
 const a=ease(p,.4,.74);
 label(g,'BaSO₄',625,98,36,mint);label(g,'كتلة الراسب الجاف',625,151,25,white);
 if(math){
  g.save();g.globalAlpha*=a;
  label(g,'4.66 g ÷ 233 g/mol',623,259,30,peach);
  label(g,'n = 0.02 mol',623,316,32,white);g.restore();
 }else label(g,'بعد فصل الراسب وتجفيفه',627,275,26,peach)
}
function hydrate(g,s,p){
 const book=matches(s,/2\.6903|2\.2923|0\.3980|14\.7939/);
 const values=book?['2.6903','2.2923','0.3980']:['2.44','2.08','0.36'];
 bench(g,368);balance(g,p,values[0]+' g',216,365);balance(g,p,values[1]+' g',667,365);
 arrows(g,395,170,p);
 label(g,'BaCl₂·2H₂O',216,412,25,white);
 label(g,'BaCl₂',667,412,25,white);
 label(g,'Δm = '+values[2]+' g',440,451,25,mint);
}
function plan(g,s,p){
 if(s.eqIndex===0){
   const a=ease(p,.1,.76);
   glow(g,446,231,124,'#45ebfe8c');bead(g,446,231,72,'#8dacc3');
   label(g,a<1?'Al³⁺':'Al',446,231,31);
   for(let k=0;k<3;k++){
    const angle=2.09*k+.44+p*.68;const r=185-142*a;
    if(a<1){
      const x=446+1.64*r*cos(angle),y=231+r*sin(angle);
      bead(g,x,y,19,'#3ccbcf');label(g,'e⁻',x,y,20,'#05202b')
    }
   }
   label(g,'اكتساب ثلاثة إلكترونات',440,448,24,mint);return
 }
 if(matches(s,/CO2|STP|22\.4|6\.02|الكثافة/)){
   const u=sin(p*5)*.42;
   for(let j=0;j<3;j++){
    const x=440+114*(j-1)*cos(u),y=174+114*(j-1)*sin(u);
    bead(g,x,y,55,j===1?'#4b566a':'#dc5848');
    label(g,j===1?'C':'O',x,y,30);
   }
   label(g,'4.4 g   CO₂',440,308,31,peach);label(g,'0.1 mol    →    2.24 L   (STP)',440,394,30,mint);return
 }
 if(s.step===0)return test(g,p,{solid:white,name:'BaCl₂',mark:'تكوّن راسب أبيض'});
 if(s.step===1)return gravimetric(g,p,'4.66 g',false);
 gravimetric(g,p,'4.66 g')
}
function indicators(g,p,t){
 const [d,a,b,n]=/ميثيل/.test(t)?['ميثيل برتقالي','#cf2a22','#f8dc43','#ed8d2c']:
  /عباد/.test(t)?['عباد الشمس','#ea5550','#446eec','#9254bb']:
  /بروموثيمول/.test(t)?['أزرق بروموثيمول','#e8d336','#358deb','#9ae489']:
   ['فينولفثالين',clear,'#df4899',clear];
 compare(g,p,[{title:'حمضي',to:a},{title:'متعادل',to:n},{title:'قاعدي',to:b}]);label(g,d,440,448,25,mint)
}
function dispatch(g,s,p){
 const d=s.step||0,n=s.eqIndex;
 if(s.key==='2-1')return plan(g,s,p);
 if(s.key==='2-2'){
   if(n!=null)return diluted(g,p,n);
   for(const [pattern,ix] of [[/الثيو|ثيو|Na2S2O3/,14],[/النيتريت|نتريت|NaNO2/,18],[/الكبريتيد|H2S/,11],[/الكبريتيت|SO2/,8],[/اليود/,15]])if(matches(s,pattern))return diluted(g,p,ix);
   if(d===0)return compare(g,p,[{title:'CO₃²⁻',foot:'CO₂',bubbles:true},{title:'HCO₃⁻',foot:'CO₂',bubbles:true}]);
   if(d===1)return diluted(g,p,5);
   return diluted(g,p,6)
 }
 if(s.key==='2-3'){
   if(n!=null)return halides(g,p,n);
   if(matches(s,/الحلقة|النترات|FeSO4/))return halides(g,p,13);
   if(matches(s,/البروم|Br2/)&&!matches(s,/الفضة/))return halides(g,p,4);
   if(matches(s,/يود|I2/)&&!matches(s,/الفضة/))return halides(g,p,7);
   if(d===2)return halides(g,p,13);
   return compare(g,p,ag.map((c,i)=>({solid:c,title:silver[i],foot:d===0?halo[i]:['يذوب','يذوب ببطء','يبقى'][i],dissolve:d===1&&i!==2,present:d===1,slow:i===1})))
 }
 if(s.key==='2-4'){
   if(n!=null)return barium(g,p,n);
   if(matches(s,/الرصاص|PbSO4/))return barium(g,p,3);
   if(d===2||matches(s,/الفضة/))return compare(g,p,[{title:'Ag₃PO₄',foot:'يذوب في النشادر',solid:yellow,dissolve:true},{title:'AgI',foot:'يبقى في النشادر',solid:yellow,present:true}]);
   return compare(g,p,[{title:'Ba₃(PO₄)₂',foot:d?'يذوب في الحمض':'راسب أبيض',solid:white,dissolve:d===1},{title:'BaSO₄',foot:d?'يبقى في الحمض':'راسب أبيض',solid:white,present:d===1}])
 }
 if(s.key==='2-5'){
   if(n!=null)return cation(g,p,n);
   if(matches(s,/النحاس|CuS/))return cation(g,p,0);
   if(matches(s,/الكالسيوم|CaCO3/))return cation(g,p,8);
   const z={title:'Fe(OH)₃',foot:'بني محمر',solid:red,gel:true,present:d===2};
   if(d===0||matches(s,/الثنائي|Fe\(OH\)2/))return compare(g,p,[{title:'Fe(OH)₂',foot:'أبيض مخضر',solid:green,gel:true},{...z,present:false}]);
   return compare(g,p,[{title:'Al(OH)₃',foot:d===1?'أبيض جيلاتيني':'يختفي في وفرة القلوي',solid:white,gel:true,dissolve:d===2},z])
 }
 if(s.key==='2-6'){
   if(!s.reaction&&matches(s,/ميثيل|الفينول|عباد|بروموثيمول/))return indicators(g,p,s.text);
   return titrate(g,s,p)
 }
 if(n===1||matches(s,/تبلر|متهدرت|التطاير|2\.69/))return hydrate(g,s,p);
 if(n===0||d===0)return test(g,p,{solid:white,name:'BaSO₄',mark:'راسب أبيض قليل الذوبان'});
 if(d===1||matches(s,/يرشح|ورق/))return filter(g,p);
 gravimetric(g,p,'4.66 g')
}
export function draw(g,s,p){
 g.save();g.lineCap='round';g.lineJoin='round';
 try{dispatch(g,s,p)}finally{g.restore()}
}
