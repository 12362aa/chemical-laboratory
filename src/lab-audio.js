import {operationFrame} from './labs/operation.js';
/** Optional recorded tools only. Atoms, bonds, colour and electric current remain silent. */
const CHAPTER_TYPES=[
 ['elements','orbitals','properties','furnace','alloy','iron','oxides'],
 ['analysis-plan','anions-hcl','anions-halides','anions-barium','cations','titration','gravimetry'],
 ['dynamic-equilibrium','collision-surface','mass-action','thermal-catalyst','pressure-piston','electrolyte-lamp','ostwald-flask','ph-probe','solubility-crystals'],
 ['daniell-cell','electrode-potentials','primary-fuel','lead-accumulator','lithium-layers','corrosion-protection','copper-chloride-electrolysis','faraday-series','silver-plating','extraction-refining'],
 ['organic-origin','organic-isomers','organic-element-test','organic-alkane-builder','organic-methane','organic-substitution','organic-ethene','organic-addition','organic-addition-polymer','organic-ethyne','organic-cycloalkane','organic-benzene-preparation','organic-aromatic-positions','organic-benzene-reactions','organic-functional-groups','organic-alcohol-preparation','organic-alcohol-hydroxyl','organic-oxidation-dehydration','organic-polyols','organic-phenol-acidity','organic-phenol-detection','organic-acid-structure','organic-acid-reactions','organic-life-acids','organic-esterification','organic-ester-hydrolysis','organic-saponification','organic-dacron-salicylate'],
];
const POLICIES={
 elements:'silent',orbitals:'silent',properties:'magnet',furnace:'crusher-and-furnace',alloy:'hammer',iron:'drop-and-burner',oxides:'drop-and-burner',
 'analysis-plan':'silent','anions-hcl':'drop-and-burner','anions-halides':'drop-and-burner','anions-barium':'drop-and-burner',cations:'drop-and-burner',titration:'pipette-and-burette',gravimetry:'pour-and-burner',
 'dynamic-equilibrium':'silent','collision-surface':'pour','mass-action':'drop','thermal-catalyst':'silent','pressure-piston':'piston','electrolyte-lamp':'switch','ostwald-flask':'pour','ph-probe':'silent','solubility-crystals':'pour',
 'daniell-cell':'bridge-and-switch','electrode-potentials':'switch','primary-fuel':'switch','lead-accumulator':'switch','lithium-layers':'switch','corrosion-protection':'drop','copper-chloride-electrolysis':'switch','faraday-series':'switch','silver-plating':'switch','extraction-refining':'switch',
 'organic-origin':'burner','organic-isomers':'silent','organic-element-test':'burner','organic-alkane-builder':'silent','organic-methane':'burner','organic-substitution':'burner','organic-ethene':'burner','organic-addition':'silent','organic-addition-polymer':'silent','organic-ethyne':'drop-or-burner','organic-cycloalkane':'silent','organic-benzene-preparation':'burner','organic-aromatic-positions':'silent','organic-benzene-reactions':'silent','organic-functional-groups':'silent','organic-alcohol-preparation':'burner-in-halide-mode','organic-alcohol-hydroxyl':'drop','organic-oxidation-dehydration':'burner','organic-polyols':'silent','organic-phenol-acidity':'reagent','organic-phenol-detection':'drop','organic-acid-structure':'silent','organic-acid-reactions':'reagent','organic-life-acids':'silent','organic-esterification':'boiling-and-condenser','organic-ester-hydrolysis':'boiling-and-condenser','organic-saponification':'burner','organic-dacron-salicylate':'silent',
};
export const LAB_AUDIO_PROFILES=Object.freeze(Object.fromEntries(CHAPTER_TYPES.flatMap((types,i)=>types.map((type,j)=>[`${i+1}-${j+1}`,Object.freeze({id:`${i+1}-${j+1}`,chapter:i+1,type,policy:POLICIES[type],silentPhenomena:'الروابط والذرات والأيونات وتغير اللون بلا صوت مضاف'})]))));
export function getLabAudioProfile(lessonOrId){return LAB_AUDIO_PROFILES[typeof lessonOrId==='object'?lessonOrId?.id:lessonOrId]||null;}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number.isFinite(Number(v))?Number(v):min));
const actionOf=el=>el?.getAttribute?.('data-action')||el?.getAttribute?.('data-act')||'';
const fieldOf=el=>el?.getAttribute?.('data-field')||el?.getAttribute?.('data-control')||'';
const field=(mount,name)=>mount.querySelector(`[data-field="${name}"],[data-control="${name}"]`);
const selected=(mount,name,fallback='')=>field(mount,name)?.value??fallback;
const checked=(mount,name)=>Boolean(field(mount,name)?.checked);
const rendered=(mount,selector)=>[...(mount.querySelectorAll?.(selector)||[mount.querySelector(selector)])].find(el=>el&&!el.hidden&&!el.closest?.('[hidden]'))||null;
// Desk cues are indexed by mechanism, never by a chemical formula or colour.
const VARIANTS={"jaw": 2, "fracture": 3, "rubble": 3, "ore": 2, "sieve": 2, "dust": 2, "arc": 2, "blast": 2, "forge": 3, "alloy": 3, "magnet": 2, "scratch": 2, "rod": 2, "transfer": 2, "burette": 4, "chloride": 3, "halide": 3, "barium": 3, "cation": 3, "acid": 3, "iron": 3, "reagent": 3, "distillate": 3, "dilution": 2, "rinse": 2, "beaker": 2, "flask": 2, "filter": 2, "swirl": 2, "bridge": 2, "balance": 2, "fizz": 2, "reaction": 3, "gas": 2, "boil": 3, "condense": 2, "flame": 2, "burner": 2, "lead-on": 3, "probe-on": 2, "supply-on": 2, "clip-on": 3, "battery-on": 2, "relay-on": 2, "circuit-on": 3, "lead-off": 3, "probe-off": 2, "supply-off": 2, "clip-off": 3, "battery-off": 2, "relay-off": 2, "circuit-off": 3};
const baseFiles=['drop.mp3','pour.mp3','glass.mp3','hammer.mp3','burner-loop.wav','switch-on.mp3','switch-off.mp3','slide-tripod.mp3'];
const recordingFiles=Object.entries(VARIANTS).flatMap(([name,n])=>Array.from({length:n},(_,i)=>name+'-'+(i+1)+(['burner','flame'].includes(name)?'.wav':'.mp3')));
export const LAB_AUDIO_RECORDINGS=Object.freeze(Object.fromEntries([...baseFiles,...recordingFiles].map(file=>[file.replace(/\.(mp3|wav)$/,''),new URL(`./audio/${file}`,import.meta.url).href])));
const SWITCHES={'3-6':'probe','4-1':'clip','4-2':'lead','4-3':'battery','4-4':'relay','4-5':'battery','4-7':'supply','4-8':'circuit','4-9':'clip','4-10':'supply'};
const DIRECT={
 '1-3':'magnet','1-6':'acid','1-7':'iron','2-2':'chloride','2-3':'halide','2-4':'barium','2-5':'cation',
 '3-2':'beaker','3-3':'reagent','3-5':'rod','3-7':'dilution','3-9':'rinse','4-6':'reagent',
 '5-10':'transfer','5-17':'acid','5-20':'reagent','5-21':'iron','5-23':'acid'
};
function mechanism(profile,action,mount){
 if(action.group)return action.group;
 const id=profile.id;
 if(action.kind==='hammer')return selected(mount,'kind')==='pure'?'forge':'alloy';
 if(action.kind==='glass')return 'bridge';
 if(action.kind==='toggle'&&SWITCHES[id])return SWITCHES[id]+(action.recording==='switch-off'?'-off':'-on');
 return DIRECT[id];
}

