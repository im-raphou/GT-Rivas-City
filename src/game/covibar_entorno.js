if(mobileLite) await liteYield('Preparando jardines y barrios…');
/* Four visibly landscaped courtyards and mapped pedestrian routes, IGN PNOA / OSM.
   No private access, navigation or collision changes. True terrain-triangle drape. */
/* Cache-key closure holds only its string, not a whole terrain survey. */

function makeCovibarEntorno(data,label,tag,north=false,complex=false,partija=false,sports=false,extraSafe=null){
 const collectLandscape=globalThis.__RIVAS_QA===true;
 const {features,axes,crowns}=data;
 const west=tag.startsWith('oeste158-');
 const cycle198=tag.startsWith('ciclo198-'),sureste226=tag==='sureste226-',football277=tag.startsWith('futbol277-'),diamond307=tag==='cerro-diamantes307-',courts310=tag.startsWith('pistas310-');
 const east193=/^oeste158-(miralrio_|pueblo_|este_|canteras_)/.test(tag)||cycle198||sureste226||football277||diamond307||courts310;

 const work=Object.entries(features).flatMap(([kind,list])=>list.map(rings=>({kind,rings,b:surveyBounds(rings[0])})));
 const lightweightWest=mobileLite&&west;
 const bounds=surveyBounds([...work.flatMap(w=>w.rings[0]),...crowns.map(([x,z])=>[x,z])]);
 const surveyedRoads=surveyRoadsNear378(bounds,east193);
 const meshWork=lightweightWest?work.filter(w=>w.kind!=='forest'&&(w.kind!=='plant'||tag.includes('park588'))):work;
 const terrain=lightweightWest&&!meshWork.length?null:surveyTerrain(bounds),within=q=>surveyIntersects783(bounds,q);
 const roads=surveyedRoads.filter(([q,w,k])=>within(q)&&(!cycle198||k!=='cycleway')&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway)$/.test(k));
 const roadMask=surveyWayMask(roads.map(([q,w])=>[q,w*.5+.15]),1);
 const paths=surveyedRoads.filter(([q,w,k])=>within(q)&&/^(footway|pedestrian|path|steps|cycleway)$/.test(k));
 const walkMask=surveyWayMask(paths.map(([q,w])=>[q,w*.5+.45]));
 const parkingAxis= north?surveyWayMask(roads.map(([q,w,k])=>[q,k==='cycleway'?w*.5+.12:Math.max(.4,w*.5-((tag==='partija145-'||sports)?.36:.19))])):null;
 // New shoulder must avoid the physical sidewalk; old 0.137 uses its exact original guard.
 const safeBase=(x,z,kind)=>kind==='parking'||sports&&kind==='crossApron'?
  !parkingAxis(x,z)&&(kind==='crossApron'||!walkMask(x,z))&&!curbGrid.rise(x,z)&&clear(x,z,true)&&!outsideCut(x,z):
  !roadMask(x,z)&&!curbGrid.carriageway(x,z)&&clear(x,z)&&!outsideCut(x,z)&&
   (kind==='paving'||!curbGrid.sidewalkBlocked(x,z))&&((tag!=='chopera168-'&&!sureste226&&!football277&&!courts310)||kind!=='courtMark'||markSupportedAt(x,z));
 const safe=extraSafe?(x,z,kind)=>safeBase(x,z,kind)&&extraSafe(x,z):safeBase;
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
 const visualCurb=surveyWayMask(data.curbs.map(q=>[q,.90]));
 const curbHeight=(x,z)=>visualCurb(x,z)?curbGrid.heightNearCrossing(x,z):curbGrid.rise(x,z);
 const specs={paving:[0xb6b0a1,.04,'pavers'],compact:[0xb7ae95,.035,'granular'],plant:[0x898c65,.043,'granular'],sandwalk:[0xc0ad8e,.04,'granular']};
 if(north){delete specs.sandwalk;specs.parking=[urbanAsphaltColor,.038,'asphalt'];}
 if(complex){delete specs.compact;delete specs.parking;specs.water=[0x398aa7,.055,null];specs.rim=[0xd5d2c3,.054,'pavers'];specs.plant=[0x6f8458,.043,'granular'];}
 if(sports){delete specs.sandwalk;specs.plant=[0x718753,.043,'granular'];specs.crossApron=[urbanAsphaltColor,.038,'asphalt'];specs.courtBlue=[0x518db6,.071,'asphalt'];specs.courtBorder=[0xaa6154,.071,'asphalt'];specs.courtMark=[0xe5e5d7,.089,null];}
 if(sureste226){specs.courtBlue=[0x7393a6,.071,'asphalt'];specs.courtGreen=[0x748c72,.071,'asphalt'];specs.courtBorder=[0xb8b3a5,.063,'asphalt'];specs.parking=[0x999b98,.038,'asphalt'];}
 if(football277){specs.courtGreen=[0x3f6944,.071,'asphalt'];specs.courtMark=[0xe7e9dc,.091,null];}
 if(diamond307){specs.diamondTurf=[0x4d704c,.057,'granular'];specs.diamondClay=[0xbba27c,.057,'granular'];specs.diamondRed=[0xa95444,.057,'granular'];specs.diamondSand=[0xc4af84,.057,'granular'];}
 if(courts310){
  const site=tag.slice('pistas310-'.length,-1),blue={asturias:0x78949d,bellavista:0x8c9da1,armando:0x4c6984}[site]??0x78949d;
  specs.courtBlue=[blue,.071,'asphalt'];specs.courtGreen=[site==='armando'?0x677e65:0x6b8560,.071,'asphalt'];specs.courtYellow=[0xc3b987,.071,'asphalt'];
  specs.courtMark=[site==='bellavista'?0xcdd4cf:0xe8e6d9,.091,null];specs.compact=[site==='skate'?0xb6b8b2:0xa2a39b,.035,'granular'];
 }
 if(tag==='oeste158-este_supera279-pool-'){specs.water=[0x4095ad,.033,null];specs.paving=[0xc3bfb1,.043,'pavers'];specs.plant=[0x648451,.043,'granular'];}
 if(tag==='chopera168-'){specs.courtBlue=[0x82999e,.071,'asphalt'];specs.courtGreen=[0x7c9a76,.071,'asphalt'];specs.courtYellow=[0xd5c191,.071,'asphalt'];specs.courtBorder=[0xa66458,.071,'asphalt'];}
 if(cycle198)specs.cycleAsphalt=[0x656964,.043,'asphalt'];
 if(west)specs.forest=[0x697553,.043,'granular'];
 if(partija){specs.plant=[0x658553,.043,'granular'];specs.compact=[0xbcae92,.035,'granular'];}
 if(tag.startsWith('oeste158-este_sanidad_'))specs.plant=[0xa29d76,.043,'granular'];
 if(tag.startsWith('oeste158-este_plazas_')){specs.plant=[0x9a9677,.043,'granular'];specs.paving=[0xb4b2aa,.04,'pavers'];}
 const samples={},verts={},stats={},meshes={};
 for(const k of Object.keys(specs)){samples[k]=[];verts[k]=[];stats[k]=0;}
 // Paint must be on the actual emitted (float32) court geometry, not
 // solely the source polygon: very small clipped triangles can be omitted.
 let markGrid=null;
 function markSupportedAt(x,z){
  if(!markGrid){
   markGrid=surveyGrid(4);
   for(const kind of ['courtBlue','courtGreen','courtYellow','courtBorder',...(sureste226?['parking']:[])]){
    const v=verts[kind]||[];
    for(let i=0;i<v.length;i+=9){
     const a=[Math.fround(v[i]),Math.fround(v[i+2])],b=[Math.fround(v[i+3]),Math.fround(v[i+5])],c=[Math.fround(v[i+6]),Math.fround(v[i+8])];
     if(kind==='courtBorder')continue;
     markGrid.add([Math.min(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1]),Math.max(a[0],b[0],c[0]),Math.max(a[1],b[1],c[1])],[a,b,c]);
    }
   }
  }
  const p=[x,z];
  return markGrid.at(x,z).some(([a,b,c])=>{const s=[X(a,b,p),X(b,c,p),X(c,a,p)];return Math.min(...s)>=-1e-8||Math.max(...s)<=1e-8;});
 }

 let actualMarkGrid310=null;
 function markFloatSupported310(A,YA,B,YB,C,YC){
  if(!actualMarkGrid310){
   actualMarkGrid310=surveyGrid(4);
   for(const kind of ['courtBlue','courtGreen','courtYellow']){
    const v=verts[kind]||[];for(let i=0;i<v.length;i+=9){
     const u=[Math.fround(v[i]),Math.fround(v[i+1]),Math.fround(v[i+2])],w=[Math.fround(v[i+3]),Math.fround(v[i+4]),Math.fround(v[i+5])],t=[Math.fround(v[i+6]),Math.fround(v[i+7]),Math.fround(v[i+8])];
     actualMarkGrid310.add([Math.min(u[0],w[0],t[0]),Math.min(u[2],w[2],t[2]),Math.max(u[0],w[0],t[0]),Math.max(u[2],w[2],t[2])],[u,w,t]);
    }
   }
  }
  const a=[A[0],YA,A[1]],b=[B[0],YB,B[1]],c=[C[0],YC,C[1]],p=a.map((x,j)=>(x+b[j]+c[j])/3);
  const pts=[a,b,c,p,a.map((x,j)=>(x+b[j])*.5),b.map((x,j)=>(x+c[j])*.5),c.map((x,j)=>(x+a[j])*.5)];
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),a3=new T.Vector3(),b3=new T.Vector3(),c3=new T.Vector3(),hit=new T.Vector3();
  return pts.every(([x,y,z])=>{let best=-Infinity;ray.origin.set(x,y+3,z);for(const q of actualMarkGrid310.at(x,z)){if(ray.intersectTriangle(a3.set(...q[0]),b3.set(...q[1]),c3.set(...q[2]),false,hit))best=Math.max(best,hit.y);}return Number.isFinite(best)&&y-best>.004&&y-best<.04;});
 }
 function lay(kind,a,b,c,t,depth=0,known=null){
  const preciseParking=(tag==='partija145-'||sports)&&(kind==='parking'||kind==='crossApron'),preciseMark=sports&&kind==='courtMark';
  const precisePark591=tag.includes('parque_rivas_oeste_park588')&&kind==='parking';const area=Math.abs(X(a,b,c))*.5;if(area<(precisePark591?.002:preciseMark?(tag==='chopera168-'?.0002:.00005):preciseParking?.0008:north?.006:(kind==='paving'?.00045:.002)))return;
  const u=mid(a,b),v=mid(b,c),w=mid(c,a),p=mid(u,c,1/3);
  // Child corners are the same point objects already classified by the parent.
  const checks=known?[...known,safe(...u,kind),safe(...v,kind),safe(...w,kind),safe(...p,kind)]:[a,b,c,u,v,w,p].map(q=>safe(...q,kind));
  if(!checks.every(Boolean)||Math.max(projected(a,b),projected(b,c),projected(c,a))>((tag==='oeste158-cerro_este_sur-'||tag==='oeste158-cerro_este_norte-'||east193)&&kind==='forest'?8.5:north?4.5:2.2)){
   if(depth>=(precisePark591?6:(preciseParking||preciseMark)?7:north?5:(kind==='paving'?7:6))||(!checks.some(Boolean)&&depth>=2))return;
   lay(kind,a,u,w,t,depth+1,[checks[0],checks[3],checks[5]]);
   lay(kind,u,b,v,t,depth+1,[checks[3],checks[1],checks[4]]);
   lay(kind,w,v,c,t,depth+1,[checks[5],checks[4],checks[2]]);
   lay(kind,u,v,w,t,depth+1,[checks[3],checks[4],checks[5]]);return;
  }
  // Existing curb height is authoritative. Cover the old coarse pavement
  // surface only where the mapped footway exists, with no new curb physics.
  const y=q=>H(t,q)+(kind==='paving'?curbHeight(...q)+.030:specs[kind][1]);
  const ya=y(a),yb=y(b),yc=y(c);
  if((sureste226||courts310||tag==='futbol277-luna-supera279-')&&preciseMark){
   // Test representable coordinates, not double-only slivers. The GPU
   // receives float32 vertices; degenerate triangles should never be emitted.
   const A=a.map(Math.fround),B=b.map(Math.fround),C=c.map(Math.fround);
   const area32=Math.abs(X(A,B,C))*.5,center=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3];
   if(area32<.00005||!safe(...center,kind))return;
   const YA=Math.fround(ya),YB=Math.fround(yb),YC=Math.fround(yc);
   if(courts310&&!markFloatSupported310(A,YA,B,YB,C,YC))return;
   if(X(A,B,C)>0)verts[kind].push(A[0],YA,A[1],C[0],YC,C[1],B[0],YB,B[1]);
   else verts[kind].push(A[0],YA,A[1],B[0],YB,B[1],C[0],YC,C[1]);
   stats[kind]+=area32;if(collectLandscape)samples[kind].push([center[0],(YA+YB+YC)/3,center[1],area32]);return;
  }
  if((tag.includes('park588')&&(kind==='parking'||kind==='plant'))||(tag.includes('ciclo570_')||tag.includes('ciclo571_'))&&kind==='cycleAsphalt'){
 const A=a.map(Math.fround),B=b.map(Math.fround),C=c.map(Math.fround),p=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3];
 const area32=Math.abs(X(A,B,C))*.5;if(area32<.00005||![A,B,C,p].every(q=>safe(...q,kind)))return;
 const YA=Math.fround(H(t,A)+specs[kind][1]),YB=Math.fround(H(t,B)+specs[kind][1]),YC=Math.fround(H(t,C)+specs[kind][1]);
 if(X(A,B,C)>0)verts[kind].push(A[0],YA,A[1],C[0],YC,C[1],B[0],YB,B[1]);
 else verts[kind].push(A[0],YA,A[1],B[0],YB,B[1],C[0],YC,C[1]);
 stats[kind]+=area32;if(collectLandscape)samples[kind].push([p[0],(YA+YB+YC)/3,p[1],area32]);return;
 }
 if(X(a,b,c)>0)verts[kind].push(a[0],ya,a[1],c[0],yc,c[1],b[0],yb,b[1]);
  else verts[kind].push(a[0],ya,a[1],b[0],yb,b[1],c[0],yc,c[1]);
  stats[kind]+=area;if(collectLandscape)samples[kind].push([p[0],(ya+yb+yc)/3,p[1],area]);
 }
 for(const {kind,rings} of meshWork){
  const points=rings.flat(),Tris=T.ShapeUtils.triangulateShape(rings[0].map(p=>new T.Vector2(...p)),rings.slice(1).map(q=>q.map(p=>new T.Vector2(...p))));
  for(const t of Tris){
   const Q=t.map(i=>points[i]),box=surveyBounds(Q);
   for(const tri of terrain.query(box)){
    const C=cut(Q,tri);for(let i=1;i<C.length-1;i++)lay(kind,C[0],C[i],C[i+1],tri);
   }
  }
 }
 for(const [kind,v] of Object.entries(verts)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:specs[kind][0],roughness:kind==='water'?.38:.985});if((tag==='partija145-'||sports)&&(kind==='parking'||kind==='crossApron')||sports&&kind==='courtMark'){mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2;}if(tag.includes('park588')&&(kind==='parking'||kind==='plant')){mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-4;}if(specs[kind][2]){mat.onBeforeCompile=makeRoadFinish(specs[kind][2]);mat.customProgramCacheKey=landscapeCacheKey('rivas-landscape-finish-v323-'+(specs[kind][2]==='pavers'?'pavers':'grain'));}
  const mesh=new T.Mesh(g,mat);mesh.name=label+kind;mesh.receiveShadow=true;scene.add(mesh);meshes[kind]=mesh;
 }
 function ground(x,z){
  if(!terrain)return heightAt(x,z);
  for(const t of terrain.query([x,z,x,z])){
   const [a,b,c]=t.q,sign=Math.sign(t.D);
   if([X(a,b,[x,z]),X(b,c,[x,z]),X(c,a,[x,z])].every(v=>v*sign>=-1e-6))return H(t,[x,z]);
  }
 }
 // Ground-connected curb skirts, following the same physical curb profile.
 const skirt=[],skirtSamples=[];
 for(const rings of features.paving)for(const ring of rings)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],L=projected(a,b),N=Math.ceil(L/.62);
  for(let j=1;j<=N;j++){
   const p=mid(a,b,(j-1)/N),q=mid(a,b,j/N),r=mid(p,q);
   if([p,q,r].some(v=>!safe(...v,'paving'))||[p,q,r].every(v=>curbHeight(...v)<.07))continue;
   const y=ground(...p),z=ground(...q);if(y==null||z==null)continue;
   const a0=[p[0],y+.012,p[1]],a1=[p[0],y+curbHeight(...p)+.030,p[1]];
   const b0=[q[0],z+.012,q[1]],b1=[q[0],z+curbHeight(...q)+.030,q[1]];
   skirt.push(...a0,...b0,...b1,...a0,...b1,...a1);if(collectLandscape)skirtSamples.push(r);
  }
 }
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(skirt,3));sg.computeVertexNormals();
 const curbs=new T.Mesh(sg,new T.MeshStandardMaterial({color:0x99978c,side:T.DoubleSide,roughness:.96}));
 curbs.name=label+'bordillos';curbs.receiveShadow=true;scene.add(curbs);
 const inRings=(x,z,rings)=>inside(x,z,rings[0])&&!rings.slice(1).some(q=>inside(x,z,q));
 const inKind=(x,z,k)=>(features[k]||[]).some(q=>inRings(x,z,q));
 const existing=[...outsideTrees,...D.t,...EXPANSION.t,...D.coreDetails.treeInfo.map(([q])=>q)].filter(p=>p[0]>=bounds[0]-12&&p[0]<=bounds[2]+12&&p[1]>=bounds[1]-12&&p[1]<=bounds[3]+12);
 const treeSafe=(x,z)=>safe(x,z,'plant')&&(inKind(x,z,'compact')||inKind(x,z,'plant')||west&&inKind(x,z,'forest'))&&!inKind(x,z,'paving')&&!inKind(x,z,'sandwalk')&&!walkMask(x,z)&&!roadMask(x,z,.65)&&!existing.some(p=>projected(p,[x,z])<2.8);
 const trees=[],rejected=[];
 for(const [x,z,r,style] of crowns){
  if(![[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([u,v])=>treeSafe(x+u,z+v))||trees.some(p=>Math.hypot(p.x-x,p.z-z)<Math.max(2.4,r*.65))){rejected.push([x,z,r]);continue;}
  const y=ground(x,z);if(y==null){rejected.push([x,z,r]);continue;}
  trees.push(west?{x,y,z,r,h:style?2.12*r+1.80:1.55*r+1.35,style:style||0}:{x,y,z,r,h:1.55*r+1.35});
 }
 const bark=new T.InstancedMesh(new T.CylinderGeometry(.70,1,1,7),new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),trees.length);
 const crownCount=mobileLite?1:5;
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,mobileLite?0:1),new T.MeshStandardMaterial({roughness:.96}),trees.length*crownCount);
 const obj=new T.Object3D();
 function place(mesh,i,x,y,z,w,h,d,angle,color){
  obj.position.set(x,y,z);obj.rotation.set(0,angle,0);obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);if(color!=null)mesh.setColorAt(i,new T.Color(color));
 }
 trees.forEach(({x,y,z,r,h,style},i)=>{
  if(mobileLite){place(bark,i,x,y+h*.34-.04,z,.14+r*.032,h*.68+.10,.14+r*.032,0);place(leaves,i,x,y+h*.72,z,r*.95,h*.37,r*.90,i,style?0x405b36:0x4b6940);return;}
  if(west&&style){
   place(bark,i,x,y+h*.39-.04,z,.13+r*.035,h*.78+.10,.13+r*.035,0);
   place(leaves,i*5,x,y+h*.86,z,r*.72,h*.205,r*.66,i,0x405b36);
   for(let k=0;k<4;k++){const yaw=k*Math.PI/2+i*.73;place(leaves,i*5+k+1,x+Math.sin(yaw)*r*.44,y+h*(.76+k*.025),z+Math.cos(yaw)*r*.44,r*.69,h*.18,r*.66,yaw,[0x47653b,0x506845,0x405d38,0x4a603a][k]);}
   return;
  }
  place(bark,i,x,y+h*.34-.04,z,.14+r*.032,h*.68+.10,.14+r*.032,0);
  place(leaves,i*5,x,y+h*.73,z,r*.72,h*.33,r*.69,i,0x4b6940);
  for(let k=0;k<4;k++){
   const yaw=k*Math.PI/2+i*.73;
   place(leaves,i*5+k+1,x+Math.sin(yaw)*r*.38,y+h*(.68+k*.041),z+Math.cos(yaw)*r*.38,r*.65,h*.25,r*.65,yaw,[0x4e7045,0x5b754b,0x637b4b,0x496747][k]);
  }
 });
 // Tile only the new eastern forest batches. Keep each tree's exact
 // scale, world matrix and palette; the original audit meshes remain
 // available without being drawn. Frustum culling becomes local.
 const forestTiles=[];
 if(tag==='oeste158-cerro_este_sur-'||tag==='oeste158-cerro_este_norte-'||east193&&trees.length>100){
  const grid=new Map();
  trees.forEach(({x,z},i)=>{const k=Math.floor(x/128)+':'+Math.floor(z/128);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i);});
  const tm=new T.Matrix4(),tc=new T.Color();
  for(const [k,ids] of grid){
   const b=new T.InstancedMesh(bark.geometry,bark.material,ids.length);
   const l=new T.InstancedMesh(leaves.geometry,leaves.material,ids.length*crownCount);
   ids.forEach((id,j)=>{
    bark.getMatrixAt(id,tm);b.setMatrixAt(j,tm);
    for(let i=0;i<crownCount;i++){leaves.getMatrixAt(id*crownCount+i,tm);l.setMatrixAt(j*crownCount+i,tm);leaves.getColorAt(id*crownCount+i,tc);l.setColorAt(j*crownCount+i,tc);}
   });
   for(const [m,n] of [[b,'troncos'],[l,'copas']]){
    m.name=label+n+' · '+k;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);
   }
   forestTiles.push({k,ids,b,l});
  }
 }else for(const [m,n] of [[bark,'troncos'],[leaves,'copas']]){m.name=label+n;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}
 // Terrain query closures hold temporary triangle graphs. Preserve them in
 // diagnostic builds, and for the two equipment builders that need them
 // briefly. The latter release their references after assembly.
 if(collectLandscape)return {bounds,axes,meshes,stats,samples,trees,rejected,treeSafe,safe,roadMask,walkMask,features,bark,leaves,ground,curbs,skirtSamples,curbHeight,forestTiles};
 return {bounds,axes,meshes,stats,samples,trees,rejected,features,curbs,skirtSamples, ...(tag==='santamarta152-'?{ground,roadMask,walkMask}:(sureste226||football277)?{ground,safe}:{})};
}
/* Offline-baked west landscape: exact original visual geometry is streamed by
 * proximity. Public ground/tree source metadata is retained for every later
 * occupancy, road, curb and planting query; no physical surface is changed. */

