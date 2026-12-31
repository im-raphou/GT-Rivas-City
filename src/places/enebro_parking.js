/* Enebro surface parking apron and planted island traced visually from IGN
 PNOA. The mapped service route and pedestrian/vehicle rules are unchanged. */
const enebroParking=coreGroundBake365?coreGroundStream365.group('enebroParking'):(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(x,y)=>{const u=455335+x/5.6-E,v=4468945-y/5.6-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const plaza=[[811,205],[894,192],[983,224],[1001,407],[993,581],[997,695],[976,818],[934,879],
  [874,931],[828,935],[791,906],[803,794],[800,639],[795,510],[800,385]].map(P=>img(...P));
 const island=[[881,324],[904,326],[908,363],[904,452],[900,543],[896,636],[899,718],[898,754],[890,773],
  [871,771],[866,752],[873,716],[871,639],[875,517],[879,432],[876,369]].map(P=>img(...P));
 const closest=(p,q)=>{
  let min=Infinity;
  for(let i=1;i<q.length;i++){
   const [u,v]=q[i-1],[a,b]=q[i],dx=a-u,dz=b-v,t=clampN(((p[0]-u)*dx+(p[1]-v)*dz)/(dx*dx+dz*dz||1),0,1);
   min=Math.min(min,Math.hypot(p[0]-u-t*dx,p[1]-v-t*dz));
  }
  return min;
 };
 const routes=[1902,1935].map(i=>EXPANSION.r[i][0]);
 const solids=EXPANSION.b.map(b=>b[0]).filter(q=>q.some(p=>plaza.some(c=>projected(c,p)<95)));
 const inSolid=surveyFootprints(solids),nearSolid=surveyWayMask(solids.map(q=>[[...q,q[0]],.16]));
 const ok=p=>!outsideCut(...p)&&!inSolid(...p)&&!nearSolid(...p);
 const M=(p,q)=>p.map((x,i)=>(x+q[i])*.5), crossOf=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const source=surveyTerrain(box(plaza));
 const H=({q:[a,b,c],D},p)=>a[2]+(b[2]-a[2])*crossOf(a,p,c)/D+(c[2]-a[2])*crossOf(a,b,p)/D;
 function g(p){
  let h=-Infinity;
  for(const t of source.query([p[0]-.00002,p[1]-.00002,p[0]+.00002,p[1]+.00002])){
   if(t.q.every((a,i)=>crossOf(a,t.q[(i+1)%3],p)*Math.sign(t.D)>-1e-5))h=Math.max(h,H(t,p));
  }
  return Number.isFinite(h)?h:heightAt(...p);
 }
 const V=(p,dy)=>[p[0],g(p)+dy,p[1]];
 function limit(q,t){
  for(let i=0;i<3;i++){
   const next=[],a=t.q[i],b=t.q[(i+1)%3];if(!q.length)break;
   let p=q.at(-1),d=crossOf(a,b,p)*Math.sign(t.D);
   for(const s of q){
    const e=crossOf(a,b,s)*Math.sign(t.D);
    if((d>=0)!==(e>=0))next.push(fundMix(p,s,d/(d-e)));if(e>=0)next.push(s);p=s;d=e;
   }
   q=next;
  }
  return q;
 }
 const samples={asphalt:[],island:[]},area={asphalt:0,island:0},vertices={asphalt:[],island:[],edge:[]};
 function triangle(k,A,B,C,dep=0){
  const u=M(A,B),v=M(B,C),w=M(C,A);
  if(dep<8&&Math.max(projected(A,B),projected(B,C),projected(C,A))>1.18){
   triangle(k,A,u,w,dep+1);triangle(k,u,B,v,dep+1);triangle(k,w,v,C,dep+1);triangle(k,u,v,w,dep+1);return;
  }
  const m=A.map((x,i)=>(x+B[i]+C[i])/3),cross=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
  if(![A,B,C,u,v,w,m].every(ok)||Math.abs(cross)<.00001)return;
  const poly=cross<0?[A,B,C]:[A,C,B],bounds=box(poly),dy=k==='asphalt'?.054:.192;
  for(const t of source.query(bounds)){
   const cut=limit(poly,t);
   for(let j=1;j<cut.length-1;j++){
    const pts=[cut[0],cut[j],cut[j+1]],A=Math.abs(crossOf(...pts))*.5;if(A<1e-6)continue;
    for(const p of pts)vertices[k].push(p[0],H(t,p)+dy,p[1]);
    area[k]+=A;samples[k].push(pts[0].map((p,i)=>(p+pts[1][i]+pts[2][i])/3));
   }
  }
 }
 for(const [k,q] of [['asphalt',plaza],['island',island]]){
  for(const t of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[]))triangle(k,...t.map(i=>q[i]));
 }
 for(let i=0;i<island.length;i++){
  const p=island[i],s=island[(i+1)%island.length],n=Math.ceil(projected(p,s)/.72);
  for(let j=0;j<n;j++){
   const u=p.map((x,i)=>x+(s[i]-x)*j/n),v=p.map((x,i)=>x+(s[i]-x)*(j+1)/n);
   vertices.edge.push(...V(u,.052),...V(v,.052),...V(v,.192),...V(u,.052),...V(v,.192),...V(u,.192));
  }
 }
 const meshes={};
 for(const [k,P] of Object.entries(vertices)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:k==='asphalt'?urbanAsphaltColor:k==='island'?0x777e56:0xb6aea0,side:T.DoubleSide,roughness:.97});
  if(k==='asphalt'){mat.onBeforeCompile=makeRoadFinish('asphalt');mat.customProgramCacheKey=()=> 'asphalt-enebro';}
  const mesh=new T.Mesh(g,mat);mesh.name='Enebro · '+k;mesh.receiveShadow=true;scene.add(mesh);meshes[k]=mesh;
 }
 const trees=[[884,329,3.8],[897,421,2.1],[885,467,2.4],[889,509,1.9],[890,559,2.1],[888,596,2.25],[887,653,2.9],[881,680,2.2],[883,714,2.1],[878,751,3.6]]
  .map(([u,v,r])=>{const p=img(u,v);return [...p,r,.192+g(p)-heightAt(...p)];}).filter(p=>ok(p)&&fundInside(p[0],p[1],island)&&!D.t.some(t=>projected(t,p)<2.4)&&routes.every(q=>closest(p,q)>2.35));
 return {plaza,island,area,samples,meshes,trees,routes,ok};
})();
