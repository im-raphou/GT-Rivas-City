/* Representative narrow hedges derived from PNOA visible green strips on
   existing shared parcel divisions. No new access/ownership or collisions. */
const hedges270=(()=>{
 const source=hedges270Data,edges=readUrbanPlots289().edges;
 const pieces=[],tiles=new Map(),occ=surveyGrid(8),prior=[];
 const oldTree=(x,z,r=1.6)=>{if(!Number.isFinite(x)||!Number.isFinite(z))return;prior.push({x,z,r});};
 for(const t of [...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed])oldTree(t[0],t[1]);
 for(const g of [covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen])for(const t of g.trees)oldTree(t.x,t.z);
 for(const g of [jardines227,jardines250,jardines251,jardines253,jardines267])for(const t of g.items)oldTree(t.x,t.z,t.r);
 for(const t of prior)occ.add([t.x-t.r-1,t.z-t.r-1,t.x+t.r+1,t.z+t.r+1],t);
 const motor=/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|.*_link)$/;
 const path=/^(footway|pedestrian|path|steps|track|cycleway)$/;
 const roads=surveyWayMaskLazy807(surveyMergedWays378().filter(r=>motor.test(r[2])).map(([q,w])=>[q,w*.5+.35]),1,false,"setos270-roads");
 const paths=surveyWayMaskLazy807(surveyMergedWays378().filter(r=>path.test(r[2])).map(([q,w])=>[q,w*.5+.22]),1,false,"setos270-paths");
 const safe=(x,z)=>clear(x,z,true)&&!roads(x,z)&&!paths(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!outsideCut(x,z)&&!occ.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<t.r+.34);
 const floorCache=new Map(),ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function floor(x,z){
  const u=Math.floor(x/32),v=Math.floor(z/32),key=u+':'+v;
  if(!floorCache.has(key))floorCache.set(key,surveyTerrain([u*32-.01,v*32-.01,(u+1)*32+.01,(v+1)*32+.01]));
  const grid=floorCache.get(key);let best=-Infinity;
  ray.origin.set(x,heightAt(x,z)+3,z);
  for(const tr of grid.query([x,z,x,z])){const [pa,pb,pc]=tr.q;a.set(pa[0],pa[2],pa[1]);b.set(pb[0],pb[2],pb[1]);c.set(pc[0],pc[2],pc[1]);if(ray.intersectTriangle(a,b,c,false,hit))best=Math.max(best,hit.y);}
  return best;
 }
 let candidates=0,rejected={clearance:0,ground:0,overlap:0,division:0},length=0;
 const priorPiece=surveyGrid(8);
 function segmentDist(x,z,q){const [a,b]=q,dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
 for(const r of source){
  const e=edges[r.i];if(!e||!e[0]||r.q.some(([x,z])=>segmentDist(x,z,[[e[1],e[2]],[e[3],e[4]]])>.005)){rejected.division++;continue}
  const [a,b]=r.q,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,parts=Math.ceil(L/2.1);
  for(let i=0;i<parts;i++){
   candidates++;
   const l=i/parts,h=(i+1)/parts,p=[a[0]+l*dx,a[1]+l*dz],q=[a[0]+h*dx,a[1]+h*dz],x=(p[0]+q[0])*.5,z=(p[1]+q[1])*.5,width=r.width,lengthPiece=L/parts;
   const samples=[p,q,[x,z],...[-.5,0,.5].flatMap(t=>[-1,1].map(s=>[x+dx/parts*t+nx*width*.53*s,z+dz/parts*t+nz*width*.53*s]))];
   if(!samples.every(([x,z])=>safe(x,z))){rejected.clearance++;continue}
   // Ignore siblings of the same selected axis: pieces meet without overlap.
   if(samples.some(([x,z])=>priorPiece.at(x,z).some(u=>u.id!==r.sample&&segmentDist(x,z,u.q)<width*.52))){rejected.overlap++;continue;}
   const y=floor(x,z),ys=samples.map(p=>floor(...p));if(!Number.isFinite(y)||ys.some(v=>!Number.isFinite(v)||Math.abs(v-y)>.13)||Math.abs(y-heightAt(x,z))>.40){rejected.ground++;continue}
   const seed=(r.sample*11+i*37)%17,height=1.09+seed*.017,rot=-Math.atan2(dz,dx),id=r.sample,t={id,frame:r.frame,i,q:[p,q],x,z,y,height,width,length:lengthPiece,rot,samples,sourceEdge:r.i};
   pieces.push(t);length+=lengthPiece;const bb=surveyBounds([p,q]);priorPiece.add([bb[0]-.9,bb[1]-.9,bb[2]+.9,bb[3]+.9],t);
   const k=Math.floor(x/120)+':'+Math.floor(z/120);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(t);
  }
 }
 floorCache.clear();
 const box=new T.BoxGeometry(1,1,1,2,2,2),v=box.attributes.position;
 for(let i=0;i<v.count;i++){if(v.getY(i)>.49){v.setX(i,v.getX(i)*.97);v.setZ(i,v.getZ(i)*.76)}}
 box.computeVertexNormals();const top=new T.IcosahedronGeometry(1,1),mat=new T.MeshStandardMaterial({roughness:.98}),o=new T.Object3D(),meshes=[];
 const colors=[0x476039,0x4b653c,0x536d40,0x45623a],tops=[0x526d42,0x587143,0x496b43];
 for(const [k,list]of tiles){const low=new T.InstancedMesh(box,mat,list.length),high=new T.InstancedMesh(top,mat,list.length);list.forEach((t,i)=>{
  const {x,y,z,rot,length,width,height,id}=t;o.rotation.set(0,rot,0);o.position.set(x,y+height*.5-.09,z);o.scale.set(length+.012,height,width);o.updateMatrix();low.setMatrixAt(i,o.matrix);low.setColorAt(i,new T.Color(colors[id%4]));
  o.position.set(x,y+height-.12,z);o.scale.set(length*.47,height*.19,width*.46);o.updateMatrix();high.setMatrixAt(i,o.matrix);high.setColorAt(i,new T.Color(tops[id%3]));
 });for(const [m,name]of [[low,'setos'],[high,'copas recortadas']]){m.name='Setos residenciales v270 · '+name+' · '+k;m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}meshes.push({k,list,low,high});}
 return {source,edges,pieces,meshes,rejected,candidates,length,safe,prior};
})();