const covibarEntorno=greenBake363&&['GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)?greenStream363.group('covibarEntorno',covibarEntornoData,'Covibar · '):makeCovibarEntorno(covibarEntornoData,'Covibar · ','covibar137-');
const covibarNorthStreet=greenBake363&&['GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)?greenStream363.group('covibarNorthStreet',covibarNorthStreetData,'Covibar norte · '):makeCovibarEntorno(covibarNorthStreetData,'Covibar norte · ','covibar142-',true);

const covibarComplexGround=greenBake363&&['GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)?greenStream363.group('covibarComplexGround',covibarComplexGroundData,'Covibar patios · '):makeCovibarEntorno(covibarComplexGroundData,'Covibar patios · ','covibar143-',true,true);

const partijaGround=greenBake363&&['GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)?greenStream363.group('partijaGround',partijaGroundData,'Partija · '):makeCovibarEntorno(partijaGroundData,'Partija · ','partija145-',true,false,true);

const clarinGround=greenBake363&&!globalThis.__rivasBakeClarin&&globalThis.__RIVAS_GREEN_MANIFEST__.records.some(r=>r.key==='clarinGround')?greenStream363.group('clarinGround',clarinGroundData,'Clarín · '):makeCovibarEntorno(clarinGroundData,'Clarín · ','clarin149-',true,false,true);

const santaMartaGround=makeCovibarEntorno(santaMartaData,'Santa Marta · ','santamarta152-',true,false,false,true);

const westGreen=greenBake363?greenStream363.groups(westGreenData):Object.entries(westGreenData).map(([k,v])=>makeCovibarEntorno(v,'Oeste · '+k+' · ','oeste158-'+k+'-',true,false,true));

const choperaCourtGround=greenBake363&&['GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)?greenStream363.group('choperaCourtGround',choperaCourtData,'Chopera · pistas · '):makeCovibarEntorno(choperaCourtData,'Chopera · pistas · ','chopera168-',true,false,false,true);

const cycleNet198=Object.entries(cycleNet198Data).map(([k,v])=>greenBake363&&['GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)?greenStream363.group('cycle:'+k,v,'Senda ciclista · '+k+' · '):makeCovibarEntorno(v,'Senda ciclista · '+k+' · ','ciclo198-'+k+'-',true));