// The apparatus sends progress after drawing in either WebGL or SVG.
// Time is measured on the simulation clock. Only newly crossed markers play.
export function apparatusCues(id,state){
 const {stage,route}=state;
 if(id==='1-4'){
  if(route==='prepare'){
   if(stage===1)return [[.06,'jaw'],[.455,'fracture'],[.78,'rubble']];
   if(stage===2)return [[.11,'ore'],[.50,'blast']];
   if(stage===3)return [[.15,'sieve'],[.71,'rubble']];
   if(stage===4)return [[.23,'blast']];
  }
  if(route==='steel'&&stage===1)return [[.09,state.steelMethod==='electric'?'arc':'blast']];
  if((route==='midrex'||route==='blast')&&stage===1)return [[.07,'ore'],[.53,'blast']];
 }
 if(id==='1-6'&&state.animateReaction&&state.gas)return [[.34,'fizz']];
 if(/^2-[2345]$/.test(id)&&state.gas)return [[.31,'reaction']];
 if(id==='2-6'){
  if(state.lastAction==='transfer')return [[.34,'transfer'],[.65,'flask']];
  if(state.lastAction==='deliver')return [[.24,'burette'],[.65,'burette']];
 }
 if(id==='2-7'){
  if(state.mode==='precipitation'&&stage===1)return [[.12,'reagent']];
  if(state.mode==='precipitation'&&stage===2)return [[.18,'flask'],[.59,'filter']];
  if(stage===4||state.mode==='hydrate'&&stage===2)return [[.92,'balance']];
 }
 if(id==='3-2'&&state.active)return [[.145,'reaction'],[.33,'gas']];
 if(id==='5-18'&&['distil','ether'].includes(state.mode))return [[.15,'boil'],...(state.cooling?[[.58,'distillate'],[.84,'distillate']]:[])];
 if(state.reflux)return [[.095,'boil'],...(state.cooling?[[.36,'condense'],[.72,'distillate']]:[])];
 return [];
}
const PREPARE={
 '1-4':['jaw','fracture','rubble','ore','sieve','arc','blast'],
 '1-5':['alloy','forge'],'1-6':['scratch','fizz'],'2-6':['transfer','burette','flask'],
 '2-7':['reagent','flask','filter','balance'],'3-2':['reaction','gas'],'3-9':['dust'],
 '4-1':['bridge'],'5-18':['boil','condense','distillate'],'5-25':['boil','condense','distillate'],'5-26':['boil','condense','distillate']
};
export function lessonRecordings(id){
 const groups=new Set([DIRECT[id],...PREPARE[id]||[]]);
 if(/^2-[2345]$/.test(id)){groups.add('reaction');groups.add('swirl');}
 if(SWITCHES[id])for(const mode of ['-on','-off'])groups.add(SWITCHES[id]+mode);
 if(POLICIES[getLabAudioProfile(id)?.type]?.includes('burner'))groups.add(id.startsWith('5-')?'burner':'flame');
 return [...groups].flatMap(group=>Array.from({length:VARIANTS[group]||0},(_,i)=>group+'-'+(i+1)));
}
const RECORDING_BY_ACTION=Object.freeze({drop:'drop',pour:'pour',glass:'glass',hammer:'hammer',slide:'slide-tripod',toggle:'switch-on'});

