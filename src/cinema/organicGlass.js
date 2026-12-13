import {pi,tau,sin,cos,lerp,mix,ramp,cold,warm,pale,orange,label,note,tag,gradient,oval,fade,lens,line,bond,model,atom,spot} from './organicInk.js';

function caustic(g,x,r) {
  return gradient(g,x-r,0,x+r,0,'#7bd9ef5e','#ffffff43','#78aac117','#97b5d104','#86c3ed03','#d6edff45','#9fcbea55');
}
function rim(g,x,y,w) {
  oval(g,x,y,w,Math.min(8,.14*w),'#c7ecff12','#cce8fa',2);
  oval(g,x,y,w-3,Math.min(6,.10*w),null,'#74aabb95',1);
}
function sheet(g,x,y,r,h,fill,p) {
  const water=gradient(g,x-r,y,x+r,y,fill+'a0',fill+'dd',fill+'fe',fill+'d0',fill+'80');
  g.fillStyle=water;g.fillRect(x-r,y,2*r,h);
  oval(g,x,y,r,6,fill+'ed','#d5fbfcce',1.2);
  oval(g,x-r*.27+2*sin(tau*p),y-1,r*.36,2,'#dcffffa0');
}
function nucleate(g,x,bottom,surface,p,n=12,amp=22) {
  for(let j=0;j<n;j++){
    const f=(j*.673+p*(2.5+j%3*.4))%1;
    const a=x+amp*.73*sin(82*j)+amp*.25*sin(18*f+j);
    const y=lerp(bottom,surface+5,f),r=3+(j%5)*.8+2*f;
    oval(g,a,y,r,r,'#cdeef330','#e1feffab',1.4);
    oval(g,a-r*.35,y-r*.42,r*.25,r*.18,'#f7ffff');
  }
}
export function tube(g,x,y,w,h,p,{base='#5891ab',color='#d9eaff',change=0,solid=0,gas=false,droplets='',powder='',fraction=.57}={}) {
  const r=w/2,top=y+h*(1-fraction),b=y+h;
  g.save();g.beginPath();g.roundRect(x-r,y,w,h,[0,0,r,r]);g.clip();
  sheet(g,x,top,r,h,base,p);
  if(change>0){
    fade(g,change,()=>sheet(g,x,top,r,h,color,p));
    for(let i=0;i<12;i++)fade(g,.46*sin(change*pi),()=>{
      const u=change*(.7+.25*sin(i)),d=(b-top)*u;
      const xx=x+r*.62*sin(11*change+i*1.7),yy=top+d*.9;
      lens(g,xx,yy,24+change*r*.45,color,.85);
    });
  }
  if(powder)for(let i=0;i<45;i++){
    const a=x+(r-7)*sin(i*175.5),v=b-r*.4-((i*7.43)%(r*1.1));
    oval(g,a,v,4+i%3,4+i%4,powder,'#b7cbdd70');
  }
  if(solid){
    for(let i=0;i<72;i++) {
      const f=ramp(solid,(i%13)*.036,.90+(i%4)*.03);
      const a=(r-8)*sin(i*175.5), d=r-Math.sqrt(r*r-a*a);
      const v=lerp(top+6+(i*14.5)%36,b-6-d-(i*13.2)%23,f);
      fade(g,f*4,()=>oval(g,x+a+3*sin(tau*p+i),v,2+i%5,3+i%4,'#fafafceb'));
    }
  }
  if(gas)nucleate(g,x,b-r*.68,top,p,17,r*.68);
  g.fillStyle=caustic(g,x,r);g.fillRect(x-r,y,w,h);
  line(g,[[x-r*.73,y+6],[x-r*.73,b-r*.91]],'#fcffff82',4);
  for(let i=0;i<8;i++)line(g,[[x+r*.58,y+17+i*h*.086],[x+r*(i%2?.76:.92),y+17+i*h*.086]],'#ecffffaf',1.3);
  g.restore();
  g.beginPath();g.moveTo(x-r,y);g.lineTo(x-r,b-r);g.arc(x,b-r,r,pi,0,true);g.lineTo(x+r,y);
  g.strokeStyle='#b3ddef';g.lineWidth=2.5;g.stroke();rim(g,x,y,r+3);
  if(droplets){
    const q=(p*4)%1;
    lens(g,x,top,26,droplets,.5*ramp(q,.77,1));
    oval(g,x,y-35+(top-y+35)*q*q,5,8,droplets,'#fbffff99');
    line(g,[[x,y-92],[x,y-42]],'#94bad6',10);
    line(g,[[x,y-95],[x,y-42]],droplets,6);
    g.fillStyle=gradient(g,x-18,0,x+18,0,'#bed8ec','#fff',droplets,'#6495b5');
    g.beginPath();g.roundRect(x-15,y-104,30,46,10);g.fill();
  }
}
function bench(g,p) {
  const grad=gradient(g,0,374,0,423,'#94a2a74f','#5c7e9347','#06182919');
  g.fillStyle=grad;g.fillRect(32,375,816,50);
  line(g,[[35,375],[845,375]],'#8bb2bf8c',2);
  oval(g,440,389,350+5*sin(tau*p),13,'#040d195a');
}
function erlen(g,x,b,r,h,p,color='#468797',bubbles=false,solid=false) {
  const top=b-h,neck=22,yy=b-h*.39;
  const shape=()=>{
    g.beginPath();g.moveTo(x-neck,top);g.lineTo(x-neck,top+h*.3);
    g.bezierCurveTo(x-neck,top+h*.40,x-r,b-33,x-r,b-15);
    g.quadraticCurveTo(x-r,b+6,x,b+6);g.quadraticCurveTo(x+r,b+6,x+r,b-15);
    g.bezierCurveTo(x+r,b-33,x+neck,top+h*.40,x+neck,top+h*.3);
    g.lineTo(x+neck,top);
  };
  g.save();shape();g.clip();
  if(color)sheet(g,x,yy,r,h,color,p);
  if(solid){
    for(let j=0;j<60;j++){
      const a=x+(r-12)*sin(j*16.3),y=b-(j*17.3)%33;
      oval(g,a,y,8,j%5+4,'#17202c','#707881');
      fade(g,solid,()=>oval(g,a,y,8,j%5+4,'#bd6841','#eb9b68'));
    }
  }
  if(bubbles)nucleate(g,x,b-14,yy,p,25,r*.46);
  g.fillStyle=caustic(g,x,r);g.fillRect(x-r,top,r*2,h+8);g.restore();
  shape();g.strokeStyle='#bde2f5';g.lineWidth=3;g.stroke();rim(g,x,top,neck+3);
  line(g,[[x-r*.78,b-25],[x-17,top+h*.33],[x-17,top+10]],'#fafbff65',4);
  for(let i=0;i<5;i++)line(g,[[x+r*.29+i*6,top+h*.52+i*13],[x+r*.44+i*6,top+h*.52+i*13]],'#fff8',2);
}
function pipe(g,points,p,fill=cold,alpha=1) {
  line(g,points,'#b6d6ed',14);
  line(g,points,'#344d60',10);
  line(g,points.map(([x,y])=>[x-2,y-2]),'#cee6f095',2);
  const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
  const length=lengths.reduce((a,b)=>a+b);
  fade(g,alpha,()=>{
    for(let i=0;i<8;i++){
      let d=((p*2+i*.125)%1)*length,j=0;
      while(j<lengths.length-1&&d>lengths[j])d-=lengths[j++];
      oval(g,...mix(points[j],points[j+1],d/lengths[j]),3.6,3.6,fill);
    }
  });
}
function cork(g,x,y) {
  g.fillStyle=gradient(g,x-24,0,x+24,0,'#35261f','#cb8658','#614131','#42291d');
  g.fillRect(x-23,y-6,46,18);oval(g,x,y-6,23,5,'#b0744c');
}
function flame(g,x,y,p,r=1) {
  g.save();g.translate(x,y);g.scale(r,r);
  lens(g,0,-54,88,'#62cffc',.33);lens(g,0,-55,43,'#77bdff',.6);
  for(const [w,h,fill] of [[29,105,'#2998ff'],[20,76,'#85f9ff'],[10,44,'#faffee']]){
    g.fillStyle=gradient(g,0,0,0,-h,fill,fill+'25');
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-w*2,-28,5*sin(tau*p*12),-h-7*cos(p*tau*13));
    g.quadraticCurveTo(w*2,-22,0,0);g.fill();
  }
  g.fillStyle=gradient(g,-22,0,22,0,'#557486','#e0eef9','#667f92','#243946');
  g.fillRect(-22,0,44,28);g.fillRect(-42,25,84,9);
  g.restore();
}
function collector(g,x,p,t) {
  const b=380,y=93,w=125,top=275,inside=106+175*t,r=w/2;
  g.fillStyle=caustic(g,x,143);g.fillRect(x-143,244,286,b-244);sheet(g,x,top,143,b-top,'#2d779c',p);
  g.save();g.beginPath();g.roundRect(x-r,y,w,235,[18,18,0,0]);g.clip();
  g.fillStyle='#112837';g.fillRect(x-r,y,w,235);sheet(g,x,inside,r,232,'#2d799f',p);
  g.fillStyle=caustic(g,x,r);g.fillRect(x-r,y,w,235);g.restore();
  line(g,[[x-r,328],[x-r,y+7],[x-r+8,y],[x+r-8,y],[x+r,y+7],[x+r,328]],'#c9edff',3);rim(g,x,328,r+3);
  line(g,[[x-143,244],[x-143,b],[x+143,b],[x+143,244]],'#c8ecffb3',3);
  for(let i=0;i<11;i++)line(g,[[x+r*.5,113+i*16],[x+r*(i%2?.74:.9),113+i*16]],'#e1fbffba',2);
  line(g,[[x-r*.81,y+12],[x-r*.81,302]],'#faffff91',5);
  nucleate(g,x,316,inside,p,9,16);
  return x;
}
export function train(g,p,mode,stage=2) {
  const metal=mode==='elements',acetylene=mode==='ethyne',methane=mode==='methane';
  const t=ramp(p,.02,.98);
  bench(g,p);
  const b=acetylene?371:292;
  erlen(g,138,b,101,b-133,p,metal||methane?null:acetylene?'#9dabad':'#b4854e',!metal&&!methane,metal?(stage===0?.01+t:.99):0);
  if(methane||acetylene)for(let i=0;i<35;i++)oval(g,138+79*sin(i*7),b-(i*7.2)%26,7,5,methane?'#ddd9ca':'#56667a','#dfedf6a0');
  if(!acetylene)flame(g,138,351,p,.9);
  cork(g,138,132);
  if(acetylene){
    line(g,[[127,70],[127,175]],'#e7f8ff',10);
    line(g,[[127,70],[127,175]],'#479bc2',6);
    oval(g,127,48,20,33,'#4599bb','#e9faff',2);
    oval(g,127,181+88*((p*6)%1)**2,4,7,'#dbeeff');
  } else if(!metal&&!methane){
    line(g,[[126,66],[126,250]],'#e9faff',9);
    line(g,[[126,94],[126,250]],'#ff6948',4);
    oval(g,126,250,6,10,'#ff6948');
  }
  if(methane){
    collector(g,646,p,t);
    pipe(g,[[140,154],[140,73],[474,73],[474,355],[646,355],[646,321]],p);
    tag(g,'CH₄',646,56);tag(g,'CH₃COONa',305,198);tag(g,'Na₂CO₃',350,304,220,cold);
    note(g,'الميثان قليل الذوبان • إزاحة الماء');
    return;
  }
  if(metal){
    tube(g,420,136,114,214,p,{base:'#183044',fraction:.1,powder:'#fff'});
    for(let i=0;i<45;i++){
      const x=420+38*sin(8.3*i),y=312-(i*9.8)%71;
      oval(g,x,y,9,7,'#edf4f7','#fcffff');
      fade(g,stage===0?0:stage===1?ramp(p,i*.008,.6+i*.008):1,()=>oval(g,x,y,9,7,'#278efc','#59bbff'));
    }
    const h=stage===2?t:0;
      g.fillStyle=gradient(g,363,133,477,133,'#38272a','#bd8158','#805037','#38272a');
      g.fillRect(363,131,114,17);oval(g,420,131,57,6,'#b6784e');
    tube(g,720,136,123,229,p,{base:'#56869f',color:'#e6eff9',change:h,solid:h,gas:stage===2});
    pipe(g,[[140,165],[140,77],[402,77],[402,283]],p);
    pipe(g,[[444,177],[444,77],[721,77],[721,316]],p,cold,stage===2?1:.08);
    tag(g,'CuO  →  Cu',138,39);tag(g,'CuSO₄',420,39);tag(g,'Ca(OH)₂',720,39);
    note(g,['نواتج الأكسدة','كشف الماء • اللون الأزرق','كشف ثاني أكسيد الكربون • الراسب الأبيض'][stage]);
    return;
  }
  erlen(g,372,372,84,232,p,acetylene?'#316da3':'#53859a',true);cork(g,372,140);
  pipe(g,[[151,168],[151,92],[361,92],[361,339]],p);
  collector(g,690,p,t);
  pipe(g,[[383,184],[383,70],[524,70],[524,354],[690,354],[690,318]],p);
  tag(g,acetylene?'CaC₂':'C₂H₅OH',220,40,140);
  tag(g,acetylene?'CuSO₄':'NaOH',364,42,145);
  tag(g,acetylene?'C₂H₂':'C₂H₄',687,47,180,cold);
  note(g,'توليد الغاز          •          تنقية          •          جمع فوق الماء');
}
export function test(g,p,x,base,color,options={}) {
  const {gas=false,solid=false,drop=base,caption='',compound=''}=options;
  const f=ramp(p,.16,.85);
  lens(g,x,302,150,color,.24*f);
  tube(g,x,144,124,235,p,{base,color,change:f,gas,droplets:drop,solid:solid?f:0});
  if(caption)note(g,caption,x,420,cold,322);
  if(compound)label(g,compound,x+128,96,warm,22,150);
}
export function combustion(g,p) {
  flame(g,217,342,p,1.96);lens(g,217,161,150,'#5194fd',.22);
  for(let i=0;i<24;i++){
    const t=(p*2+i*.704)%1;
    fade(g,sin(pi*t),()=>oval(g,217+64*sin(i+4*t),246-177*t,1+i%3,3+i%4,'#9fe4ff'));
  }
  tag(g,'CH₄ + 2O₂',217,428);
  const a=12*sin(tau*p);
  model(g,[['O',464,125+a],['C',592,125+a],['O',720,125+a]],[[0,1,2],[1,2,2]]);
  for(const x of [492,713]){
    const y=280-13*sin(tau*p+x);
    model(g,[['H',x-63,y+49],['O',x,y],['H',x+63,y+49]],[[0,1],[1,2]]);
  }
  note(g,'CO₂ + 2H₂O',597,428);
}
export function ferment(g,p) {
  bench(g,p);erlen(g,218,373,152,265,p,'#b68841',true);cork(g,218,108);
  pipe(g,[[218,144],[218,55],[405,55],[430,78],[430,168],[462,184],[485,162],[485,92],[525,92],[525,151]],p);
  for(let i=0;i<3;i++){
    const t=(p*2+i/3)%1;
    oval(g,526+11*sin(t*pi+i*31),166+49*t,6,6,'#d2faff65','#f9fffaac');
  }
  label(g,'CO₂',590,148,warm,27);
  tag(g,'C₆H₁₂O₆',217,433);
  model(g,[['CH₃',496,315],['CH₂',618,261+sin(tau*p)*7],['O',730,315],['H',798,248]],[[0,1],[1,2],[2,3]]);
  note(g,'الإيثانول',637,430);
}
export function gasTest(g,p,mg) {
  bench(g,p);
  erlen(g,210,373,125,232,p,'#7ea8b1',true);
  for(let i=0;i<11;i++){
    const r=(1-ramp(p)*.7)*(5+i%4);
    oval(g,210+82*sin(i*17),353+8*sin(i*3),r*1.4,r,mg?'#9ea9b1':'#f8eee2','#e1e9ffbd');
  }
  if(!mg){
    cork(g,210,141);pipe(g,[[210,158],[210,79],[626,79],[626,325]],p);
    const f=ramp(p,.21,.98);
    tube(g,625,140,143,232,p,{base:'#417e9e',color:'#eef5f4',change:f,gas:true,solid:f});
    label(g,'Ca(OH)₂',767,176,cold,25);
  }else{
    for(let i=0;i<4;i++){
      const x=472+260*(i%2),y=122+180*(i>>1)-45*p+11*sin(tau*p+i*9);
      fade(g,.34+.65*sin(pi*p),()=>model(g,[['H',x-37,y+14],['H',x+37,y-14]],[[0,1]],34));
    }
  }
  tag(g,mg?'CH₃COOH + Mg':'CH₃COOH + NaHCO₃',210,429);
  note(g,mg?'غاز الهيدروجين':'ثاني أكسيد الكربون • تعكّر',624,429);
}
export function condenser(g,p,compare=false) {
  bench(g,p);
  const x=compare?578:446;
  function flask(cx,distill) {
    const y=293,r=79;
    const tint=gradient(g,cx-104,y,cx+104,y,'#486477','#b4cccf','#516785');
    g.fillStyle=tint;g.fillRect(cx-111,371,222,14);
    line(g,[[cx-96,254],[cx-96,369],[cx+96,369],[cx+96,254]],'#cdedff',3);
    g.fillStyle='#58b9d844';g.fillRect(cx-94,269,188,99);
    nucleate(g,cx,361,270,p,15,99);
    oval(g,cx,y,r,r,caustic(g,cx,r),'#cbecff',3);
    g.save();g.beginPath();g.arc(cx,y,r-2,0,tau);g.clip();
    sheet(g,cx,y+6,r,83,compare?(p<.36?'#cc7834':'#2b806b'):'#debb6f',p);nucleate(g,cx,y+62,y+6,p,14,38);
    g.restore();
    for(const q of [-1,1])line(g,[[cx+17*q,222],[cx+17*q,194]],'#cbecff',3);
    if(!distill){
      g.fillStyle=caustic(g,cx,38);g.fillRect(cx-38,56,76,133);
      for(const q of [-1,1]) {
        line(g,[[cx+38*q,56],[cx+38*q,189]],'#bdeaff',2);
        line(g,[[cx+16*q,29],[cx+16*q,195]],'#d6f8ff',3);
        g.fillStyle='#32b7e443';g.fillRect(cx+(q===1?17:-37),56,20,132);
        for(let i=0;i<6;i++)oval(g,cx+q*27,182-118*((p*1.8+i/6)%1),3,3,cold);
      }
      line(g,[[cx-38,71],[cx-87,56]],'#76c5e8',11);line(g,[[cx+38,171],[cx+88,188]],'#76c5e8',11);
      rim(g,cx,54,38);rim(g,cx,189,38);rim(g,cx,29,16);
      for(let i=0;i<4;i++){
        const a=(p*4+i/4)%1;
        oval(g,cx+10,79+206*a*a,4,6,'#8ec7e8','#f1faff');
        fade(g,sin(pi*a),()=>oval(g,cx-7,284-185*a,4+2*a,10,'#fff5'));
      }
    }else{
      pipe(g,[[cx,208],[cx,62],[cx+211,185],[cx+211,228]],p);
      line(g,[[cx+42,86],[cx+171,161]],'#ccf4fd96',51);
      line(g,[[cx+42,86],[cx+171,161]],'#379ad179',46);
      tube(g,cx+211,213,70,154,p,{base:'#79aaba',fraction:.12+.46*p});
      oval(g,cx+211,240+32*((p*5)%1)**2,4,6,pale);
    }
  }
  flask(x,false);
  if(compare){
    flask(143,true);note(g,'تقطير • فصل الألدهيد',222,431,warm);note(g,'ارتجاع • استمرار الأكسدة',623,431);
  }else{
    label(g,'ماء التبريد',650,181,cold);label(g,'عودة المتكثف',233,141,pale);
    line(g,[[311,141],[421,141]],'#c5ecf3',2,[5,6]);
    note(g,'الأسترة • حمام مائي ومكثف رأسي');
  }
}
