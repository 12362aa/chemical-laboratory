// One display timeline shared by the apparatus, fallback, molecule and readings.
// These stages are symbolic teaching steps, not a measured reaction rate.
const mixHex=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)+(parseInt(b.slice(i,i+2),16)-parseInt(a.slice(i,i+2),16))*p).toString(16).padStart(2,'0')).join('');
export function distillationFrameFromState(state={}) {
 const progress=state.active?Math.max(0,Math.min(1,Number.isFinite(state.progress)?state.progress:0)):0;
 const heated=Boolean(state.active&&progress>.025),cooling=state.cooling!==false;
 // Oxidation completes before the aldehyde vapor traverses the delivery tube;
 // collection starts only after that vapor has reached the cooled condenser.
 const converted=heated?Math.max(0,Math.min(1,(progress-.025)/.275)):0;
 const vapor=heated?Math.max(0,Math.min(1,(progress-.30)/.32)):0;
 const collection=cooling?Math.max(0,Math.min(1,(progress-.62)/.38)):0;
 const permanganate=state.condition==='permanganate';
 const start=permanganate?'#784aa0':'#c48035',finish=permanganate?'#b0c7cc':'#578764';
 return{progress,heated,cooling,converted,vapor,collection,aldehydeFormed:converted>=1,condition:permanganate?'permanganate':'dichromate',color:mixHex(start,finish,converted),time:Number.isFinite(state.motionTime)?Math.max(0,state.motionTime):0};
}