/** Only physically operated controls; this function never infers sounds from visible text. */
export function classifyLabAudioAction(el,profile,eventType='click',mount){
 if(!el||!profile||el.disabled||el.hidden||el.getAttribute?.('aria-disabled')==='true'||el.closest?.('[hidden]'))return null;
 const type=profile.type,a=actionOf(el),k=fieldOf(el),mode=mount?selected(mount,'mode'):'';
 if(['pause','play','step','reset','record','next','turn','advance','neutral','clear','charged','empty','double'].includes(a))return null;
 const sound=(kind,extra={})=>({kind,...extra});
 if(eventType==='click'&&a){
  if(a==='scratch'&&type==='iron'){
   const state=operationFrame(mount)?.state;
   return state?.id==='passive'&&state.added&&!state.removed?sound('slide',{group:'scratch'}):null;
  }
  if(a==='crystal'&&type==='solubility-crystals'&&Number(selected(mount,'addedUnits',0))<4)return sound('pour',{group:'dust'});
  if(a==='hammer'&&type==='alloy')return null; // Bound to actual contact, below.
  if(a==='magnet'&&type==='properties')return sound('toggle');
  if(a==='heat'&&['iron','oxides'].includes(type))return null; // Actual flame is continuous.
  if(a==='add'){
   if(['iron','oxides'].includes(type)){
    const reaction=mount?selected(mount,'reaction'):'';
    const liquid=type==='iron'?['hcl','dilute','concentrated','passive'].includes(reaction):['acid2','acid3','acid4','precipitate'].includes(reaction);
    return liquid?sound('drop'):null;
   }
   if(['anions-hcl','anions-halides','anions-barium','cations'].includes(type))return mount&&selected(mount,'test')==='flame'?null:sound('drop');
   if(type==='mass-action'&&mode==='color')return sound('drop');
  }
  if(a==='begin'&&type==='collision-surface')return sound('pour');
  if(a==='water'&&['ostwald-flask','solubility-crystals'].includes(type))return sound('pour');
  // Transfer and titration follow the liquid, not button presses.
  if(a==='bridge'&&type==='daniell-cell')return sound('glass');
  if(a==='operate'&&profile.chapter===4&&type!=='corrosion-protection'&&!(type==='daniell-cell'&&mode==='direct')&&(!mount||(mount.dataset?.sourceClosed!=='true'&&!checked(mount,'closed'))))return sound('toggle',{recording:'switch-on'});
  // 'run' prepares many abstract models. Sound follows visible apparatus state, never this button.
  return null;
 }
 if(!['input','change'].includes(eventType)||!k)return null;
 if(k==='closed'&&['electrolyte-lamp','daniell-cell','electrode-potentials','primary-fuel','lead-accumulator','lithium-layers','copper-chloride-electrolysis'].includes(type))return sound('toggle',{recording:el.checked?'switch-on':'switch-off'});
 if(k==='bridge'&&type==='daniell-cell')return sound('glass');
 if(k==='water'&&type==='corrosion-protection'&&el.checked)return sound('drop');
 if(k==='volume'&&type==='pressure-piston')return sound('slide');
 if(k==='follow'&&['anions-hcl','anions-halides','anions-barium','cations'].includes(type)&&['excess','ammonia','acid','nitric','carbonated'].includes(el.value))return sound('drop',{group:'swirl'});
 return null;
}

