import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {films,cameras} from '../src/cinema/films.js';
import {chapters} from '../src/data/curriculum.js';
import {formula} from '../src/cinema/frame.js';
import {cues} from '../src/cinema/cues.js';

const folder='src/cinema/';
const data=name=>readFileSync(folder+name);
const digest=file=>createHash('sha256').update(data(file)).digest('hex');
const manifest=JSON.parse(data('sfx/manifest.json'));

test('Each film follows its chapter, preserves the full lesson and postpones answers',()=>{
  assert.equal(films.length,5);
  assert.deepEqual(films.map(f=>f.duration),[2629,2694,3094,3509,7512]);
  for(const [i,f] of films.entries()){
    const lessons=chapters[i].lessons;
    assert.deepEqual(f.scenes.filter(s=>s.intro).map(s=>s.key),lessons.map(l=>l.id));
    assert.equal(f.number,i+1);
    let t=0;
    for(const [id,s] of f.scenes.entries()){
      assert.equal(s.id,id);
      assert.equal(s.start,t);
      assert.ok(s.text.trim()&&s.pages&&s.heading&&[0,1,2].includes(s.step));
      assert.ok(Number.isInteger(s.d)&&s.d>=7);
      assert.equal(lessons[s.lesson-1].id,s.key);
      t+=s.d;
    }
    assert.equal(t,f.duration);
    for(const l of lessons){
      const group=f.scenes.filter(s=>s.key===l.id);
      const live=group.filter(s=>s.live);
      assert.deepEqual(live.map(s=>s.step),[0,1,2]);
      assert.deepEqual(live.map(s=>s.text),cameras[i].shots[l.id]);
      const flat=t=>t.replace(/\s/g,'');
      for(const [j,line] of l.explanation.entries())assert.equal(flat(group.filter(s=>s.section===j).map(s=>s.text).join('')),flat(line));
      assert.deepEqual(group.filter(s=>s.reaction).map(s=>[s.equation,s.conditions,s.text]),l.equations.map(q=>[q.equation,q.conditions,q.explanation]));
      assert.deepEqual(group.filter(s=>s.example).map(s=>s.text),l.workedExamples.map(e=>e.question));
      assert.deepEqual(group.filter(s=>s.prior).map(s=>s.text),l.workedExamples.flatMap(e=>[...e.steps,e.answer]));
      assert.deepEqual(group.filter(s=>s.tag==='انتبه').map(s=>s.text),l.misconceptions);
      assert.deepEqual(group.at(-2).summary,l.summary);
      const s=group.at(-1),q=l.questions.find(q=>q.type==='written');
      assert.ok(s.quiz&&s.d%2===0);
      assert.deepEqual([s.text,s.answer,s.points],[q.prompt,q.modelAnswer,q.markingPoints]);
    }
  }
});

test('Chapter artwork is drawn independently from the lab illustrations',()=>{
  assert.equal(new Set(films.map(f=>f.accent)).size,5);
  assert.equal(new Set(cameras.map(c=>c.draw)).size,5);
  assert.equal(new Set(films.map(f=>digest('covers/'+f.number+'.webp'))).size,5);
  for(const f of films)assert.equal(data('covers/'+f.number+'.webp').toString('ascii',8,12),'WEBP');
  for(const file of readdirSync(folder).filter(name=>/^(iron|analysis|equilibrium|cells|organic).*\.js$/.test(name))){
    const code=String(data(file));
    assert.doesNotMatch(code,/drawImage\s*\(|new Image\(|\.\.\/|\bfetch\s*\(|Math\.random\(/);
  }
});

test('Film chemical typography distinguishes charge, count, hydrate, orbital and coefficients',()=>{
  for(const [raw,expected] of Object.entries({
    'Fe2+':'Fe²⁺','NH4+':'NH₄⁺','SO4^2−':'SO₄²⁻','Pb2+':'Pb²⁺','CnH2n+2':'CₙH₂ₙ₊₂',
    '3d6':'3d⁶','4s2':'4s²','2Fe2O3.3H2O':'2Fe₂O₃·3H₂O','FeSO4.NO':'FeSO₄·NO','Zn→Zn2++2e−':'Zn→Zn²⁺ + 2e⁻'
  }))assert.equal(formula(raw),expected,raw);
});

test('Each live action has a sound cue inside its own scene and an intact, unique file',()=>{
  const names=readdirSync(folder+'sfx').filter(n=>n.endsWith('.mp3')).sort();
  assert.deepEqual(cues.map(e=>e.file).sort(),names);
  assert.equal(manifest.events.length,names.length);
  assert.equal(new Set(manifest.events.map(e=>e.sha256)).size,names.length);
  assert.equal(cues.filter(e=>e.real).length,80);
  assert.equal(cues.filter(e=>!e.real).length,163);
  for(const [i,ev] of cues.entries()){
    const m=manifest.events[i],s=films[ev.film-1].scenes[ev.scene];
    assert.ok(s.live&&s.key===m.lesson&&ev.label&&ev.start>=s.start&&ev.end<=s.start+s.d);
    assert.ok(m.peakDb< -6&&m.action>=ev.start&&m.action<=ev.end);
    assert.ok(Math.abs(ev.end-ev.start-m.duration)<0.00001);
    for(const key in ev)assert.equal(ev[key],m[key]);
    assert.equal(digest('sfx/'+ev.file),m.sha256);
    if(i&&ev.film===cues[i-1].film)assert.ok(ev.start-cues[i-1].end>=1);
  }
  for(const f of films)for(const s of f.scenes.filter(s=>s.live))assert.ok(cues.some(e=>e.film===f.number&&e.scene===s.id));
});

test('The final titration drop is timed to the last contact before decolourisation',()=>{
  const s=films[1].scenes.find(s=>s.live&&s.key==='2-6'&&s.step===2);
  const drops=manifest.events.filter(m=>m.film===2&&m.scene===s.id);
  assert.equal(drops.length,2);
  assert.ok(Math.abs(drops.at(-1).action-s.start-s.d*.53)<1/24);
});
