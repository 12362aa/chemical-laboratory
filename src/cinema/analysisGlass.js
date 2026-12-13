// Bench optics shared only by the two original films. Distances are illustrative.
export const tau=Math.PI*2, {sin,cos}=Math;
export const clamp=x=>Math.max(0,Math.min(x,1));
export function ease(p,a=0,b=1){const v=clamp((p-a)/(b-a));return v*v*(3-2*v)}
export const rand=i=>{const v=sin(i*1.345+4)*23466.73;return v-Math.floor(v)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export function mix(a,b,t){
  let c='#';
  for(const k of [1,3,5])c+=Math.round(lerp(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),clamp(t))).toString(16).padStart(2,'0');
  return c;
}
export function grad(g,x,y,X,Y,...cs){const f=g.createLinearGradient(x,y,X,Y);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f}
export function finish(g,c,b,w=1.5){if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
export function oval(g,x,y,r,h,c,b,w){g.beginPath();g.ellipse(x,y,r,h,0,0,tau);finish(g,c,b,w)}
export function box(g,x,y,w,h,c,r=4,b,d){g.beginPath();g.roundRect(x,y,w,h,r);finish(g,c,b,d)}
export function path(g,xy,c,b,w){g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);if(c)g.closePath();finish(g,c,b,w)}
export const line=(g,xy,b='#bdd8da',w=2)=>path(g,xy,null,b,w);
export function label(g,t,x,y,size=24,c='#edf8ef',max=420){
  g.save();g.direction=/^[^A-Za-z]*[\u0600-\u06ff]/.test(t)?'rtl':'ltr';g.font='700 '+size+'px Tajawal, Arial';g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y,max);g.restore()
}
export function glow(g,x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');oval(g,x,y,r,r,a)}
export function bead(g,x,y,r,c,dark='#111521'){
 const a=g.createRadialGradient(x-r*.35,y-r*.45,0,x,y,r);
 a.addColorStop(0,'#f4ffff');a.addColorStop(.28,mix(c,'#ffffff',.18));a.addColorStop(.57,c);a.addColorStop(.93,mix(c,dark,.65));a.addColorStop(1,c);oval(g,x,y,r,r,a);
}
export function bench(g,y=364){
 box(g,6,y,868,465-y,grad(g,0,y,0,465,'#7a919136','#61929a1a','#08121e16'),8);
 line(g,[18,y,862,y],'#c8effe44',1);
}
export const metal=(g,x,w)=>grad(g,x,0,x+w,0,'#435362','#b5ccd3','#efffff','#71838f','#3b495c','#8498ac');
export const glass=(g,x,w)=>grad(g,x,0,x+w,0,'#b5f3fc78','#bbfaff26','#efffff06','#a5e2ef00','#89bec321','#edffff84');
export function drop(g,x,y,r,c='#9adef6'){
 g.beginPath();g.moveTo(x,y-r*1.8);g.bezierCurveTo(x+r*.3,y-r*.8,x+r*1.75,y+r*.3,x,y+r);g.bezierCurveTo(x-r*1.75,y+r*.3,x-r*.3,y-r*.8,x,y-r*1.8);finish(g,c,'#d4fbff',1);
 oval(g,x-r*.33,y,r*.16,r*.39,'#ffffffbd')
}
export function nozzle(g,x,y,p,h,c='#9feaf9'){
 let v=p/.18;
 const up=ease(v,1.1,1.75);
 g.save();g.translate(x,y-up*57);
 box(g,-13,-90,26,65,glass(g,-13,26),5,'#d0fbfb');
 box(g,-9,-82,18,55,c+'af',4);
 path(g,[-13,-25,13,-25,5,-7,5,0,-5,0,-5,-7],glass(g,-13,26),'#c9edf9');
 g.restore();
 if(v<1)drop(g,x,y+6+(h-6)*v*v,7+2*sin(v*Math.PI),c);
 if(v>=1&&v<1.5)oval(g,x,y+h,7+80*(v-1),3+12*(v-1),null,'#dcffff96',1.8)
}
export function gas(g,x,y,p,c='#9fcada',amount=1,r=38){
 for(let i=0;i<13;i++){
  let u=(p*2.63+rand(i))%1,k=rand(i+4);
  g.save();g.globalAlpha*=amount*(.2+.55*k)*sin(Math.PI*u);
  glow(g,x+sin(i*2.3+6*u)*r*u,y-u*105,15+r*(.48+u*.54),c+'cb');g.restore()
 }
}
export function foam(g,x,bottom,w,h,p,amount=1){
 g.save();g.globalAlpha*=clamp(amount);
 for(let i=0;i<27;i++){
  const f=(rand(i)+p*(3+rand(2*i)*4))%1,yy=bottom-h*f,
    xx=x+(rand(i+130)-.5)*w+sin(9*f+i)*5,r=(2+rand(i+15)*5)*(.65+f*.55);
  oval(g,xx,yy,r,r*.92,'#cbebfd30','#d7ffffaa',1.1);
  oval(g,xx-r*.36,yy-r*.42,r*.26,r*.19,'#ffffffdf')
 }g.restore()
}
export function precip(g,x,y,r,h,p,color,alpha,gel=false){
 if(alpha<.001)return;
 g.save();g.globalAlpha*=clamp(alpha);
 const m=ease(p,.03,.85);
 const shade=grad(g,x,y,x,y+h,color+'00',color+'37',color+'9f',color);
 box(g,x-r,y+h*(.1+.42*m),2*r,h*(.9-.42*m),shade);
 for(let i=0;i<90;i++){
   const u=rand(i+167),v=rand(i),k=rand(i+5);
   const f=clamp((p-u*.32)*1.48),spread=clamp(1.75*f);
   const xx=x+(v*2-1)*r*spread+sin(i+p*7)*(8-5*f);
   const yy=y+h*(.06+.94*(1-(1-f)**1.3)*(.44+.56*k))+(1-m)*sin(i+10*p)*11;
   const size=(gel?11:4)*(u+.53);
   oval(g,xx,yy,size,size*(.7+.45*v),color+(gel?'58':'a1'));
 }
 g.restore()
}
// Open borosilicate tube. All precipitation, dissolution and bubbles are clipped to the liquid volume.
export function tube(g,x,p,z={}){
 const r=z.r||61,l=x-r,R=x+r,top=z.top||122,bottom=z.bottom||380,w=r*2;
 const k=ease(p,.18,.72),m=z.add===false?0:k;
 const y=(z.level||222)-9*m;
 const solution=mix(z.from||'#809fae',z.to||z.from||'#809fae',k);
 const opacity=z.from||z.to?'e3':'65';
 const outline=pad=>{g.beginPath();g.moveTo(l+pad,top);g.lineTo(l+pad,bottom-r);g.arc(x,bottom-r,r-pad,Math.PI,0,true);g.lineTo(R-pad,top)};
 oval(g,x,bottom+6,r+15,11,'#020a1668');
 outline(0);finish(g,glass(g,l,w),'#b4dae3',2);
 g.save();outline(5);g.clip();
 const liquid=grad(g,l,y,R,y,solution+'aa',solution+opacity,solution+opacity,solution+'80');
 box(g,l,y,w,bottom-y,liquid);
 oval(g,x,y,r-4,10,solution+'c0','#deffff8a');
 if(z.ring){
   const a=y+68;
   box(g,l,a,w,bottom-a,'#bfd3d6b6');
   oval(g,x,a,r-5,8,'#bdd1bd','#ebdbc3');
   g.save();g.globalAlpha*=ease(p,.15,.65);
   oval(g,x,a,r-5,9,'#9b5d3395','#74401a',7);
   oval(g,x,a-2,r-7,7,null,'#dc915c',2);g.restore()
 }
 if(z.copper){for(let j=0;j<5;j++)line(g,[x-25+7*j,bottom-19-j,x-12+10*j,bottom-36,j*7+x-7,bottom-17],'#e79164',5)}
 if(z.iron){
  g.save();g.translate(x,bottom-14);g.rotate(-.2);
  const iw=24-(z.bubbles?9*k:0);
  box(g,-iw,-110,2*iw,109,metal(g,-iw,2*iw));box(g,-iw-6,-117,2*iw+12,10,'#b6c6d0');g.restore()
 }
 g.save();g.beginPath();g.rect(l,y-4,w,bottom-y);g.clip();
 if(z.solid){
   const a=z.dissolve?1-ease(p,.21,z.slow?.9:.64):z.present?1:ease(p,.18,.47);
   precip(g,x,y,r,bottom-y,z.dissolve||z.present?.98+p*.05:clamp((p-.16)*1.22),z.solid,a,z.gel)
 }
 if(z.bubbles)foam(g,x,bottom-30,w*.68,bottom-30-y,p,z.add===false?1:ease(p,.18,.35));
 if(z.to){
   for(let j=0;j<9;j++){
    const a=clamp((p-.18)*1.68);
    g.save();g.globalAlpha*=sin(Math.PI*a)*.65;
    glow(g,x+sin(4*a+j*.53)*j*4,y+12+j*13*a,32+j*3,z.to+'dc');g.restore()
   }
 }
 g.restore();
 if(z.vapor)gas(g,x,top+64,p,z.vapor,ease(p,.14,.55),r*.78);
 g.restore();
 outline(0);finish(g,grad(g,l,0,R,0,'#b6e6f831','#efffff09','#b7c6d500','#cdeeff38'),'#b3defba0',2);
 line(g,[l+11,top+12,l+11,bottom-r-16],'#fff9',4);
 line(g,[l+18,top+17,l+18,bottom-r-37],'#ffffff5a',1.6);
 line(g,[R-11,top+21,R-11,bottom-r-14],'#fff7',2);
 oval(g,x,top,r+4,11,'#87e0f517','#e0f4f9',2.7);
 oval(g,x,top+1,r-2,8,null,'#8bafb9',1.8);
 if(z.add!==false)nozzle(g,x,66,p,y-66,z.reagent);
 if(z.vapor)gas(g,x,top+6,p,z.vapor,ease(p,.22,.62));
 if(z.title)label(g,z.title,x,bottom+31,25,z.tint||'#a5f1df',z.width||255);
 if(z.foot)label(g,z.foot,x,bottom+66,22,'#f7fcfc',z.width||255)
}
