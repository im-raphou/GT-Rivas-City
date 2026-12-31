if(mobileLite) await liteYield('Preparando señales viales…');
/* Visible pavement markings at the fork near Clarín, interpreted from PNOA.
   Paint only the existing visible asphalt surface, never terrain/curbs. */
const clarinRoadPaint=(()=>{
 const polygons=Object.values(clarinRoadPaintData).flat();
 const bounds=surveyBounds(polygons.flat());
 const asphalt=scene.children.filter(g=>g.name==='DRIVABLE asphalt'||g.name==='DRIVABLE service'||g===clarinGround.meshes.parking).filter(o=>{
  o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;
  return surveyOverlap(bounds,[min.x,min.z,max.x,max.z]);
 });
 function finish(vertices,samples,groups){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0xd9d8c6,roughness:.96}));
  mesh.name='Clarín marcas blancas';mesh.receiveShadow=true;scene.add(mesh);
  return {mesh,asphalt,samples,groups};
 }
 // Identical static paint baked offline from this projection algorithm.
 // Keep the generator for local road/terrain changes; the bake tool sets
 // a flag before this initializer to regenerate and compare geometry.
 if(clarinPaintBaked&&!globalThis.__rivasBakeClarin){
  const decoded=atob(clarinPaintBaked.vertices),buf=new Uint8Array(decoded.length);
  for(let i=0;i<buf.length;i++)buf[i]=decoded.charCodeAt(i);
  if(clarinPaintBaked.format!=='f32le'||buf.byteLength!==clarinPaintBaked.samples.length*9*4)throw Error('Datos de pintura de Clarín no válidos');
  const bytes=new DataView(buf.buffer),vertices=new Float32Array(buf.byteLength/4);
  for(let i=0;i<vertices.length;i++)vertices[i]=bytes.getFloat32(i*4,true);
  return finish(vertices,clarinPaintBaked.samples,clarinPaintBaked.groups);
 }
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 const cache=new Map(),vertices=[],samples=[],groups={};
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 function top(q){
  const key=q.join(',');if(cache.has(key))return cache.get(key);
  const [x,z]=q;let y=null;
  if(!curbGrid.rise(x,z)&&!outsideCut(x,z)&&!noCarStair(x,z,0)&&clear(x,z,true)){
   ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const h=ray.intersectObjects(asphalt.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x-.01&&x<=b.max.x+.01&&z>=b.min.z-.01&&z<=b.max.z+.01;}),false)[0];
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
 for(const [key,polys] of Object.entries(clarinRoadPaintData)){
  groups[key]=0;for(const q of polys){lay(key,q[0],q[1],q[2]);lay(key,q[0],q[2],q[3]);}
 }
 return finish(vertices,samples,groups);
})();
