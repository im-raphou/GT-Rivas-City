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

/* Additional courtyard ground appearance. Only broad coloured areas
   observed in current ortho; heights approximate, private access unchanged. */
function buildSurveyCourtyardGround(A,data,lowestRoof,emit){
 const out=[],vector=r=>r.map(p=>new T.Vector2(...p));
 for(const hole of data.holes){
  const marks=[];
  for(const [kind,rings] of Object.entries(data.detail||{}))for(const r of rings)
   if(r.every(p=>lunaInside(p,hole)))marks.push({kind,r});
  if(!marks.length)continue;
  const [l,h,t,b]=[Math.min(...hole.map(p=>p[0])),Math.max(...hole.map(p=>p[0])),Math.min(...hole.map(p=>p[1])),Math.max(...hole.map(p=>p[1]))];
  let hi=Math.max(...hole.map(p=>heightAt(...p)));
  for(let x=l;x<=h;x+=1.2)for(let z=t;z<=b;z+=1.2)if(lunaInside([x,z],hole))hi=Math.max(hi,heightAt(x,z));
  const y=Math.min(lowestRoof-1.6,hi+.09);
  if(y<hi-.02)continue;
  const fill=(r,holes,y,c)=>{
   const all=[...r,...holes.flat()],col=new T.Color(c);
   for(const tri of T.ShapeUtils.triangulateShape(vector(r),holes.map(vector)))for(const i of tri)emit(A.roofs,all[i],y,col);
  };
  fill(hole,marks.map(m=>m.r),y,0xb6b39e);
  for(const m of marks){const c=m.kind==='water'?0x3784a7:0x708455,yy=y+(m.kind==='water'?-.025:.023);fill(m.r,[],yy,c);m.y=yy;m.color=c;}
  const trees=[];
  for(const m of marks)if(m.kind==='garden'&&m.r.length===4){
   const q=m.r,w=Math.min(projected(q[0],q[1]),projected(q[1],q[2])),radius=Math.min(2.6,w*.19);
   // Representative leafy crowns clustered in the visible garden. These
   // are not surveyed individual trees or exact garden/entrance geometry.
   for(const v of [.24,.50,.76])for(const u of [.25,.75]){
    const p=fundMix(fundMix(q[0],q[1],u),fundMix(q[3],q[2],u),v),h=1.5*radius+1.3;
    if(lunaInside(p,m.r)&&m.y+h<lowestRoof-.45)trees.push({p,y:m.y,radius,h,garden:m.r});
   }
  }
  out.push({hole,y,marks,trees});
 }
 return out;
}
