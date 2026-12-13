// Perspective and light are shared, but the molecule is reconstructed for each chemical change.
export const pi=Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos;
export const cold='#86eee7', warm='#ffcf7f', lilac='#cab6ff', pale='#e6f5ff', orange='#ff997c';
export const lerp=(a,b,t)=>a+(b-a)*t;
export function ramp(p,a=.12,b=.83){
  const t=Math.min(1,Math.max(0,(p-a)/(b-a)));
  return t*t*(3-2*t);
}
export const mix=([x,y],[a,b],t)=>[lerp(x,a,t),lerp(y,b,t)];
export const polar=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
export const arcPos=(i,x,y,r,n=6,offset=-pi/2)=>polar(x,y,r,offset+tau*i/n);
export function gradient(g,x,y,a,b,...colors) {
  const grad=g.createLinearGradient(x,y,a,b);
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
  return grad;
}
export function fade(g,t,render) {
  if(t<.001)return;
  g.save();g.globalAlpha*=Math.min(1,t);render();g.restore();
}
export function oval(g,x,y,rx,ry,fill,border,w=1) {
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);
  if(fill){g.fillStyle=fill;g.fill()}
  if(border){g.lineWidth=w;g.strokeStyle=border;g.stroke()}
}
export function line(g,points,color=pale,w=3,dash=[]) {
  g.beginPath();g.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
  g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=color;g.stroke();g.setLineDash([]);
}
export function label(g,t,x,y,c=pale,size=24,max=810) {
  const ar=/[ء-ي]/u.test(t);
  g.direction=ar?'rtl':'ltr';g.font='700 '+size+'px '+(ar?'Tajawal, Arial':'Arial');
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y+(ar?2:0),max);
}
export function note(g,t,x=440,y=436,c=cold,max=810) {
  label(g,t,x,y,c,24,max);
}
export function lens(g,x,y,r,c=cold,a=.22) {
  const glow=g.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,c);glow.addColorStop(1,c+'00');
  fade(g,a,()=>oval(g,x,y,r,r,glow));
}
export function spot(g,[x,y],r,p,c=warm) {
  const pulse=sin(p*tau);
  lens(g,x,y,r*1.7,c,.30);
  oval(g,x,y,r+2*pulse,r+2*pulse,null,c,2);
}
export function bond(g,[x,y],[a,b],order=1,highlight=false,w=9) {
  const d=Math.hypot(a-x,b-y);
  if(d<.01)return;
  const u=(y-b)/d,v=(a-x)/d;
  for(let i=0;i<order;i++){
    const k=(i-(order-1)*.5)*(w+5);
    const m=[x+u*k,y+v*k], n=[a+u*k,b+v*k];
    const shine=gradient(g,m[0]-u*w*.5,m[1]-v*w*.5,m[0]+u*w*.5,m[1]+v*w*.5,
      ...(highlight?['#9d642e','#fff3b5','#eca646','#955822']:['#577185','#e2f3fd','#99b8c8','#506a83']));
    line(g,[m,n],'#030f20ac',w+3);line(g,[m,n],shine,w);
  }
}
export function strokeReveal(g,a,b,f,c=warm,w=4) {
  if(!f)return;
  line(g,[a,mix(a,b,f)],c,w);
  lens(g,...mix(a,b,f),14,c,.55);
}
export function sphere(g,[x,y],r,top,fill,base) {
  const glass=g.createRadialGradient(x-r*.34,y-r*.46,.04*r,x,y,r);
  glass.addColorStop(0,top);glass.addColorStop(.29,fill);glass.addColorStop(.89,base);glass.addColorStop(1,fill);
  oval(g,x,y,r,r,glass,'#e0fcff64',1);
  oval(g,x-.34*r,y-.56*r,r*.21,r*.096,'#ffffff70');
}
const palette={
  H:['#ffffff','#e3f5ff','#6c91a9'], O:['#ffd2ba','#ed5949','#6a1b2b'],
  C:['#a6c4da','#43566e','#10192b'], N:['#a3deff','#4088f4','#182e86'],
  Cl:['#ddffb3','#68ca50','#206330'], Br:['#ffc0a3','#b9482e','#60201c'],
  F:['#e7fffd','#66dbcc','#126557'],Na:['#e8dfff','#b991ff','#593da0'],
  S:['#fffbe2','#f2c656','#855e18']
};
export function atom(g,s,pos,r=31) {
  const key=s.startsWith('¹⁸')?'O':s.match(/[A-Z][a-z]?/)?.[0]||'C';
  const colors=palette[key]||palette.C;
  if(s.length>2){
    const [x,y]=pos;
    const a=Math.max(36,Math.floor(14+s.length*7)),b=Math.min(26,r);
    g.beginPath();g.roundRect(x-a,y-b,a*2,b*2,b);
    g.fillStyle=gradient(g,x,y-b,x,y+b,colors[1],colors[2],'#0d2434');g.fill();
    g.strokeStyle=colors[0];g.lineWidth=1.4;g.stroke();
    label(g,s,x,y,'#ffffff',23,a*2-10);
    return;
  }
  sphere(g,pos,r,...colors);
  label(g,s,...pos,['H','F','Cl','S'].includes(key)?'#0b2536':'#fff',Math.max(20,Math.min(28,r*.87)),r*1.78);
}
// Node format [symbol,x,y,z?], edges [from,to,order?,highlight?,width?].
export function model(g,nodes,edges,r=30,glows=[],p=0) {
  const at=i=>nodes[i].slice(1,3);
  for(const [i,j,o,h,w] of edges)bond(g,at(i),at(j),o,h,w);
  for(const i of glows) spot(g,at(i),nodes[i][0].length>2?46:r+8,p);
  for(const [s,x,y] of nodes)atom(g,s,[x,y],s==='H'?Math.max(16,.69*r):r);
}
export function turn(g,x,y,points,edges,p,scale=1,yaw=.43,tilt=.24,r=32,glows=[]) {
  const a=yaw*sin((p-.5)*pi), b=tilt*cos(p*pi);
  const pts=points.map(([s,X,Y,Z=0])=>{
    const xx=X*cos(a)+Z*sin(a), zz=Z*cos(a)-X*sin(a), yy=Y*cos(b)-zz*sin(b);
    const z=Y*sin(b)+zz*cos(b), k=scale*1250/(1250-z);
    return [s,x+xx*k,y+yy*k,z,k];
  });
  const objects=[];
  for(const [i,j,o,h] of edges){
    const u=pts[i],v=pts[j];
    objects.push([Math.min(u[3],v[3])-.2,()=>bond(g,u.slice(1),v.slice(1),o,h,8*scale)]);
  }
  pts.forEach(([s,X,Y,z,k],i)=>{
    const radius=Math.max(16,k*r*(s==='H'?.68:1));
    objects.push([z,()=>{
      if(glows.includes(i))spot(g,[X,Y],radius+9,p);
      atom(g,s,[X,Y],radius);
    }]);
  });
  objects.sort(([a],[b])=>a-b).forEach(([,render])=>render());
}
export function aromatic(g,x,y,r,p,branches={},opts={}) {
  const {spin=0,numbers=false,aroma=1,focus=[],stretch=1.8,rr=16,atoms=false}=opts;
  const at=(i,length=1)=>arcPos(+i,x,y,r*length,6,spin-pi/2);
  const ps=Array.from({length:6},(_,i)=>at(i));
  for(let i=0;i<6;i++)bond(g,ps[i],ps[(i+1)%6],1,false,r<70?5:8);
  fade(g,aroma,()=>{
    lens(g,x,y,r*.88,lilac,.22+.14*sin(p*tau));
    oval(g,x,y,r*.58,r*.58,null,lilac,Math.max(3,r*.061));
  });
  for(const [i,s] of Object.entries(branches)){
    const q=at(i,stretch);
    bond(g,ps[i],q,1,focus.includes(+i),r<70?5:8);
    atom(g,s,q,s==='H'?18:25);
  }
  ps.forEach((pos,i)=>{
    if(focus.includes(i))spot(g,pos,rr+8,p);
    if(numbers||atoms)atom(g,numbers?String(i+1):'C',pos,rr);
    else if(rr>0)sphere(g,pos,rr,...palette.C);
  });
  return at;
}
export function arrow(g,x,y,w,p,c=cold) {
  const n=x+w;
  line(g,[[x,y],[n,y]],c,3);
  line(g,[[n-12,y-7],[n,y],[n-12,y+7]],c,3);
  oval(g,x+w*ramp(p),y,4,4,pale);
}
export function tag(g,t,x,y,max=420,c=warm) {
  label(g,t,x,y,c,25,max);
}
