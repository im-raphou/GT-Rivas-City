/* A roof terrace on verified visually similar modern housing. Approximate
   heights of parapet and dark equipment/roof slab; no access, interior or
   collision inferred. Shared same-height edges retain a continuous outer rim. */
const coreModern205Audit=[],expModern205Audit=[];
function modernRoof205Plan(id,q,y){
 const data=modernRoof205Data[id];if(!data)return null;
 const colors={base:new T.Color(data.roof==='dark'?0x626a70:0xc2bcae),rim:new T.Color(0xd0c8b7),patch:new T.Color(data.patchTone==='pale'?0xc2bcae:data.patchHeight<.15?0x3e4c54:0x62676b)};
 const faces=[],sides=[];
 const A=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function top(emit,rings,h,kind){
  const coords=rings.flat(),pts=rings.map(r=>r.map(p=>new T.Vector2(...p))),color=colors[kind];
  for(const ix of T.ShapeUtils.triangulateShape(pts[0],pts.slice(1))){
   const [a,b,c]=ix.map(i=>coords[i]),ar=A(a,b,c);if(Math.abs(ar)<1e-8)continue;
   for(const p of ar>0?[a,c,b]:[a,b,c])emit(p,h,color);
   faces.push({q:[a,b,c],h,kind,rc:color.toArray(),area:Math.abs(ar)*.5});
  }
 }
 function raised(emit,rings,h,kind){
  top(emit,rings,y+h,kind);
  for(const ring of rings)for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.012)continue;
   const C=colors[kind].clone().multiplyScalar(.82);
   for(const [p,Y] of [[a,y],[b,y],[b,y+h],[a,y],[b,y+h],[a,y+h]])emit(p,Y,C);
   if(L>.04)sides.push({x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,y:y+h*.5,nx:dz/L,nz:-dx/L,kind});
  }
 }
 function render(emit){
  top(emit,[q],y,'base');
  for(const r of data.rim)raised(emit,r,data.rimHeight,'rim');
  for(const r of data.patches)raised(emit,r,data.patchHeight,'patch');
 }
 return {id,q,y,data,faces,sides,render};
}