/** The lab's pause and actual flame are authoritative. No hum for electrical heating. */
export function readLabAudioState(mount,profile){
 if(!mount||!profile)return null;
 const motion=mount.dataset?.motion;
 const running=motion?motion==='running':mount.querySelector('[data-action="pause"]')?.getAttribute('aria-pressed')==='false';
 if(!running)return null;
 const type=profile.type;
 if(['iron','oxides'].includes(type))return rendered(mount,'.iron-canvas[data-heated="true"],.iron-fallback path[fill="url(#ch12-flame)"]')?{kind:'burner',level:.55}:null;
 if(['anions-hcl','anions-halides','anions-barium','cations'].includes(type))return rendered(mount,'canvas[data-flame="true"],.lab-scene path[fill="url(#ch12-flame)"]')?{kind:'burner',level:.55}:null;
 if(type==='gravimetry')return rendered(mount,'.gravimetry-canvas[data-heating="true"],.lab-scene path[fill="url(#ch12-flame)"]')?{kind:'burner',level:.55}:null;
 {
  // The 3D methane scene exports its real heating state. Other SVG burners
  // export their flame class. Electric mantles and molecular windows stay silent.
  const flame=rendered(mount,'.c5-burner-flame,.c5-methane-canvas[data-heating="true"],.c5-element-canvas[data-heating="true"]');
  return flame?{kind:'burner',level:.55}:null;
 }
 return null;
}

const recordingBytes=new Map(),decodedRecordings=new Map();

