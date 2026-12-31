/* Private hosted mobile mode: the original construction still computes all
   building collision and navigation metadata, but the render buffers are
   fetched and materialized only for the viewer's nearby sector. */
const mobileBuildingStream355=(()=>{
 if(!mobileStream)return {update:()=>0,setShadows:()=>0,stats:()=>({enabled:false})};
 const manifest=globalThis.__RIVAS_BUILDING_MANIFEST__, assets=manifest.meshes;
 const types={Float32Array,Uint16Array,Uint32Array,Int8Array,Uint8Array,Int16Array,Int32Array};
 const materials={coreWall:wallsMaterial,coreRoof:roofsMaterial,expWall:streamedExpansionMaterials.wall,expRoof:streamedExpansionMaterials.roof};
 const live=new Map(),loading=new Map(),failures=new Map();let wanted=new Map(),queue=[],cx=NaN,cz=NaN,serial=0,radiusStamp383=-1;
 let alignedBytes382=0,copiedBytes382=0,spheres382=0,sphereChecks382=0;
 const budget=48*1024*1024,maxMeshes=36,near=450,far=800,step=mobileEconomy403?60:120;
 const indicator=document.createElement('output');indicator.id='mobileSectorStatus';indicator.hidden=true;
 indicator.setAttribute('aria-live','polite');indicator.style.cssText='position:fixed;left:50%;top:46px;transform:translateX(-50%);z-index:20;background:#17231ce8;color:#f6e8cd;border-radius:6px;padding:6px 12px;font:700 12px system-ui;pointer-events:none;white-space:nowrap';
 document.body.append(indicator);
 const text=(message)=>{indicator.textContent=message;indicator.hidden=!message;};
 const distance=(r,x,z)=>{const a=r.bounds;return Math.hypot(Math.max(a[0]-x,0,x-a[3]),Math.max(a[2]-z,0,z-a[5]));};
 const digest=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).map(v=>v.toString(16).padStart(2,'0')).join('');
 function decode(raw,rec){
  if(raw.byteLength!==rec.raw||raw.byteLength<8||raw.byteLength>48*1024*1024)throw Error('Longitud del sector inválida');
  const bytes=new Uint8Array(raw),dv=new DataView(raw),n=dv.getUint32(4,true);
  if(String.fromCharCode(...bytes.subarray(0,4))!=='BLD1'||n>65536||8+n>bytes.length)throw Error('Sector BLD1 inválido');
  const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(8,8+n)));
  if(meta.i!==rec.i||meta.type!==rec.type||!materials[meta.type]||!Array.isArray(meta.attributes)||meta.attributes.length>8)throw Error('Metadatos del sector inválidos');
  let off=8+n;const g=new T.BufferGeometry();
  const read=(a,expectedSize)=>{
   const C=types[a.type];if(!C||!Number.isInteger(a.count)||a.count<1||!Number.isInteger(a.bytes)||a.bytes!==a.count*expectedSize*C.BYTES_PER_ELEMENT||off+a.bytes>raw.byteLength)throw Error('Atributo del sector inválido');
   const aligned=off%C.BYTES_PER_ELEMENT===0, b=aligned?new C(raw,off,a.bytes/C.BYTES_PER_ELEMENT):new C(raw.slice(off,off+a.bytes));if(aligned)alignedBytes382+=a.bytes;else copiedBytes382+=a.bytes;off+=a.bytes;return b;
  };
  const names=new Set();
  for(const a of meta.attributes){
   if(!['position','normal','color','facadeLite','facade','roofSeamAngle'].includes(a.name)||names.has(a.name)||!Number.isInteger(a.size)||a.size<1||a.size>4||a.count!==rec.vertices)throw Error('Atributos del sector no compatibles');
   names.add(a.name);g.setAttribute(a.name,new T.BufferAttribute(read(a,a.size),a.size,!!a.normalized));
  }
  if(!names.has('position')||!names.has('normal'))throw Error('Posición o normal ausente');
  if(meta.index){const a=read(meta.index,1);if(!(a instanceof Uint16Array||a instanceof Uint32Array)||a.length!==rec.triangles*3)throw Error('Índices del sector inválidos');g.setIndex(new T.BufferAttribute(a,1));}
  else if(rec.vertices!==rec.triangles*3)throw Error('Triángulos del sector inválidos');
  if(off!==raw.byteLength)throw Error('Contenido adicional del sector');
  g.boundingBox=new T.Box3(new T.Vector3(...rec.bounds.slice(0,3)),new T.Vector3(...rec.bounds.slice(3,6)));
  if(manifest.aligned382&&rec.alignment===4&&rec.sphere?.length===4&&rec.sphere.every(Number.isFinite)&&rec.sphere[3]>=0){
   const expected=new T.Sphere(new T.Vector3(...rec.sphere.slice(0,3)),rec.sphere[3]);if(globalThis.__RIVAS_BUILDING_SPHERE_COMPARE382__===true){g.computeBoundingSphere();if(!g.boundingSphere.center.equals(expected.center)||Math.abs(g.boundingSphere.radius-expected.radius)>1e-9)throw Error('Esfera sector incompatible '+rec.i);sphereChecks382++;}g.boundingSphere=expected;spheres382++;
  }else g.computeBoundingSphere();
  const m=new T.Mesh(g,materials[meta.type]);m.name=meta.name||'Edificio · sector móvil';m.castShadow=renderer.shadowMap.enabled;m.receiveShadow=renderer.shadowMap.enabled;
  if(!Array.isArray(meta.matrix)||meta.matrix.length!==16||meta.matrix.some(x=>!Number.isFinite(x)))throw Error('Matriz del sector inválida');
  m.matrix.fromArray(meta.matrix);m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;m.userData.mobileStreamId=rec.i;return m;
 }
 async function load(rec){
  const ctrl=new AbortController();loading.set(rec.i,ctrl);
  try{await sectorGate365.run(3,ctrl.signal,async()=>{
   if(!(rec.transport539==='br'?/^building-\d+-[a-f0-9]{12}\.bld\.br$/:/^building-\d+-[a-f0-9]{12}\.bld\.gz$/).test(rec.filename))throw Error('Ruta del sector inválida');
   const response=await fetch(new URL('assets/buildings/'+rec.filename,document.baseURI),{credentials:'same-origin',signal:ctrl.signal});
   if(!response.ok)throw Error('Sector HTTP '+response.status);
   const payload=await response.arrayBuffer();if(payload.byteLength!==rec.bytes)throw Error('Tamaño comprimido incorrecto');
   const raw=rec.transport539==='br'?await sectorCodec539.decode(payload,rec,ctrl.signal):await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   if(await digest(raw)!==rec.sha)throw Error('Integridad del sector inválida');
   if(ctrl.signal.aborted||!wanted.has(rec.i))return;
   const end=decode(raw,rec);scene.add(end);live.set(rec.i,{rec,m:end});serial++;
  });}catch(e){if(!ctrl.signal.aborted){failures.set(rec.i,String(e));console.warn('Sector móvil '+rec.i+': '+e);}}
  finally{if(loading.get(rec.i)===ctrl)loading.delete(rec.i);pump();}
 }
 function pump(){
  while(loading.size<2&&queue.length){const rec=queue.shift();if(wanted.has(rec.i)&&!live.has(rec.i)&&!loading.has(rec.i)&&!failures.has(rec.i))void load(rec);}
  if(queue.length||loading.size)text('Cargando edificios del sector…');else if([...wanted.keys()].some(id=>failures.has(id)))text('Algunos edificios del sector no cargaron');else text('');
 }
 function update(x,z){
  const a=Math.floor(x/step),b=Math.floor(z/step);
  if(a!==cx||b!==cz||radiusStamp383!==bootRadiusStamp383){
   cx=a;cz=b;radiusStamp383=bootRadiusStamp383;
   const candidates=sectorSelection586(assets,x,z,live,near,far);
   let total=0;wanted=new Map();for(const {r}of candidates){if(wanted.size>=maxMeshes||total+r.raw>budget&&wanted.size)continue;wanted.set(r.i,r);total+=r.raw;}
   for(const [id,q]of live)if(!wanted.has(id)){scene.remove(q.m);q.m.geometry.dispose();live.delete(id);serial++;}
   for(const [id,c]of loading)if(!wanted.has(id)){c.abort();loading.delete(id);}
   queue=[];for(const {r}of candidates)if(wanted.has(r.i)&&!live.has(r.i)&&!loading.has(r.i)&&!failures.has(r.i))queue.push(r);
   pump();
  }
  return serial;
 }
 function setShadows(enabled){for(const {m} of live.values()){m.castShadow=!!enabled;m.receiveShadow=!!enabled;}}
return {update,setShadows,stats:()=>({enabled:true,shadowCasters:[...live.values()].filter(q=>q.m.castShadow).length,shadowReceivers:[...live.values()].filter(q=>q.m.receiveShadow).length,sector:[cx,cz],loaded:live.size,loading:loading.size,pending:queue.length,failures:failures.size,bytes:[...live.values()].reduce((s,q)=>s+q.rec.raw,0),budget,sourceMeshes:assets.length,alignedBytes382,copiedBytes382,spheres382,sphereChecks382})};
})();
