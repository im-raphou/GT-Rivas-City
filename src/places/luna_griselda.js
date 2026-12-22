/* Griselda Pascual: OSM relation 2657417, inner way 197906555.
   Patio details interpreted from IGN PNOA, not survey or access mapping. */
const griseldaRing=[[419.23,-2351.27],[425.50,-2287.66],[473.60,-2292.50],[467.44,-2356.13]];
function buildGriselda(A,q,roofY,emit,area){
 const inner=griseldaRing, to2=r=>r.map(([x,z])=>new T.Vector2(x,z));
 const fill=(outer,holes,y,col)=>{
  const points=[...outer,...holes.flat()], color=new T.Color(col);
  for(const tri of T.ShapeUtils.triangulateShape(to2(outer),holes.map(to2)))for(const i of tri)
   emit(A.roofs,points[i],typeof y==='function'?y(points[i]):y,color);
 };
 const d=datumOf(q), patio=Math.min(d.cy+.48,roofY-6);
 const rect=(x,z,w,l)=>{
  // Same orientation as the short edge of the inner ring.
  const a=-.100,b=Math.sqrt(1-a*a);
  return [[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]].map(([u,v])=>[x+b*u-a*v,z+a*u+b*v]);
 };
 const lawn=rect(444.5,-2322.7,19,24),stone=rect(444.5,-2322.7,13.3,17.4),water=rect(444.5,-2322.7,7.2,14.4);
 fill(q,[inner],roofY,0xb7b2a1);
 fill(inner,[lawn],patio,0xc0b9a7);
 fill(lawn,[stone],patio+.021,0x849663);
 fill(stone,[water],patio+.041,0xe3dbc8);
 fill(water,[],patio+.016,0x3683ad);
 const side=(a,b,y0,y1,c,u=0,v=0,style=0,g0=y0,g1=y0)=>{
  const color=new T.Color(c);
  for(const [p,y,s,t] of [[a,g0,0,0],[b,g1,u,0],[b,y1,u,v],[a,g0,0,0],[b,y1,u,v],[a,y1,0,v]])
   emit(A.walls,p,y,color,s+.012,t,style);
 };
 const facades=[];
 for(const [index,ring] of [q,inner].entries()){
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(L<.12)continue;
   const floors=7, g0=index?patio:Math.min(heightAt(...a)-.20,roofY-.20),g1=index?patio:Math.min(heightAt(...b)-.20,roofY-.20);
   const usable=L>=4.5;
   side(a,b,0,roofY,index?0xc6bba8:0xbbb5a8,Math.max(1,Math.round(L/(index?3.5:3.85))),floors,usable?6.5:6,g0,g1);
   if(usable)facades.push({index,L});
  }
 }
 const pointIn=(p,r)=>r.reduce((b,[x,z],i)=>{const [w,k]=r[(i+1)%r.length];return (z>p[1])!==(k>p[1])&&p[0]<(w-x)*(p[1]-z)/(k-z)+x?!b:b;},false);
 const strips=[[431.9,-2358.5],[440.5,-2359.4],[451.4,-2360.4],[460.7,-2361.3],[431.5,-2283.0],[441.5,-2284.0],[452.9,-2285.0],[463,-2286],[414.7,-2341],[416.1,-2327],[417.2,-2314],[418.5,-2300],[474.1,-2341],[475.4,-2328],[476.7,-2314],[478,-2300]];
 const panels=[];
 for(const [x,z] of strips){
  const sideways=x<420||x>474,p=rect(x,z,sideways?2.5:6.5,sideways?6.5:2.5);
  if(!p.every(v=>pointIn(v,q)&&!pointIn(v,inner)))continue;
  const y=roofY+.27;fill(p,[],y,0x374957);
  p.forEach((v,i)=>side(v,p[(i+1)%4],roofY,y,0x606966));
  panels.push({p,y});
 }
 return {id:'2657417',q,inner,facades,panels,water,patio,roofY,pointIn,patioM2:area(inner)};
}