/** Shared across mounted lessons: navigation does not download recordings again. */
export function loadLabAudioRecording(url,context){
  const key=String(url);
  const limit=32;
  for(const cache of [recordingBytes,decodedRecordings])if(!cache.has(key)&&cache.size>=limit)cache.delete(cache.keys().next().value);
  if(!recordingBytes.has(key)){
    const pending=Promise.resolve().then(()=>fetch(key)).then(response=>{if(!response.ok)throw new Error('Audio recording unavailable');return response.arrayBuffer();});
    recordingBytes.set(key,pending);void pending.catch(()=>{if(recordingBytes.get(key)===pending)recordingBytes.delete(key);});
  }
  if(!decodedRecordings.has(key)){
    const pending=recordingBytes.get(key).then(bytes=>context.decodeAudioData(bytes.slice(0)));
    decodedRecordings.set(key,pending);void pending.catch(()=>{if(decodedRecordings.get(key)===pending)decodedRecordings.delete(key);});
  }
  return decodedRecordings.get(key);
}
export function createLabAudioEngine({profile,contextFactory,recordingLoader=loadLabAudioRecording,onError=()=>{}}={}){
  let context=null,master=null,enabled=false,volume=.35,dead=false,transition=null,revision=0,appliedRevision=0,continuous=null,lastState='',soundEpoch=0,continuousRevision=0,continuousState=null,switchOn=false;
  const live=new Set(),recordings=new Map(),loading=new Map(),pendingActions=new Map(),sampledActions=new Map();
  const fail=()=>{enabled=false;stopAll();try{onError();}catch{ /* A UI error must not reject a browser audio transition. */ }};
  function own(nodes,sources){const item={nodes,sources,stopped:false};live.add(item);let remaining=sources.length;for(const s of sources)s.onended=()=>{if(--remaining<=0)remove(item);};return item;}
  function remove(item){if(item.stopped)return;item.stopped=true;for(const s of item.sources){try{s.stop();}catch{}}for(const n of item.nodes){try{n.disconnect();}catch{}}live.delete(item);}
  function stopAll(){soundEpoch++;continuousRevision++;pendingActions.clear();sampledActions.clear();for(const item of [...live])remove(item);continuous=null;continuousState=null;lastState='';}
  function loadRecording(id){
    if(!loading.has(id)){
      const pending=recordingLoader?Promise.resolve().then(()=>recordingLoader(LAB_AUDIO_RECORDINGS[id],context)).then(buffer=>Number.isFinite(buffer?.duration)&&buffer.duration>0?buffer:null).catch(()=>null):Promise.resolve(null);
      loading.set(id,pending);void pending.then(buffer=>{if(!dead)recordings.set(id,buffer);});
    }
    return loading.get(id);
  }
  function primeRecordings(){if(recordingLoader)for(const id of profile?lessonRecordings(profile.id):baseFiles.map(file=>file.split('.')[0]))void loadRecording(id);}
  const audible=()=>!dead&&enabled&&volume>0&&context?.state==='running'&&master;
  async function closeContext(){if(context&&context.state!=='closed')try{await context.close();}catch{}}
  async function reconcile(){
    // Serialize suspend/resume. Each completion rechecks the latest intent, so a
    // late hide/mute cannot override a newer show/enable, or revive a disposal.
    for(;;){
      if(dead){stopAll();await closeContext();return;}
      const requested=enabled,startedAt=revision;
      if(!requested){
        stopAll();
        if(context&&context.state!=='suspended'&&context.state!=='closed')try{await context.suspend();}catch{}
        if(dead||enabled!==requested||revision!==startedAt)continue;
        appliedRevision=revision;return;
      }
      try{
        if(!context){
          const Factory=contextFactory||(()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)throw new Error('AudioContext unavailable');return new C({latencyHint:'interactive'});});
          context=Factory();master=context.createGain();master.gain.value=volume;master.connect(context.destination);
        }
        if(context.state!=='running')await context.resume();
      }catch{
        if(dead||revision!==startedAt)continue;
        fail();appliedRevision=revision;return;
      }
      if(dead||enabled!==requested||revision!==startedAt)continue;
      if(context.state!=='running'){fail();appliedRevision=revision;return;}
      primeRecordings();
      appliedRevision=revision;return;
    }
  }
  async function setEnabled(next){
    if(dead)return false;
    const requested=Boolean(next);enabled=requested;revision++;
    if(!requested)stopAll();
    do{
      if(!transition){
        // Start immediately within the original user gesture; no promise queue
        // defers the first AudioContext.resume() beyond activation.
        const pending=reconcile();
        transition=pending.finally(()=>{transition=null;});
      }
      await transition;
    }while(!dead&&appliedRevision!==revision);
    return requested&&!dead&&enabled&&context?.state==='running';
  }
  function playRecording(buffer,id){
    if(!audible())return false;
    // A repeated physical action may arrive before its recording ends. Keep
    // one copy of each sample to avoid stacking into a loud burst.
    if(sampledActions.get(id)&&!sampledActions.get(id).stopped)return false;
    const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=1;gain.gain.value=1;source.connect(gain);gain.connect(master);sampledActions.set(id,own([source,gain],[source]));source.start();source.stop(context.currentTime+buffer.duration);return true;
  }
  function play(action){
    if(!audible()||!action||(!Object.hasOwn(RECORDING_BY_ACTION,action.kind)&&action.kind!=='tool'))return false;
    let id=RECORDING_BY_ACTION[action.kind];
    if(action.kind==='toggle'){switchOn=!switchOn;id=Object.hasOwn(LAB_AUDIO_RECORDINGS,action.recording)?action.recording:`switch-${switchOn?'on':'off'}`;}
    if(Object.hasOwn(LAB_AUDIO_RECORDINGS,action.recording))id=action.recording;
    if(!recordingLoader||!id)return false;
    if(recordings.has(id))return recordings.get(id)?playRecording(recordings.get(id),id):false;
    const token={},epoch=soundEpoch,requestedAt=context.currentTime;pendingActions.set(id,token);
    void loadRecording(id).then(buffer=>{
      if(pendingActions.get(id)!==token)return;pendingActions.delete(id);
      // Loading must never replay a stale gesture after mute, navigation or a
      // slow first download. Repeated pending actions collapse to one.
      if(epoch!==soundEpoch||!audible()||context.currentTime-requestedAt>.35)return;
      if(buffer)playRecording(buffer,id);
    });
    return true;
  }
  function continuousGain(state){return clamp(state?.level??.18,0,1);}
  function setContinuous(state){
    if(!audible()||!['burner'].includes(state?.kind))state=null;
    continuousState=state;const key=state?.recording||state?.kind||'';
    if(key===lastState){if(continuous?.envelope)continuous.envelope.gain.setTargetAtTime(continuousGain(state),context.currentTime,.05);return;}
    continuousRevision++;if(continuous)remove(continuous);continuous=null;lastState=key;if(!state||!recordingLoader)return;
    const token=continuousRevision,id=Object.hasOwn(LAB_AUDIO_RECORDINGS,state.recording)?state.recording:'burner-loop';
    const start=buffer=>{
      if(!buffer||token!==continuousRevision||!audible()||lastState!==key||!continuousState)return;
      // Prepared recordings already contain a circular crossfade. Keep their
      // real pitch: this approximate mechanism is not a speed measurement.
      const source=context.createBufferSource(),envelope=context.createGain();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;source.playbackRate.value=1;
      envelope.gain.setValueAtTime(0,context.currentTime);envelope.gain.linearRampToValueAtTime(continuousGain(continuousState),context.currentTime+.06);source.connect(envelope);envelope.connect(master);
      continuous=own([source,envelope],[source]);continuous.envelope=envelope;source.start();
    };
    if(recordings.has(id))start(recordings.get(id));else void loadRecording(id).then(start);
  }
  function setVolume(next){volume=clamp(next,0,1);if(master)master.gain.setTargetAtTime(volume,context.currentTime,.025);if(volume===0)stopAll();return volume;}
  function dispose(){if(dead)return;dead=true;enabled=false;revision++;stopAll();try{master?.disconnect();}catch{}void closeContext();recordings.clear();loading.clear();}
  return {setEnabled,setVolume,play,setContinuous,stopAll,dispose,get enabled(){return enabled;},get volume(){return volume;},get activeSources(){return [...live].reduce((n,item)=>n+item.sources.length,0);}};
}


