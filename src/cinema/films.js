import {chapters} from '../data/curriculum.js';
import * as iron from './iron.js';
import * as analysis from './analysis.js';
import * as equilibrium from './equilibrium.js';
import * as cells from './cells.js';
import * as organic from './organic.js';

export const cameras=[iron,analysis,equilibrium,cells,organic];
const colors=['#ffbf78','#71eedf','#c6afff','#86d4ff','#ffafcd'];
export const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function split(t){
  const out=[];
  while(t.length>152){
    const head=t.slice(0,152);
    let i=Math.max(...['. ','؛ ','؟ ','، '].map(x=>head.lastIndexOf(x)));
    if(i<64)i=head.lastIndexOf(' ')-1;
    if(i<0)i=150;
    out.push(t.slice(0,i+1).trim());
    t=t.slice(i+1).trim();
  }
  if(t)out.push(t);
  return out;
}
function compose(chapter,i){
  const number=i+1,scenes=[];
  let duration=0;
  for(const [j,l] of chapter.lessons.entries()){
    const key=l.id,lesson=j+1,heading=l.title,pages='كتاب الطالب · ص '+l.printedPages.map(ar).join('–');
    const cues=cameras[i].shots[key];
    const add=(tag,text,step,extra={})=>{
      const d=extra.quiz?2*Math.ceil(Math.max(text.length,extra.answer.length)/11+3):
        Math.max(extra.live?10:7,Math.ceil((text.length+(extra.conditions?.length||0)*.65+(extra.equation?.length||0)*1.2)/11)+2);
      scenes.push({id:scenes.length,start:duration,d,key,heading,lesson,tag,text,step,topic:heading,pages,...extra});
      duration+=d;
    };
    split(l.intro).forEach((t,k)=>add('سؤال البداية',t,0,{intro:k===0}));
    cues.forEach((t,k)=>add(['لاحظ','تتبّع التغيّر','استنتج'][k],t,k,{live:true}));
    l.explanation.forEach((part,k)=>split(part).forEach((text,r)=>add('التفسير',text,Math.min(2,Math.floor(k*3/l.explanation.length)),{section:k,part:r})));
    l.equations.forEach(({equation,conditions,explanation},eqIndex)=>{
      add(/[⇌→]/.test(equation)?'مسار التفاعل':'اقرأ العلاقة',explanation,Math.min(2,Math.floor(eqIndex*3/l.equations.length)),{equation,conditions,eqIndex,reaction:true});
    });
    for(const ex of l.workedExamples){
      add('مثال محلول',ex.question,0,{example:true});
      const tasks=ex.steps.concat(ex.answer);
      tasks.forEach((t,k)=>add(k===ex.steps.length?'الناتج':'خطوة '+ar(k+1)+' من '+ar(ex.steps.length),t,k%3,{context:ex.question,prior:tasks.slice(0,k),count:tasks.length}));
    }
    l.misconceptions.forEach((t,k)=>add('انتبه',t,k%3));
    add('خلاصة الدرس',l.summary.join('  •  '),2,{summary:l.summary});
    const question=l.questions.find(q=>q.type==='written');
    add('اختبر فهمك',question.prompt,2,{quiz:true,answer:question.modelAnswer,points:question.markingPoints});
  }
  return {number,title:chapter.title,description:chapter.subtitle,accent:colors[i],scenes,duration,link:l=>'./index.html#lesson-'+number+'-'+l};
}
export const films=chapters.map(compose);
