/* Two mapped pedestrian links for the Clarín stairs. Do not pave the
   cycle crossing or extend the upper link into unmapped routes. */
const clarinAccess=(()=>{
 const fromWay=id=>EXPANSION.r[EXPANSION.rTags.findIndex(t=>t[0]===id)]?.[0];
 const lower=fromWay('367909248'),upper=fromWay('367909246');
 const road=D.r.filter(([q,w,c])=>q.some(p=>p[0]>-530&&p[0]<-415&&p[1]>-738&&p[1]<-643)&&
  ['tertiary','secondary','primary','residential','service','unclassified','living_street','cycleway'].includes(c));
 const verts=[],features=[];
 function distance(p,q){
  let d=Infinity;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],x=b[0]-a[0],z=b[1]-a[1];
   const u=clampN(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1);
   d=Math.min(d,Math.hypot(p[0]-a[0]-x*u,p[1]-a[1]-z*u));
  }
  return d;
 }
 for(const [id,q] of [['367909248',lower],['367909246',upper?.slice().reverse()]]){
  if(!q||q.length<2)continue;
  const a=q[0],b=q[1],L=projected(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  const point=(s,w)=>[a[0]+u*s-v*w,a[1]+v*s+u*w];
  const ok=p=>!curbGrid.carriageway(...p)&&!road.some(([p2,w])=>distance(p,p2)<w*.5+.09);
  let length=0,minBikeGap=Infinity;
  for(let s=0;s<L-1e-5;){
   const t=Math.min(L,s+.16),w=.71;
   const corners=[point(s,-w),point(t,-w),point(t,w),point(s,w)];
   if(!corners.every(ok)||!ok(point((s+t)*.5,0)))break;
   const ht=p=>heightAt(...p)+.055;
   const pts=corners.map(p=>[p[0],ht(p),p[1]]);
   for(const i of [0,1,2,0,2,3])verts.push(...pts[i]);
   for(const p of corners)for(const [axis,w,c] of road)if(c==='cycleway')minBikeGap=Math.min(minBikeGap,distance(p,axis)-w*.5);
   length=t;s=t;
  }
  features.push({id,length,from:a,to:point(length,0),minBikeGap,trace:q});
 }
 if(verts.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb8aa98,roughness:.95,side:T.DoubleSide}));
  m.name='Clarín accesos pavimentados';m.receiveShadow=true;scene.add(m);
 }
 return features;
})();
