import {pi,tau,sin,cos,lerp,mix,ramp,cold,warm,pale,lilac,label,note,tag,oval,fade,lens,line,bond,model,atom,spot,turn,arcPos,aromatic,strokeReveal} from './organicInk.js';
import {test,ferment,condenser} from './organicGlass.js';
import {addition,dehydrate} from './organicHydro.js';

function benzene(g,p,k){
  const t=ramp(p);
  if(k===0){
    const at=aromatic(g,417,222,121,p,{0:'H',1:'H',2:'H',3:'H',4:'H',5:'H'},{rr:22,atoms:true,stretch:1.46});
    for(const i of [0,1,2,3,4,5])lens(g,...at(i,.69),48,lilac,.26+.18*sin(tau*p));
    tag(g,'C₆H₆',148,83);note(g,'ستة إلكترونات مشتركة في الحلقة');
  }else if(k===1){
    const pts=Array.from({length:6},(_,i)=>{
      const q=arcPos(i,438,218,126),pair=arcPos(i>>1,438,218,110,3,-pi/3);
      return mix([pair[0]+(q[0]-438)*.69,pair[1]+(q[1]-218)*.53],q,t);
    });
    for(let i=0;i<6;i+=2){
      bond(g,pts[i],pts[i+1],t<.43?3:1);
      fade(g,ramp(t,.42,.94),()=>bond(g,pts[i+1],pts[(i+2)%6],1,true));
    }
    fade(g,ramp(t,.58,.96),()=>oval(g,438,218,71,71,null,lilac,8));
    pts.forEach(pos=>atom(g,'CH',pos,25));
    note(g,'3 C₂H₂   →   C₆H₆');
  }else{
    const x=269,y=239,r=112,spin=pi/2;
    const from=[x+r+125,y],to=[672,227],start=k===2?'COONa':'OH';
    fade(g,1-ramp(t,.06,.32),()=>bond(g,[x+r,y],from));
    aromatic(g,x,y,r,p,{},{spin});
    fade(g,1-ramp(t,.34,.64),()=>atom(g,start,mix(from,to,t)));
    fade(g,ramp(t,.65,.94),()=>{
      const pos=mix([462,137],[x+r+100,y],t);
      bond(g,[x+r,y],pos,1,true);atom(g,'H',pos,23);
      atom(g,k===2?'Na₂CO₃':'ZnO',to);
    });
    tag(g,k===2?'C₆H₅COONa':'C₆H₅OH',272,61);note(g,k===2?'كربون الفرع ينتقل إلى الكربونات':'يُنزع الأكسجين ويبقى الهيكل الأروماتي');
  }
}
function positions(g,p,k,director){
  const r=119,x=325,y=237,t=ramp(p);
  const meta=director==='NO₂',ix=k+1;
  const active=director?(meta?[2,4]:[1,3,5]):ix===3?[3]:[ix,6-ix];
  const at=aromatic(g,x,y,r,p,{0:director||'CH₃'},{numbers:true,rr:22,stretch:1.64,focus:[0,...active]});
  if(!director){
    const q=mix([714,198],at(ix,1.68),t);
    fade(g,ramp(t,.4,.96),()=>bond(g,at(ix,1.19),q,1,true));
    atom(g,'Cl',q,26);
    tag(g,['أرثو','ميتا','بارا'][k],677,90);
    label(g,['1,2  /  1,6','1,3  /  1,5','1,4'][k],678,339,cold,31);
    if(ix<3)note(g,'الموضعان المضيئان متناظران',651,411,cold,366);
  }else{
    active.forEach((i,j)=>fade(g,ramp(p,j*.21,j*.21+.37),()=>{
      const a=at(i,1.72),b=at(i,1.29);
      line(g,[a,b],warm,4);oval(g,...b,6,6,pale);
    }));
    tag(g,director,675,124);note(g,meta?'توجيه إلى ميتا':'توجيه إلى أرثو وبارا',671,222,cold,358);
    label(g,meta?'3 , 5':'2 , 4 , 6',676,313,pale,32);
  }
}
function ringReaction(g,p,k){
  const x=331,y=232,r=111,t=ramp(p);
  if(k===1||k===2) {
    const sub=k===1?'Cl':'H';
    const at=aromatic(g,x,y,r,p,{},{aroma:1-t,rr:19});
    for(let i=0;i<6;i++){
      const q=at(i,1.53),u=arcPos(i,x,y,177,6,-pi/2+.31);
      const v=mix(arcPos(i,x,y,203,6,-pi/2-.46),arcPos(i,x,y,177,6,-pi/2-.31),t);
      const hydrogen=mix(q,u,t);
      bond(g,at(i),hydrogen,1,false,6);atom(g,'H',hydrogen,18);
      fade(g,t,()=>{bond(g,at(i),v,1,true,6);atom(g,sub,v,22)});
    }
    label(g,k===1?'3 Cl₂':'3 H₂',689,108,warm,29);
    label(g,k===1?'UV':'Ni',689,180,cold,25);
    fade(g,t,()=>label(g,k===1?'C₆H₆Cl₆':'C₆H₁₂',690,305,pale,32));
    note(g,'إضافة • بقاء الهيدروجين وزوال الأروماتية',448,450);
  } else {
    const group=['Cl','','','CH₃','NO₂','SO₃H','SO₃Na'][k];
    const v=[x+r,y],a=[x+r+113,y],b=mix(a,[724,302],t);
    const q=mix([685,123],a,t);
    fade(g,1-ramp(t,.05,.4),()=>bond(g,v,b));
    fade(g,ramp(t,.45,.85),()=>bond(g,v,q,1,true));
    aromatic(g,x,y,r,p,{},{spin:pi/2,rr:20});
    atom(g,group,q);atom(g,k===6?'SO₃H':'H',b,24);
    if(k===0||k===3){
      fade(g,1-ramp(t,.04,.3),()=>bond(g,[q[0]+28,q[1]],[796,123]));
      const dest=mix([796,123],[799,302],t);
      fade(g,ramp(t,.55,.91),()=>bond(g,[b[0]+24,b[1]],dest));atom(g,'Cl',dest,25);
    }
    tag(g,['FeCl₃','','','AlCl₃','NO₂','SO₃H','NaOH'][k],239,54);
    note(g,k===6?'تعادل مجموعة حمض السلفونيك':'إحلال • بقاء الأروماتية');
  }
}
function alcohol(g,p,k) {
  const pts=[['C',0,0],['OH',0,-149],['CH₃',-155,65,30],[k>=1?'CH₃':'H',155,65,30],[k===2?'CH₃':'H',0,138,-101]];
  turn(g,407,220,pts,[[0,1],[0,2,1,true],[0,3,1,k>=1],[0,4,1,k===2]],p,1,.45,.21,32,[0]);
  tag(g,['أولي','ثانوي','ثالثي'][k],698,111);
  for(let i=0;i<=k;i++)fade(g,ramp(p,i*.24,i*.24+.3),()=>atom(g,'C',[667+i*64,211],24));
  note(g,'جيران كربون الهيدروكسيل من ذرات الكربون');
}
function substitution(g,p,ethyl=false) {
  const t=ramp(p),a=[426,261],b=mix([426,126],[713,151],t);
  const q=mix([169,139],[426,126],t);
  model(g,[['CH₃',243,322],[ethyl?'CH₂':'CH',...a],...ethyl?[]:[['CH₃',609,322]]],ethyl?[[0,1]]:[[0,1],[1,2]]);
  fade(g,1-ramp(t,.06,.36),()=>bond(g,[a[0],a[1]-25],b));
  fade(g,ramp(t,.41,.83),()=>bond(g,[a[0],a[1]-26],q,1,true));
  atom(g,ethyl?'Cl':'Br',b);atom(g,'OH',q);
  label(g,'KOH',156,62,cold,26);
  tag(g,'وسط مائي ساخن',654,61,325);
  note(g,ethyl?'إيثانول':'بروبانول عند الكربون الثاني');
}
export function hbond(g,p,acid=false) {
  const t=ramp(p);
  for(const sign of [-1,1]){
    const x=440+sign*(235-51*t),y=227;
    const o=[x-sign*79,y+sign*81],h=[x-sign*155,y+sign*81];
    const c=[x,y],r=[x+sign*129,y];
    if(acid){
      const a=[x-sign*79,y-sign*81];
      bond(g,c,a,2);bond(g,c,r);atom(g,'CH₃',r);atom(g,'O',a);
      const otherO=[880-a[0],454-a[1]];
      const start=[h[0]-sign*19,h[1]],end=[otherO[0]+sign*32,h[1]];
      line(g,[start,mix(start,end,t)],cold,4,[5,9]);
    }else{
      const a=[x,y+sign*49],b=[x-sign*61,y-sign*34],u=[x+sign*91,y+sign*86];
      bond(g,u,a);bond(g,a,b);atom(g,'CH₃',u);atom(g,'CH₂',a);
      const hh=sign===-1?[b[0]+69,b[1]-33]:[b[0]+59,b[1]-47];
      bond(g,b,hh);atom(g,'O',b);atom(g,'H',hh,19);
      if(sign===-1){
        const target=mix(hh,[880-b[0],454-b[1]],.86);
        const start=mix(hh,target,19/Math.hypot(hh[0]-target[0],hh[1]-target[1]));
        line(g,[start,mix(start,target,t)],cold,4,[5,8]);
      }
      continue;
    }
    bond(g,c,o);bond(g,o,h);
    atom(g,'C',c);atom(g,'O',o);atom(g,'H',h,18);
  }
  label(g,'O–H ··· O',440,62,cold,26);
  note(g,acid?'تجمّع ثنائي • رابطتان هيدروجينيتان':'التجاذب بين جزيئي الكحول');
}
function sodium(g,p,phenol=false) {
  const t=ramp(p);
  for(const i of [0,1]){
    const y=126+i*205,x=301;
    if(phenol)aromatic(g,124,y,72,p,{},{spin:pi/2});
    bond(g,[phenol?196:158,y],[x,y]);
    if(!phenol)atom(g,'C₂H₅',[158,y]);
    const end=mix([x+102,y],[662,189+79*i],t);
    const na=mix([652,y+(i===0?-35:35)],[406,y],t);
    na[1]+=(i===0?-1:1)*30*sin(pi*t);
    fade(g,1-ramp(t,.04,.34),()=>bond(g,[x,y],end));
    fade(g,t,()=>line(g,[[x+39,y],[na[0]-34,na[1]]],lilac,3,[4,7]));
    atom(g,t>.5?'O⁻':'O',[x,y]);atom(g,t>.5?'Na⁺':'Na',na);
    if(i===0)fade(g,ramp(t,.5,.95),()=>bond(g,end,[end[0],454-end[1]]));
    atom(g,'H',end,24);
  }
  tag(g,'H₂',768,232);note(g,'إحلال الفلز محل هيدروجين الهيدروكسيل');
}
function oxidation(g,p,k) {
  if(k===0)return condenser(g,p,true);
  if(k===1){
    test(g,p,214,'#ec7829','#26986d',{drop:'#ffa341',caption:'ثانوي • أكسدة'});
    test(g,p,661,'#ec7829','#ec7829',{drop:'#ffa341',caption:'ثالثي • ثبات اللون'});
    label(g,'K₂Cr₂O₇',440,122,warm,25);
    label(g,'وسط حمضي',440,181,pale,23);
    label(g,'C=O',344,286,cold,24);
    return;
  }
  dehydrate(g,k===2?(p<.5?p*2:p*2-1):p,k===3||k===2&&p<.5);
}
function polyol(g,p,k) {
  if(k<2){
    const count=k+2,pts=[],edges=[],glows=[];
    for(let j=0;j<count;j++){
      const x=174*(j-(count-1)/2), y=(j%2?1:-1)*31;
      pts.push([j===1&&count===3?'CH':'CH₂',x,y],[ 'OH',x,4.34*y,24*(j%2)]);
      edges.push([j*2,j*2+1,1,true]);if(j>0)edges.push([j*2-2,j*2]);glows.push(j*2+1);
    }
    turn(g,440,213,pts,edges,p,1,.39,.23,32,glows);
    note(g,k===0?'HOCH₂–CH₂OH':'HOCH₂–CH(OH)–CH₂OH');
    return;
  }
  for(const i of [0,1]){
    const x=245+i*391,rate=i?.84:1.7,progress=(p*rate)%1,yy=105+213*progress**(i?1.18:1.8);
    line(g,[[x-13,63],[x-13,112],[x+13,112],[x+13,63]],'#c1eeff',3);
    line(g,[[x,39],[x,102]],'#91d5ea',22);
    const y=yy+15,r=13;
    if(i)fade(g,1-ramp(progress,.37,.67),()=>line(g,[[x,113],[x,yy]],'#72badb',8));
    oval(g,x,y,r,r*(i?1.77:1.16),'#75b8d2','#cffaff',2);
    oval(g,x-5,y-7,3,6,pale);
    oval(g,x,370,95,15,'#285576','#c8eaff',2);
    fade(g,ramp(progress,.76,1),()=>oval(g,x,370,68*progress,9,null,cold,2));
    note(g,i?'جليسرول':'إيثيلين جليكول',x,426);
  }
  tag(g,'مقارنة نوعية للزوجة',440,53,278);
}
function phenol(g,p,k) {
  if(k===0){
    aromatic(g,222,244,109,p,{0:'OH'},{stretch:1.72,focus:[0]});
    aromatic(g,650,266,93,p,{},{focus:[0]});
    const pos=[739+12*sin(tau*p),48];
    bond(g,[650,156],[650,102],1,true);bond(g,[650,102],pos);atom(g,'CH₂',[650,102]);atom(g,'OH',pos,23);
    note(g,'فينول',222,416);note(g,'كحول بنزيلي',650,416);
    return;
  }
  const t=ramp(p);
  const center=[292,161],hydrogen=mix([384,161],[666,162],t),base=[749,161];
  aromatic(g,125,161,76,p,{},{spin:pi/2});bond(g,[201,161],center);
  fade(g,1-ramp(t,.06,.41),()=>bond(g,center,hydrogen));
  fade(g,ramp(t,.51,.9),()=>bond(g,hydrogen,base));
  atom(g,t>.5?'O⁻':'O',center);atom(g,'H',hydrogen,21);atom(g,t>.5?'OH':'OH⁻',base);
  const ion=mix([739,287],[384,161],t);
  ion[1]+=35*sin(pi*t);atom(g,'Na⁺',ion);
  tag(g,'C₆H₅OH  +  NaOH',440,47);
  if(k===2){
    model(g,[['C₂H₅',126,327],['O',273,327],['H',362,327]],[[0,1],[1,2]]);
    label(g,'NaOH',503,327,pale,25);label(g,'لا يحدث تعادل',685,327,warm,23);
  }else{
    label(g,'C₆H₅ONa',246,332,cold,28);label(g,'H₂O',676,334,cold,28);
  }
  note(g,'سلوك الفينول مع هيدروكسيد الصوديوم');
}
function phenolTest(g,p,k){
  if(k===2){
    const nodes=[[440,203],[184,105],[695,105],[440,373]],r=49;
    const bridges=[[0,1,5,2],[0,2,1,4],[0,3,3,0]];
    bridges.forEach(([i,j,a,b],z)=>{
      const f=ramp(p,z*.19,z*.19+.5),q=arcPos(a,...nodes[i],r),d=arcPos(b,...nodes[j],r);
      const m=mix(q,d,.5);
      fade(g,f,()=>{bond(g,q,m,1,true);bond(g,m,d,1,true);atom(g,'CH₂',m,22)});
    });
    nodes.forEach(([x,y],j)=>aromatic(g,x,y,r,p,{[j===3?1:j===1?1:j===2?5:0]:'OH'},{rr:7,stretch:2.2}));
    label(g,'H₂O',149,332,cold,26);label(g,'H₂O',722,332,cold,26);note(g,'جزء من الشبكة',730,414,cold,218);
    return;
  }
  const b=k===1;
  test(g,p,185,b?'#ad5124':'#4a879e',b?'#e1e2c8':'#7337af',{drop:b?'#a9401d':'#e69832',solid:b,caption:b?'ماء البروم':'FeCl₃'});
  const x=588,y=220,r=100;
  const at=aromatic(g,x,y,r,p,{0:'OH'},{rr:19,stretch:1.65,numbers:b,focus:b?[1,3,5]:[0]});
  if(b)[1,3,5].forEach((i,j)=>fade(g,ramp(p,j*.18,.56+j*.18),()=>{
    const a=at(i,1.65);bond(g,at(i,1.21),a,1,true);atom(g,'Br',a,23);
  }));
  note(g,b?'راسب أبيض • المواقع ٢، ٤، ٦':'لون بنفسجي',x,433);
}
export function aryl(g,s,p,n,k) {
  switch(n){
    case 12:return benzene(g,p,k);
    case 13:return positions(g,p,k,s.live?null:/التوجيه|يوجه|التوجيه|يفضل/.test(s.text)?(/NO2/.test(s.text)?'NO₂':'OH'):null);
    case 14:return ringReaction(g,p,k);
    case 15:return alcohol(g,p,k);
    case 16:return k===0?ferment(g,p):k===1?addition(g,p,'hydrate'):substitution(g,p,!!s.equation);
    case 17:return k===0?hbond(g,p):sodium(g,p);
    case 18:return oxidation(g,p,k);
    case 19:return polyol(g,p,k);
    case 20:return k===3?sodium(g,p,true):phenol(g,p,k);
    case 21:return phenolTest(g,p,k);
  }
}
