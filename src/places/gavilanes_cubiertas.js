/* Each original polygon keeps its datum and height. Separate street/central/
   rear tones from the visible row layout, not a reconstruction of windows. */
const gavilanesRoofAudit=[],gavilanesColliderAdded=new Set();
function gavilanesCover(row,q,y,seed,roofs,T,full,levels,tones){
 const [family,[u,v],tone]=row;
 const f=p=>p[0]*u+p[1]*v,ts=full.map(f),lo=Math.min(...ts),hi=Math.max(...ts),depth=hi-lo;
 const faces=[],bound=[lo-.01,lo+depth*.21,hi-depth*.24,hi+.01];
 const colors=(tones||(tone==='warm'?[0xccb8a5,0xa8826d,0xb5a497]:[0xc4b8aa,0xb1a190,0xa99d91])).map(c=>new T.Color(c).multiplyScalar(.96+(seed%13)*.006));
 const clip=(part,b,s)=>{
  if(!part.length)return part;
  const out=[];let p=part.at(-1),d=(f(p)-b)*s;
  for(const a of part){
   const e=(f(a)-b)*s;
   if((d>=0)!==(e>=0))out.push([p[0]+(a[0]-p[0])*d/(d-e),p[1]+(a[1]-p[1])*d/(d-e)]);
   if(e>=0)out.push(a);p=a;d=e;
  }
  return out;
 };
 for(const tri of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(let i=0;i<3;i++){
  const c=colors[i],p=clip(clip(tri.map(i=>q[i]),bound[i],1),bound[i+1],-1);
  for(let j=1;j<p.length-1;j++){
   const a=p[0],b=p[j],d=p[j+1],ar=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
   if(Math.abs(ar)<1e-8)continue;
   for(const [x,z] of ar>0?[a,d,b]:[a,b,d])roofs.push(x,y,z,c.r,c.g,c.b);
   faces.push({x:(a[0]+b[0]+d[0])/3,z:(a[1]+b[1]+d[1])/3,area:Math.abs(ar)*.5,band:i});
  }
 }
 return {family,levels,q,y,faces};
}

function flatAlmendrosCover(q,y,seed,roofs,color){
 const faces=[],c=new T.Color(color).multiplyScalar(.96+(seed%13)*.006);
 for(const ix of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[])){
  const [a,b,d]=ix.map(i=>q[i]),A=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
  if(Math.abs(A)<1e-8)continue;
  for(const [x,z] of A>0?[a,d,b]:[a,b,d])roofs.push(x,y,z,c.r,c.g,c.b);
  faces.push({x:(a[0]+b[0]+d[0])/3,z:(a[1]+b[1]+d[1])/3,area:Math.abs(A)*.5});
 }
 return {faces};
}
