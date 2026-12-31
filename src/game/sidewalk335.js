/* Source-observed connected public sidewalk, exact deterministic bake. */
/* IEEE double Math.hypot/triangulation diagnostics may differ by a few ULP
 * between JavaScript engines. Integer counts, identifiers, object structure
 * and every independent geometry rejection retain exact enforcement. */
function equalSurveyMetadata366(a,b,path='root'){
 if(a===b)return true;
 if(typeof a==='number'&&typeof b==='number'){
  const valid=Number.isFinite(a)&&Number.isFinite(b)&&!(Number.isInteger(a)&&Number.isInteger(b))&&Math.abs(a-b)<=1e-8;
  if(valid){if(globalThis.__RIVAS_META_DIAG366__)console.debug('survey numeric variation',path,a,b);return true;}
  if(globalThis.__RIVAS_META_DIAG366__)console.error('survey numeric mismatch',path,a,b);return false;
 }
 if(!a||!b||typeof a!==typeof b||typeof a!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const ak=Object.keys(a),bk=Object.keys(b);if(ak.length!==bk.length||ak.some((k,i)=>k!==bk[i]))return false;
 return ak.every(k=>equalSurveyMetadata366(a[k],b[k],path+'.'+k));
}
/* Hosted-only exact cache for the source-verified sidewalk generation. */
let cacheSidewalk389=null;
const sidewalkCache389State={used:false,valid:false,baseline:false};
if(mobileStream&&globalThis.__RIVAS_QA!==true){
 const ready=/* sidewalk389 cache */null;
 if(ready){const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data)))).map(v=>v.toString(16).padStart(2,'0')).join('');
  sidewalkCache389State.valid=(await sha(JSON.stringify(sidewalk335Data)))==='900b3b9361246f76e272ec3989c66d8f4aee64efd7ab9444b8d961c640e4c9a2';
  sidewalkCache389State.baseline=globalThis.__RIVAS_SIDEWALK_BASELINE389__===true;
  if(sidewalkCache389State.valid&&!sidewalkCache389State.baseline){cacheSidewalk389=ready;sidewalkCache389State.used=true;}
 }
}
performance.mark('sidewalk389-start');
const sidewalk335=(()=>{
 const t0=performance.now(),qa=globalThis.__RIVAS_QA===true,d=cacheSidewalk389??computeSidewalk335(sidewalk335Data.input),expected=sidewalk335Data.expected;
 if(d.rejected.length||d.records.length!==expected.length)throw Error('Ámbito de acera no coincide');
 for(let i=0;i<d.records.length;i++){const {top,wall,ring,...meta}=d.records[i];if(!equalSurveyMetadata366(meta,expected[i],"sidewalk335."+i))throw Error('Geometría de acera no coincide');}
 const masonry=scene.children.map(m=>m.material).filter(m=>m?.customProgramCacheKey?.()==='rivas-masonry-v1'),topMaterial=masonry.find(m=>m.color?.getHex()===0xb8b5a4)??masonry[0];if(!topMaterial)throw Error('Material de acera previo no disponible');
 const edgeMaterial=new T.MeshStandardMaterial({color:0x9c9b8e,roughness:.96,side:T.DoubleSide});
 const meshes=[],contains=surveyFootprints(d.records.map(r=>r.ring));
 function make(data,count,name,material){const raw=decodePavement805(data,count*9*4,'Datos sidewalk335 inválidos');const f=pavementFloat805(raw);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);return m;}
 for(const r of d.records){const name='Sidewalk335 · '+r.name;meshes.push({top:make(r.top,r.topTriangles,name+' · acera',topMaterial),wall:make(r.wall,r.wallTriangles,name+' · bordillo',edgeMaterial)});}
 if(globalThis.__RIVAS_SIDEWALK_PROOF389__===true)window.qaSidewalk389=JSON.stringify(d);
 const original={rise:curbGrid.rise,sidewalkBlocked:curbGrid.sidewalkBlocked,surfaceBlocked:curbGrid.surfaceBlocked};
 const added=(x,z)=>contains(x,z)&&!curbGrid.carriageway(x,z);
 curbGrid.rise=(x,z)=>{const a=original.rise(x,z);return a>0?a:added(x,z)?curbGrid.heightNearCrossing(x,z):0;};
 curbGrid.sidewalkBlocked=(x,z)=>original.sidewalkBlocked(x,z)||added(x,z);
 curbGrid.surfaceBlocked=(x,z)=>original.surfaceBlocked(x,z)||added(x,z);
 return {meshes,original,contains,added,milliseconds:performance.now()-t0,...(qa?{records:d.records}:{})};
})();

cacheSidewalk389=null;performance.mark("sidewalk389-end");
