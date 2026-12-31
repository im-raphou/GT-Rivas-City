/* Zebra stripes observed in PNOA, projected onto the existing asphalt mesh
   offline. No roads, curbs, physics, access, or traffic route are modified. */
const zebra315=(()=>{
 const meshes=[],materials=new Map();
 function materialFor(row){const color=row.id===10162389777?0xb7b4a5:0xd9d8c6;let m=materials.get(color);if(!m){m=new T.MeshStandardMaterial({color,roughness:.96});m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;materials.set(color,m);}return m;}
 for(const row of zebra315Data){
  const decoded=atob(row.vertices),buf=new Uint8Array(decoded.length);for(let i=0;i<buf.length;i++)buf[i]=decoded.charCodeAt(i);
  if(buf.byteLength!==row.triangleCount*9*4)throw Error('Datos zebra315 inválidos');
  const v=new DataView(buf.buffer),f=new Float32Array(buf.length/4);for(let i=0;i<f.length;i++)f[i]=v.getFloat32(i*4,true);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,materialFor(row));mesh.name='Zebra315 · '+row.street+' · '+row.id;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);
 }
 // Suppress only the generic road centre line where the real zebra band
 // is located; no geometry outside the measured rectangles changes.
 const nums=x=>Number(x).toFixed(7),mats=new Set(scene.children.filter(o=>o.name==='DRIVABLE paint').map(o=>o.material));
 const mask=zebra315Data.map((r,i)=>`vec2 z315_${i}=streetXZ-vec2(${nums(r.x)},${nums(r.z)}); float l315_${i}=dot(z315_${i},vec2(${nums(r.axis[0])},${nums(r.axis[1])}));float w315_${i}=dot(z315_${i},vec2(${nums(-r.axis[1])},${nums(r.axis[0])}));if(l315_${i}>=${nums(r.l[0])}&&l315_${i}<=${nums(r.l[1])}&&w315_${i}>=${nums(r.w[0])}&&w315_${i}<=${nums(r.w[1])}) discard;`).join('\n');
 for(const m of mats){const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=shader=>{old.call(m,shader);shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+mask);};m.customProgramCacheKey=()=>key+'-zebra315';}
 return {meshes,materials};
})();