/** Mount after mountLab. Dispose this adapter before disposing/replacing the apparatus. */
export function mountLabAudio(mount,{lesson,chapter,engineFactory=createLabAudioEngine}={}){
 if(!mount?.ownerDocument)return ()=>{};
 const profile=getLabAudioProfile(lesson);if(!profile)return ()=>{};
 const doc=mount.ownerDocument,win=doc.defaultView||globalThis,Abort=win.AbortController||globalThis.AbortController,abort=new Abort();
 let dead=false,wanted=false,hidden=Boolean(doc.hidden),pageHidden=false,toolbar=null,observer=null,timer=0,lastUI='',error='',lastActionAt=-Infinity,lastContact=false,hammerArmed=false,pendingDrop=false,dropExpires=0,actionEpoch=0;
 const engine=engineFactory({profile,onError:()=>{wanted=false;error='تعذر تشغيل الصوت في هذا المتصفح. تظل التجربة متاحة كاملة.';updateToolbar();}});
 const now=()=>win.performance?.now?.()??Date.now();
 const add=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal:abort.signal});
 const allowed=()=>wanted&&!hidden&&!pageHidden&&engine.enabled&&engine.volume>0&&!dead;
 function updateToolbar(){
  if(dead||!toolbar)return;
  const active=allowed(),message=error||(!wanted?'الصوت مغلق. فعّله لسماع الأدوات.':hidden||pageHidden?'الصوت متوقف أثناء إخفاء الصفحة.':profile.policy.startsWith('silent')?'هذا النموذج هادئ؛ لا نضيف أصواتًا للذرات أو الروابط أو تغير اللون.':'تسجيلات فعلية تقرّب صوت الأداة عند استعمالها؛ ليست تسجيل الجهاز المعروض أو قياسًا للظاهرة.');
  const key=`${active}|${wanted}|${message}`;if(key===lastUI)return;lastUI=key;
  const button=toolbar.querySelector('[data-lab-audio-toggle]');button.setAttribute('aria-pressed',String(wanted));button.textContent=wanted?'اكتم أصوات الأدوات':'فعّل أصوات الأدوات';toolbar.querySelector('[data-lab-audio-status]').textContent=message;toolbar.dataset.active=String(active);
 }
 function ensureToolbar(){
  if(dead)return;
  if(!toolbar){toolbar=doc.createElement('section');toolbar.className='lab-audio';toolbar.dir='rtl';toolbar.setAttribute('aria-label','أصوات أدوات المعمل');toolbar.innerHTML='<div class="lab-audio-controls"><button type="button" class="secondary" data-lab-audio-toggle aria-pressed="false">فعّل أصوات الأدوات</button><label>المستوى <input data-lab-audio-volume type="range" min="0" max="100" step="1" value="35" aria-label="مستوى أصوات أدوات المعمل"><output data-lab-audio-level>35٪</output></label></div><p data-lab-audio-status role="status">الصوت مغلق. فعّله لسماع الأدوات.</p><details><summary>عن أصوات المعمل</summary><p>تسجيلات مرخّصة لحركة الكسّارة وتكسّر الصخر وسقوط الحصى، والقطرات والترشيح والغليان والمفاتيح ولهب الغاز وحركة الأداة. تقرّب أصوات أفعال مشابهة، ولا تمثل الجهاز المرسوم أو قياس شدته. الظواهر الصامتة كالروابط والذرات والأيونات وتغير اللون تبقى بلا صوت مضاف. يمكنك متابعة التجربة كاملة دون صوت.</p><a href="./src/audio/CREDITS.md" target="_blank" rel="noopener">مصادر التسجيلات وتراخيصها</a></details>';}
  if(toolbar.parentNode!==mount)mount.prepend(toolbar);updateToolbar();
 }
  let track=null,loopId='',variantCounts=new Map();
 function nextVersion(group){
  if(!Object.hasOwn(VARIANTS,group))return '';
  const previous=variantCounts.get(group)||0,next=1+previous%VARIANTS[group];variantCounts.set(group,next);
  return group+'-'+next;
 }
 function perform(action){
  const group=mechanism(profile,action,mount),recording=nextVersion(group);
  engine.play(recording?{...action,recording}:action);
 }
 function followFrame(){
  if(!track)return;
  const frame=operationFrame(mount);if(!frame||frame.revision===track.before)return;
  if(frame.position<track.last){track=null;return;}
  const from=track.last;track.last=frame.position;
  const running=mount.dataset.motion==='running';
  if(allowed()&&running&&frame.position-from<.25){
   for(const [position,group] of apparatusCues(profile.id,frame.state)){
    if(from<position&&frame.position>=position)perform({kind:'tool',group});
   }
  }
  if(frame.position>=1)track=null;
 }
 function arm(action,field){
  const id=profile.id;
  if(action==='advance'&&['1-4','2-7'].includes(id)
   ||id==='2-6'&&['transfer','deliver'].includes(action)
   ||id==='1-6'&&['heat','add'].includes(action)
   ||/^2-[2345]$/.test(id)&&action==='add'
   ||id==='3-2'&&action==='begin'
   ||['5-18','5-25','5-26'].includes(id)&&action==='run'){
   track=allowed()?{last:0,before:operationFrame(mount)?.revision}:null;
  }else if(action==='step'||action==='reset'||field&&field!=='cooling')track=null;
 }
 function clearMotion(){actionEpoch++;track=null;loopId='';pendingDrop=false;hammerArmed=false;engine.stopAll();}
 function sync(){
  if(dead)return;
  ensureToolbar();
  if(!mount.isConnected){clearMotion();void engine.setEnabled(false);return;}
  followFrame();
  const flame=allowed()?readLabAudioState(mount,profile):null;
  if(flame&&!loopId)loopId=nextVersion(profile.chapter===5?'burner':'flame');
  if(!flame)loopId='';
  engine.setContinuous(flame?{...flame,recording:loopId}:null);
  // A hammer sample belongs to the visible contact, not to the button press.
  const running=mount.dataset?.motion==='running';
  const contact=profile.type==='alloy'&&Boolean(rendered(mount,'[data-contact="true"],[data-alloy-contact="true"]'));
  if(allowed()&&running&&contact&&!lastContact&&hammerArmed){hammerArmed=false;perform({kind:'hammer'});}
  lastContact=contact;
  if(pendingDrop&&now()>dropExpires)pendingDrop=false;
  if(pendingDrop&&allowed()&&running&&rendered(mount,'.c5-live-drop,.c5-ethyne-canvas[data-producing="true"]')){pendingDrop=false;perform({kind:'drop'});}
  updateToolbar();
 }
 async function toggle(){error='';wanted=!wanted;if(!wanted)clearMotion();await engine.setEnabled(wanted&&!hidden&&!pageHidden);if(!dead)sync();}
 function emit(action){if(!action||!allowed())return;const time=now();if(time-lastActionAt<50)return;lastActionAt=time;perform(action);}
 const closest=target=>target?.closest?.('[data-action],[data-act],[data-field],[data-control]');
 function physicalEvent(event){
  if(toolbar?.contains(event.target))return;
  const el=closest(event.target);if(!el)return;
  const a=actionOf(el),k=fieldOf(el);
  if(el.disabled||el.getAttribute?.('aria-disabled')==='true'||el.hidden||el.closest?.('[hidden]'))return;
  const action=classifyLabAudioAction(el,profile,event.type,mount),accepted=allowed();
  if(a==='reset'){lastContact=false;clearMotion();}
  if(a==='step')clearMotion();
  if(a==='pause'){const saved=track;clearMotion();track=saved;}
  // Model/condition selectors rebuild or replace a charge. They are silent and
  // cannot replay a previous pending gesture after the rebuild.
  if(k&&['mode','reaction','method','sample','test','condition','amount','waterRatio','alkali','route','ore','prepOre','steelMethod','kind'].includes(k)){clearMotion();}
  if(a==='heat'&&['iron','oxides'].includes(profile.type))engine.stopAll();
  if(a==='hammer'&&profile.type==='alloy'){hammerArmed=allowed();lastContact=false;}
  if(a==='run'&&profile.chapter===5){
   clearMotion();
   const mode=selected(mount,'mode'),type=profile.type;
   const drops=type==='organic-ethyne'&&mode==='prepare'&&Number(selected(mount,'amount',.2))>0&&Number(selected(mount,'waterRatio',2))>0
    ||type==='organic-alcohol-hydroxyl'&&['alkoxide','chloride'].includes(mode)&&Number(selected(mount,'amount',.2))>0
    ||type==='organic-phenol-acidity'&&['prepare','base','hcl'].includes(mode)
    ||type==='organic-phenol-detection'&&['ferric','bromine'].includes(mode)
    ||type==='organic-acid-reactions'&&mode==='hydroxide'&&Number(selected(mount,'amount',.2))>0;
   pendingDrop=allowed()&&drops;dropExpires=now()+1800;
  }
  arm(a,k);
  const epoch=actionEpoch;queueMicrotask(()=>{if(dead)return;if(accepted&&epoch===actionEpoch)emit(action);sync();});
 }
 add(mount,'click',event=>{if(event.target.closest?.('[data-lab-audio-toggle]')){void toggle();return;}physicalEvent(event);},{capture:true});
 // Only one semantic event per control: range uses input; native selects and
 // checkboxes use change. The apparatus handlers may rebuild their own controls.
 add(mount,'input',event=>{if(event.target.matches?.('[data-lab-audio-volume]')){const volume=engine.setVolume(Number(event.target.value)/100);toolbar.querySelector('[data-lab-audio-level]').textContent=`${Math.round(volume*100)}٪`;if(!volume)clearMotion();sync();return;}if(event.target.type==='range')physicalEvent(event);},{capture:true});
 add(mount,'change',event=>{if(event.target.type!=='range')physicalEvent(event);},{capture:true});
 add(mount,'keydown',event=>{if(event.target.closest?.('.lab-audio'))return;if(event.target.matches?.('.lab-viewport')&&['Space','ArrowRight','KeyR'].includes(event.code)){const saved=track;clearMotion();if(event.code==='Space')track=saved;queueMicrotask(sync);}},{capture:true});
 add(doc,'visibilitychange',()=>{hidden=Boolean(doc.hidden);error='';clearMotion();if(hidden)void engine.setEnabled(false);else if(wanted&&!pageHidden)void engine.setEnabled(true).then(sync);updateToolbar();});
 add(win,'pagehide',()=>{pageHidden=true;clearMotion();void engine.setEnabled(false);updateToolbar();});
 add(win,'pageshow',()=>{pageHidden=false;hidden=Boolean(doc.hidden);if(wanted&&!hidden)void engine.setEnabled(true).then(sync);});
 ensureToolbar();
 if(win.MutationObserver){observer=new win.MutationObserver(()=>{if(dead)return;if(toolbar.parentNode!==mount){clearMotion();ensureToolbar();}sync();});observer.observe(mount,{childList:true});}
 timer=win.setInterval(sync,80);sync();
 return()=>{if(dead)return;dead=true;abort.abort();observer?.disconnect();win.clearInterval(timer);clearMotion();engine.dispose();toolbar?.remove();};
}
export const bindLabAudio=mountLabAudio;
