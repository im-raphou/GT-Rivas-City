/* Monte Ciruelo, patio posterior. PNOA corridor and storefront photo are
   references only. The storefront face follows the establishment's own map;
   exact door measurements, interior and pedestrian connectivity are not inferred. */
const cirueloFront=(()=>{
 const b=D.b.find(b=>b[3]==='668837467');if(!b)return null;
 const q=b[0],a=q[44],last=q[45];if(!a||!last||Math.hypot(a[0]-11.32,a[1]+704.33)>.1)return null;
 const L=projected(a,last),dx=(last[0]-a[0])/L,dz=(last[1]-a[1])/L;
 const side=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0));
 const e={a,L,dx,dz,nx:dz*side,nz:-dx*side},door=4.30,window=1.53;
 const foot=localPt(e,door,.24),Y=heightAt(...foot),visit=localPt(e,door-2.7,5.25);
 const finish=0x9b624c,stone=0xaf9e86,frame=0x31443d,glass=0x526265;
 const panel=(c,u,y,v,w,h,d)=>edgeBox(c,e,u,Y+y,v,w,h,d);
 // Ground floor along the existing building edge; no extra building or collider.
 panel(finish,3.8,1.49,.07,6.94,3.12,.18);
 panel(stone,3.8,3.06,.53,7.03,.22,1.21);
 panel(frame,3.8,2.95,1.12,7.03,.052,.045);
 for(const u of [.55,2.84,5.52,7.21]){
  panel(finish,u,1.48,.29,.45,2.97,.50);
  for(let i=1;i<25;i++)panel(0xa9826c,u,i*.115,.542,.447,.012,.008);
 }
 panel(glass,window,1.58,.202,2.04,1.65,.041);
 panel(stone,window,.729,.300,2.09,.066,.276);
 panel(0x293d32,door,1.23,.193,2.08,2.45,.055);
 for(const [u,w,y,h] of [[window,2.02,.810,1.58],[door,2.02,.10,2.28]]){
  for(let i=0;i<11;i++)panel(frame,u+w*(i/10-.5),y+h/2,.295,.027,h,.030);
  for(const s of [.0,.41,1])panel(frame,u,y+h*s,.296,w+.015,.044,.036);
 }
 panel(0xbcb7a1,door,2.715,.26,2.35,.41,.13);
 sign('MOSAICO',e,door,Y+2.715,.337,2.29,.40,'#274c42');
 // Small blade sign visible under the canopy in the exterior photograph.
 const pivot=localPt(e,3.04,.48),perp={a:pivot,dx:e.nx,dz:e.nz,nx:e.dx,nz:e.dz};
 edgeBox(0xb7b5a4,perp,.34,Y+2.798,0,.68,.336,.046);
 sign('MOSAICO',perp,.34,Y+2.798,.027,.65,.31,'#334741');
 return {id:'ref-mosaico',near:foot,visit,face:e,name:'Centro de Estudios Mosaico'};
})();
