/* Local PNOA public-space surfaces. Drape onto the rendered terrain, not
   the coarser wheel height. The surveyed walk is represented by curbGrid. */
const suizaFinish=(()=>{
 const {walk,width,axis,north}=suizaSurvey;
 const P=suizaSurvey.walk,half=width*.5;
 const polys=(Q,w)=>{
  const left=[],right=[];
  for(let i=0;i<Q.length;i++){
   const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],L=projected(a,b);
   const nx=(b[1]-a[1])/L,nz=(a[0]-b[0])/L;
   left.push([Q[i][0]+nx*w,Q[i][1]+nz*w]);right.push([Q[i][0]-nx*w,Q[i][1]-nz*w]);
  }
  return {left,right,quads:left.slice(1).map((b,i)=>[left[i],b,right[i+1],right[i]])};
 };
 const W=polys(P,half),N=polys(north,.73);
  function nearestRoad(p){
  let best=null,dd=Infinity;
  for(let i=1;i<axis.length;i++){
   const a=axis[i-1],b=axis[i],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   const t=clampN(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L,0,1),x=mixR(a[0],b[0],t),z=mixR(a[1],b[1],t);
   const d=Math.hypot(p[0]-x,p[1]-z);
   if(d<dd){dd=d;best={x,z,dx,dz};}
  }
  return {...best,d:dd};
 }
 // A 10cm seam over the original road mesh; no overlap inside a lane.
 const edge=W.right.map(p=>{const n=nearestRoad(p);return [n.x+n.dz*2.85,n.z-n.dx*2.85];});
 const parts=edge.slice(1).map((b,i)=>[edge[i],b,W.right[i+1],W.right[i]]);
 const shapes={acera:W.quads,arcen:parts,senda:N.quads};
 const bounds=surveyBounds([...Object.values(shapes).flat(2),...suizaSurvey.crowns.map(([x,z])=>[x,z])]),terrain=surveyTerrain(bounds);
 const within=q=>surveyIntersects783(bounds,q);
 const plots=readUrbanPlots289();
 const gardenMask=surveyFootprints(plots.plots.map(p=>p[0]).filter(within));
 const edgeStart771=performance.now();
 const nearEdges771=globalThis.__RIVAS_WAYMASK_BASELINE771__===true?plots.edges.filter(e=>within([[e[1],e[2]],[e[3],e[4]]])):plots.edges.filter(e=>bounds[0]<=Math.max(e[1],e[3])&&Math.min(e[1],e[3])<=bounds[2]&&bounds[1]<=Math.max(e[2],e[4])&&Math.min(e[2],e[4])<=bounds[3]);
 if(globalThis.__RIVAS_WAYMASK_BASELINE771__===true)wayMaskStats771.suizaLegacyMs+=performance.now()-edgeStart771;else wayMaskStats771.suizaScalarMs+=performance.now()-edgeStart771;
 wayMaskStats771.suizaEdges=plots.edges.length;
 if(globalThis.__RIVAS_WAYMASK_COMPARE771__===true){const t=performance.now(),old=plots.edges.filter(e=>within([[e[1],e[2]],[e[3],e[4]]]));wayMaskStats771.suizaLegacyMs+=performance.now()-t;wayMaskStats771.suizaCompared=plots.edges.length;if(old.length!==nearEdges771.length||old.some((e,i)=>e!==nearEdges771[i]))throw Error('Suiza edge selection mismatch');}
 const walls=surveyWayMask(nearEdges771.map(([,x,z,u,v])=>[[[x,z],[u,v]],.15]));
 const built=surveyFootprints(expansionBuildings.puebloMass.map(m=>m.q));
 // Exact source road masks, including bike trace. Never extend the drivable graph.
 const lanes=D.r.filter(([q,w,k])=>within(q)&&/^(residential|service|tertiary|secondary|primary|cycleway|living_street|unclassified)$/.test(k));
 const road=surveyWayMask(lanes.map(([q,w])=>[q,w*.5+.03]));
 const otherRoad=surveyWayMask(lanes.filter(r=>r[3]!=='Calle de Suiza').map(([q,w])=>[q,w*.5+.03]));
 const allowedSeam=(x,z)=>!otherRoad(x,z)&&nearestRoad([x,z]).d>=2.825;
 const safe=(x,z,seam=false)=>(!road(x,z)||(seam&&allowedSeam(x,z)))&&!gardenMask(x,z)&&!walls(x,z)&&!built(x,z)&&clear(x,z)&&!outsideCut(x,z);
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const mid=(a,b,t=.5)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 const H=({q:[a,b,c],D},p)=>a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/D;
 function cut(poly,t){
  for(let i=0;i<3&&poly.length;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];let p=poly.at(-1),d=X(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=X(a,b,s)*Math.sign(t.D);if((d>=0)!==(e>=0))k.push(mid(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}
   poly=k;
  }
  return poly;
 }
 const specs={acera:[0xb8b5a9,.168,'pavers'],arcen:[urbanAsphaltColor,.034,'asphalt'],senda:[0xb7aa92,.047,'granular']},meshes={},samples={},stats={};
 for(const [k,list] of Object.entries(shapes)){
  const verts=[];samples[k]=[];stats[k]=0;
  function lay(a,b,c,t,depth=0,known=null){
   const area=Math.abs(X(a,b,c))*.5;if(area<.002)return;
   const p=mid(a,b),q=mid(b,c),r=mid(c,a),s=mid(p,c,1/3);
   const pass=v=>safe(...v,k==='arcen')&&(k==='acera'||!curbGrid.rise(...v));
   const checks=known?[...known,pass(p),pass(q),pass(r),pass(s)]:[a,b,c,p,q,r,s].map(pass);
   if(!checks.every(Boolean)||Math.max(projected(a,b),projected(b,c),projected(c,a))>2.2){
    if(depth>=6||(!checks.some(Boolean)&&depth>=2))return;
    lay(a,p,r,t,depth+1,[checks[0],checks[3],checks[5]]);lay(p,b,q,t,depth+1,[checks[3],checks[1],checks[4]]);lay(r,q,c,t,depth+1,[checks[5],checks[4],checks[2]]);lay(p,q,r,t,depth+1,[checks[3],checks[4],checks[5]]);return;
   }
   const y=p=>H(t,p)+(k==='acera'?curbGrid.heightNearCrossing(...p)+.016:specs[k][1]);
   const ya=y(a),yb=y(b),yc=y(c);
   if(X(a,b,c)>0)verts.push(a[0],ya,a[1],c[0],yc,c[1],b[0],yb,b[1]);else verts.push(a[0],ya,a[1],b[0],yb,b[1],c[0],yc,c[1]);
   stats[k]+=area;if(collectSamples395){samples[k].push([s[0],(ya+yb+yc)/3,s[1],area]);}else skippedSample395("suiza_finish");
  }
  for(const Q of list)for(const t of terrain.query(surveyBounds(Q))){
   const C=cut(Q,t);for(let i=1;i<C.length-1;i++)lay(C[0],C[i],C[i+1],t);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:specs[k][0],roughness:.98});
  mat.onBeforeCompile=makeRoadFinish(specs[k][2]);mat.customProgramCacheKey=()=> 'suiza-'+k;
  const mesh=new T.Mesh(geo,mat);mesh.name='Suiza · '+k;mesh.receiveShadow=true;scene.add(mesh);meshes[k]=mesh;
 }
 // Close the curb at the lateral borders using samples of the *same*
 // terrain triangles. No extra block/collider; mountable curb 0.152m.
 const V=[],curb=[];
 function ground(x,z){
  const candidates=terrain.query([x,z,x,z]);
  for(const t of candidates){
   const [a,b,c]=t.q,sign=Math.sign(t.D);
   if([X(a,b,[x,z]),X(b,c,[x,z]),X(c,a,[x,z])].every(v=>v*sign>=-1e-6))return H(t,[x,z]);
  }
 }
 for(const Q of [W.left,W.right])for(let i=1;i<Q.length;i++){
  const a=Q[i-1],b=Q[i],len=projected(a,b),N=Math.ceil(len/.4);
  for(let j=1;j<=N;j++){
   const p=mid(a,b,(j-1)/N),q=mid(a,b,j/N),r=mid(p,q);
   if([p,q,r].some(v=>!safe(...v)))continue;
   const y=ground(...p),z=ground(...q);if(y==null||z==null)continue;
   const a0=[p[0],y+.012,p[1]],a1=[p[0],y+curbGrid.heightNearCrossing(...p)+.016,p[1]];
   const b0=[q[0],z+.012,q[1]],b1=[q[0],z+curbGrid.heightNearCrossing(...q)+.016,q[1]];
   V.push(...a0,...b0,...b1,...a0,...b1,...a1);curb.push(r);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(V,3));geo.computeVertexNormals();
 const curbs=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x9c9b8e,roughness:.96,side:T.DoubleSide}));
 curbs.name='Suiza · bordillo';curbs.receiveShadow=true;scene.add(curbs);
 // The park-like triangular strip is public; place only these distinct
 // crowns, keeping trunk centers clear of the actual sidewalk and path.
 const pathMask=surveyWayMask(D.r.filter(([q,w,k])=>within(q)&&/^(footway|path|steps|cycleway|pedestrian)$/.test(k)).map(([q,w])=>[q,w*.5+.45]));
 const surfaceMask=surveyFootprints(Object.values(shapes).flat());
 const estimates=[];
 const treeSafe=(x,z)=>safe(x,z)&&!pathMask(x,z)&&!curbGrid.rise(x,z)&&!surfaceMask(x,z)&&
  !outsideTrees.some(p=>projected(p,[x,z])<2.8)&&!puebloPaving.trees.some(p=>Math.hypot(p.x-x,p.z-z)<3.1);
 for(const [x,z,r,h] of suizaSurvey.crowns){
  if(![[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]].every(([u,v])=>treeSafe(x+u,z+v)))continue;
  const y=ground(x,z);if(y==null)continue;estimates.push({x,y,z,r,h});
 }
 const bark=new T.InstancedMesh(new T.CylinderGeometry(.68,1,1,7),new T.MeshStandardMaterial({color:0x70604a,roughness:.99}),estimates.length);
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),estimates.length*5);
 const obj=new T.Object3D();
 function place(mesh,i,x,y,z,w,h,d,angle,color){
  obj.position.set(x,y,z);obj.rotation.set(0,angle,0);obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
  if(color!=null)mesh.setColorAt(i,new T.Color(color));
 }
 estimates.forEach(({x,y,z,r,h},i)=>{
  place(bark,i,x,y+h*.32-.04,z,.18+h*.015,h*.64+.12,.18+h*.015,0);
  place(leaves,i*5,x,y+h*.72,z,r*.72,h*.30,r*.69,i,0x476841);
  for(let k=0;k<4;k++){
   const yaw=k*Math.PI/2+i*.73;
   place(leaves,i*5+k+1,x+Math.sin(yaw)*r*.38,y+h*(.68+k*.041),z+Math.cos(yaw)*r*.38,r*.65,h*.25,r*.65,yaw,[0x4e7045,0x5b754b,0x637b4b,0x496747][k]);
  }
 });
 for(const [m,n] of [[bark,'troncos'],[leaves,'copas']]){
  m.name='Suiza · '+n;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);
 }
 return {walk,north,meshes,stats,samples,curb,safe,road,allowedSeam,nearestRoad,gardenMask,built,estimates,treeSafe,bark,leaves};

})();
