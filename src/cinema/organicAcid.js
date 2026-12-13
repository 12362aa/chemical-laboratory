import {pi,tau,sin,cos,lerp,mix,ramp,cold,warm,pale,lilac,label,note,tag,oval,fade,lens,line,bond,model,atom,spot,turn,arcPos,aromatic,strokeReveal,sphere} from './organicInk.js';
import {gasTest,condenser} from './organicGlass.js';
import {hbond} from './organicAryl.js';

function acid(g,p,k){
  if(k===2) {
    const pts=[['C',-101,0],['C',101,0],['O',-175,-111],['O',175,111],['OH',-175,111],['OH',175,-111]];
    turn(g,440,229,pts,[[0,1],[0,2,2],[1,3,2],[0,4,1,true],[1,5,1,true]],p,1.18,.42,.35,28,[4,5]);
    tag(g,'HOOC–COOH',440,46);note(g,'حمض الأوكساليك');
    return;
  }
  const pts=k===1?[['C',655,244],['CH₂',487,305],['CH₂',320,244],['CH₃',153,305],['O',655,114],['OH',786,305]]:
    [['C',440,245],['R',238,319],['O',440,95],['O',612,319],['H',718,256]];
  if(k===0){
    model(g,pts,[[0,1],[0,2,2],[0,3],[3,4]],33,[],p);
    const cx=537,cy=229;
    g.beginPath();g.roundRect(365,41,407,339,50);g.strokeStyle=cold;g.lineWidth=3;
    g.setLineDash([1680*ramp(p),1680]);g.stroke();g.setLineDash([]);
    lens(g,cx,cy,146,warm,.09+.1*sin(pi*p));
    tag(g,'COOH',192,105);note(g,'الكربوكسيل • مجموعة وظيفية واحدة');
  }else{
    model(g,pts,[[0,1],[1,2],[2,3],[0,4,2,true],[0,5,1,true]],29,[0],p);
    for(let j=0;j<4;j++){
      const x=pts[j][1],y=pts[j][2]+64;
      fade(g,ramp(p,.18*j,.18*j+.28),()=>label(g,String(j+1),x,y,cold,25));
    }
    tag(g,'CH₃CH₂CH₂COOH',277,104);note(g,'حمض البيوتانويك • يبدأ العد من الكربوكسيل');
  }
}
function bio(g,p,k) {
  if(k===2){
    turn(g,430,240,[['NH₂',-255,-30],['CH₂',-83,61],['C',91,-30],['O',91,-152],['OH',243,61]],
      [[0,1,1,true],[1,2],[2,3,2],[2,4]],p,1.04,.44,.32,32,[1]);
    label(g,'α',343,389,warm,29);note(g,'الجلايسين • ألفا أمينو');
    return;
  }
  if(k===1){
    const x=223+8*sin(p*tau);
    aromatic(g,x,242,102,p,{0:'COOH',1:'COOH'},{stretch:1.75,focus:[0,1]});
    aromatic(g,880-x,242,102,p,{0:'COOH',1:'OH'},{stretch:1.75,focus:[0,1]});
    note(g,'الفثاليك',223,410);note(g,'السلسليك',657,410);
    return;
  }
  const t=ramp(p),u=[542,242];
  aromatic(g,267,242,136,p,{},{spin:pi/2});
  bond(g,[403,242],u,1,true);
  if(t<.49)atom(g,'CH₃',u);
  fade(g,ramp(t,.49,.78),()=>{
    const o=mix([753,66],[542,109],t),oh=mix([767,322],[684,319],t);
    bond(g,u,o,2);bond(g,u,oh);atom(g,'C',u);atom(g,'O',o);atom(g,'OH',oh);
  });
  tag(g,'C₆H₅CH₃',237,47);note(g,'C₆H₅COOH');
}
export function ester(g,p,isotope=false,formate=false,split=false) {
  const f=split?1-ramp(p):ramp(p);
  const c=[236,219],upper=[236,84],left=[98,285];
  const ao=mix([372,274],[572,100],f),bo=mix([576,301],[425,284],f);
  const h=mix([504,222],[656,143],f),alk=mix([745,223],[610,218],f);
  ao[1]-=80*sin(pi*f);h[1]-=30*sin(pi*f);
  bond(g,left,c);bond(g,c,upper,2);bond(g,bo,alk);
  fade(g,1-ramp(f,.08,.37),()=>{bond(g,c,ao,1,true);bond(g,bo,h)});
  fade(g,ramp(f,.48,.9),()=>{bond(g,c,bo,1,true);bond(g,ao,h)});
  atom(g,formate?'H':'CH₃',left);atom(g,'C',c);atom(g,'O',upper);
  atom(g,'OH',ao);atom(g,'H',h,20);spot(g,bo,45,p);
  atom(g,isotope?'¹⁸O':'O',bo);atom(g,formate?'CH₃':'C₂H₅',alk);
  label(g,formate?'HCOO':'CH₃COO',233,363,warm,28);label(g,formate?'CH₃':'C₂H₅',616,363,cold,28);
  fade(g,ramp(f,.72,1),()=>label(g,'H₂O',736,88,cold,26));
  note(g,isotope?'يتبع الوسم أكسجين الكحول':formate?'فورمات الميثيل':split?'أسيتات الإيثيل • جزآ الاسم':'أسيتات الإيثيل • تكوّن وصلة الإستر');
}
function hydrolysis(g,p,k,aromaticAcid) {
  const t=ramp(p),c=[276,233],o=[276,103],r=[109,311],x=[430,302];
  const bo=mix(x,[614,302],t),alk=mix([622,225],[774,225],t);
  const h=mix([524,96],[551,230],t),incoming=mix([430,96],x,t);
  incoming[0]-=45*sin(pi*t);
  bond(g,r,c);bond(g,c,o,2);bond(g,bo,alk);
  fade(g,1-ramp(t,.01,.36),()=>{bond(g,c,bo,1,true);bond(g,incoming,h)});
  fade(g,ramp(t,.47,.93),()=>{bond(g,bo,h);bond(g,c,incoming,1,true)});
  atom(g,aromaticAcid?'C₆H₅':'CH₃',r);atom(g,'C',c);atom(g,'O',o);
  atom(g,'H',h,20);atom(g,'O',bo);atom(g,'C₂H₅',alk);
  atom(g,k===2?'NH₂':k===1?'O⁻':'OH',incoming);
  if(k===1)atom(g,'Na⁺',mix([421,159],[424,374],t),27);
  tag(g,['H₂O  /  H⁺','NaOH','NH₃'][k],682,80);
  const parent=aromaticAcid?'C₆H₅':'CH₃';
  fade(g,t,()=>label(g,parent+['COOH','COONa','CONH₂'][k]+'    +    C₂H₅OH',437,437,cold,28));
}
function fats(g,p,k,water=false) {
  if(k===2){
    const t=ramp(p),x=437,y=232;
    sphere(g,[x,y],95+3*cos(p*tau),'#ffffc8','#cb8c3f','#633822');
    for(let i=0;i<16;i++){
      const a=i*tau/16+.06*sin(tau*p);
      const rad=lerp(183,138,t)+6*sin(i*17+p*tau);
      const at=(r,u=0)=>[x+r*cos(a)-u*sin(a),y+r*sin(a)+u*cos(a)];
      const points=[];
      for(let j=0;j<8;j++)points.push(at(rad-11*j,(j%2?1:-1)*3.8+2*sin(i*5+j+p*tau)));
      line(g,points,warm,4);sphere(g,at(rad),11,'#d7f8ff','#7ceff3','#245b77');
      label(g,'−',...at(rad),'#0c374a',20);
    }
    tag(g,'ماء',118,120,132,cold);tag(g,'دهن',437,232,110,pale);
    label(g,'رؤوس أيونية',734,182,cold,22);label(g,'ذيول عضوية',129,289,warm,22);
    note(g,'تجمّع رمزي حول قطرة دهنية',440,452);
    return;
  }
  const f=k===0?0:ramp(p);
  const ends=[];
  for(let i=0;i<3;i++){
    const y=94+i*134,x=302+132*f,sign=i===1?-1:1;
    const a=[103,y],b=[218,y],c=[x+36,y];
    if(i<2)bond(g,a,[103,y+134]);
    bond(g,a,b);fade(g,1-ramp(f,.1,.57),()=>bond(g,b,c,1,true));
    const v=[];
    for(let j=0;j<8;j++)v.push([c[0]+55+43*j,y+((j%2?23:-9)+6*sin(j+i+p*tau))*sign]);
    line(g,[c,...v],warm,6);
    atom(g,i===1?'CH':'CH₂',a);
    atom(g,f<.48?'O':'OH',b);spot(g,b,37,p+i*.23);
    atom(g,f<.48?'C':water?'HOOC':'NaOOC',c,27);
    fade(g,1-ramp(f,.12,.44),()=>{
      const u=[c[0],y-64];bond(g,[c[0],y-29],u,2);atom(g,'O',u,20);
    });
    ends.push(v.at(-1));
  }
  note(g,k===0?'جزيء واحد • ثلاث وصلات إستر':water?'جليسرول + ثلاثة أحماض دهنية':'جليسرول + ثلاثة أملاح أحماض دهنية');
}
function dacron(g,p) {
  const t=ramp(p);
  const x1=88+30*t,x2=880-x1,y=233;
  for(const x of [x1,x2])aromatic(g,x,y,56,p,{},{spin:pi/2,rr:9});
  for(const sign of [-1,1]){
    const c=[440+sign*(191+30*(1-t)),y];
    const ox=[440+sign*85,y+44];
    const carbonyl=[c[0],115];
    const chain=[440+sign*52,y+108];
    const inner=[440+sign*(322+30*(1-t)-56),y];
    const outside=[440+sign*(322+30*(1-t)+56),y];
    bond(g,inner,c);bond(g,c,carbonyl,2);
    bond(g,ox,chain);bond(g,outside,[440+sign*429,y]);
    fade(g,ramp(t,.2,.86),()=>bond(g,c,ox,1,true));
    atom(g,'C',c,23);atom(g,'O',carbonyl,24);atom(g,'O',ox,22);
    atom(g,'CH₂',chain,22);
  }
  bond(g,[424,341],[456,341]);
  fade(g,t,()=>label(g,'H₂O',440,162,cold,24));
  tag(g,'–CO–O–CH₂–CH₂–O–CO–',440,48,640);
  note(g,'جزء من سلسلة الداكرون • تكاثف');
}
function salicylic(g,p,k) {
  const t=ramp(p);
  const a=[381,64],b=[572,180];
  const at=aromatic(g,381,259,124,p,{},{focus:[k===1?0:1]});
  bond(g,at(0),a,1,k===1);bond(g,at(1),b,1,k===2);
  atom(g,k===1&&t>.54?'COOCH₃':'COOH',a);atom(g,k===2&&t>.54?'OCOCH₃':'OH',b);
  const focus=k===1?a:b;
  spot(g,focus,55,p);
  fade(g,1-ramp(t,.27,.53),()=>{
    const pos=mix([747,75],focus,t);
    atom(g,k===1?'CH₃OH':'CH₃COOH',pos,25);
  });
  fade(g,ramp(t,.59,.87),()=>label(g,'H₂O',735,117,cold,26));
  tag(g,k===1?'OH':'COOH',700,301);
  label(g,'المجموعة الباقية',700,355,pale,22);
  note(g,k===1?'ساليسيلات الميثيل':'الأسبرين',381,437);
}
export function acidScenes(g,s,p,n,k){
  switch(n){
    case 22:return acid(g,p,k);
    case 23:return k===2?hbond(g,p,true):gasTest(g,p,k===0);
    case 24:return bio(g,p,k);
    case 25:return k===2?condenser(g,p):ester(g,p,false,s.eqIndex===1,k===1);
    case 26:return hydrolysis(g,p,k,s.eqIndex>=3);
    case 27:return fats(g,p,k,s.eqIndex===0);
    case 28:return k===0?dacron(g,p):salicylic(g,s.eqIndex===3?1-p:p,k);
  }
}
