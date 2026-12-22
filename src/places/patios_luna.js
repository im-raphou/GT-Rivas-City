/* The seven clearly visible water surfaces traced from IGN PNOA.
   Annotation frame: EPSG:25830, 453360,4468760,454650,4470150,
   1935 × 2085 pixels, crop offset 280,410. No embedded tiles. */
const lunaWaterPx={
 '17520082':[[150,139],[168,137],[170,145],[152,148]],
 '17520081':[[289,106],[300,105],[302,123],[290,124]],
 '2657416':[[595,74],[611,73],[611,83],[595,84]],
 '2657415':[[728,82],[730,74],[739,65],[751,60],[754,83],[740,86]],
 '2657418':[[880,69],[903,67],[904,81],[882,83]],
 '5391365':[[766,290],[782,289],[784,307],[768,308]],
 '2657419':[[902,282],[907,277],[915,281],[919,289],[926,297],[920,302],[913,299],[905,292]]
};
const lunaInside=(p,r)=>r.reduce((b,[x,z],i)=>{
 const [w,k]=r[(i+1)%r.length];return (z>p[1])!==(k>p[1])&&p[0]<(w-x)*(p[1]-z)/(k-z)+x?!b:b;
},false);
function buildLunaVoids(A,id,q,rings,Y,storeys,emit,col){
 const to2=ring=>ring.map(p=>new T.Vector2(...p)),seen=[];
 const paint=(outer,holes,y,c)=>{
  const all=[...outer,...holes.flat()],color=new T.Color(c);
  for(const tri of T.ShapeUtils.triangulateShape(to2(outer),holes.map(to2)))for(const i of tri)
   emit(A.roofs,all[i],y,color);
 };
 const uvToLocal=([u,v])=>{
  const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
  const x=453360+(u+280)/1.5-E,z=4470150-(v+410)/1.5-N;
  return [(x*d-z*c)/det,(z*a-x*b)/det];
 };
 for(const r of rings){
  let base=null,water=null;
  // Large pools/courts clearly visible in PNOA. For the other cavities we
  // deliberately leave the original scene at the bottom, not a guessed patio.
  const pool=lunaWaterPx[id]?.map(uvToLocal);
  if(pool?.every(p=>lunaInside(p,r))){
   const [l,h,t,b]=[Math.min(...r.map(p=>p[0])),Math.max(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[1]))];
   let hi=Math.max(...r.map(p=>heightAt(...p)));
   for(let x=l;x<=h;x+=1.2)for(let z=t;z<=b;z+=1.2)if(lunaInside([x,z],r))hi=Math.max(hi,heightAt(x,z));
   base=Math.min(Y-2,hi+.09);
   paint(r,[pool],base,0xb6b39e);
   paint(pool,[],base-.031,0x3784a7);
   water=pool;
  }
  for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(L<.10)continue;
   const g0=Math.min(base??heightAt(...a)-.20,Y-.24),g1=Math.min(base??heightAt(...b)-.20,Y-.24);
   const count=Math.max(1,Math.round(L/3.3)),style=L>=3.3?2.5:2,tone=col.clone().lerp(new T.Color(0xc3bbad),.38);
   for(const [p,y,u,v] of [[a,g0,0,0],[b,g1,count,0],[b,Y,count,storeys],[a,g0,0,0],[b,Y,count,storeys],[a,Y,0,storeys]])
    emit(A.walls,p,y,tone,u+.012,v,style);
  }
  seen.push({r,base,water});
 }
 return {id,q,rings,roofY:Y,storeys,seen};
}
