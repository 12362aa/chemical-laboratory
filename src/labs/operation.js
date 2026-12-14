// Drawing updates this snapshot on the model clock, even when a WebGL
// context is lost and the device falls back to SVG. No timers or DOM writes.
const snapshots=new WeakMap();
export function publishOperation(host,position,state){
 const frame=snapshots.get(host);
 if(frame){frame.revision++;frame.position=position;frame.state=state;}
 else snapshots.set(host,{position,state,revision:0});
}
export const operationFrame=host=>snapshots.get(host);
