import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chapter1} from '../src/data/chapter1.js';
import {chapter2} from '../src/data/chapter2.js';
import {chapter3} from '../src/data/chapter3.js';
import {chapter4} from '../src/data/chapter4.js';
import {chapter5} from '../src/data/chapter5.js';
import {LAB_AUDIO_PROFILES,LAB_AUDIO_RECORDINGS,getLabAudioProfile,classifyLabAudioAction,readLabAudioState,createLabAudioEngine,mountLabAudio,loadLabAudioRecording} from '../src/lab-audio.js';
const flush=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
function element(attrs={},tag='button'){
 const result={tagName:tag.toUpperCase(),type:attrs.type||'',value:attrs.value||'',checked:!!attrs.checked,disabled:false,hidden:false,dataset:{},style:{},attrs:{...attrs},
  hasAttribute(k){return Object.hasOwn(this.attrs,k);},getAttribute(k){return this.attrs[k]??null;},setAttribute(k,v){this.attrs[k]=String(v);},
  matches(selector){return selector.split(',').some(part=>{part=part.trim();const name=part.match(/^[a-z]+/)?.[0];if(name&&name!==tag)return false;for(const cls of part.matchAll(/\.([a-zA-Z0-9_-]+)/g))if(!(this.attrs.class||'').split(' ').includes(cls[1]))return false;const rules=[...part.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)];return rules.every(([,k,v])=>this.hasAttribute(k)&&(v===undefined||String(this.attrs[k])===v));});},
  closest(selector){return this.matches(selector)?this:null;},
 };return result;
}
function root(nodes=[],motion='running'){return {dataset:{motion},querySelector(selector){return nodes.find(el=>el.matches(selector))||null;}};}
function audio({resumePromise,suspendPromise,reject=false,initialState='suspended'}={}){
 const sources=[],nodes=[];let closes=0,resumes=0,suspends=0;
 const param=()=>({value:0,setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;}});
 const node=type=>{const n={type,connect(){},disconnect(){this.disconnected=true;}};nodes.push(n);return n;};
 const context={state:initialState,currentTime:0,sampleRate:22050,destination:{},createGain(){const n=node('gain');n.gain=param();return n;},createBufferSource(){const n=node('source');n.playbackRate=param();n.start=()=>{n.started=true;};n.stop=()=>{n.stopped=true;};sources.push(n);return n;},async resume(){resumes++;if(reject)throw Error('blocked');if(resumePromise)await resumePromise;this.state='running';},async suspend(){suspends++;if(suspendPromise)await suspendPromise;this.state='suspended';},async close(){closes++;this.state='closed';}};
 return {context,sources,nodes,get closes(){return closes;},get resumes(){return resumes;},get suspends(){return suspends;}};
}
const recording=async url=>({duration:.4,url});
const profile=id=>getLabAudioProfile(id);
test('سياسة مستقلة وصحيحة لكل الدروس61 دون استيراد بيانات وقت التشغيل',()=>{
 const chapters=[chapter1,chapter2,chapter3,chapter4,chapter5];let count=0;
 for(const [i,ch]of chapters.entries())for(const lesson of ch.lessons){const p=profile(lesson.id);assert.ok(p);assert.equal(p.chapter,i+1);assert.equal(p.type,lesson.lab.type);assert.ok(p.policy);assert.match(p.silentPhenomena,/بلا صوت/);count++;}
 assert.equal(count,61);assert.equal(Object.keys(LAB_AUDIO_PROFILES).length,61);assert.equal(profile('unknown'),null);
 const source=readFileSync(new URL('../src/lab-audio.js',import.meta.url),'utf8');assert.doesNotMatch(source,/from ['"]\.\/data\//);assert.doesNotMatch(source,/createOscillator|createBuffer\(|Math\.random/);
});
test('أزرار العرض والحساب والاختيار المجرد صامتة في جميع الدروس',()=>{
 for(const p of Object.values(LAB_AUDIO_PROFILES))for(const a of ['pause','play','step','reset','record','next','turn','advance','neutral','clear','charged','empty','double','run'])assert.equal(classifyLabAudioAction(element({'data-action':a}),p),null,`${p.id}:${a}`);
 for(const p of Object.values(LAB_AUDIO_PROFILES))for(const k of ['mode','n','amount','concentration','charge','minutes','ph','stage','position'])assert.equal(classifyLabAudioAction(element({'data-field':k,type:'range'},'input'),p,'input'),null,`${p.id}:${k}`);
});
test('الأدوات تختار تسجيلات متميزة والإضافة لا ترتبط بزوال اللون',()=>{
 const drop=element({'data-action':'add'});assert.equal(classifyLabAudioAction(drop,profile('2-2')).kind,'drop');
 assert.equal(classifyLabAudioAction(drop,profile('3-3'),'click',root([element({'data-field':'mode',value:'color'},'select')])).kind,'drop');
 assert.equal(classifyLabAudioAction(drop,profile('3-3'),'click',root([element({'data-field':'mode',value:'constant'},'select')])),null);
 for(const reaction of ['air','steam','chlorine','sulfur'])assert.equal(classifyLabAudioAction(drop,profile('1-6'),'click',root([element({'data-control':'reaction',value:reaction},'select')])),null);
 assert.equal(classifyLabAudioAction(drop,profile('1-6'),'click',root([element({'data-control':'reaction',value:'hcl'},'select')])).kind,'drop');
 assert.equal(classifyLabAudioAction(element({'data-action':'water'}),profile('3-7')).kind,'pour');assert.equal(classifyLabAudioAction(element({'data-action':'begin'}),profile('3-2')).kind,'pour');
 assert.equal(classifyLabAudioAction(element({'data-action':'bridge'}),profile('4-1')).kind,'glass');assert.equal(classifyLabAudioAction(element({'data-field':'volume',type:'range'},'input'),profile('3-5'),'input').kind,'slide');
 assert.equal(classifyLabAudioAction(element({'data-field':'closed',type:'checkbox',checked:true},'input'),profile('4-7'),'change').recording,'switch-on');
 const disabled=element({'data-action':'add'});disabled.disabled=true;assert.equal(classifyLabAudioAction(disabled,profile('2-2')),null);
});
test('صوت الموقد يتبع اللهب الفعلي وإيقاف الحركة يقطعه',()=>{
 const flame=element({class:'iron-canvas','data-heated':'true'},'canvas');assert.equal(readLabAudioState(root([flame]),profile('1-6')).kind,'burner');assert.equal(readLabAudioState(root([flame],'paused'),profile('1-6')),null);assert.equal(readLabAudioState(root(),profile('1-6')),null);
 for(const id of ['1-1','1-2','3-1','3-4','3-8','4-7','5-2','5-9','5-25','5-26'])assert.equal(readLabAudioState(root(),profile(id)),null,id);
 assert.equal(readLabAudioState(root([element({'data-flame':'true'},'canvas')]),profile('2-5')).kind,'burner');
 assert.equal(readLabAudioState(root([element({class:'c5-burner-flame'},'g')]),profile('5-5')).kind,'burner');
 assert.equal(readLabAudioState(root([element({class:'c5-element-canvas'},'canvas')]),profile('5-3')),null);
 assert.equal(readLabAudioState(root([element({class:'c5-element-canvas','data-heating':'true'},'canvas')]),profile('5-3')).kind,'burner');
});
test('المحرك صامت افتراضيًا وكسول ويحتفظ بطبقة التسجيل الحقيقية',async()=>{
 const a=audio();let created=0,loaded=0;const e=createLabAudioEngine({contextFactory:()=>{created++;return a.context;},recordingLoader:async url=>{loaded++;return recording(url);}});
 assert.equal(e.play({kind:'drop'}),false);assert.equal(created,0);assert.equal(loaded,0);await e.setEnabled(true);await flush();assert.equal(created,1);assert.equal(loaded,8);
 for(const kind of ['drop','pour','glass','hammer','slide','toggle']){assert.equal(e.play({kind}),true);assert.equal(a.sources.at(-1).playbackRate.value,1);}
 assert.equal(e.play({kind:'atom'}),false);assert.equal(e.play({kind:'drop'}),false);a.sources[0].onended();assert.equal(e.play({kind:'drop'}),true);e.dispose();assert.equal(e.activeSources,0);assert.equal(a.closes,1);assert.ok(a.nodes.every(n=>n.disconnected));
});
test('الكتم والصفر وإلغاء الحالة توقف كل عقدة بما فيها الحلقة',async()=>{
 const a=audio(),e=createLabAudioEngine({contextFactory:()=>a.context,recordingLoader:recording});await e.setEnabled(true);await flush();e.play({kind:'drop'});e.setContinuous({kind:'burner',level:.16});assert.equal(e.activeSources,2);e.setContinuous({kind:'burner',level:.1});assert.equal(e.activeSources,2);
 e.setVolume(0);assert.equal(e.activeSources,0);assert.equal(e.play({kind:'drop'}),false);e.setVolume(.5);e.setContinuous({kind:'burner',level:.1});assert.equal(e.activeSources,1);e.setContinuous(null);assert.equal(e.activeSources,0);e.setContinuous({kind:'burner'});await e.setEnabled(false);assert.equal(e.activeSources,0);assert.equal(a.context.state,'suspended');e.dispose();
});
test('فشل تحميل التسجيل لا يخترع مؤثرًا بديلًا ولا يرفض وعدًا',async()=>{
 const a=audio(),e=createLabAudioEngine({contextFactory:()=>a.context,recordingLoader:async()=>{throw Error('offline');}});await e.setEnabled(true);await flush();assert.equal(e.play({kind:'drop'}),false);e.setContinuous({kind:'burner'});await flush();assert.equal(e.activeSources,0);assert.equal(a.sources.length,0);e.dispose();
});
test('فك التسجيل المتأخر لا يعيد فعلاً بعد الكتم أو الإيقاف أو التخلص',async()=>{
 for(const cancel of ['stop','mute','dispose','timeout']){let release;const pending=new Promise(r=>release=r),a=audio(),e=createLabAudioEngine({contextFactory:()=>a.context,recordingLoader:()=>pending});await e.setEnabled(true);e.play({kind:'drop'});e.setContinuous({kind:'burner'});
 if(cancel==='stop')e.stopAll();if(cancel==='mute')await e.setEnabled(false);if(cancel==='dispose')e.dispose();if(cancel==='timeout'){a.context.currentTime=1;e.setContinuous(null);}
 release({duration:1});await flush();assert.equal(e.activeSources,0,cancel);assert.equal(a.sources.length,0,cancel);e.dispose();}
});
test('التخلص والكتم يفوزان على استئناف المتصفح المتأخر',async()=>{
 for(const operation of ['dispose','mute']){let release;const pending=new Promise(r=>release=r),a=audio({resumePromise:pending}),e=createLabAudioEngine({contextFactory:()=>a.context,recordingLoader:recording});const enable=e.setEnabled(true);let mute;if(operation==='dispose')e.dispose();else mute=e.setEnabled(false);release();assert.equal(await enable,false);if(mute)await mute;assert.equal(e.activeSources,0);assert.equal(a.context.state,operation==='dispose'?'closed':'suspended');e.dispose();}
});
test('آخر نية للمستخدم تفوز على suspend المتأخر وفشلContext آمن',async()=>{
 let release;const pending=new Promise(r=>release=r),a=audio({initialState:'running',suspendPromise:pending}),e=createLabAudioEngine({contextFactory:()=>a.context,recordingLoader:recording});await e.setEnabled(true);const mute=e.setEnabled(false),enable=e.setEnabled(true);release();await Promise.all([mute,enable]);assert.equal(a.context.state,'running');assert.equal(e.enabled,true);e.dispose();
 let errors=0;const b=audio({reject:true}),failed=createLabAudioEngine({contextFactory:()=>b.context,onError:()=>errors++});assert.equal(await failed.setEnabled(true),false);assert.equal(errors,1);assert.equal(failed.enabled,false);failed.dispose();
});
function harness(id='3-7'){
 const listeners=new Map(),intervals=new Map(),observers=[];let serial=0;const calls={played:[],states:[],stopped:0,disposed:0,enabled:false,volume:.35};
 function target(obj={}){obj.addEventListener=(type,fn,options={})=>{const list=listeners.get(obj)||{};(list[type]??=[]).push({fn,options});listeners.set(obj,list);};obj.dispatch=(type,event={})=>{for(const l of listeners.get(obj)?.[type]||[])if(!l.options.signal?.aborted)l.fn({type,...event});};return obj;}
 const doc=target({hidden:false});const win=target({AbortController,performance:{now:()=>1000+serial*100},setInterval(fn){const n=++serial;intervals.set(n,fn);return n;},clearInterval(n){intervals.delete(n);},MutationObserver:class{constructor(fn){this.callback=fn;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}});doc.defaultView=win;
 const button=element({'data-lab-audio-toggle':''}),volume=element({'data-lab-audio-volume':'',type:'range'},'input'),level=element({'data-lab-audio-level':''},'output'),status=element({'data-lab-audio-status':''},'p');
 const toolbar=element({},'section');toolbar.querySelector=selector=>[button,volume,level,status].find(e=>e.matches(selector));toolbar.contains=el=>[button,volume,level,status].includes(el);toolbar.remove=()=>{toolbar.parentNode=null;};doc.createElement=()=>toolbar;
 const nodes=[];const host=target({...root(nodes),isConnected:true,ownerDocument:doc,prepend(el){el.parentNode=host;},querySelector(selector){return nodes.find(e=>e.matches(selector))||null;}});
 const engine={setEnabled:async next=>{calls.enabled=next;return next;},setVolume(v){calls.volume=v;if(!v)this.stopAll();return v;},play(a){calls.played.push(a);},setContinuous(s){calls.states.push(s);},stopAll(){calls.stopped++;},dispose(){calls.disposed++;},get enabled(){return calls.enabled;},get volume(){return calls.volume;}};
 const dispose=mountLabAudio(host,{lesson:{id},engineFactory:()=>engine});
 const click=el=>host.dispatch('click',{target:el});const tick=()=>{serial++;for(const fn of intervals.values())fn();};
 return{doc,win,host,nodes,toolbar,button,volume,status,calls,observers,intervals,click,tick,dispose};
}
test('الغلاف اختياري ويكتم عندhide/pagehide ويستعيد دون إعادةالأفعال ويزيلكلالمستمعين',async()=>{
 const h=harness();assert.equal(h.button.getAttribute('aria-pressed'),'false');assert.equal(h.calls.enabled,false);h.click(element({'data-action':'water'}));await flush();assert.equal(h.calls.played.length,0);
 h.click(h.button);await flush();assert.equal(h.calls.enabled,true);h.tick();h.click(element({'data-action':'water'}));await flush();assert.equal(h.calls.played.at(-1).kind,'pour');
 h.doc.hidden=true;h.doc.dispatch('visibilitychange');await flush();assert.equal(h.calls.enabled,false);assert.ok(h.calls.stopped>0);h.doc.hidden=false;h.doc.dispatch('visibilitychange');await flush();assert.equal(h.calls.enabled,true);assert.equal(h.calls.played.length,1);
 h.win.dispatch('pagehide');await flush();h.tick();assert.equal(h.calls.enabled,false);assert.equal(h.calls.states.at(-1),null);h.win.dispatch('pageshow');await flush();assert.equal(h.calls.enabled,true);
 h.dispose();h.dispose();assert.equal(h.calls.disposed,1);assert.equal(h.intervals.size,0);assert.equal(h.observers[0].disconnected,true);h.click(h.button);await flush();assert.equal(h.calls.disposed,1);
});
test('الحجم صفر وإعادة بناء المعمل وإزالته لا تعيد أفعالًا قديمة',async()=>{
 const h=harness();h.click(h.button);await flush();h.volume.value='0';h.host.dispatch('input',{target:h.volume});await flush();h.tick();h.click(element({'data-action':'water'}));await flush();assert.equal(h.calls.played.length,0);assert.equal(h.calls.states.at(-1),null);
 h.toolbar.parentNode=null;h.observers[0].callback();assert.equal(h.toolbar.parentNode,h.host);h.host.isConnected=false;h.tick();await flush();assert.equal(h.calls.enabled,false);h.dispose();
});
test('نقر run لا يصب؛ المطرقة تسمع عند التلامس فقط مع الجهاز الجاري',async()=>{
 const h=harness('1-5');h.click(h.button);await flush();h.click(element({'data-action':'hammer'}));await flush();assert.equal(h.calls.played.length,0);const contact=element({'data-contact':'true'},'canvas');h.nodes.push(contact);h.tick();assert.equal(h.calls.played.at(-1).kind,'hammer');h.tick();assert.equal(h.calls.played.length,1);h.host.dataset.motion='paused';h.nodes.length=0;h.tick();h.nodes.push(contact);h.tick();assert.equal(h.calls.played.length,1);h.dispose();
 const o=harness('5-10');o.nodes.push(element({'data-field':'mode',value:'prepare'},'select'));o.click(o.button);await flush();o.click(element({'data-act':'run'}));await flush();assert.equal(o.calls.played.length,0);o.nodes.push(element({class:'c5-live-drop'},'path'));o.tick();assert.equal(o.calls.played.at(-1).kind,'drop');o.dispose();
});
test('التسجيلات محلية وموثقة وبصماتها سليمة',()=>{
 assert.doesNotThrow(()=>mountLabAudio(null)());const manifest=JSON.parse(readFileSync(new URL('../src/audio/manifest.json',import.meta.url),'utf8'));
 for(const [id,url]of Object.entries(LAB_AUDIO_RECORDINGS)){assert.ok(url.includes('/src/audio/'));const file=url.split('/').at(-1),m=manifest.recordings.find(r=>r.file===file);assert.ok(m,id);const bytes=readFileSync(new URL(url));assert.equal(createHash('sha256').update(bytes).digest('hex'),m.sha256);assert.equal(bytes.length,m.bytes);assert.ok(['CC0-1.0','Public domain'].includes(m.license));}
 assert.ok(readdirSync(new URL('../src/audio/',import.meta.url)).every(f=>/\.(mp3|wav|json|md)$/.test(f)));assert.ok(Object.values(LAB_AUDIO_RECORDINGS).every(u=>!u.includes('motor')&&!u.includes('transformer')));
});

test('تفعيل الصوت بعد وقوع الضربة لا يعيدها؛ play والخطوة والكتم تلغي فعلا معلقا',async()=>{
 const h=harness('1-5');h.nodes.push(element({'data-contact':'true'},'canvas'));h.tick();h.click(h.button);await flush();h.tick();assert.equal(h.calls.played.length,0);
 h.nodes.length=0;h.tick();h.click(element({'data-action':'hammer'}));await flush();h.click(element({'data-action':'pause'}));await flush();h.nodes.push(element({'data-contact':'true'},'canvas'));h.tick();assert.equal(h.calls.played.length,0);h.dispose();
 const d=harness('5-10');d.nodes.push(element({'data-field':'mode',value:'prepare'},'select'));d.click(d.button);await flush();d.click(element({'data-act':'run'}));await flush();d.click(element({'data-act':'step'}));await flush();d.nodes.push(element({class:'c5-live-drop'},'path'));d.tick();assert.equal(d.calls.played.length,0);d.dispose();
});
test('مقاطع HTTP مشتركة وفشلها قابل للمحاولة ولا يجري fetch دون opt-in',async()=>{
 const old=globalThis.fetch;let calls=0,decoded=0;const context={decodeAudioData:async bytes=>{decoded++;assert.equal(bytes.byteLength,4);return{duration:.4};}};
 globalThis.fetch=async()=>{calls++;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};};
 try{const url='https://test.invalid/chemical-audio-'+Date.now();const [a,b]=await Promise.all([loadLabAudioRecording(url,context),loadLabAudioRecording(url,context)]);assert.equal(a,b);assert.equal(calls,1);assert.equal(decoded,1);
 let attempt=0;globalThis.fetch=async()=>{attempt++;if(attempt===1)return{ok:false};return{ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};};const retry=url+'-retry';await assert.rejects(loadLabAudioRecording(retry,context));await flush();assert.ok(await loadLabAudioRecording(retry,context));assert.equal(attempt,2);
 }finally{globalThis.fetch=old;}
});

test('توصيل المصدر المتكرر وoperate في الخلية الموضعية والغمس المباشر صامتة',()=>{
 const operate=element({'data-action':'operate'});
 for(const id of ['4-8','4-9','4-10']){const h=root();h.dataset.sourceClosed='true';assert.equal(classifyLabAudioAction(operate,profile(id),'click',h),null);h.dataset.sourceClosed='false';assert.equal(classifyLabAudioAction(operate,profile(id),'click',h).kind,'toggle');}
 assert.equal(classifyLabAudioAction(operate,profile('4-6'),'click',root()),null);assert.equal(classifyLabAudioAction(operate,profile('4-1'),'click',root([element({'data-field':'mode',value:'direct'},'select')])),null);
});
test('قطرة ماء ناتج أو تكاثف أو نموذج ذرات لا تستعير صوت إضافة الكاشف',async()=>{
 for(const [id,mode]of [['5-5','combust'],['5-8','bromine'],['5-12','tar'],['5-18','distil'],['5-14','substitute'],['5-21','bakelite'],['5-23','bicarbonate'],['5-10','water']]){const h=harness(id);h.nodes.push(element({'data-field':'mode',value:mode},'select'));h.click(h.button);await flush();h.click(element({'data-act':'run'}));await flush();h.nodes.push(element({class:'c5-live-drop'},'path'));h.tick();assert.equal(h.calls.played.length,0,id+':'+mode);h.dispose();}
 for(const [name,value]of [['amount','0'],['waterRatio','0']]){const h=harness('5-10');h.nodes.push(element({'data-field':'mode',value:'prepare'},'select'),element({'data-field':name,value},'input'));h.click(h.button);await flush();h.click(element({'data-act':'run'}));await flush();h.nodes.push(element({class:'c5-live-drop'},'path'));h.tick();assert.equal(h.calls.played.length,0,name);h.dispose();}
});

test('اللهب المخبأ في بديل سابق لا يبقي الصوت بعد تعطل الرسم أو تبديل الجهاز',()=>{
 for(const [id,attrs,tag]of [['1-6',{class:'iron-canvas','data-heated':'true'},'canvas'],['2-5',{'data-flame':'true'},'canvas'],['2-7',{class:'gravimetry-canvas','data-heating':'true'},'canvas'],['5-3',{class:'c5-element-canvas','data-heating':'true'},'canvas']]){const el=element(attrs,tag);el.hidden=true;assert.equal(readLabAudioState(root([el]),profile(id)),null,id);el.hidden=false;el.closest=selector=>selector==='[hidden]'?{}:null;assert.equal(readLabAudioState(root([el]),profile(id)),null,id+' hidden ancestor');}
});
test('reset المتزامن يلغي فعل أداة مؤجلًا إلى microtask',async()=>{
 const h=harness('3-7');h.click(h.button);await flush();h.click(element({'data-action':'water'}));h.click(element({'data-action':'reset'}));await flush();assert.equal(h.calls.played.length,0);h.dispose();
});


import {apparatusCues,lessonRecordings} from '../src/lab-audio.js';
import {publishOperation} from '../src/labs/operation.js';

test('تغطية ٤٣ درسًا وتحميل مجموعة الدرس الحالي فقط دون الصوت العام',async()=>{
 const sets=Object.keys(LAB_AUDIO_PROFILES).map(lessonRecordings);
 assert.equal(sets.filter(list=>list.length).length,43);
 assert.equal(new Set(sets.flat()).size,126);
 assert.ok(sets.every(list=>list.length<=19&&list.every(id=>LAB_AUDIO_RECORDINGS[id])));
 for(const id of ['1-1','1-4','2-6','4-1','5-25']){
  const urls=[],a=audio(),engine=createLabAudioEngine({profile:profile(id),contextFactory:()=>a.context,recordingLoader:async url=>{urls.push(url);return recording(url);}});
  assert.equal(urls.length,0);await engine.setEnabled(true);await flush();
  assert.deepEqual(urls.sort(),lessonRecordings(id).map(key=>LAB_AUDIO_RECORDINGS[key]).sort());
  engine.dispose();
 }
});

test('الفكّان وكسر الخام وتساقط القطع عند عبور الموضع دون تكرار عند التجميد',async()=>{
 const h=harness('1-4'),advance=element({'data-action':'advance'}),pause=element({'data-action':'pause'});
 const frame=p=>{publishOperation(h.host,p,{stage:1,route:'prepare'});h.tick();};
 frame(1);h.click(h.button);await flush();h.click(advance);await flush();frame(0);frame(.11);frame(.11);frame(.28);
 h.click(pause);h.host.dataset.motion='paused';await flush();frame(.28);
 assert.deepEqual(h.calls.played.map(a=>a.recording),['jaw-1']);
 h.click(pause);h.host.dataset.motion='running';await flush();frame(.4);frame(.51);frame(.69);frame(.83);frame(1);
 assert.deepEqual(h.calls.played.map(a=>a.recording),['jaw-1','fracture-1','rubble-1']);
 h.click(advance);frame(0);frame(.13);h.click(h.button);await flush();frame(.32);frame(.5);frame(.7);frame(.85);
 assert.equal(h.calls.played.at(-1).recording,'jaw-2');
 h.click(h.button);await flush();frame(1);assert.equal(h.calls.played.length,4);
 h.dispose();
});

test('الغليان يسبق التقطير وماء التبريد شرط لصوت القطرة ودوائر الجهاز تظل مستقلة',()=>{
 const type='5-25',reflux={reflux:true,cooling:true};
 assert.deepEqual(apparatusCues(type,reflux).map(x=>x[1]),['boil','condense','distillate']);
 assert.deepEqual(apparatusCues(type,{...reflux,cooling:false}).map(x=>x[1]),['boil']);
 assert.deepEqual(apparatusCues(type,{...reflux,reflux:false}),[]);
 assert.deepEqual(apparatusCues('2-6',{lastAction:'deliver'}),[[.24,'burette'],[.65,'burette']]);
 assert.deepEqual(apparatusCues('2-6',{lastAction:'settings'}),[]);
 assert.deepEqual(apparatusCues('2-7',{mode:'precipitation',stage:2}).map(x=>x[1]),['flask','filter']);
 assert.deepEqual(apparatusCues('1-4',{route:'steel',steelMethod:'electric',stage:1}).map(x=>x[1]),['arc']);
 assert.deepEqual(apparatusCues('2-2',{gas:false}),[]);
 assert.deepEqual(apparatusCues('3-2',{active:false}),[]);
});

test('كل مقطع مستقل ومرخص وكتلة القائمة تساوي الملفات المقروءة',()=>{
 const {recordings,totalBytes}=JSON.parse(readFileSync(new URL('../src/audio/manifest.json',import.meta.url),'utf8'));
 assert.equal(recordings.length,134);assert.equal(new Set(recordings.map(r=>r.sha256)).size,134);
 const fresh=recordings.filter(r=>/-[1-4]\.(mp3|wav)$/.test(r.file));assert.equal(fresh.length,126);
 assert.equal(new Set(fresh.map(r=>r.sourceSha256)).size,45);
 assert.equal(recordings.reduce((total,r)=>total+r.bytes,0),totalBytes);
 assert.ok(fresh.every(r=>r.license==='CC0-1.0'&&r.duration>0&&r.peak<0&&r.rms>-60));
});
