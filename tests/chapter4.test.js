import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as model4 from '../src/chemistry/chapter4.js';
import {extractionFrameState} from '../src/labs/chapter4-extraction-scene.js';
import {FARADAY,galvanicCell,cellPotential,electricCharge,equivalentMass,depositedMass,requiredCharge,electrolysisTime,molesOfElectrons,seriesDeposits,finiteDaniellTransfer,batteryState,corrosionTarget,electrolysisRoles} from '../src/chemistry/chapter4.js';
import {chapter4} from '../src/data/chapter4.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),`${a} ≠ ${b}`);
test('Daniell emf and ordering independent of input order',()=>{for(const pair of[['Zn','Cu'],['Cu','Zn']]){const c=galvanicCell(...pair);near(c.emf,1.1);assert.equal(c.anode.id,'Zn');assert.equal(c.cathode.id,'Cu');}assert.equal(galvanicCell('Cu','Cu').spontaneous,false);near(cellPotential(.34,-1.36),-1.7);});
test('Faraday source examples use consistent molar masses',()=>{near(equivalentMass(55.86,3),18.62);near(depositedMass(10000,196.98,3),6.804145077720208);near(depositedMass(10000,70.90,2),3.6735751295336785);near(requiredCharge(5.6,55.86,3),29022.556390977442);});
test('charge, electron moles, seconds and inverse masses',()=>{near(electricCharge(2,60),120);near(molesOfElectrons(FARADAY),1);near(electrolysisTime(10500,2.5),4200);for(const z of[1,2,3]){const q=requiredCharge(2.8,55.86,z);near(depositedMass(q,55.86,z),2.8);}near(depositedMass(0,63.5,2),0);});
test('same series charge gives equivalent mass ratios',()=>{const d=seriesDeposits(FARADAY);near(d[0].mass,31.75);near(d[1].mass,107.88);near(d[2].mass,9);near(d[1].mass/d[0].mass,107.88/31.75);});
test('Daniell limited reagent stops and conserves transfers',()=>{const s=finiteDaniellTransfer(.5,.2,1);near(s.transfer,.2);near(s.zincLeft,.3);near(s.copperIonLeft,0);near(s.electronMoles,.4);assert.ok(s.stopped);});
test('lead charge state and signs are context-correct',()=>{near(batteryState(1).seriesVoltage,12.3);assert.match(batteryState(0).densityLabel,/1.20/);assert.equal(electrolysisRoles().anode.sign,'+');assert.equal(electrolysisRoles().cathode.sign,'−');assert.equal(electrolysisRoles().anode.process,'أكسدة');});
test('scratched tin versus zinc and sacrificial magnesium',()=>{assert.equal(corrosionTarget('Sn',true).metal,'Fe');assert.equal(corrosionTarget('Zn',true).metal,'Zn');assert.equal(corrosionTarget('Sn',false).ironProtected,true);assert.equal(corrosionTarget('none',true,true).metal,'Mg');});
// Check the actual equations delivered to the student, not a duplicate balance flag.
function speciesTotals(source){
  const lead=source.match(/^(\d+(?:\.\d+)?|\.\d+)?(.+)$/),factor=lead[1]?Number(lead[1]):1;let formula=lead[2],charge=0;
  if(formula==='e−')return{atoms:{},charge:-factor};
  const explicit=formula.match(/\^(\d*)([+−])$/),atomic=formula.match(/^([A-Z][a-z]?)(\d+)([+−])$/);
  if(explicit){charge=Number(explicit[1]||1)*(explicit[2]==='+'?1:-1);formula=formula.slice(0,explicit.index);}
  else if(atomic){charge=Number(atomic[2])*(atomic[3]==='+'?1:-1);formula=atomic[1];}
  else if(/[+−]$/.test(formula)){charge=formula.endsWith('+')?1:-1;formula=formula.slice(0,-1);}
  const tokens=formula.match(/[A-Z][a-z]?|\d+|[()]/g)||[];let position=0;
  function group(){const atoms={};while(position<tokens.length&&tokens[position]!==')'){let part;if(tokens[position]==='('){position++;part=group();assert.equal(tokens[position++],')');}else{const atom=tokens[position++];assert.match(atom,/^[A-Z]/);part={[atom]:1};}const multiplier=/^\d+$/.test(tokens[position]||'')?Number(tokens[position++]):1;for(const [atom,count]of Object.entries(part))atoms[atom]=(atoms[atom]||0)+count*multiplier;}return atoms;}
  const atoms=group();return{atoms:Object.fromEntries(Object.entries(atoms).map(([a,v])=>[a,v*factor])),charge:charge*factor};
}
function sideTotals(source){const atoms={};let charge=0;for(const part of source.trim().split(/\s+\+\s+/)){const result=speciesTotals(part.trim());charge+=result.charge;for(const[a,v]of Object.entries(result.atoms))atoms[a]=(atoms[a]||0)+v;}return{atoms,charge};}
test('displayed electrochemical source equations conserve atoms and charge',()=>{
 const selected=[...chapter4.lessons[0].equations.slice(0,3),...chapter4.lessons[2].equations,...chapter4.lessons[3].equations,...chapter4.lessons[4].equations,...chapter4.lessons[5].equations,...chapter4.lessons[6].equations.slice(0,3),...chapter4.lessons[8].equations.slice(0,2),...chapter4.lessons[9].equations];
 for(const entry of selected){const sides=entry.equation.split(/→|⇌/);assert.equal(sides.length,2,entry.equation);const left=sideTotals(sides[0]),right=sideTotals(sides[1]);for(const atom of new Set([...Object.keys(left.atoms),...Object.keys(right.atoms)]))near(left.atoms[atom]||0,right.atoms[atom]||0);near(left.charge,right.charge);}
});
test('negative quantities and zero divisors rejected',()=>{assert.throws(()=>electricCharge(-1,1));assert.throws(()=>equivalentMass(55.86,0));assert.throws(()=>electrolysisTime(100,0));assert.throws(()=>galvanicCell('unknown','Cu'));assert.throws(()=>batteryState(1.2));});
test('assessment source skills: tin-silver emf and calcium from molten salt',()=>{const c=galvanicCell('Sn','Ag');near(c.emf,.947);assert.equal(c.anode.id,'Sn');near(depositedMass(9650,40,2),2);});
test('SVG electrode captions isolate whole units, signed quantities and ionic brackets',()=>{
 const source=readFileSync(new URL('../src/labs/chapter4.js',import.meta.url),'utf8');
 const formatter=new Function(source.slice(source.indexOf('const subDigits='),source.indexOf('\nconst num='))+'\nreturn chemistryText;')();
 for(const [caption,expected]of[['جهد قياسي (V)','(V)'],['جهد الخلية E°cell (V)','E°cell (V)'],['جهد معطى −0.50 V','−0.50 V'],['الأيون [Cu2+]','[Cu²⁺]']]){
   const output=formatter(caption);assert.ok(output.includes('\u2066'+expected+'\u2069'),caption);assert.ok(!output.startsWith('\u2066'),caption);
   for(const match of output.matchAll(/\u2066([\s\S]*?)\u2069/g)){const stack=[];for(const ch of match[1]){if(ch==='('||ch==='[')stack.push(ch);else if(ch===')'||ch===']')assert.equal(stack.pop(),ch===')'?'(':'[',caption);}assert.equal(stack.length,0,caption);}
 }
 const mixed=formatter('الإلكترونات من Zn إلى Cu؛ والأيونات في القنطرة');assert.ok(!mixed.startsWith('\u2066'));assert.ok(mixed.includes('\u2066Zn\u2069'));
});
test('actual DC drawings connect the correct source polarity in plating, charging and electrolysis',()=>{
 const original=readFileSync(new URL('../src/labs/chapter4.js',import.meta.url),'utf8');
 const source=original.replace(/^import .*;\r?\n/gm,'').replace(/const cssURL=.*?;/,'const cssURL="";').replace('export function mountLab','function mountLab');
 const {drawers,configs}=new Function('esc','chemHTML','createNotebook','extractionFrameState',...Object.keys(model4),source+';return {drawers,configs};')(String,String,()=>({record(){},destroy(){}}),extractionFrameState,...Object.values(model4));
 const cases=[
  ['silver-plating',{polarity:'correct',clean:true},'right'],
  ['silver-plating',{polarity:'reverse',clean:true},'left'],
  ['copper-chloride-electrolysis',{},'left'],
  ['faraday-series',{},'left'],
  ['extraction-refining',{mode:'aluminium',molten:true},'left'],
  ['extraction-refining',{mode:'copper'},'left'],
  ['lead-accumulator',{mode:'charge',charged:.5},'right'],
  ['lithium-layers',{mode:'charge',charged:.5},'right'],
 ];
 for(const[type,patch,side]of cases){const scene=drawers[type]({...configs[type].initial,phase:1,progress:.5,active:true,closed:true,...patch});const groups=[...scene.svg.matchAll(/<g data-dc-positive-side="(left|right)">[\s\S]*?<\/g>/g)];assert.equal(groups.length,1,type);assert.equal(groups[0][1],side,`${type}: ${JSON.stringify(patch)}`);}
 for(const type of['lead-accumulator','lithium-layers']){const scene=drawers[type]({...configs[type].initial,phase:1,progress:.5,active:true,closed:true,mode:'discharge',charged:.5});assert.ok(!scene.svg.includes('data-dc-positive-side'),type);}
 const faraday=drawers['faraday-series']({...configs['faraday-series'].initial,phase:1,progress:.5,active:true});assert.ok(faraday.svg.includes('x="300" y="22"'));assert.ok(faraday.svg.includes('x="130" y="83"'));
});
