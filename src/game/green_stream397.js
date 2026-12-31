/* Exact sector render registry; initialized before render-only Pueblo groups. */
const landscapeCacheKey=k=>()=>k;
const greenBake363=mobileLite&&mobileStream&&['GRN1','GRN2','GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__?.schema)&&globalThis.__RIVAS_QA!==true;
const publicPlaces400=greenBake363&&['GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema);
const publicCorridors401=greenBake363&&['GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema);
const publicParks402=greenBake363&&globalThis.__RIVAS_GREEN_MANIFEST__.schema==='GRN9';
const extraGreen385=greenBake363&&['GRN3','GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema);
/* Lightweight procedural foliage variation: no textures or extra triangles.
   Only applies to newly validated trimmed hedges and park crown meshes. */
function applyFoliageFinish535(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vRivasFoliageWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 rfLocal=vec4(position,1.0);
#ifdef USE_INSTANCING
rfLocal=instanceMatrix*rfLocal;
#endif
vRivasFoliageWorld=(modelMatrix*rfLocal).xyz;`);
  shader.fragmentShader=`varying vec3 vRivasFoliageWorld;
float rfHash535(vec3 p){
 return fract(sin(dot(mod(p,113.0),vec3(12.9898,78.233,39.425)))*43758.5453);
}
`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float rfFoot=max(length(dFdx(vRivasFoliageWorld)),length(dFdy(vRivasFoliageWorld)));
float rfFine=1.0-smoothstep(.035,.18,rfFoot);
float rfCoarse=1.0-smoothstep(.18,.65,rfFoot);
float rfSmall=rfHash535(floor(vRivasFoliageWorld*16.0));
float rfLarge=rfHash535(floor(vRivasFoliageWorld*3.1));
diffuseColor.rgb*=1.0+rfCoarse*(rfLarge-.5)*.24+rfFine*(rfSmall-.5)*.30;
`);
 };
 material.customProgramCacheKey=()=> 'rivas-green-foliage-535-v1';
 return material;
}

const greenStream363=(()=>{
 if(!greenBake363)return {group:()=>null,groups:()=>null,detach:()=>{},update:()=>0,stats:()=>({enabled:false})};
 const manifest=globalThis.__RIVAS_GREEN_MANIFEST__,rows=manifest.rows,groupsMeta=manifest.records;
 const types={Float32Array,Uint32Array,Uint16Array,Uint8Array,Int16Array,Int8Array},objects=new Map(),live=new Map(),loading=new Map(),failed=new Map();let wanted=new Map(),queue=[],cx=NaN,cz=NaN,serial=0,radiusStamp383=-1;
 function makeMaterial(r){const p=r.material,m=r.kind==='line'?new T.LineBasicMaterial({color:p.color,side:p.side}):new T.MeshStandardMaterial({color:p.color,roughness:p.roughness,metalness:p.metalness,side:p.side});if(p.vertexColors!==undefined)m.vertexColors=p.vertexColors;if(p.opacity!==undefined)m.opacity=p.opacity;if(p.transparent!==undefined)m.transparent=p.transparent;if(p.depthWrite!==undefined)m.depthWrite=p.depthWrite;m.polygonOffset=p.polygonOffset;m.polygonOffsetFactor=p.polygonOffsetFactor;m.polygonOffsetUnits=p.polygonOffsetUnits;
  if(p.shaderKey.startsWith('rivas-landscape-finish-v323-')){const finish=p.shaderKey.endsWith('-pavers')?'pavers':'granular';m.onBeforeCompile=makeRoadFinish(finish);m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey==='pueblo-pavers'||p.shaderKey==='pueblo-gravel'){m.onBeforeCompile=makeRoadFinish(p.shaderKey==='pueblo-pavers'?'pavers':'gravel');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey==='casagrande-metal'){m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 standPlace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstandPlace=position;');
  shader.fragmentShader='varying vec3 standPlace;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float along=dot(standPlace.xz,vec2(.883,-.469));float vv=along/.34;
  diffuseColor.rgb*=1.0-.12*(1.-smoothstep(.20,.52,fwidth(vv)))*smoothstep(.39,.5,abs(fract(vv)-.5));`);
 };m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('encuentro-paving-')){const k=p.shaderKey.slice('encuentro-paving-'.length);m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 encXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nencXZ=position.xz;');
   s.fragmentShader='varying vec2 encXZ;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 v=encXZ/vec2(.65,.36);v.x+=.5*mod(floor(v.y),2.);vec2 a=abs(fract(v)-.5);
    float crisp=1.-smoothstep(.17,.53,max(length(dFdx(v)),length(dFdy(v))));
    float joints=smoothstep(.454,.486,max(a.x,a.y));
    diffuseColor.rgb*=1.-crisp*joints*${k==='plaza'?'.14':'.10'};
   `);
  };
  m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey==='ciruelo-stone-v127'){m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 tileCiruelo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileCiruelo=position.xz;');
  s.fragmentShader='varying vec2 tileCiruelo;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=mat2(.978,.208,-.208,.978)*tileCiruelo/.31;
  float crisp=1.-smoothstep(.10,.51,max(length(dFdx(p)),length(dFdy(p))));
  vec2 mortar=abs(fract(p)-.5);
  float pat=fract(sin(dot(floor(p),vec2(17.91,63.17)))*9871.515);
  diffuseColor.rgb*=1.-crisp*.22*smoothstep(.435,.499,max(mortar.x,mortar.y))+(pat-.5)*.084*crisp;
  `);
 };
 m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey==='ciruelo-parking-asphalt'){m.onBeforeCompile=makeRoadFinish('asphalt');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('luna91-')){const k=p.shaderKey.slice('luna91-'.length);m.onBeforeCompile=makeRoadFinish(k==='pavement'||k==='square'?'pavers':'granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('luna97-')){const k=p.shaderKey.slice('luna97-'.length);m.onBeforeCompile=makeRoadFinish(k==='road'?'asphalt':'granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('europa93-')){const k=p.shaderKey.slice('europa93-'.length);m.onBeforeCompile=makeRoadFinish(k==='pavement'?'pavers':'granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('gavilanes99-')){const k=p.shaderKey.slice('gavilanes99-'.length);m.onBeforeCompile=makeRoadFinish(k==='stone'?'pavers':'granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('higuera103-')){const k=p.shaderKey.slice('higuera103-'.length);m.onBeforeCompile=makeRoadFinish(k==='bike'?'asphalt':'granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey==='asphalt-futura-court'||p.shaderKey==='asphalt-futura-east'){m.onBeforeCompile=makeRoadFinish('asphalt');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('charlie95-')){m.onBeforeCompile=makeRoadFinish('granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(p.shaderKey.startsWith('alamos106-')){const k=p.shaderKey.slice('alamos106-'.length);m.onBeforeCompile=makeRoadFinish(k.startsWith('water')?'asphalt':'granular');m.customProgramCacheKey=landscapeCacheKey(p.shaderKey);}
  if(((r.name.startsWith('Jardines628 · ')||r.name.startsWith('Jardines637 · '))&&r.name.endsWith('vegetación'))||r.name.startsWith('Setos534 · ')||((r.name.startsWith('Parque535 · ')||r.name.startsWith('Parque584 · ')||r.name.startsWith('La Partija543 · '))&&r.name.endsWith('foliage')))applyFoliageFinish535(m);
  const finish654=roadFinishProgram654.get(m.onBeforeCompile);
  if(finish654){
   // Only reconstructed, runtime landscape materials. Keep source metadata
   // and original shader keys out of baked asset validation unchanged.
   m.userData.rivasSourceShaderKey=p.shaderKey;
   m.customProgramCacheKey=()=> 'rivas-road-finish-654:'+finish654;
  }
  return m;
 }
 function bounds(g,r){g.boundingBox=new T.Box3(new T.Vector3(...r.bounds.slice(0,3)),new T.Vector3(...r.bounds.slice(3,6)));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());}
 function guard(r){const g=new T.BufferGeometry();for(const a of r.attributes){const v=new T.BufferAttribute(new Float32Array(0),a.size);v.count=a.count;Object.defineProperty(v,'array',{get(){throw Error('West landscape unexpected boot read '+r.i+' '+a.name);}});g.setAttribute(a.name,v);}if(r.index){const v=new T.BufferAttribute(new Uint32Array(0),1);v.count=r.index.count;Object.defineProperty(v,'array',{get(){throw Error('West landscape unexpected index read '+r.i);}});g.setIndex(v);}bounds(g,r);g.computeBoundingBox=()=>g.boundingBox;g.computeBoundingSphere=()=>g.boundingSphere;return g;}
 function makeObject(r){const g=guard(r),m=r.instance?new T.InstancedMesh(g,makeMaterial(r),r.instance):r.kind==='line'?new T.LineSegments(g,makeMaterial(r)):new T.Mesh(g,makeMaterial(r));m.name=r.name;m.castShadow=r.cast;m.receiveShadow=r.receive;m.matrix.fromArray(r.matrix);m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;if(r.instance){m.boundingBox=g.boundingBox.clone();m.boundingSphere=g.boundingSphere.clone();}return m;}
 function group(key,d,prefix){const r=groupsMeta.find(x=>x.key===key);if(!r||!d||r.label&&r.label!==prefix)throw Error('Landscape group mismatch '+key);
  const meshes={};let curbs=null;for(const row of rows.filter(x=>x.name.startsWith(prefix))){if(objects.has(row.i))throw Error('Duplicate landscape group '+row.i);const m=makeObject(row);objects.set(row.i,m);scene.add(m);const name=m.name.slice(prefix.length);if(name==='bordillos')curbs=m;else if(!name.startsWith('troncos')&&!name.startsWith('copas'))meshes[name]=m;}
  return {bounds:r.bounds,axes:d.axes,meshes,stats:r.stats,samples:{},trees:r.trees,rejected:r.rejected,features:d.features,curbs,skirtSamples:[]};
 }
 function groups(data){const keys=Object.keys(data),west=groupsMeta.filter(r=>!r.label);if(keys.length!==west.length||west.some((r,i)=>r.key!==keys[i])||!rows.length)throw Error('West landscape manifest mismatch');return west.map(r=>group(r.key,data[r.key],'Oeste · '+r.key+' · '));}
 function detach(){if(objects.size!==rows.length)throw Error('Landscape stream incomplete');for(const [id,m]of objects){if(!scene.children.includes(m))throw Error('West landscape placeholder changed '+id);scene.remove(m);m.geometry=null;}}
 const digest=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).map(v=>v.toString(16).padStart(2,'0')).join('');
 function decode(r,raw,m){let n=0,off=0;function read(type,count,size){const B=types[type],b=r.buffers[n++];if(!B||!b||b.offset!==off||b.bytes!==count*size*B.BYTES_PER_ELEMENT||off+b.bytes>raw.byteLength)throw Error('West landscape buffer mismatch '+r.i);const out=off%B.BYTES_PER_ELEMENT===0?new B(raw,off,count*size):new B(raw.slice(off,off+b.bytes));off+=b.bytes;return out;}
  const g=new T.BufferGeometry();for(const a of r.attributes){if(!['position','normal','uv','color'].includes(a.name))throw Error('West landscape attribute mismatch');g.setAttribute(a.name,new T.BufferAttribute(read(a.type,a.count,a.size),a.size,!!a.normalized));}
  if(r.index)g.setIndex(new T.BufferAttribute(read(r.index.type,r.index.count,1),1));g.computeBoundingSphere();g.computeBoundingBox();m.geometry=g;
  if(r.instance){m.instanceMatrix=new T.InstancedBufferAttribute(read('Float32Array',r.instance,16),16);m.instanceColor=r.instanceColor?new T.InstancedBufferAttribute(read('Float32Array',r.instance,3),3):null;m.computeBoundingBox();m.computeBoundingSphere();}
  if(off!==raw.byteLength||n!==r.buffers.length)throw Error('West landscape excess data');
 }
 async function load(r){const ctrl=new AbortController();loading.set(r.i,ctrl);try{await sectorGate365.run(4,ctrl.signal,async()=>{if(!/^green-\d+-[a-f0-9]{12}\.bin$/.test(r.filename)||r.raw>20*1024*1024)throw Error('West landscape asset invalid');const response=await fetch(new URL('assets/green/'+r.filename,document.baseURI),{credentials:'same-origin',signal:ctrl.signal});if(!response.ok)throw Error('West landscape HTTP '+response.status);const bytes=await response.arrayBuffer();if(bytes.byteLength!==r.bytes)throw Error('West landscape compressed size mismatch');const raw=await sectorCodec539.decode(bytes,r,ctrl.signal);if(raw.byteLength!==r.raw||await digest(raw)!==r.sha)throw Error('West landscape integrity failed');if(ctrl.signal.aborted||!wanted.has(r.i))return;const m=objects.get(r.i);decode(r,raw,m);scene.add(m);live.set(r.i,{m,r});serial++;});}catch(e){if(!ctrl.signal.aborted){failed.set(r.i,String(e));console.warn('West landscape '+r.i+': '+e);}}finally{if(loading.get(r.i)===ctrl)loading.delete(r.i);pump();}}
 function pump(){while(loading.size<2&&queue.length){const r=queue.shift();if(wanted.has(r.i)&&!live.has(r.i)&&!loading.has(r.i)&&!failed.has(r.i))void load(r);}}
 const budget=24*1024*1024,step=mobileEconomy403?60:120,near=475,far=800;
 const distance=(r,x,z)=>{const a=r.bounds;return Math.hypot(Math.max(a[0]-x,0,x-a[3]),Math.max(a[2]-z,0,z-a[5]));};
 function update(x,z){const a=Math.floor(x/step),b=Math.floor(z/step);if(a!==cx||b!==cz||radiusStamp383!==bootRadiusStamp383){cx=a;cz=b;radiusStamp383=bootRadiusStamp383;const list=sectorSelection586(rows,x,z,live,near,far,3);let used=0;wanted=new Map();for(const {r}of list){if(used+r.raw>budget&&wanted.size)continue;wanted.set(r.i,r);used+=r.raw;}for(const [id,q]of live)if(!wanted.has(id)){const m=q.m;scene.remove(m);m.geometry.dispose();m.geometry=null;if(m.isInstancedMesh){m.dispose();m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(0),16);m.instanceColor=null;}live.delete(id);serial++;}for(const [id,c]of loading)if(!wanted.has(id)){c.abort();loading.delete(id);}queue=list.filter(({r})=>wanted.has(r.i)&&!live.has(r.i)&&!loading.has(r.i)&&!failed.has(r.i)).map(({r})=>r);pump();}return serial;}
 return {group,groups,detach,update,stats:()=>({enabled:true,sourceMeshes:rows.length,groups:groupsMeta.length,sector:[cx,cz],loaded:live.size,loading:loading.size,pending:queue.length,failures:failed.size,bytes:[...live.values()].reduce((s,q)=>s+q.r.raw,0),budget})};
})();

