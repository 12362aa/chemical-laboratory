import {pi,tau,sin,cos,lerp,mix,ramp,cold,warm,pale,lilac,label,note,tag,gradient,oval,fade,lens,line,bond,model,atom,spot,turn,arcPos,strokeReveal} from './organicInk.js';
import {train,test,combustion} from './organicGlass.js';

function wohler(g,p,k) {
  if(k===0) {
    test(g,p,204,'#30647e','#b8cddc',{solid:true,drop:'#a5dcfc',caption:'راسب أبيض'});
    const t=ramp(p);
    for(let i=0;i<4;i++){
      const a=lerp(422+266*(i%2),491+160*(i%2),t);
      const b=lerp(88+156*(i>>1),189+125*(i>>1),t);
      atom(g,'Ag⁺',[a,b],31);atom(g,'Cl⁻',[a+lerp(97,78,t),b+52],26);
    }
    tag(g,'AgCl',602,411);note(g,'تجمّع أيونات الراسب',609,40);
    return;
  }
  const t=k===1?ramp(p):1;
  const nodes=[
    ['C',429,218],['O',506,91],['N',352,345],['N',147,173],
    ['H',147,81],['H',59,173],['H',147,264],['H',236,173]
  ];
  const targets=[[440,222],[440,80],[576,293],[304,293],[216,241],[304,382],[576,382],[665,241]];
  const coords=nodes.map(([,x,y],i)=>{
    const q=mix([x,y],targets[i],t);
    if(i===7)q[1]-=51*sin(pi*t);
    if(i===6)q[1]+=52*sin(pi*t);
    return q;
  });
  if(k===1) {
    fade(g,1-ramp(t,.02,.34),()=>{
      bond(g,coords[0],coords[1]);bond(g,coords[0],coords[2],3);
      for(let j=4;j<8;j++)bond(g,coords[3],coords[j]);
      tag(g,'+',207,90);tag(g,'−',558,90);
    });
    fade(g,ramp(t,.52,.91),()=>{
      for(const [a,b,o] of [[0,1,2],[0,2],[0,3],[3,4],[3,5],[2,6],[2,7]])bond(g,coords[a],coords[b],o,true);
    });
    spot(g,coords[0],45,p);nodes.forEach(([s],i)=>atom(g,s,coords[i],i<4?32:21));
    label(g,'NH₄CNO',666,89,warm,26);
    note(g,'إعادة ترتيب • الذرات نفسها',440,448);
  } else {
    turn(g,440,221,nodes.map(([s],i)=>[s,targets[i][0]-440,targets[i][1]-226]),[[0,1,2],[0,2],[0,3],[3,4],[3,5],[2,6],[2,7]],p,.98,.59,.26,36,[0]);
    tag(g,'H₂NCONH₂',133,80,200);
    note(g,'C × 1      H × 4      N × 2      O × 1',440,448);
  }
}
function isomers(g,p,k) {
  if(k<2){
    const ether=k===1;
    const e=ether?'O':'C',f=ether?'C':'O';
    const nodes=[
      ['C',-143,0], [e,0,-67], [f,143,0],
      ['H',-219,-64,0],['H',-188,89,50],['H',-95,83,-69],
      ['H',219,-64], ['H',ether?188:40,ether?89:-148,58],
      ['H',ether?95:-50,ether?83:-148,-53]
    ];
    turn(g,440,235,nodes,[[0,1],[1,2],[0,3],[0,4],[0,5],[2,6],[ether?2:1,7],[ether?2:1,8]],p,1.16,.265,.18,31,[ether?1:2]);
    tag(g,'C₂H₆O',119,64);
    note(g,ether?'CH₃–O–CH₃':'CH₃–CH₂–OH');
    return;
  }
  const structures=[
    [[-119,0],[-60,-32],[0,0],[60,-32],[119,0]],
    [[-92,7],[-32,-26],[32,7],[92,-26],[-32,59]],
    [[-73,0],[0,0],[73,0],[0,-73],[0,73]]
  ];
  structures.forEach((pts,i)=>{
    const x=151+289*i;
    const edges=[[[0,1],[1,2],[2,3],[3,4]],[[0,1],[1,2],[2,3],[1,4]],[[0,1],[1,2],[1,3],[1,4]]][i];
    turn(g,x,226,pts.map(([a,b])=>['C',a,b]),edges,p,1,.42,.33,21);
    label(g,['بنتان','ميثيل بيوتان','ثنائي ميثيل بروبان'][i],x,350,pale,22,252);
    if(Math.floor(p*2.99)===i)line(g,[[x-104,377],[x+104,377]],warm,3);
  });
  tag(g,'C₅H₁₂',440,57);note(g,'هياكل الكربون فقط');
}
function naming(g,p,k) {
  if(k===2) {
    const t=ramp(p);
    const pts=[['CH₃',111,229],['CH₂',268,155],['CH₂',425,229],['CH₃',582,155]];
    bond(g,[111,229],[268,155]);bond(g,[268,155],[425,229]);bond(g,[425,229],[582,155]);
    for(const [s,x,y] of pts.slice(0,3))atom(g,s,[x,y]);
    if(t<.35)atom(g,'CH₃',[582,155]);
    fade(g,t,()=>{
      const pos=mix([764,341],[739,229],t);
      bond(g,[618,173],pos,1,true);if(t>=.35)atom(g,'CH₂',[582,155]);atom(g,'CH₃',pos);
    });
    tag(g,'C₄H₁₀    →    C₅H₁₂',440,62);
    note(g,'الفرق بين عضوين متتاليين   CH₂');
    return;
  }
  const pts=[[116,217],[276,156],[438,217],[596,156],[755,217],[276,317]];
  if(k===0){
    // Reorient the complete skeleton, then follow one connected five-carbon path.
    const phase=ramp(p,.02,.76),swing=.33*(1-phase),focus=ramp(p,.76,.94);
    const view=pts.map(([x,y])=>[440+(x-440)*cos(swing)-(y-218)*sin(swing),
      218+(y-218)*cos(swing)+(x-440)*sin(swing)]);
    const progress=4*ramp(p,.09,.81);
    for(let i=0;i<4;i++){
      const a=view[i],b=view[i+1],t=Math.min(1,Math.max(0,progress-i));
      bond(g,a,b);
      if(t>0){
        line(g,[a,mix(a,b,t)],'#ffbe5044',28);
        bond(g,a,mix(a,b,t),1,true,11);
      }
    }
    bond(g,view[1],view[5]);
    fade(g,focus,()=>bond(g,view[1],view[5],1,true,10));
    const segment=Math.min(3,Math.floor(progress));
    const current=mix(view[segment],view[segment+1],progress-segment);
    lens(g,...current,108,warm,.62*(1-focus));
    const symbols=['CH₃','CH','CH₂','CH₂','CH₃','CH₃'];
    view.forEach((pos,i)=>{
      const t=i===5?focus:ramp(progress,i-.26,i+.06);
      fade(g,t,()=>spot(g,pos,47,p,i===5?cold:warm));
      atom(g,symbols[i],pos,33);
    });
    tag(g,'السلسلة الأم',440,39);
    note(g,'خمس ذرات كربون متصلة • فرع واحد');
    return;
  }
  for(let i=0;i<4;i++){
    bond(g,pts[i],pts[i+1]);strokeReveal(g,pts[i],pts[i+1],ramp(p,i*.18,.18+i*.18));
  }
  bond(g,pts[1],pts[5],1,true);
  pts.forEach((pos,i)=>{
    atom(g,['CH₃','CH','CH₂','CH₂','CH₃','CH₃'][i],pos,33);
    if(k&&i<5)fade(g,ramp(p,.12*i,.12*i+.19),()=>label(g,String(i+1),pos[0],pos[1]-61,cold,27));
  });
  if(k)spot(g,pts[5],47,p);
  tag(g,k?'2–ميثيل بنتان':'السلسلة الأم',440,39);
  note(g,k?'الفرع عند الكربون الثاني':'خمس ذرات كربون متصلة • فرع واحد');
}
function carbon(g,p) {
  const t=ramp(p), a=[249,226],b=[450,226],u=mix(a,[179,136],t),v=mix(b,[593,280],t);
  fade(g,1-ramp(t,0,.45),()=>bond(g,a,b,1,true));
  fade(g,1-ramp(t,.08,.29),()=>{label(g,'CH₃',249,316,cold,24);label(g,'COONa',450,316,cold,24)});
  for(const q of [u,v]){
    spot(g,q,39,p);
  }
  fade(g,ramp(t,.40,.96),()=>{
    for(let i=0;i<4;i++){
      const q=arcPos(i,...u,92,4,pi/4);
      bond(g,u,q);atom(g,'H',q,20);
    }
    label(g,'Na₂CO₃',590,355,warm,26);
    label(g,'CH₄',179,291,warm,26);
    for(let i=0;i<3;i++){
      const q=arcPos(i,...v,78,3,-pi/2);
      line(g,[mix(v,q,.45),mix(v,q,.58)],pale,2,[3,4]);atom(g,'O',q,21);
    }
  });
  atom(g,'C',u,28);atom(g,'C',v,28);note(g,'تتبّع الكربون في نواتج التقطير الجاف');
}
function chlorination(g,p,k) {
  if(k===2) {
    const t=ramp(p,.25,.76);
    const pts=Array.from({length:8},(_,i)=>[120+i*91+(i<4?-57:57)*t,208+57*(i%2)+(i<4?-36:36)*t]);
    for(let i=0;i<7;i++){
      if(i===3)fade(g,1-ramp(p,.17,.45),()=>bond(g,pts[i],pts[i+1],1,true));
      else bond(g,pts[i],pts[i+1],i===4&&t>.5?2:1,i===4&&t>.5);
    }
    pts.forEach((pos,i)=>atom(g,'C',pos,28));
    tag(g,'C₈H₁₈',440,65);
    fade(g,t,()=>{note(g,'C₄H₁₀',214,381);note(g,'C₄H₈',659,381)});
    note(g,'تكسير • هياكل الكربون',440,444,warm);return;
  }
  const ix=k===0?0:Math.min(3,Math.floor(p*3)+1);
  const phase=k===0?p:p===1?1:(p*3)%1,t=ramp(phase,k===0 ? .12 : .21,.83);
  // A quarter-turn presents the next C–H bond to the same approaching pair.
  const angle=k===0?0:(ix-1+ramp(phase,0,.20))*pi/2;
  const core=[265,231],vertices=Array.from({length:4},(_,j)=>arcPos(j,...core,135,4,-angle));

  const source=[595,140],other=[707,140],destination=[597,269];
  const q=vertices[ix];
  for(let i=0;i<4;i++){
    const a=vertices[i];
    if(i!==ix){bond(g,core,a);atom(g,i<ix?'Cl':'H',a,26)}
  }
  const newcomer=mix(source,q,t),leaver=mix(q,destination,t);
  newcomer[1]-=45*sin(pi*t);leaver[1]+=54*sin(pi*t);
  fade(g,1-ramp(t,.03,.36),()=>{bond(g,core,leaver);bond(g,newcomer,[707,140+129*t])});
  const next=mix(other,[707,269],t);
  fade(g,ramp(t,.54,.96),()=>{bond(g,core,newcomer,1,true);bond(g,leaver,next)});
  atom(g,'H',leaver,24);atom(g,'Cl',next,28);atom(g,'Cl',newcomer,28);atom(g,'C',core,36);
  tag(g,'UV',788,55);
  label(g,t>.66?'HCl':'Cl₂',659,358,cold,25);
  note(g,['CH₄','CH₃Cl','CH₂Cl₂','CHCl₃','CCl₄'][ix+(t>.68?1:0)],266,438);
}
function ethene(g,p) {
  const points=[['C',-77,0],['C',77,0],['H',-144,-116],['H',-144,116],['H',144,-116],['H',144,116]];
  turn(g,407,227,points,[[0,1,2,true],[0,2],[0,3],[1,4],[1,5]],p,1.25,.63,.56,33);
  tag(g,'σ + π',701,221);note(g,'C₂H₄ • رابطة مزدوجة');
}
export function dehydrate(g,p,ether=false) {
  const t=ramp(p);
  const a=ether?'C₂H₅':'CH₂',b=ether?'O':'CH₂',c=ether?'C₂H₅':'OH';
  const left=[173,229],mid=[322,229],right=[493,229];
  const water=mix(ether?[592,229]:right,[680,111],t);
  const hydrogen=mix(ether?[322,122]:[173,122],[781,125],t);
  hydrogen[1]-=42*sin(pi*t);water[1]+=63*sin(pi*t);
  const dest=mix(right,[468,229],t);
  bond(g,left,mid,!ether&&t>.62?2:1,true);
  fade(g,1-ramp(t,.05,.33),()=>{
    bond(g,ether?mid:left,hydrogen);bond(g,ether?right:mid,water);
  });
  fade(g,ramp(t,.64,1),()=>{
    bond(g,water,hydrogen);if(ether)bond(g,mid,dest,1,true);
  });
  atom(g,a,left);atom(g,b,mid);
  if(ether)atom(g,c,dest);
  atom(g,'OH',water,32);atom(g,'H',hydrogen,22);
  tag(g,ether?'140 °C':'180 °C',121,50);
  fade(g,t,()=>{label(g,ether?'C₂H₅–O–C₂H₅':'CH₂=CH₂',303,334,warm,26);label(g,'H₂O',715,246,cold,26)});
  note(g,ether?'إيثر ثنائي الإيثيل • من جزيئين':'إيثين • من جزيء واحد');
}
// Compare the bond order before and after an addition while following both incoming groups.
export function addition(g,p,type='Br') {
  const asymmetric=type==='HBr', shade=type==='OH'||type==='Br',hydration=type==='hydrate';
  const x=shade?525:437,t=ramp(p,.18,.8);
  const a=[x-95,246],b=[x+95,246],u=mix([x-51,76],[x-172,110],t),v=mix([x+51,76],[x+172,110],t);
  if(shade){
    const purple=type==='OH';test(g,p,135,purple?'#873bb9':'#c33c29','#739bab',{caption:purple?'KMnO₄':'Br₂',drop:''});
  }
  bond(g,a,b,t>.42?1:2,t<.42);
  if(type==='Br'||type==='HBr'||type==='H')fade(g,1-ramp(t,.03,.35),()=>bond(g,u,v));
  fade(g,ramp(t,.42,.88),()=>{bond(g,a,u,1,true);bond(g,b,v,1,true)});
  if(asymmetric){bond(g,b,[x+214,308]);atom(g,'CH₃',[x+214,308])}
  atom(g,'CH₂',a);atom(g,asymmetric?'CH':'CH₂',b);
  atom(g,asymmetric||hydration||type==='H'?'H':type,u);
  atom(g,asymmetric?'Br':hydration?'OH':type,v);
  const formula=asymmetric?'CH₃–CHBr–CH₃':hydration?'CH₃–CH₂OH':type==='OH'?'HOCH₂–CH₂OH':type==='Br'?'BrCH₂–CH₂Br':'CH₃–CH₃';
  label(g,t>.72?formula:asymmetric?'CH₂=CH–CH₃':'CH₂=CH₂',x,374,warm,25);
  note(g,'تغيّر رتبة الرابطة بين ذرتي الكربون',x,436,cold,508);
}
function polymer(g,p,k) {
  const sub=['H','Cl','F','CH₃'][k], t=ramp(p);
  const units=[];
  for(let i=0;i<3;i++){
    const x=175+i*265+(1-i)*33*t,y=238+(1-i)*66*(1-t);
    const left=[x-59,y+18*t],right=[x+59,y-18*t];
    units.push([left,right]);
    bond(g,left,right,t>.4?1:2);
  }
  fade(g,ramp(t,.47,.94),()=>{
    bond(g,units[0][1],units[1][0],1,true);bond(g,units[1][1],units[2][0],1,true);
    bond(g,[64,238],units[0][0]);bond(g,units[2][1],[816,238]);
  });
  units.forEach(([left,right])=>{
    if(k===2){atom(g,'CF₂',left);atom(g,'CF₂',right)}
    else{
      const q=[right[0]+13,right[1]-95];
      bond(g,right,q);atom(g,'CH₂',left);atom(g,'CH',right);atom(g,sub,q,26);
    }
  });
  tag(g,['PE','PVC','PTFE','PP'][k],440,44);
  fade(g,t,()=>{for(const x of [334,546]){const dx=x<440?20:-20;line(g,[[x+dx,72],[x,72],[x,353],[x+dx,353]],cold,3)}label(g,'n',571,357,cold,24)});
  note(g,'الوحدة المتكررة • لا ينفصل ماء');
}
function triple(g,p,k) {
  const sub=k===1?'H':'Br',i=p<.5?0:1,t=ramp(2*p-i);
  const left=[339,219],right=[542,219],a=[200,219],b=[681,219];
  const count=i+(t>.4?1:0);
  bond(g,left,a);bond(g,right,b);atom(g,'H',a,22);atom(g,'H',b,22);
  bond(g,left,right,3-count,true);
  for(let j=0;j<=i;j++){
    const f=i===j?t:1,sign=j===0?-1:1;
    const u=mix([393,219+sign*163],[285,219+sign*117],f),v=mix([487,219+sign*163],[596,219+sign*117],f);
    fade(g,1-ramp(f,.07,.34),()=>bond(g,u,v));
    fade(g,ramp(f,.42,.87),()=>{bond(g,left,u,1,true);bond(g,right,v,1,true)});
    atom(g,sub,u,26);atom(g,sub,v,26);
  }
  atom(g,'C',left,32);atom(g,'C',right,32);
  tag(g,['σ + 2π','σ + π','σ'][count],113,81);
  note(g,(k===1?['C₂H₂','C₂H₄','C₂H₆']:['C₂H₂','C₂H₂Br₂','C₂H₂Br₄'])[count]);
}
function rings(g,p,k) {
  if(k<2){
    const n=3+k,r=141,x=239,y=235,angle=(n-2)*pi/n;
    const spin=-pi/2-.48*(1-ramp(p,.02,.47));
    const pts=Array.from({length:n},(_,i)=>arcPos(i,x,y,r,n,spin));
    const a=pts[0],b=[659,122],angle2=109.5*pi/180;
    const ref=ramp(p,.33,.63),length=178+40*(1-ref);
    const u=arcPos(0,...b,length,1,pi/2+angle2/2),v=arcPos(0,...b,length,1,pi/2-angle2/2);
    const sweep=(center,span,radius,t,color)=>{
      if(t<=0)return;
      const start=pi/2-span/2,end=start+span*t;
      g.beginPath();g.moveTo(...center);g.arc(...center,radius,start,end);g.closePath();
      g.fillStyle=color+'36';g.fill();
      g.beginPath();g.arc(...center,radius,start,end);g.lineWidth=5;g.strokeStyle=color;g.stroke();
      const pointer=arcPos(0,...center,radius,1,end);
      line(g,[center,pointer],color,3);oval(g,...pointer,5,5,pale);
    };
    // Trace a schematic ring without changing the angle at any vertex.
    pts.forEach((q,i)=>{
      const next=pts[(i+1)%n],f=ramp(p,.02+.36*i/n,.09+.36*(i+1)/n);
      line(g,[q,next],'#c6d4e466',3,[6,9]);
      if(f>0)bond(g,q,mix(q,next,f),1,i===0||i===n-1);
    });
    fade(g,.3+.7*ref,()=>{bond(g,b,u);bond(g,b,v)});
    sweep(a,angle,76,ramp(p,.46,.78),warm);
    sweep(b,angle2,86,ramp(p,.61,.93),cold);
    pts.forEach((q,i)=>{
      const f=ramp(p,.36*i/n,.08+.36*i/n);
      fade(g,.25+.75*f,()=>atom(g,'CH₂',q,30));
    });
    fade(g,.44+.56*ref,()=>{
      atom(g,'C',b);atom(g,'C',u);atom(g,'C',v);
    });
    fade(g,ramp(p,.62,.81),()=>tag(g,k?'90°':'60°',x,214));
    fade(g,ramp(p,.72,.86),()=>label(g,'109.5°',659,317,cold,29));
    note(g,'مقارنة تخطيطية لزاوية الروابط');
    return;
  }
  for(const n of [5,6]){
    const x=n===5?225:655;
    const pts=Array.from({length:n},(_,i)=>{
      const [a,b]=arcPos(i,0,0,151,n);
      return ['CH₂',a,b*.55,n===5?(i===0?73:0):i===0?72:i===3?-72:0];
    });
    turn(g,x,230,pts,pts.map((_,i)=>[i,(i+1)%n]),p,1,.38,.28,27);
    label(g,n===5?'C₅H₁₀':'C₆H₁₂',x,395,cold,25);
  }
  tag(g,'انثناء الحلقات الكبيرة',440,55);
}
export function hydro(g,s,p,n,k) {
  switch(n){
    case 1:return wohler(g,p,k);
    case 2:return isomers(g,p,k);
    case 3:return train(g,p,'elements',k);
    case 4:return naming(g,p,k);
    case 5:return k===0?carbon(g,p):k===1?train(g,p,'methane'):combustion(g,p);
    case 6:return chlorination(g,p,k);
    case 7:return k===0?ethene(g,p):k===1?dehydrate(g,p):train(g,p,'ethene');
    case 8:return addition(g,p,['Br','HBr','OH','H','hydrate'][k]);
    case 9:return polymer(g,p,k);
    case 10:return k===0?train(g,p,'ethyne'):triple(g,p,k);
    case 11:return rings(g,p,k);
  }
}
