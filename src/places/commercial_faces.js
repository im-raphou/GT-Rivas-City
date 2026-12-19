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
