/* La Higuera visual finish. Draped on existing terrain; no new roads, ramps, or colliders. */
const higueraCorridor=(()=>{
 if(publicCorridors401){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='higuera401'),g=greenStream363.group('higuera401',{features:[]},'La Higuera · ');
  return {...higueraCorridorData,...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const work=Object.entries(higueraCorridorData.shapes).flatMap(([k,rings])=>rings.map(([q,...h])=>[k,q,h]));
 const bounds=box(work.flatMap(a=>a[1]));
 const inBox=([x,z])=>x>=bounds[0]-12&&x<=bounds[2]+12&&z>=bounds[1]-15&&z<=bounds[3]+15;
 const houses=[...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>q.some(inBox));
 const inHouse=surveyFootprints(houses);
 const clear=([x,z])=>!outsideCut(x,z)&&!inHouse(x,z);
 const terrain=surveyTerrain(bounds);
 const H=({q:[a,b,c],D},p)=>a[2]+(b[2]-a[2])*cross(a,p,c)/D+(c[2]-a[2])*cross(a,b,p)/D;
 function cut(poly,t){
  for(let i=0;i<3;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];if(!poly.length)break;
   let p=poly.at(-1),d=cross(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=cross(a,b,s)*Math.sign(t.D);
    if((d>=0)!==(e>=0))k.push([p[0]+(s[0]-p[0])*d/(d-e),p[1]+(s[1]-p[1])*d/(d-e)]);
    if(e>=0)k.push(s);p=s;d=e;
   }
   poly=k;
  }
  return poly;
 }
  const specs={bike:[0x796f63,.176],paseo:[0xb2a58a,.148],vereda:[0x9c947e,.154]};
 const stats={},meshes={},samples={},data={};
 for(const k of Object.keys(specs)){stats[k]=0;samples[k]=[];data[k]=[];}
 const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
 function lay(k,a,b,c,s,depth=0,known=null){
  const A=Math.abs(cross(a,b,c))*.5;if(A<1e-6)return;
  const u=mid(a,b),v=mid(b,c),w=mid(c,a),center=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  const test=known?[...known,clear(u),clear(v),clear(w),clear(center)]:[a,b,c,u,v,w,center].map(p=>clear(p));
  if(!test.every(Boolean)||Math.max(projected(a,b),projected(b,c),projected(c,a))>3){
   if(depth>=6||(!test.some(Boolean)&&depth>=2))return;
   lay(k,a,u,w,s,depth+1,[test[0],test[3],test[5]]);lay(k,u,b,v,s,depth+1,[test[3],test[1],test[4]]);lay(k,w,v,c,s,depth+1,[test[5],test[4],test[2]]);lay(k,u,v,w,s,depth+1,[test[3],test[4],test[5]]);return;
  }
  for(const p of [a,b,c])data[k].push(p[0],H(s,p)+specs[k][1],p[1]);
  stats[k]+=A;samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);
 }
 const vec=q=>q.map(p=>new T.Vector2(...p));
 for(const [k,q,h] of work)for(const tri of T.ShapeUtils.triangulateShape(vec(q),h.map(vec))){
  const vertices=[...q,...h.flat()];
  const P=tri.map(i=>vertices[i]),B=box(P);
  for(const t of terrain.query(B)){
   if(!overlap(t.B,B))continue;
   const C=cut(P,t);
   for(let i=1;i<C.length-1;i++)lay(k,C[0],C[i],C[i+1],t);
  }
 }
 for(const [k,P] of Object.entries(data)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:specs[k][0],side:T.DoubleSide,roughness:.98});
  m.onBeforeCompile=makeRoadFinish(k==='bike'?'asphalt':'granular');m.customProgramCacheKey=()=> 'higuera103-'+k;
  const ob=new T.Mesh(g,m);ob.name='La Higuera · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const roads=D.r.filter(([q])=>q.some(inBox));
 const distance=([x,z],q)=>{
  let min=Infinity;
  for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],[u,v]=q[i],dx=u-a,dz=v-b,f=clampN(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   min=Math.min(min,Math.hypot(x-a-dx*f,z-b-dz*f));
  }
  return min;
 };
 const treeFits=p=>clear(p)&&!curbGrid.surfaceBlocked(...p)&&
   !D.t.some(t=>projected(p,t)<2.5)&&!gavilanesGround.trees.some(t=>projected(p,t)<2.5)&&
   roads.every(([q,w])=>distance(p,q)>w*.5+.7);
 const trees=[];
 for(const p of higueraCorridorData.trees)if(treeFits(p.slice(0,2))&&trees.every(t=>projected(p,t)>2.6))trees.push([...p,.125]);
 return {...higueraCorridorData,bounds,stats,samples,meshes,trees,treeFits};
})();
