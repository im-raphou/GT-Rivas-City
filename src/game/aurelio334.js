if(mobileLite) await liteYield('Preparando avenidas y aceras…');
/* Source-confirmed representative corridor surface replacement (offline bake).
 * Geometry changes only inside reviewed mask. Routing, physical terrain and
 * colliders are unchanged. Static split polygons follow the actual terrain. */
const crossCache392Audit={loaded:[],fallback:[]};
async function crossCache392(key,input,encoded,meta){
 if(!mobileStream||globalThis.__RIVAS_QA===true||globalThis.__RIVAS_CROSS_BASELINE392__===true )return null;
 const packed=crossPrefetch393.take(key);if(!packed)return null;const begin=performance.now();try{
  const sha=async u=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',u))).map(v=>v.toString(16).padStart(2,'0')).join('');
  if(await sha(new TextEncoder().encode(JSON.stringify(input)))!==meta.inputSha)throw Error('Datos fuente del cruce cambiaron');
  if(packed.byteLength!==meta.bytes)throw Error('Longitud de cruce comprimido');
  const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(raw.byteLength!==meta.raw||await sha(raw)!==meta.sha)throw Error('Integridad de cruce inválida');
  const data=JSON.parse(new TextDecoder().decode(raw));if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Datos de cruce inválidos');
  crossCache392Audit.loaded.push({key,ms:performance.now()-begin});return data;
 }catch(err){crossCache392Audit.fallback.push({key,error:String(err)});return null;}
}
function proofCross392(key,data){if(globalThis.__RIVAS_CROSS_PROOF392__===true){globalThis.__RIVAS_CROSS_RESULTS392__??={};globalThis.__RIVAS_CROSS_RESULTS392__[key]=JSON.stringify(data);}}
performance.mark("cross392-aurelio-start");let cacheAurelio392=mobileStream?await crossCache392("aurelio",aurelio334Data,/* cache392 aurelio */null,{"inputSha":"82d6b7484774eeae5013df88f7cff0d9132fa91cc9d7a0961e82b884632b8623","sha":"9d4650cb57accebbbc7d0cb23aa199053092115600361d1228af0b51b4785e63","raw":1402496,"bytes":199380}):null;
const aurelio334=(()=>{
 const qa=globalThis.__RIVAS_QA===true,t0=performance.now(),input=aurelio334Data,d=cacheAurelio392??computeAurelio334(input.source,input.policy),changed=[],meshes=[],label='Aurelio334 · ';if(d.unsupported.length||d.oldTri!==input.expected.oldTri||d.newOutside!==input.expected.newOutside||Math.abs(d.removedArea-input.expected.removedArea)>.001||Object.keys(input.expected.counts).some(k=>d.counts[k]!==input.expected.counts[k])||Object.keys(d.sourceArea).some(k=>Math.abs(d.renderArea[k]-input.expected.renderArea[k])>.001)||Object.keys(d.newMeshes).some(k=>d.newMeshes[k].triangles!==input.expected.newTriangles[k]))throw Error('Ámbito de mediana no coincide');
 proofCross392("aurelio",d);
 const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const boxOf=g=>{if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;return [b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z];};
 for(const row of d.changed){
  const list=scene.children.filter(m=>m.name===row.name&&m.geometry?.attributes?.position?.count===row.vertices&&equal(boxOf(m.geometry),row.box));if(list.length!==1)throw Error('Ámbito del corredor no coincide '+row.name);const m=list[0],old=m.geometry,p=old.attributes.position,n=old.attributes.normal;if(old.index||Object.keys(old.attributes).sort().join(',')!=='normal,position'||p.count!==n.count)throw Error('Formato vial no coincide');
  const ops=new Map(row.ops.map(r=>[r.index,r]));if(ops.size!==row.ops.length)throw Error('Operación vial duplicada');const P=[],N=[];
  for(let i=0;i<p.count;i+=3){const pos=Array.from(p.array.subarray(i*3,i*3+9)),nor=Array.from(n.array.subarray(i*3,i*3+9)),op=ops.get(i/3);
   if(op){if(!equal(pos,op.old)||!equal(nor,op.oldNormals)||op.positions.length!==op.normals.length||op.positions.length%9)throw Error('Cara vial no coincide');P.push(...op.positions);N.push(...op.normals);ops.delete(i/3);}else{P.push(...pos);N.push(...nor);}
  }
  if(ops.size)throw Error('Restos viales sin editar');const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.computeBoundingBox();g.computeBoundingSphere();m.geometry=g;old.dispose();changed.push(m);
 }
 const decode=r=>{const s=atob(r.vertices),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);if(b.byteLength!==r.triangles*9*4)throw Error('Datos de superficie inválidos');const v=new DataView(b.buffer),a=new Float32Array(b.length/4);for(let i=0;i<a.length;i++)a[i]=v.getFloat32(i*4,true);return a;};
 const pavers=scene.children.find(m=>m.name==='DRIVABLE pavers329')?.material;
 if(!pavers)throw Error('Material de calzada no disponible');
 const colors={'median north side':0xb8b4a9,'central hatched area':0xb1aa9d,'median south side':0xa49d93},medianMats=new Map(),median=name=>{if(!medianMats.has(name)){const m=new T.MeshStandardMaterial({color:colors[name]??0xb3ada0,roughness:.985});m.onBeforeCompile=makeRoadFinish('pavers');m.customProgramCacheKey=()=> 'rivas-landscape-finish-v323-pavers';medianMats.set(name,m);}return medianMats.get(name);};
 const paint=new T.MeshStandardMaterial({color:0xd9d8c6,roughness:.96});
 for(const [name,r] of Object.entries(d.newMeshes)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(decode(r),3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const material=name.endsWith('lane')?pavers:(name==='chevrons'||name==='lane dashes')?paint:median(name);const mesh=new T.Mesh(g,material);mesh.name=label+name;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);
 }
 return qa?{label,changed,meshes,source:input.source.source,policy:d.policy,milliseconds:performance.now()-t0}:{label,meshCount:meshes.length,milliseconds:performance.now()-t0};
})();

cacheAurelio392=null;performance.mark("cross392-aurelio-end");
