/* Olivar de La Partija: representative low, spreading olive crowns at
   publicly visible aerial crown centres. Actual terrain anchoring, no
   new routes, access, collision or private-property inference. */
const olivarPartija=(()=>{
 const all=Object.values(olivarPartijaData).flat(),bounds=surveyBounds(all.map(([x,z])=>[x,z]));
 const nearby=q=>surveyIntersects783([bounds[0]-10,bounds[1]-10,bounds[2]+10,bounds[3]+10],q);
 const roads=D.r.filter(([q,w,k])=>nearby(q)&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|.*_link)$/.test(k));
 const footways=D.r.filter(([q,w,k])=>nearby(q)&&/^(footway|pedestrian|path|steps|track|cycleway)$/.test(k));
 const paved=surveyWayMask(roads.map(([q,w])=>[q,w*.5+.35]),1),paths=surveyWayMask(footways.map(([q,w])=>[q,w*.5+.30]),.45);
 const old=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
  ...expansionBuildings.courtyardTrees.map(t=>t.p),
  ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen].flatMap(a=>a.trees.map(t=>[t.x,t.z])),
  ...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z])];
 const occ=surveyGrid(8),occupy=(x,z)=>occ.add([x-3.5,z-3.5,x+3.5,z+3.5],{x,z});
 for(const [x,z]of old)if(x>=bounds[0]-5&&x<=bounds[2]+5&&z>=bounds[1]-5&&z<=bounds[3]+5)occupy(x,z);
 const safe=(x,z)=>clear(x,z)&&!paved(x,z)&&!paths(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!outsideCut(x,z);
 const terrain=surveyTerrain(bounds),ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function ground(x,z){
  ray.origin.set(x,heightAt(x,z)+5,z);let y=-Infinity;
  for(const t of terrain.query([x,z,x,z])){const [p,q,r]=t.q;a.set(p[0],p[2],p[1]);b.set(q[0],q[2],q[1]);c.set(r[0],r[2],r[1]);if(ray.intersectTriangle(a,b,c,false,hit))y=Math.max(y,hit.y);}
  return Number.isFinite(y)?y:null;
 }
 const trees=[],rejected={roadOrAccess:0,duplicate:0,ground:0},tiles=new Map();
 for(const [zone,points]of Object.entries(olivarPartijaData))for(const [x,z,r]of points){
  if(![[0,0],[.30,0],[-.30,0],[0,.30],[0,-.30]].every(([u,v])=>safe(x+u,z+v))){rejected.roadOrAccess++;continue;}
  if(occ.at(x,z).some(p=>Math.hypot(p.x-x,p.z-z)<3.15)){rejected.duplicate++;continue;}
  const y=ground(x,z);if(y==null||Math.abs(y-heightAt(x,z))>1.5){rejected.ground++;continue;}
  const h=2.1+r*.51,t={x,y,z,r,h,zone,index:trees.length};
  trees.push(t);occupy(x,z);const key=Math.floor(x/96)+':'+Math.floor(z/96);if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(t);
 }
 // Low, spreading crowns in a silvery green palette distinguish the
 // grove from taller generic park trees. Tile instancing limits draw work.
 const wood=new T.CylinderGeometry(.63,1,1,7),foliage=new T.IcosahedronGeometry(1,1),barkMat=new T.MeshStandardMaterial({color:0x74654d,roughness:.98}),leafMat=new T.MeshStandardMaterial({roughness:.98});
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),b0=new T.Vector3(),b1=new T.Vector3(),meshes=[];
 const colors=[0x697b58,0x7b8964,0x87916d,0x657652,0x74835f];
 function segment(mesh,i,x0,y0,z0,x1,y1,z1,w){
  b0.set(x0,y0,z0);b1.set(x1,y1,z1);dir.subVectors(b1,b0);const h=dir.length();
  obj.position.copy(b0).addScaledVector(dir,.5);obj.quaternion.setFromUnitVectors(up,dir.normalize());obj.scale.set(w,h,w);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
 }
 function crown(mesh,i,x,y,z,sx,sy,sz,yaw,col){
  obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(col));
 }
 for(const [key,items]of tiles){
  const bark=new T.InstancedMesh(wood,barkMat,items.length*3),leaves=new T.InstancedMesh(foliage,leafMat,items.length*4);
  items.forEach((t,i)=>{
   const {x,y,z,r,h,index}=t,angle=index*2.399963229728653,dx=Math.sin(angle)*r*.11,dz=Math.cos(angle)*r*.11;
   segment(bark,3*i,x,y-.10,z,x+dx,y+h*.47,z+dz,.17+r*.036);
   for(let j=0;j<2;j++){const az=angle+j*Math.PI;segment(bark,3*i+j+1,x+dx,y+h*.40,z+dz,x+Math.sin(az)*r*.38,y+h*.70,z+Math.cos(az)*r*.38,.10+r*.018);}
   crown(leaves,4*i,x+dx,y+h*.78,z+dz,r*.68,h*.23,r*.66,angle,colors[index%colors.length]);
   for(let j=1;j<=3;j++){const az=angle+j*Math.PI*2/3;crown(leaves,4*i+j,x+Math.sin(az)*r*.36,y+h*(.66+j*.026),z+Math.cos(az)*r*.36,r*.58,h*.20,r*.56,az,colors[(index+j)%colors.length]);}
  });
  for(const [m,name]of [[bark,'troncos'],[leaves,'copas']]){m.name='Olivar de La Partija · '+name+' · '+key;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}
  meshes.push({key,items,bark,leaves});
 }
 return {trees,rejected,meshes,bounds,safe,ground};
})();
