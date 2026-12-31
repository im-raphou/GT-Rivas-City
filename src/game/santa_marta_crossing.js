/* Existing zebra crossing at Aigües Tortes, interpreted from PNOA.
   Paint only the existing visible asphalt surface, never terrain/curbs. */
const santaMartaCrossingPaint=(()=>{
 const polygons=Object.values({zebra:santaMartaData.crossing.bars}).flat();
 const bounds=surveyBounds(polygons.flat());
 const asphalt=scene.children.filter(g=>g.name==='DRIVABLE asphalt'||g.name==='DRIVABLE service'||g===santaMartaGround.meshes.parking||g===santaMartaGround.meshes.crossApron).filter(o=>{
  o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;
  return surveyOverlap(bounds,[min.x,min.z,max.x,max.z]);
 });
 function finish(vertices,samples,groups){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0xd9d8c6,roughness:.96}));
  mesh.material.polygonOffset=true;mesh.material.polygonOffsetFactor=-1;mesh.material.polygonOffsetUnits=-2;mesh.name='Santa Marta · paso de peatones';mesh.receiveShadow=true;scene.add(mesh);
  return {mesh,asphalt,samples,groups};
 }
 // Restrict ray tests to original triangles whose horizontal bounds overlap
 // the crossing. Every query is a convex combination of the surveyed polygons.
 // Do not change their order, vertex precision, material sidedness or ray math.
 const clipped=mobileStream&&globalThis.__RIVAS_QA!==true&&globalThis.__RIVAS_RAY_BASELINE377__!==true;
 const candidates=clipped?asphalt.map(o=>{
  const g=o.geometry,v=g.attributes.position,j=g.index,total=j?.count??v.count;
  if(!o.matrixWorld.equals(new T.Matrix4())||Array.isArray(o.material)||g.drawRange.start!==0||g.drawRange.count<total||total%3||v.itemSize!==3||v.normalized||v.array.constructor!==Float32Array||g.morphAttributes.position?.length)return {original:o,mesh:o};
  const a=[],bb=[bounds[0]-.01,bounds[1]-.01,bounds[2]+.01,bounds[3]+.01];let count=0;
  for(let i=0;i<total;i+=3){const A=j?j.getX(i):i,B=j?j.getX(i+1):i+1,C=j?j.getX(i+2):i+2,ax=v.getX(A),az=v.getZ(A),bx=v.getX(B),bz=v.getZ(B),cx=v.getX(C),cz=v.getZ(C);
   if(Math.min(ax,bx,cx)>bb[2]||Math.max(ax,bx,cx)<bb[0]||Math.min(az,bz,cz)>bb[3]||Math.max(az,bz,cz)<bb[1])continue;
   a.push(ax,v.getY(A),az,bx,v.getY(B),bz,cx,v.getY(C),cz);count++;
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));const mesh=new T.Mesh(geo,o.material);mesh.matrixWorld.copy(o.matrixWorld);
  return {original:o,mesh,count,total:total/3};
 }):asphalt.map(o=>({original:o,mesh:o}));
 const clipStats=candidates.map(({original,mesh,count,total})=>({name:original.name,original:total,retained:count,clipped:original!==mesh}));let comparisons=0;
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 const cache=new Map(),vertices=[],samples=[],groups={};
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 function top(q){
  const key=q.join(',');if(cache.has(key))return cache.get(key);
  const [x,z]=q;let y=null;
  if(!curbGrid.rise(x,z)&&!outsideCut(x,z)&&!noCarStair(x,z,0)&&clear(x,z,true)){
   ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const inBox=o=>{const b=o.geometry.boundingBox;return x>=b.min.x-.01&&x<=b.max.x+.01&&z>=b.min.z-.01&&z<=b.max.z+.01;};
   const h=ray.intersectObjects(candidates.filter(({original})=>inBox(original)).map(({mesh})=>mesh),false)[0];
   if(clipped&&globalThis.__RIVAS_RAY_COMPARE377__===true){const baseline=ray.intersectObjects(asphalt.filter(inBox),false)[0];comparisons++;if(h?.point.y!==baseline?.point.y)throw Error('Santa Marta clipped ray mismatch '+x+' '+z+' '+h?.point.y+' '+baseline?.point.y);}
   if(h)y=h.point.y;
  }
  cache.set(key,y);return y;
 }
 function lay(key,a,b,c,depth=0){
  const area=Math.abs(cross(a,b,c))*.5;if(area<.002)return;
  const u=mid(a,b),v=mid(b,c),w=mid(c,a),p=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  const [ya,yb,yc,yu,yv,yw,yp]=[a,b,c,u,v,w,p].map(top);
  const ok=[ya,yb,yc,yu,yv,yw,yp].every(y=>y!==null)&&
    Math.max(Math.abs((ya+yb)/2-yu),Math.abs((yb+yc)/2-yv),Math.abs((yc+ya)/2-yw),Math.abs((ya+yb+yc)/3-yp))<.010;
  if(!ok||Math.max(projected(a,b),projected(b,c),projected(c,a))>.70){
   if(depth>=5||[ya,yb,yc,yu,yv,yw,yp].every(y=>y===null))return;
   lay(key,a,u,w,depth+1);lay(key,u,b,v,depth+1);lay(key,w,v,c,depth+1);lay(key,u,v,w,depth+1);return;
  }
  const pt=(q,y)=>[q[0],y+.016,q[1]];
  vertices.push(...pt(a,ya),...pt(cross(a,b,c)>0?c:b,cross(a,b,c)>0?yc:yb),...pt(cross(a,b,c)>0?b:c,cross(a,b,c)>0?yb:yc));
  samples.push([p[0],(ya+yb+yc)/3+.016,p[1],key]);groups[key]+=area;
 }
 for(const [key,polys] of Object.entries({zebra:santaMartaData.crossing.bars})){
  groups[key]=0;for(const q of polys){lay(key,q[0],q[1],q[2]);lay(key,q[0],q[2],q[3]);}
 }
 for(const {original,mesh} of candidates)if(original!==mesh)mesh.geometry.dispose();
 const result=finish(vertices,samples,groups);result.clipStats=clipStats;result.comparisons=comparisons;return result;
})();
