/* Explicit public sidewalk sections checked against mapped road, parcels,
   existing curb profile and PNOA. Width and curb height are representative.
   Static geometry is baked offline; no per-load terrain clipping. */
// Exact little-endian Float32 geometry transport. The original source bytes are retained directly when aligned.
function decodePavement805(data,expected,message){
 let raw;if(typeof Uint8Array.fromBase64==='function'){try{raw=Uint8Array.fromBase64(data);}catch(e){raw=null;}}
 if(!raw){const s=atob(data);raw=new Uint8Array(s.length);for(let i=0;i<s.length;i++)raw[i]=s.charCodeAt(i);}
 if(raw.byteLength!==expected||raw.byteLength%4)throw Error(message);return raw;
}
function pavementFloat805(raw){
 const nativeLittle=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
 if(nativeLittle&&raw.byteOffset%4===0)return new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
 const v=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),f=new Float32Array(raw.byteLength/4);for(let i=0;i<f.length;i++)f[i]=v.getFloat32(i*4,true);return f;
}
const sidewalk295=(()=>{
 // Match the existing surveyed-sidewalk masonry, sharing its world-space
 // texture and shader so adjoining old/new pavement doesn't change finish.
 const masonry=scene.children.map(m=>m.material).filter(m=>m?.customProgramCacheKey?.()==='rivas-masonry-v1');
 const topMaterial=masonry.find(m=>m.color?.getHex()===0xb8b5a4)??masonry[0];
 if(!topMaterial)throw Error('Material de acera previo no disponible');
 const edgeMaterial=new T.MeshStandardMaterial({color:0x9c9b8e,roughness:.96,side:T.DoubleSide});
 const meshes=[],contains=surveyFootprints(sidewalk295Data.map(r=>r.ring));
 function make(data,count,name,material){const raw=decodePavement805(data,count*9*4,'Datos sidewalk295 inválidos');const f=pavementFloat805(raw);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f,3));g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);return m;}
 for(const row of sidewalk295Data){const name='Sidewalk295 · '+row.street+' · '+row.id+' · '+row.i;meshes.push({top:make(row.top,row.topTriangles,name+' · acera',topMaterial),wall:make(row.wall,row.wallTriangles,name+' · bordillo',edgeMaterial)});}
 // Late addition: existing world generation has completed. Only local
 // ground/contact and curb queries inside the accepted public polygons change.
 // No new blocking collider and no modification of the roadway/navigation graph.
 const original={rise:curbGrid.rise,sidewalkBlocked:curbGrid.sidewalkBlocked,surfaceBlocked:curbGrid.surfaceBlocked};
 const added=(x,z)=>contains(x,z)&&!curbGrid.carriageway(x,z);
 curbGrid.rise=(x,z)=>{const a=original.rise(x,z);return a>0?a:added(x,z)?curbGrid.heightNearCrossing(x,z):0;};
 curbGrid.sidewalkBlocked=(x,z)=>original.sidewalkBlocked(x,z)||added(x,z);
 curbGrid.surfaceBlocked=(x,z)=>original.surfaceBlocked(x,z)||added(x,z);
 return {meshes,original,contains,added};
})();
