/* Reference-driven street details, not copied photo textures. */
const signedStores=(()=>{
 const done={};
 for(const [id,title,look,wood] of [['1074630676','Tiendanimal',[1714,2268],true]]){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q,h]=row,sum=q.reduce((r,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return r+x*b-z*a;},0),dir=Math.sign(sum)||1;
  const es=q.map((a,i)=>{const b=q[(i+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,L,dx:dx/L,dz:dz/L,nx:dz/L*dir,nz:-dx/L*dir};});
  const score=e=>{const [x,z]=localPt(e,e.L*.5),dist=Math.max(2,Math.hypot(look[0]-x,look[1]-z));return e.L*.16+10*((look[0]-x)*e.nx+(look[1]-z)*e.nz)/dist;};
  const e=es.filter(a=>a.L>5).sort((a,b)=>score(b)-score(a))[0];
  const u=e.L*.50,[x,z]=localPt(e,u,.30),y=heightAt(x,z),W=wood?Math.min(e.L*.77,21.9):Math.min(e.L*.89,9.3),edge=wood?.46:.30;
  edgeBox(wood?0xa58661:0x495257,e,u,y+(wood?2.16:2.86),.196,W,wood?4.3:5.7,.32);
  if(wood)for(let i=0;i<34;i++){
   const k=u+W*(i+.50)/34-W/2;
   edgeBox(i%7===0?0x9b805f:i%3===0?0xb19068:0xad936d,e,k,y+2.18,.380,W/34-.026,4.23,.036);
  }
  for(const [v,w] of (wood?[[-W*.202,W*.43],[W*.218,W*.38]]:[[0,W-.20]])){
   edgeBox(0x546a6e,e,u+v,y+(wood?1.00:2.16),edge,w,wood?1.87:4.15,.095);
   for(let j=0;j<=4;j++)edgeBox(0x414a4c,e,u+v+w*(j/4-.5),y+(wood?1.00:2.16),edge+.057,.058,wood?1.93:4.21,.059);
   edgeBox(0x5c6769,e,u+v,y+(wood?1.94:2.73),edge+.055,w+.050,.087,.089);
  }
  edgeBox(0x454c4c,e,u,y+(wood?4.22:5.69),.65,W+.37,.19,1.30);
  sign(title,e,u,y+(wood?2.99:4.79),edge+.091,W*.9,wood?.89:.89,wood?'#86df43':'#f28852');
  done[id]={name:title,look:localPt(e,u,Math.min(17,W)),front:[x,z]};
 }
 return done;
})();

/* Los Artos / Mercadona César Manrique. Geometry uses the existing OSM outline,
   not a second store shell. The public façade reference is the listing photo
   (LoopNet 37764302 and Idealista cadastral 4174402VK5647S). */
const losArtosFacade=(()=>{
 const row=D.b.find(b=>b[3]==='456140257');if(!row)return null;
 const q=row[0];
 const dir=Math.sign(q.reduce((sum,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-z*a;},0))||1;
 const facade=(a,b)=>{const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};};
 const e=facade(q[0],q[1]),side=facade(q[11],q[0]); // Frontage along the mapped service apron.
 const frontage=(e,u,n)=>{const [x,z]=localPt(e,u,n);return heightAt(x,z);};
 const clad=0xc8beaa,joint=0xa79d89,metal=0x5f615b,pier=0xa89b80,charcoal=0x464d4b;
 const ground=frontage(e,15,.20);
 const split=[{u:7.15,w:8.30,h:4.28,label:'LOS ARTOS'},{u:17.95,w:10.35,h:3.72,label:'MERCADONA'}];
 // Beige slab grid around the two separate photographed commercial openings.
 const low=ground-.22,upper=ground+6.05,span=28.65;
 edgeBox(clad,e,span/2,(upper+low)*.5,.075,span,upper-low,.21);
 for(let u=.2;u<span;u+=2.41){edgeBox(joint,e,u,(upper+low)*.5,.188,.021,upper-low,.024);}
 for(let y=low+.73;y<upper-.15;y+=.73)edgeBox(joint,e,span/2,y,.190,span,.012,.026);
 const returnGround=frontage(side,side.L*.5,.15);
 edgeBox(clad,side,side.L/2,returnGround+2.94,.085,side.L,6.17,.23);
 for(let y=returnGround+.52;y<returnGround+5.82;y+=.73)edgeBox(joint,side,side.L/2,y,.212,side.L,.012,.022);
 // Independently framed envelope; door panes are modelled, not a counted real pane survey.
 for(const [i,d] of split.entries()){
  const y=frontage(e,d.u,.22),w=d.w,h=d.h,n=.24;
  edgeBox(charcoal,e,d.u,y+h/2,n,w,h,.20);
  for(let k=0;k<6;k++){
   const off=d.u+w*((k+.5)/6-.5);
   edgeBox([0x4c6666,0x405655,0x506365][k%3],e,off,y+h*.47,n+.11,w/6-.063,h*.89,.047);
   edgeBox(metal,e,off-w/12,y+h*.48,n+.137,.036,h*.97,.044);
   edgeBox(0x82a1a0,e,off,y+h*.80,n+.138,w/6-.061,h*.15,.021);
  }
  edgeBox(metal,e,d.u,y+h*.627,n+.17,w,.074,.051);
  edgeBox(metal,e,d.u,y+.08,n+.169,w,.083,.101);
  for(const a of [-1,1]){
   edgeBox(pier,e,d.u+a*(w*.5+.057),y+h*.5,n+.067,.19,h+.14,.29);
   const v=d.u+a*.19;edgeBox(0xc0c0af,e,v,y+1.00,n+.177,.044,.40,.047);
  }
  const header=y+h+.32,back=i?0xe9e9d8:0xbdb6a2;
  edgeBox(back,e,d.u,header,n+.035,w+.20,.66,.29);
  sign(d.label,e,d.u,header,n+.190,w*.93,.64,i?'#006a36':'#353f3c');
  if(i){
   // Inner line of double glazing, shown dark behind the front door frames.
   edgeBox(0x344c47,e,d.u,y+1.24,n+.167,3.55,2.38,.016);
   for(const a of [-1,0,1])edgeBox(0xa6b1a3,e,d.u+a*1.72,y+1.23,n+.181,.032,2.38,.016);
   edgeBox(0xc0c2ae,e,d.u,y+2.42,n+.182,3.49,.051,.035);
  }
 }
 // Visual terrace trim above the glazed openings; occupies only the existing front façade.
 edgeBox(0xb9b09b,e,span/2,upper-.089,.202,span,.19,.33);
 edgeBox(0xa6a59a,e,span/2,upper-.239,.198,span,.058,.15);
 return {osmFootprint:'w456140257',osmStore:'n4524192288',street:'César Manrique 2',
  model:'frente exterior aproximado',observedOpenings:2,shop:localPt(e,split[1].u,.35),
  front:localPt(e,13.4,.2),view:localPt(e,11.8,14),bodyUnchanged:true};
})();
