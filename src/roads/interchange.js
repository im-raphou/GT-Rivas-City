const darkRoad=mat(0x474951), lining=mat(0xaaa79a), innerLining=mat(0x868783), retro=mat(0xb7af97);
const tunnelLight=new T.MeshStandardMaterial({color:0xffe6bc,emissive:0xffc17b,emissiveIntensity:1.75,roughness:.65});
const tunnelLane=mat(0xd0cebb), metalSculpture=new T.MeshStandardMaterial({color:0x575e60,metalness:.65,roughness:.36,emissive:0x152950,emissiveIntensity:.07});
const axisBox=(x0,y0,z0,x1,y1,z1,w,d,material)=>{
 const dir=new T.Vector3(x1-x0,y1-y0,z1-z0),m=new T.Mesh(new T.BoxGeometry(w,dir.length(),d),material);
 m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
};
// Only the explicitly selected static guardrails use this queue. Never batch
// dynamic vehicles, objects with modified materials, or collision geometry.
// A key of exact Float32 half extents preserves the native BoxGeometry
// buffers (normals, UVs and indices are dimension independent). Keep each
// batch local to a 64 m cell so its culling sphere stays conservative.
const axisBatch811=(()=>{
 const enabled=mobileStream&&globalThis.__RIVAS_AXIS_BATCH_BASELINE811__!==true&&(globalThis.__RIVAS_QA!==true||globalThis.__RIVAS_AXIS_BATCH_AUDIT811__===true);
 const audit=globalThis.__RIVAS_AXIS_BATCH_AUDIT811__===true,rows=new Map(),proof=[],shapes=new Map();
 const stats=globalThis.rivasAxisBatch811={enabled,source:0,meshes:0,batches:0,singles:0,instances:0,compared:0,uncertain:0,groups:0};
 const up=new T.Vector3(0,1,0),direction=new T.Vector3(),pose=new T.Object3D(),actualMatrix=new T.Matrix4(),sphere=new T.Sphere();
 const keyFor=(w,h,d)=>[Math.fround(w*.5),Math.fround(h*.5),Math.fround(d*.5)].join(':');
 function compareGeometry(g,k){
  const signature={positions:[...g.attributes.position.array],normals:[...g.attributes.normal.array],uv:[...g.attributes.uv.array],index:[...g.index.array],groups:g.groups.map(x=>[x.start,x.count,x.materialIndex])};
  const old=shapes.get(k);if(old&&JSON.stringify(old)!==JSON.stringify(signature))throw Error('Axis batch geometry mismatch '+k);if(!old)shapes.set(k,signature);stats.compared++;
 }
 function record(q,m,g,k,instance=null){if(!audit)return;
  // m is either the actual ordinary original, or the actual instanced matrix.
  let values;if(instance!==null){m.getMatrixAt(instance,actualMatrix);values=Array.from(actualMatrix.elements,Math.fround);}else{m.updateMatrix();values=Array.from(m.matrix.elements,Math.fround);}
  compareGeometry(g,k);proof.push([q.id,q.tag,q.args.slice(0,8),q.args[8].color.getHex(),k,values,m.castShadow,m.receiveShadow]);
 }
 function queue(tag,...args){
  const [x0,y0,z0,x1,y1,z1,w,d,material]=args;
  const h=direction.set(x1-x0,y1-y0,z1-z0).length(),id=stats.source++,k=keyFor(w,h,d),q={tag,args,id,k,h};
  if(!enabled||!(h>0&&w>0&&d>0&&Number.isFinite(h)&&args.slice(0,8).every(Number.isFinite))){
   const m=axisBox(...args);stats.meshes++;stats.singles++;if(enabled)stats.uncertain++;record(q,m,m.geometry,k);return;
  }
  const cellX=Math.floor((x0+x1)/128),cellZ=Math.floor((z0+z1)/128),key=material.id+'|'+k+'|'+cellX+':'+cellZ;
  let group=rows.get(key);if(!group)rows.set(key,group={rows:[],cellX,cellZ});group.rows.push(q);
 }
 function flush(){
  stats.groups+=rows.size;
  for(const g of rows.values()){
   const a=g.rows,q=a[0],[,,,,,,w,d,material]=q.args;
   if(a.length===1){const m=axisBox(...q.args);stats.meshes++;stats.singles++;record(q,m,m.geometry,q.k);continue;}
   const geo=new T.BoxGeometry(w,q.h,d),m=new T.InstancedMesh(geo,material,a.length);
   m.name='Barandillas · sector '+g.cellX+':'+g.cellZ;m.castShadow=true;m.receiveShadow=true;
   for(let i=0;i<a.length;i++){
    const r=a[i],[x0,y0,z0,x1,y1,z1,rw,rd]=r.args;
    pose.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);pose.quaternion.setFromUnitVectors(up,direction.set(x1-x0,y1-y0,z1-z0).normalize());pose.updateMatrix();m.setMatrixAt(i,pose.matrix);
    if(audit){const original=new T.BoxGeometry(rw,r.h,rd);compareGeometry(original,r.k);original.dispose();record(r,m,geo,r.k,i);}
   }
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
   if(audit){
    geo.computeBoundingSphere();
    for(let i=0;i<a.length;i++){m.getMatrixAt(i,actualMatrix);sphere.copy(geo.boundingSphere).applyMatrix4(actualMatrix);if(sphere.center.distanceTo(m.boundingSphere.center)+sphere.radius>m.boundingSphere.radius+1e-5)throw Error('Axis batch culling sphere misses instance');}
   }
   scene.add(m);stats.meshes++;stats.batches++;stats.instances+=a.length;
  }
  rows.clear();
 }
 if(audit)globalThis.rivasAxisProof811=()=>({stats:{...stats},records:proof.slice().sort((a,b)=>a[0]-b[0]),shapes:[...shapes.entries()].sort((a,b)=>a[0].localeCompare(b[0]))});
 return {queue,flush};
})();
function quadTo(arr,a,b,c,d){
 // The world uses ordinary XYZ triplets. Keep the general iterable path for
 // unusual callers, but avoid iterator/spread allocation for the common case.
 if(a.length===3&&b.length===3&&c.length===3&&d.length===3){
  arr.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);
 }else arr.push(...a,...b,...c,...a,...c,...d);
}
function fromTriangles(arr,material){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function buildUnderpass(){
 const surfaces=[],walls=[],ceilings=[],line=[],barriers=[],dividers=[],aprons=[],backing=[],portalFill=[],centerWeb=[];
 for(const r of tunnelRoutes){
  const paths=tunnelStations(r);
  for(const [d,sgn] of [[0,-1],[r.total,1]]){
   const shoulder=r.width*.5;
   const seam=(off,v)=>{const a=atRoute(r,d,v),x=a.x+a.dx*sgn*off,z=a.z+a.dz*sgn*off;
    const f=smoothN(off/2.5);return [x,mixR(a.y+.008,heightAt(x,z)+.014,f),z];};
   for(let o=0;o<7;o+=.5){
    const w=shoulder+.15+o*.009;
    quadTo(aprons,seam(o,-w),seam(o+.5,-w),seam(o+.5,w),seam(o,w));
   }
  }
  for(let i=1;i<paths.length;i++){
   const a=paths[i-1],b=paths[i],lo=r.width*.5;
   if(a>r.approach1+.2||b<r.approach0-.2)continue;
   const la=atRoute(r,a,-lo),lb=atRoute(r,b,-lo),ra=atRoute(r,a,lo),rb=atRoute(r,b,lo);
   const p=(a,dy=0)=>[a.x,a.y+dy,a.z];
   // A narrow buried shoulder seals sub-pixel gaps between the cut and retained ground.
   const wa=atRoute(r,a,-lo-.15),wb=atRoute(r,b,-lo-.15),ea=atRoute(r,a,lo+.15),eb=atRoute(r,b,lo+.15);
   quadTo(surfaces,p(wa),p(wb),p(eb),p(ea));
   {
    const L0=atRoute(r,a,-lo-.48),L1=atRoute(r,b,-lo-.48),R0=atRoute(r,a,lo+.48),R1=atRoute(r,b,lo+.48);
    quadTo(backing,p(L0,-.55),p(L1,-.55),p(R1,-.55),p(R0,-.55));
   }
   const ceiling=(a)=>heightAt(a.x,a.z)-.46;
   const apronFade=d=>smoothN(Math.min(d,r.total-d)/5.5);
   const edgeTop=(p,d)=>p.y+mixR(.01,Math.max(.06,heightAt(p.x,p.z)+.11-p.y),apronFade(d));
   const top=(p,on,d)=>[p.x,on?ceiling(p):edgeTop(p,d),p.z];
   const covered=r.isCovered((a+b)*.5);
   const middle=!covered&&((r.id==='tunnel0'&&b<=r.start)||(r.id==='tunnel1'&&a>=r.end));
   if(!middle)quadTo(walls,p(lb),p(la),top(la,covered,a),top(lb,covered,b));
   quadTo(walls,p(ra),p(rb),top(rb,covered,b),top(ra,covered,a));
   if(covered){
    const L0=top(la,true,a),R0=top(ra,true,a),L1=top(lb,true,b),R1=top(rb,true,b);
    quadTo(ceilings,L0,R0,R1,L1);
    const rim=p=>[p.x,Math.max(ceiling(p)+.68,heightAt(p.x,p.z)+.065),p.z];
    quadTo(portalFill,L0,L1,rim(lb),rim(la));
    quadTo(portalFill,R1,R0,rim(ra),rim(rb));
    if(r.coverage.some(c=>Math.abs(c[0]-a)<.002))quadTo(portalFill,R0,L0,rim(la),rim(ra));
    if(r.coverage.some(c=>Math.abs(c[1]-b)<.002))quadTo(portalFill,L1,R1,rim(rb),rim(lb));
   }
   else for(const sgn of middle?[1]:[-1,1]){
    const ea=atRoute(r,a,sgn*(lo+.04)), eb=atRoute(r,b,sgn*(lo+.04));
    if(Math.min(a,r.total-b)<2.9)continue;
    const ta=edgeTop(ea,a),tb=edgeTop(eb,b);
    quadTo(barriers,[ea.x,ta-.53,ea.z],[eb.x,tb-.53,eb.z],[eb.x,tb+.43,eb.z],[ea.x,ta+.43,ea.z]);
    axisBatch811.queue('under-rail',ea.x,ta+.91,ea.z,eb.x,tb+.91,eb.z,.052,.065,mat(0x646e6d));
    if(i%3===0)axisBatch811.queue('under-post',ea.x,ta+.20,ea.z,ea.x,ta+.91,ea.z,.047,.048,mat(0x646e6d));
   }
   for(const at of [-lo+.26,lo-.26,...(r.lanes>1&&Math.floor(a/4)%2===0?[0]:[])]){
    const oa=atRoute(r,a,at-.075),ob=atRoute(r,b,at-.075),ia=atRoute(r,a,at+.075),ib=atRoute(r,b,at+.075);
    quadTo(line,p(oa,.017),p(ob,.017),p(ib,.017),p(ia,.017));
   }
  }
  for(const [a,b] of r.coverage){
   const d=(a+b)*.5,m=atRoute(r,d,.3),p=atRoute(r,d+1.65,.3);
   axisBox(m.x,heightAt(m.x,m.z)-.58,m.z,p.x,heightAt(p.x,p.z)-.58,p.z,.19,.15,tunnelLight);
  }

 }
 // In the east approach the opposite lanes share the cutting.
 for(let i=1;i<sharedEast.length;i++){
  const A=sharedEast[i-1],B=sharedEast[i],n=tunnelRoutes[0],s=tunnelRoutes[1];
  const a=A.a,b=A.b,c=B.b,d=B.a;
  const flat=p=>[p.x,p.y+.015,p.z];quadTo(dividers,flat(a),flat(b),flat(c),flat(d));
  const below=p=>[p.x,p.y-.65,p.z];quadTo(backing,below(a),below(b),below(c),below(d));
  // Separate ramp bores at the high median beside the portal; no open slit onto the terrain.
  const raised=(v)=>[v.x,Math.min(v.y+4.68,heightAt(v.x,v.z)+.03),v.z];
  if(i<=13){
   const f=smoothN(Math.max(0,14-i)/7),l=v=>{const h=raised(v);return [v.x,mixR(v.y+.21,h[1],f),v.z];};
   quadTo(centerWeb,flat(a),flat(d),l(d),l(a));quadTo(centerWeb,flat(c),flat(b),l(b),l(c));
   quadTo(centerWeb,l(a),l(d),l(c),l(b));
   if(i===1||i===13)quadTo(centerWeb,flat(a),flat(b),l(b),l(a));
  }
  if(i>13&&i<sharedEast.length-6&&i%2===0){
   const f=(a.y+b.y)*.5+.22,g=(d.y+c.y)*.5+.22;
   axisBox(A.m[0],f,A.m[1],B.m[0],g,B.m[1],.24,.27,mat(i%2?0xb7b4a1:0x9b6552));
  }
 }
 axisBatch811.flush();
 const median=mat(0x9a8d7e).clone();median.side=T.DoubleSide;fromTriangles(dividers,median);
 const concrete=mat(0x9b9587).clone();concrete.side=T.DoubleSide;fromTriangles(portalFill,concrete);fromTriangles(centerWeb,concrete);
 const asphalt=mat(0x474951).clone();asphalt.side=T.DoubleSide;
 const subgrade=mat(0x67605a).clone();subgrade.side=T.DoubleSide;
 const apron=mat(0x555b64).clone();apron.side=T.DoubleSide;fromTriangles(aprons,apron).castShadow=false;fromTriangles(backing,subgrade).castShadow=false;
 const pavement=fromTriangles(surfaces,asphalt);pavement.castShadow=false;fromTriangles(walls,lining);fromTriangles(ceilings,innerLining);fromTriangles(line,tunnelLane).castShadow=false;fromTriangles(barriers,retro);

}
buildUnderpass();
function buildOverpass(){
 const r=overpass,deck=[],fascia=[],mark=[],barrier=[];
 const distances=Array.from(new Set([0,...r.dist,...Array.from({length:Math.ceil(r.total/.86)},(_,i)=>i*.86),r.total])).sort((a,b)=>a-b);
 const P=(d,s,v=0)=>{const a=atRoute(r,d,s);return [a.x,a.y+v,a.z];};
 for(let i=1;i<distances.length;i++){
  const a=distances[i-1],b=distances[i],w=r.width*.5;
  for(let n=0;n<16;n++){const q=mixR(-w,w,n/16),v=mixR(-w,w,(n+1)/16);quadTo(deck,P(a,q),P(b,q),P(b,v),P(a,v));}
  for(const side of [-w,w]){
   quadTo(fascia,P(a,side),P(b,side),P(b,side,-.66),P(a,side,-.66));
   if(a>=r.start-3&&b<=r.end+3){
    quadTo(barrier,P(a,side),P(b,side),P(b,side,.37),P(a,side,.37));
   }
  }
  for(const s of [-w+.35,w-.35,-w+3.4,-w+6.6,-w+9.75]){
   const edge=Math.abs(s)>w-.50,separation=Math.abs(s-(-w+3.4))<.1;
   if(!edge&&!separation&&Math.floor(a/3.15)%2)continue;
   quadTo(mark,P(a,s-.071,.014),P(b,s-.071,.014),P(b,s+.071,.014),P(a,s+.071,.014));
  }
 }
 fromTriangles(deck,mat(0x535b61)).castShadow=false;fromTriangles(fascia,lining);fromTriangles(mark,tunnelLane).castShadow=false;fromTriangles(barrier,retro);
 for(const side of [-r.width*.5,r.width*.5]){
  for(let d=0;d<Math.min(r.total,r.end+4);d+=3.5){
   const a=P(d,side,.99),b=P(Math.min(r.total,r.end+4,d+3.5),side,.99),foot=P(d,side,.27);
   const aa=P(d,side,.66),bb=P(Math.min(r.total,r.end+4,d+3.5),side,.66);
   axisBatch811.queue('over-rail-low',...aa,...bb,.053,.069,mat(0x678497));
   axisBatch811.queue('over-rail-high',...a,...b,.075,.09,mat(0x546f83));
   axisBatch811.queue('over-post',...foot,...a,.10,.10,mat(0x678497));
  }
 }
 axisBatch811.flush();
 for(const fraction of [.06,.32,.75,.94]){
  const d=mixR(r.start,r.end,fraction);
  for(const s of [-r.width*.28,r.width*.28]){
   const a=P(d,s,-.61),base=heightAt(a[0],a[2])-.27;
   if(a[1]-base>1&&[-.8,0,.8].every(dx=>[-.8,0,.8].every(dz=>!nearCorridors(a[0]+dx,a[2]+dz,.30).some(([C])=>C.type==='motor'||['246343657','665035498','238171167'].includes(C.id)))))axisBox(a[0],base,a[2],...a,1.08,1.42,lining);
  }
 }
}
buildOverpass();
/*OESTE_SURFACE*/
/*PIRULI_LANDMARK*/
/*PIRULI_ISLAND*/
/*OESTE_DETALLES*/
/*CITY_ROUNDABOUTS*/
/*URBAN_ROADS*/
/*FUNDICION_ISLAND*/
const mappedWall=D.interchange.retaining;
if(mappedWall?.length){
 const front=[],sill=[];
 for(let i=1;i<mappedWall.length;i++){
  const a=mappedWall[i-1],b=mappedWall[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/2.2));
  for(let j=1;j<=n;j++){
   const L=(k)=>{const x=mixR(a[0],b[0],k/n),z=mixR(a[1],b[1],k/n);return [x,heightAt(x,z),z];};
   const A=L(j-1),B=L(j);
   quadTo(front,[A[0],A[1]-.35,A[2]],[B[0],B[1]-.35,B[2]],[B[0],B[1]+1.65,B[2]],[A[0],A[1]+1.65,A[2]]);
  }
 }
 fromTriangles(front,lining);
}
