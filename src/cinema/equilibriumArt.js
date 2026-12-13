// Original optical layers shared by chapters 3 and 4. All time comes from the film cursor.
export const tau=2*Math.PI, ice='#a5edff', aqua='#53e4d0', coral='#ff946f',
  gold='#ffda84', mauve='#dbb8ff', white='#f4faff', ink='#091826',
  silver=['#536974','#eef8ff','#9eb7c2','#d9e7ee','#4a6571'],
  copper=['#7b381f','#ffcf96','#e58a4b','#fea96f','#874023'],
  carbon=['#141e28','#586675','#313d49','#192532','#12202a'];
export const clamp=t=>Math.max(0,Math.min(1,t)), mix=(x,y,t)=>x+(y-x)*t;
export function ease(t,a=0,b=1){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
export const mod=t=>t-Math.floor(t), wave=t=>Math.sin(t*tau);
export function linear(g,x,y,u,v,cs){
  const grad=g.createLinearGradient(x,y,u,v);
  cs.forEach((c,i)=>grad.addColorStop(i/(cs.length-1),c));
  return grad;
}
export function shape(g,fill,edge,width=2){
  if(fill){g.fillStyle=fill;g.fill()}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
}
export function box(g,x,y,w,h,fill,r=6,edge,width){
  g.beginPath();g.roundRect(x,y,w,h,r);shape(g,fill,edge,width);
}
export function oval(g,x,y,rx,ry,fill,edge,width){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);shape(g,fill,edge,width);
}
export function line(g,points,stroke,w=3,fill){
  g.beginPath();g.moveTo(...points[0]);
  for(const pt of points.slice(1))g.lineTo(...pt);
  if(fill)g.closePath();
  shape(g,fill,stroke,w);
}
export function halo(g,x,y,r,c,strength=1){
  if(strength<=0)return;
  const h=g.createRadialGradient(x,y,0,x,y,r);
  h.addColorStop(0,c);h.addColorStop(1,c+'00');
  g.save();g.globalAlpha*=strength;oval(g,x,y,r,r,h);g.restore();
}
export function pearl(g,x,y,r,c){
  if(r<=0)return;
  const h=g.createRadialGradient(x-r*.35,y-r*.45,0,x,y,r);
  h.addColorStop(0,'#ffffff');h.addColorStop(.42,c);h.addColorStop(.83,c);h.addColorStop(1,'#0a152477');
  oval(g,x,y,r,r,h);
}
export function label(g,x,y,t,c=white,size=23,w=360){
  g.save();
  g.direction=/[\u0600-\u06ff]/.test(t)?'rtl':'ltr';
  g.font='bold '+size+'px Arial, Tahoma, sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.strokeStyle='#06121fcc';g.lineWidth=4;g.strokeText(t,x,y,w);
  g.fillStyle=c;g.fillText(t,x,y,w);g.restore();
}
export function arrow(g,x,y,u,v,c=white,w=3){
  const a=Math.atan2(v-y,u-x),d=9+w;
  const b=s=>[u-d*Math.cos(a+s),v-d*Math.sin(a+s)];
  line(g,[[x,y],[u,v]],c,w);line(g,[b(.5),[u,v],b(-.5)],c,2,c);
}
export function bead(g,x,y,t,c=aqua,r=22){
  oval(g,x,y,r,r,ink,c,2.5);
  oval(g,x,y-4,r-3,r-6,c+'28');
  label(g,x,y+1,t,c,21,2*r-4);
}
export function metal(g,x,y,w,h,cs=silver){
  if(w<1||h<1)return;
  box(g,x,y,w,h,linear(g,x,y,x+w,y,cs),Math.min(w/3,h/3,5),'#00000086',1);
  line(g,[[x+1,y+1],[x+w-1,y+1]],'#ffffff70',1.6);
}
// Draw back wall, meniscus and absorption before the interior. Add reflective highlights last.
export function vat(g,x,y,w,h,level,colors,interior){
  const base=y+h,rx=w*.5,c=x+rx;
  oval(g,c,base+7,rx+15,11,'#01091175');
  box(g,x,y,w,h,'#b1dcfe0e',14,'#90d8f28a');
  oval(g,c,y,rx,9,'#cfebf91a','#c5eaffad');
  g.save();
  g.beginPath();g.roundRect(x+4,y-40,w-8,h+36,14);g.clip();
  box(g,x+4,level,w-8,base-level,linear(g,x,level,x,base,colors),7);
  oval(g,c,level,rx-4,9,colors[0],'#d2f8ffb5');
  oval(g,c,base-7,rx-5,7,'#bfd9ff22');
  g.restore();interior?.();
  box(g,x,y+1,w,h,linear(g,x,0,x+w,0,['#ccf4ff55','#cbebff05','#d2f9ff00','#8ecdff05','#79bbe93d']),12);
  for(const [offset,wt,alpha] of [[9,3,'bc'],[17,6,'2e'],[w-9,2,'88']]){
    line(g,[[x+offset,y+11],[x+offset,base-14]],'#cfefff'+alpha,wt);
  }
  g.beginPath();g.ellipse(c,y,rx,9,0,0,Math.PI);shape(g,null,'#ebfbffc9',3);
  for(let i=1;i<9;i++){
    const v=mix(y+10,base-8,i/9);
    line(g,[[x+w-14,v],[x+w-(i%2?23:32),v]],'#e8fcff94',1.6);
  }
  line(g,[[x+10,base-3],[x+w-9,base-3]],'#ccf2ffb0',3);
}
export function bubble(g,x,y,r){
  oval(g,x,y,r,r,'#bcf9ff17','#d3fbffbd',1.2);
  oval(g,x-r*.33,y-r*.4,r*.31,r*.2,'#ffffffc9');
}
export function wire(g,path,t,count=7,sign=1){
  line(g,path,'#020911',11);line(g,path,'#816143',7);
  line(g,path,'#d79556',3);
  const ls=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
  const length=ls.reduce((a,b)=>a+b,0);
  for(let i=0;i<count;i++){
    let d=mod(t*sign+i/count)*length,j=0;
    while(j<ls.length-1&&d>ls[j])d-=ls[j++];
    const [u,v]=path[j],[a,b]=path[j+1],f=d/(ls[j]||1);
    const x=mix(u,a,f),y=mix(v,b,f);
    oval(g,x,y,7,7,ice,'#245879',1);
    line(g,[[x-3,y],[x+3,y]],ink,2);
  }
}
export function bulb(g,x,y,level=1){
  if(level)halo(g,x,y,78,'#ffc961',level*.55);
  metal(g,x-15,y+24,30,22);
  for(let j=0;j<4;j++)line(g,[[x-14,y+28+5*j],[x+14,y+25+5*j]],'#354556',2.5);
  oval(g,x,y,32,32,level?'rgba(255,212,117,'+(.1+level*.38)+')':'#233346','#d2e7ffcc');
  line(g,[[x-9,y+25],[x-14,y],[x-5,y-6],[x,y+2],[x+4,y-6],[x+13,y],[x+8,y+25]],level?gold:'#8797ab',3);
  if(level)halo(g,x,y,23,'#fff7be',level);
  oval(g,x-13,y-19,8,4,'#ffffffa0');
}
export function setup(g){
  g.save();g.beginPath();g.rect(0,0,880,480);g.clip();
  g.lineCap='round';g.lineJoin='round';
}
