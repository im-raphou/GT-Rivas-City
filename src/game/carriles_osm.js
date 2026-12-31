/* Painted cycle-space representation, only where the actual existing road mesh
   supports it. Does not resize a physical lane, add a crossing, or alter traffic. */
const cycleLane212=(()=>{
 const roads=D.r.filter(r=>/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|.*_link)$/.test(r[2]));
 let central=surveyWayMask(roads.map(([q])=>[q,1.52]));
 const rounds=cityRoundabouts.network, boundsGrid=surveyGrid(96);
 const runs=cycleLane212Data.map(r=>({...r,b:surveyBounds(r.axis)}));
 for(const r of runs)boundsGrid.add([r.b[0]-3,r.b[1]-3,r.b[2]+3,r.b[3]+3],r);
 const matches=b=>{let ok=false;boundsGrid.each(b,k=>{if(boundsGrid.byKey(k).some(r=>surveyOverlap(b,[r.b[0]-3,r.b[1]-3,r.b[2]+3,r.b[3]+3])))ok=true;});return ok;};
 const grid=surveyGrid(6),X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 for(const m of scene.children){
  if(m.name!=='DRIVABLE asphalt'&&m.name!=='DRIVABLE service')continue;
  const g=m.geometry,v=g.attributes.position,j=g.index,total=j?.count??v.count;
  if(!g.boundingBox)g.computeBoundingBox();const {min,max}=g.boundingBox;
  if(!matches([min.x,min.z,max.x,max.z]))continue;
  for(let i=0;i<total;i+=3){
   const q=[0,1,2].map(n=>{const k=j?j.getX(i+n):i+n;return [v.getX(k),v.getZ(k),v.getY(k)];});
   const B=surveyBounds(q);if(!matches(B))continue;const D=X(...q);
   if(Math.abs(D)<1e-8)continue;grid.add(B,{q,D,B});
  }
 }
 function clip(poly,t){
  for(let i=0;i<3&&poly.length;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];let p=poly.at(-1),d=X(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=X(a,b,s)*Math.sign(t.D);if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}
   poly=k;
  }return poly;
 }
 const H=({q:[a,b,c],D},p)=>a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/D;
 const terrainTiles=new Map();
 function terrain(q){
  const B=surveyBounds(q),x=Math.floor((B[0]+B[2])/384),z=Math.floor((B[1]+B[3])/384),key=x+':'+z;
  if(!terrainTiles.has(key))terrainTiles.set(key,surveyTerrain([x*192-8,z*192-8,(x+1)*192+8,(z+1)*192+8]));
  return terrainTiles.get(key).query(B);
 }
 function splitSurface(poly,road,ground,chooseGround){
  const out=[];let p=poly.at(-1),d=(H(ground,p)-H(road,p))*(chooseGround?1:-1);
  for(const q of poly){const e=(H(ground,q)-H(road,q))*(chooseGround?1:-1);
   if((d>=0)!==(e>=0))out.push(mix(p,q,d/(d-e)));if(e>=0)out.push(q);p=q;d=e;
  }return out;
 }
 function support(polygon,dy){
  const B=surveyBounds(polygon),seen=new Set(),out=[],samples=[];
  let area=0;
  function emit(C,h){
   for(let i=1;i<C.length-1;i++){
    let q=[C[0],C[i],C[i+1]].map(p=>p.map(Math.fround)),A=X(...q)*.5;if(Math.abs(A)<.00016)continue;
    if(A>0)[q[1],q[2]]=[q[2],q[1]];
    const p=q.reduce((a,b)=>[a[0]+b[0]/3,a[1]+b[1]/3],[0,0]);
    area+=Math.abs(A);if(collectSamples395){samples.push([p[0],H(h,p)+dy,p[1],dy]);}else skippedSample395("carriles_osm");
    for(const v of q)out.push(v[0],H(h,v)+dy,v[1]);
   }
  }
  grid.each(B,k=>{for(const t of grid.byKey(k)){if(seen.has(t)||!surveyOverlap(B,t.B))continue;seen.add(t);
   const C=clip(polygon,t);if(C.length<3)continue;
   for(const g of terrain(C)){
    const P=clip(C,g);if(P.length<3)continue;
    const dif=P.map(p=>H(g,p)-H(t,p));if(Math.min(...dif)>=0)emit(P,g);else if(Math.max(...dif)<=0)emit(P,t);
    else{emit(splitSurface(P,t,g,true),g);emit(splitSurface(P,t,g,false),t);}
   }
  }});
  return {out,samples,area};
 }
 const safe=([x,z])=>!central(x,z)&&!outsideCut(x,z)&&!isWater(x,z)&&clear(x,z,true)&&!rounds.some(r=>Math.hypot(x-r.x,z-r.z)<r.centreline+r.width*.5+4.0);
 const batches=new Map(),reports=[],samples=[];
 const bandColor=new T.MeshStandardMaterial({color:0x535953,roughness:.985});bandColor.onBeforeCompile=makeRoadFinish('asphalt');bandColor.customProgramCacheKey=()=> 'rivas-cycle-road212';
 const paint=new T.MeshStandardMaterial({color:0xd9d8c6,roughness:.92});paint.polygonOffset=true;paint.polygonOffsetFactor=-1;paint.polygonOffsetUnits=-1;
 const norm=(a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],L=Math.hypot(u,v)||1;return [-v/L,u/L];};
 const adequacy=(s,area)=>s.area>area*.965&&s.area<area*1.025;
 for(const r of runs){
  const q=r.axis, normals=q.map((p,i)=>{const a=i?norm(q[i-1],p):norm(p,q[i+1]),b=i<q.length-1?norm(p,q[i+1]):a;const d=Math.max(1,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/d,(a[1]+b[1])/d];});
  let metres=0,painted=0,along=0,rejected=0,supportRejected=0,centres=[],pending=[],pendingLength=0,shortRejected=0;
  function flush(){
   if(pendingLength>=12){
    for(const {tile,band,edge,len,center} of pending){
     if(!batches.has(tile))batches.set(tile,{band:[],paint:[]});
     const group=batches.get(tile);for(const v of band.out)group.band.push(v);
     for(const s of band.samples)samples.push(s);metres+=len;centres.push(center);
     if(edge){for(const v of edge.out)group.paint.push(v);for(const s of edge.samples)samples.push(s);painted+=len;}
    }
   }else shortRejected+=pending.length;
   pending=[];pendingLength=0;
  }
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=projected(a,b);if(L<.01)continue;const N=Math.ceil(L/.95),len=L/N;
   const row=(t,w)=>{const p=mix(a,b,t),n=mix(normals[i-1],normals[i],t);return [p[0]+n[0]*w,p[1]+n[1]*w];};
   for(let j=0;j<N;j++,along+=len){
    const t=j/N,v=(j+1)/N,mid=(t+v)*.5,half=.60;
    const ring=(u,w)=>[row(t,u),row(v,u),row(v,w),row(t,w)];
    const polygon=ring(-half,half);
    if(![...polygon,row(mid,-half),row(mid,0),row(mid,half)].every(safe)){rejected++;flush();continue;}
    const band=support(polygon,.019),A=Math.abs(X(polygon[0],polygon[1],polygon[2])+X(polygon[0],polygon[2],polygon[3]))*.5;
    if(!adequacy(band,A)){supportRejected++;flush();continue;}
    const center=row(mid,0),tile=Math.floor(center[0]/192)+':'+Math.floor(center[1]/192);
    let edgeResult=null;
    // White interrupted boundary on the side facing the ordinary carriageway;
    // no symbols, crossings, red paint or additional separators inferred.
    if(along%4.5<2.1){
     const u=r.side*(half-.065),line=ring(u-.04,u+.04),lineA=Math.abs(X(line[0],line[1],line[2])+X(line[0],line[2],line[3]))*.5,edge=support(line,.028);
     if(adequacy(edge,lineA))edgeResult=edge;
    }
   pending.push({tile,band,edge:edgeResult,len,center});pendingLength+=len;
   }
  }
  flush();reports.push({osm:r.osm,street:r.street,metres,painted,rejected,supportRejected,shortRejected,centres});
 }
 const meshes=[];
 for(const [tile,g] of batches)for(const kind of ['band','paint']){
  if(!g[kind].length)continue;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g[kind],3));geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,kind==='band'?bandColor:paint);mesh.name='carril212-'+kind+'-'+tile;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);
 }
 if(mobileStream&&globalThis.__RIVAS_QA!==true){central=null;grid.clear();terrainTiles.clear();batches.clear();return {meshes,reports,samples};}
 return {meshes,reports,samples,safe,grid};
})();
