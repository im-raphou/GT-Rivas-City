/* Render-only subdivision, after road/terrain survey and collision preparation.
   Same indexed vertices, UV, normals, triangles, material and exact world positions.
   No LOD or distance cutoff. Bounds cover every referenced vertex. */
function partitionDenseTerrain(){
 const report=[];
 for(const m of [...scene.children]){
  if(terrainStreaming360&&(m.userData.mobileTerrainCold360!==undefined||m.userData.mobileTerrainWarm396!==undefined))continue;
  const highway=m.name.startsWith('A3 SURFACE ');
  if(!highway&&m.name!=='CORE TERRAIN'&&m.name!=='EXPANDED TERRAIN')continue;
  const g=m.geometry,idx=g.index,v=g.attributes.position;
  if((idx?.count??v.count)<(highway?90000:300000)||g.groups.length>1||Array.isArray(m.material)||g.drawRange.start!==0||g.drawRange.count!==Infinity)continue;
  if(!g.boundingBox)g.computeBoundingBox();
  const bb=g.boundingBox,cell=highway?240:96;
  if(Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)<cell*2)continue;
  const index=idx?.array??Uint32Array.from({length:v.count},(_,i)=>i),p=v.array,groups=new Map();
  function cellOf(i){
   const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
   return Math.floor((p[a]+p[b]+p[c])/(3*cell))+':'+Math.floor((p[a+2]+p[b+2]+p[c+2])/(3*cell));
  }
  for(let i=0;i<index.length;i+=3){
   const k=cellOf(i);let row=groups.get(k);
   if(!row){row={count:0,used:0,min:new T.Vector3(Infinity,Infinity,Infinity),max:new T.Vector3(-Infinity,-Infinity,-Infinity)};groups.set(k,row);}
   row.count+=3;
  }
  if(groups.size<2)continue;
  for(const row of groups.values())row.indices=new index.constructor(row.count);
  for(let i=0;i<index.length;i+=3){
   const row=groups.get(cellOf(i)),lo=row.min,hi=row.max;
   for(let j=0;j<3;j++){
    const n=index[i+j],a=n*3,x=p[a],y=p[a+1],z=p[a+2];
    row.indices[row.used++]=n;
    lo.x=Math.min(lo.x,x);lo.y=Math.min(lo.y,y);lo.z=Math.min(lo.z,z);
    hi.x=Math.max(hi.x,x);hi.y=Math.max(hi.y,y);hi.z=Math.max(hi.z,z);
   }
  }
  // Shared attributes retain the original one-time GPU vertex upload.
  // Never dispose individual geometries that share these attributes.
  const key=m.name+':'+bb.min.x+':'+bb.min.z;
  m.userData.terrainTileSource=key;
  for(const [cellId,row] of groups){
   const next=new T.BufferGeometry();
   for(const [name,attr] of Object.entries(g.attributes))next.setAttribute(name,attr);
   next.setIndex(new T.BufferAttribute(row.indices,1));
   next.boundingBox=new T.Box3(row.min,row.max);
   next.boundingSphere=next.boundingBox.getBoundingSphere(new T.Sphere());
   const tile=new T.Mesh(next,m.material);
   tile.name=m.name;tile.userData.terrainTileSource=key;tile.userData.terrainCell=cellId;
   tile.position.copy(m.position);tile.quaternion.copy(m.quaternion);tile.scale.copy(m.scale);
   tile.receiveShadow=m.receiveShadow;tile.castShadow=m.castShadow;tile.visible=m.visible;
   tile.renderOrder=m.renderOrder;tile.frustumCulled=m.frustumCulled;tile.layers.mask=m.layers.mask;
   scene.add(tile);
  }
  scene.remove(m);
  report.push({key,originalTriangles:index.length/3,tiles:groups.size});
 }
 return report;
}
const terrainRenderTiles=partitionDenseTerrain();if(a3Bake388)terrainRenderTiles.push(...globalThis.__RIVAS_A3_MANIFEST__.partitionReport);
