/* Standalone McDonald's volume and terrace; profile from user reference + mapped footprint. */
const mcStreet=(()=>{
 const b=D.b.find(b=>b[2]==='mcd'),feature=featured.mcd;if(!b||!feature)return null;
 const q=b[0],E=(a,b,n)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,L,dx:dx/L,dz:dz/L,nx:n*dz/L,nz:-n*dx/L};};
 const w=Math.sign(q.reduce((s,p,i)=>s+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0));
 const es=q.map((p,i)=>E(p,q[(i+1)%q.length],w));
 const y=feature.cy, green=0x456353,metal=0x495458,dark=0x41494b,glass=0x557174;
 for(const [i,e] of es.entries()){
  const u=e.L*.50, W=e.L-.055;
  const vv=(j,h,n,w,hh,d,c)=>edgeBox(c,e,j,y+h,n,w,hh,d);
  vv(u,3.39,.075,W,.95,.22,green);
  vv(u,2.93,.19,W,.18,.26,0x798575);
  vv(u,3.99,.10,W,.17,.23,green);
  if(e.L>15){vv(u,1.52,.16,W-.26,2.51,.19,glass);
   for(let j=0;j<=10;j++){const at=.27+j*W*.095;vv(at,1.49,.28,.072,2.58,.075,dark);}
   vv(u,.95,.28,W-.19,.06,.065,metal);
  }else{
   vv(u,1.58,.154,W-.14,2.65,.17,i===0?0x8c644a:metal);
   if(i===2){vv(u,1.41,.295,4.92,2.45,.10,glass);vv(u,1.45,.36,.078,2.35,.116,dark);}
  }
  if(i===2){sign("McDonald’s",e,u,y+3.45,.224,W*.82,.66,'#eed261');}
  if(i===1){sign("McDonald’s",e,W*.71,y+3.52,.225,W*.47,.65,'#efca6b');}
 }
 // Service box and separate white terrace cover. Local placements inferred from aerial views.
 const patio=es[1],J=patio.L*.43;
 edgeBox(0xa27b58,patio,J,y+.025,4.04,13.50,.105,7.50);
 edgeBox(0xe4ddc9,patio,J-1.6,y+2.67,4.51,7.75,.15,4.51);
 for(const u of [J-5.01,J+1.85])for(const v of [2.4,6.6])edgeBox(0x8c9088,patio,u,y+1.37,v,.102,2.62,.105);
 for(let i=0;i<5;i++){
  const u=J+i*.94-3.8,n= i%2?3.35:5.72;
  edgeBox(0xa09a85,patio,u,y+.73,n,.72,.079,.72);
  edgeBox(0x62615b,patio,u,y+.34,n,.073,.68,.076);
  for(const l of [-1,1])edgeBox(0x9b7855,patio,u+l*.49,y+.37,n,.29,.070,.40);
 }
 for(const [x,z,r] of [[-226.8,137.9,.85],[-223.6,140.8,.73],[-221.6,143.4,.75]])recordBox(0x9c9b8c,x,y+4.19,z,r*1.51,.43,r*1.22,-.72);
 return true;
})();
