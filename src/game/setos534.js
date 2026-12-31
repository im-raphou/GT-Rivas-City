const hedges534Data=[{"i":27428,"frame":"455400-4467600","q":[[2297.583,-313.988],[2295.916,-319.554]],"length":5.81,"width":0.8,"sample":1139},{"i":27466,"frame":"455400-4467600","q":[[2047.266,-401.326],[2050.35,-396.402]],"length":5.81,"width":0.8,"sample":1140},{"i":27470,"frame":"455400-4467600","q":[[2098.739,-439.279],[2100.947,-435.754]],"length":4.16,"width":0.8,"sample":1141},{"i":27529,"frame":"455400-4467600","q":[[2397.105,-686.967],[2393.504,-686.716]],"length":3.61,"width":0.8,"sample":1143},{"i":27531,"frame":"455400-4467600","q":[[2398.292,-661.961],[2395.239,-661.748]],"length":3.06,"width":0.8,"sample":1144},{"i":27535,"frame":"455400-4467600","q":[[2265.095,-602.01],[2263.942,-606.576]],"length":4.71,"width":0.8,"sample":1145},{"i":27537,"frame":"455400-4467600","q":[[2223.612,-585.025],[2221.747,-591.105]],"length":6.36,"width":0.8,"sample":1146},{"i":27560,"frame":"455400-4467600","q":[[2462.262,-511.224],[2458.112,-510.933]],"length":4.16,"width":0.8,"sample":1149},{"i":27626,"frame":"455400-4467600","q":[[2404.792,-304.411],[2407.463,-302.918]],"length":3.06,"width":0.8,"sample":1150},{"i":27636,"frame":"455400-4467600","q":[[2433.22,-503.629],[2436.273,-503.842]],"length":3.06,"width":0.8,"sample":1152},{"i":27636,"frame":"455400-4467600","q":[[2439.255,-504.05],[2443.405,-504.34]],"length":4.16,"width":0.8,"sample":1153},{"i":27655,"frame":"454800-4468200","q":[[1454.272,-1042.792],[1450.113,-1042.676]],"length":4.16,"width":0.8,"sample":1155}];
/* Representative narrow hedges derived from PNOA visible green strips on
   existing shared parcel divisions. No new access/ownership or collisions. */
const hedges534=publicParks402?Object.entries({"hedges534:19:-3":"Setos534 \u00b7 19:-3 \u00b7 ","hedges534:17:-4":"Setos534 \u00b7 17:-4 \u00b7 ","hedges534:19:-6":"Setos534 \u00b7 19:-6 \u00b7 ","hedges534:18:-6":"Setos534 \u00b7 18:-6 \u00b7 ","hedges534:18:-5":"Setos534 \u00b7 18:-5 \u00b7 ","hedges534:20:-5":"Setos534 \u00b7 20:-5 \u00b7 ","hedges534:20:-3":"Setos534 \u00b7 20:-3 \u00b7 ","hedges534:12:-9":"Setos534 \u00b7 12:-9 \u00b7 "}).map(([key,label])=>greenStream363.group(key,{features:[]},label)):(()=>{
 const source=hedges534Data,edges=readUrbanPlots289().edges;
 const pieces=[],tiles=new Map(),occ=surveyGrid(8),prior=[];
 const oldTree=(x,z,r=1.6)=>{if(!Number.isFinite(x)||!Number.isFinite(z))return;prior.push({x,z,r});};
 for(const t of [...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed])oldTree(t[0],t[1]);
 for(const g of [covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen])for(const t of g.trees)oldTree(t.x,t.z);
 for(const g of [jardines227,jardines250,jardines251,jardines253,jardines267])for(const t of g.items)oldTree(t.x,t.z,t.r);
 for(const rows of Object.values(vegetacion298Data))for(const t of rows)oldTree(t[0],t[1],t[2]||1.6);
 for(const t of prior)occ.add([t.x-t.r-1,t.z-t.r-1,t.x+t.r+1,t.z+t.r+1],t);
 const motor=/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|.*_link)$/;
 const path=/^(footway|pedestrian|path|steps|track|cycleway)$/;
 const roads=surveyWayMask(surveyMergedWays378().filter(r=>motor.test(r[2])).map(([q,w])=>[q,w*.5+.35]),1);
 const paths=surveyWayMask(surveyMergedWays378().filter(r=>path.test(r[2])).map(([q,w])=>[q,w*.5+.22]),1);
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
 for(const t of hedges270.pieces){const bb=surveyBounds(t.q);priorPiece.add([bb[0]-.9,bb[1]-.9,bb[2]+.9,bb[3]+.9],t);}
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
 applyFoliageFinish535(mat);
 const colors=[0x476039,0x4b653c,0x536d40,0x45623a],tops=[0x526d42,0x587143,0x496b43];
 for(const [k,list]of tiles){const low=new T.InstancedMesh(box,mat,list.length),high=new T.InstancedMesh(top,mat,list.length);list.forEach((t,i)=>{
  const {x,y,z,rot,length,width,height,id}=t;o.rotation.set(0,rot,0);o.position.set(x,y+height*.5-.09,z);o.scale.set(length+.012,height,width);o.updateMatrix();low.setMatrixAt(i,o.matrix);low.setColorAt(i,new T.Color(colors[id%4]));
  o.position.set(x,y+height-.12,z);o.scale.set(length*.47,height*.19,width*.46);o.updateMatrix();high.setMatrixAt(i,o.matrix);high.setColorAt(i,new T.Color(tops[id%3]));
 });for(const [m,name]of [[low,'setos'],[high,'copas recortadas']]){m.name='Setos534 · '+k+' · '+name;m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}meshes.push({k,list,low,high});}
 return {source,edges,pieces,meshes,rejected,candidates,length,safe,prior};
})();

