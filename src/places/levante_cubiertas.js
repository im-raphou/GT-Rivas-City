/* Terrace-row finishes for detached OSM footprints. The roof plane and
   any cadastral steps keep their original elevations. Bands are stylized. */
function levanteRoofPlan(id,q){
 const source=levanteRoofFamilies[id];if(!source)return null;
 const [family,[u,v],tone]=source,U=Math.hypot(u,v),n=[u/U,v/U];
 const score=p=>n[0]*p[0]+n[1]*p[1],t=q.map(score),lo=Math.min(...t),hi=Math.max(...t);
 const d=hi-lo;if(d<5||d>19)return null;
 const seed=Number(id)%17;
 const base=new T.Color(tone==='sand'?0xc2a489:0xb99d86).multiplyScalar(.92+seed*.009);
 const shells=[
  [lo-.1,lo+Math.min(1.7,d*.19),new T.Color(0xc9ae96)],
  [lo+Math.min(1.7,d*.19),hi-Math.min(2.6,d*.24),new T.Color(tone==='sand'?0xa78971:0xa38069)],
  [hi-Math.min(2.6,d*.24),hi+.1,new T.Color(tone==='sand'?0xc8bcad:0xc2ad9e)]
 ];
 const D=(v,b,s)=>(score(v)-b)*s;
 function cut(p,b,s){
  const k=[];if(!p.length)return k;
  let a=p.at(-1),d=D(a,b,s);
  for(const z of p){
   const e=D(z,b,s);
   if((d>=0)!==(e>=0))k.push([a[0]+(z[0]-a[0])*d/(d-e),a[1]+(z[1]-a[1])*d/(d-e)]);
   if(e>=0)k.push(z);a=z;d=e;
  }
  return k;
 }
 function fill(A,p,y,emit,area){
  let painted=0,ntri=0;
  for(const tri of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))for(const [a,b,color] of shells){
   const poly=cut(cut(tri.map(i=>p[i]),a,1),b,-1);
   const C=color.clone().multiplyScalar(.946+seed*.0068);
   for(let j=1;j<poly.length-1;j++){
    const pts=[poly[0],poly[j],poly[j+1]],a=area(pts);
    if(a<1e-8)continue;
    for(const P of pts)emit(A.roofs,P,y,C,score(P),n[1]*P[0]-n[0]*P[1],2);
    painted+=a;ntri++;
   }
  }
  return {painted,ntri};
 }
 function wall([x,z],[a,b]){
  const L=Math.hypot(x-a,z-b);
  return L>=2.1&&Math.abs((b-z)*n[0]-(a-x)*n[1])/L>.70?7.5:7;
 }
 return {id,family,base,fill,wall,d};
}
