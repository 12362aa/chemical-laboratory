import {cameras,ar} from './films.js';

const superMap='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
const power=s=>s.replace(/[0-9+−-]/g,k=>superMap[k==='+'?10:/[-−]/.test(k)?11:Number(k)]);
export function formula(t){
  return t.replace(/\+\+/g,'+ + ').replace(/(O3|SO4|Cl2)\.(?=3H2O|NO|2H2O)/g,'$1·')
    .replace(/CnH2n([+−-]2)?/g,(_,tail)=>'CₙH₂ₙ'+(!tail?'':tail==='+2'?'₊₂':'₋₂'))
    .replace(/(\d?[spd])(\d+)\b/g,(_,orbital,n)=>orbital+power(n))
    .replace(/\^([−+-]?\d+[−+-]?|[−+-])/g,(_,x)=>power(x))
    .replace(/(?<![A-Za-z])([A-Z][a-z]?)(\d+)([+−-])(?=$|\s|]|[.،؛؟!+⇌→=)])/g,(_,el,n,op)=>el+power(n+op))
    .replace(/([A-Za-z)\]])(\d+)(?!\d)/g,(_,a,n)=>a+n.replace(/\d/g,k=>'₀₁₂₃₄₅₆₇₈₉'[k]))
    .replace(/([A-Za-z₀-₉)])([+−-])(?=$|\s|]|[.،؛؟!+⇌→=)])/g,(_,x,op)=>x+power(op));
}
export function isolate(t){
  return String(t).replace(/[0-9A-Za-zα≈√²³·()[\u2070-\u209F\]°%+−./=^–⇌→÷×-]+(?: +[0-9A-Za-zα≈√²³·()[\u2070-\u209F\]°%+−./=^–⇌→÷×-]+)*/gu,s=>/[\da-z]/i.test(s)?'\u2066'+formula(s)+'\u2069':s);
}
function font(c,size,bold=true){ c.font=(bold?'700 ':'400 ')+size+'px Tajawal, Tahoma, Arial'; }
function fill(c,col,x,y,w,h,r=0){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function label(c,text,size,x,y,color='#fff',width=1230,align='right',bold=true){
  c.textBaseline='middle';c.direction='rtl';c.textAlign=align;c.fillStyle=color;font(c,size,bold);
  c.fillText(text,x,y,width);
}
function wrap(c,text,w){
  const lines=[];let last='';
  for(const x of text.match(/\u2066[^\u2069]*\u2069[.،؟؛]?|[^\s\u2066]+/gu)??[]){
    let a=last?last+' '+x:x;
    if(last && c.measureText(a).width>w){lines.push(last);last=x;}
    else last=a;
  }
  if(last)lines.push(last);return lines;
}
function paragraph(c,text,x,y,w,h,size,col,center=false){
  text=isolate(text);
  let ls;
  const leading=/⁦[CONH]⁩.*⁦[CONH]⁩.*⁦[CONH]⁩/u.test(text)&&w>1000?1.78:1.34;
  for(;size>=15;size--){
    font(c,size);ls=wrap(c,text,w);
    if(ls.length*size*leading<=h)break;
  }
  ls.forEach((line,i)=>label(c,line,size,x,y+h/2+(i-(ls.length-1)/2)*size*leading+2,col,w,center?'center':'right'));
}

const themes=[
  ['#271920','#101d30','#bc6939','البنية والفلزات'],
  ['#122f3e','#0d162e','#2e8d95','القياس والكشف'],
  ['#1c1539','#122340','#985aca','حركة في اتجاهين'],
  ['#0a2942','#131c34','#256fc1','انتقال الشحنة'],
  ['#28162e','#121c38','#b85682','البناء والروابط']
];
function set(g,n,tint){
  const [a,b,d]=themes[n-1];
  let grad=g.createLinearGradient(0,0,1080,720);grad.addColorStop(0,a);grad.addColorStop(1,b);fill(g,grad,0,0,1280,720);
  grad=g.createRadialGradient(415,200,6,415,200,600);grad.addColorStop(0,d+'66');grad.addColorStop(1,d+'00');fill(g,grad,0,0,1280,720);
  g.save();g.strokeStyle=tint;g.lineWidth=1;g.globalAlpha=.075;
  for(let i=0;i<26;i++)for(let j=0;j<13;j++){
    let x=i*55,y=j*50+(i%2)*25;
    g.beginPath();
    if(n===1)g.rect(x,y,42,42);
    if(n===2){g.moveTo(x,y);g.lineTo(x+22,y);g.moveTo(x,y-5);g.lineTo(x,y+5)}
    if(n===3){g.moveTo(x,y);g.bezierCurveTo(x+20,y-22,x+35,y+22,x+55,y)}
    if(n===4){g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5)}
    if(n===5){for(let q=0;q<=6;q++)g.lineTo(x+29*Math.cos(q*Math.PI/3),y+29*Math.sin(q*Math.PI/3))}
    g.stroke();
  }
  g.restore();
}
function layer(){
  const c=document.createElement('canvas');c.width=1280;c.height=720;return c;
}
function drawLaw(g,t,y,h){
  const lines=[];
  let size=29;
  for(;size>=16;size--){
    lines.length=0;
    g.font='bold '+size+'px Arial,Tahoma';g.direction=/^[\u0600-\u06ff]/u.test(t)?'rtl':'ltr';
    let line='';
    for(const term of formula(t).split(' ')){
      if(line&&g.measureText(line+' '+term).width>311){lines.push(line);line=''}
      line+=(line?' ':'')+term;
    }
    if(line)lines.push(line);
    if(size*1.38*lines.length<h&&lines.every(l=>g.measureText(l).width<324))break;
  }
  g.fillStyle='#ffe2a1';g.textAlign='center';g.textBaseline='middle';
  lines.forEach((l,i)=>g.fillText(l,1088,y+(i-(lines.length-1)/2)*size*1.38,320));
}
function worksheet(g,s,p,tint){
  const solution=s.quiz&&p>=.5,steps=s.prior||[];
  const phrase=s.context||s.text;
  fill(g,'#0b102479',32,30,816,420,22);
  fill(g,tint+'31',52,52,8,376,4);
  label(g,solution?'راجع إجابتك':s.quiz?'وقت التفكير':s.example?'اقرأ السؤال':s.tag,25,808,81,tint,670);
  paragraph(g,phrase,803,98,688,130,32,'#fbfaff');
  const amount=s.quiz?p<.5?p*2:1:p;
  fill(g,'#ffffff15',98,245,704,4);
  fill(g,tint,802-704*amount,245,704*amount,4);
  if(solution)paragraph(g,s.answer,804,270,705,149,28,'#adf6cf');
  else if(s.quiz||s.example){
    const words=s.quiz?'أوقف العرض وصِغ إجابتك':'حدّد أولًا ما يطلبه السؤال';
    label(g,words,30,802,330,'#e0e2f4',640);
    const k=s.quiz?Math.ceil(s.d*(.5-p)):Math.ceil(s.d*(1-p));
    label(g,ar(k),38,154,335,tint,82,'center');
    g.strokeStyle=tint;g.lineWidth=5;g.beginPath();g.arc(154,330,45,-Math.PI/2,Math.PI*(1.5-amount*2),false);g.stroke();
  }else{
    const shown=Math.min(steps.length,2);
    for(let i=0;i<shown;i++){
      const x=steps.length-shown+i;
      label(g,ar(x+1),23,800,294+i*57,tint,35,'center');
      paragraph(g,steps[x],756,265+i*57,649,55,22,'#d2d6ed');
    }
    if(!steps.length)label(g,'ابدأ من المعطيات واربطها بالمطلوب',28,800,333,'#d2d6ed',650);
    const dx=674/s.count;
    for(let i=0;i<s.count;i++)fill(g,i<=steps.length?tint:'#ffffff28',792-(i+1)*dx,405,dx-8,6,3);
  }
}
export async function renderer(canvas,film){
  canvas.width=1280;canvas.height=720;
  const n=film.number,a=film.accent;
  await Promise.all(['400','700'].map(w=>document.fonts.load(w+' 26px Tajawal','الكيمياء')));
  const base=layer(),fixed=layer(),g=fixed.getContext('2d'),c=canvas.getContext('2d',{alpha:false});
  set(base.getContext('2d'),n,a);
  let previous;
  function plate(s,answer){
    g.drawImage(base,0,0);
    fill(g,'#070c1b94',0,0,1280,68);
    label(g,isolate(s.heading),32,1230,38,'#fff9fc',810);
    label(g,'المعمل الكيميائي   /   '+themes[n-1][3],23,28,38,a,380,'left');
    fill(g,'#0208185e',16,78,880,480,18);
    fill(g,'#0b1026d7',912,78,352,480,18);
    fill(g,a+'1d',930,96,316,50,13);
    label(g,answer?'الإجابة':s.tag,25,1088,124,a,293,'center');
    if(s.equation){
      drawLaw(g,s.equation,236,152);
      fill(g,'#ffffff32',940,325,296,1);
      label(g,'سياق العلاقة',19,1088,350,a,303,'center');
      paragraph(g,s.conditions,1088,370,306,125,23,'#e6f4ff',true);
    }else{
      label(g,'الدرس '+ar(s.lesson),22,1088,196,'#bdd0ed',291,'center');
      paragraph(g,s.heading,1088,226,300,142,28,'#fdf9ff',true);
      fill(g,'#ffffff2a',950,391,276,1);
      paragraph(g,s.quiz?'تذكّر الدليل قبل ظهور الإجابة':s.context?'تابع خطوات المثال بالترتيب':'تمثيل تعليمي مبسّط للظاهرة والزمن',1088,408,285,83,21,a,true);
    }
    label(g,s.pages,19,1088,531,'#bac9df',306,'center');
    fill(g,'#080e20ee',0,573,1280,147);
    fill(g,a,1243,601,5,84,2);
    paragraph(g,answer?s.answer:s.text,1216,581,1170,128,34,answer?'#bdffdb':'#fffbff');
  }
  return (s,p)=>{
    const answer=s.quiz&&p>=.5,key=s.id+'-'+!!answer;
    if(key!==previous){plate(s,answer);previous=key}
    c.drawImage(fixed,0,0);c.save();c.translate(16,78);c.beginPath();c.roundRect(0,0,880,480,16);c.clip();
    if(s.quiz||s.example||s.context)worksheet(c,s,p,a);
    else cameras[n-1].draw(c,s,p);
    c.restore();
    fill(c,a,16,564,880*p,3);
  };
}
