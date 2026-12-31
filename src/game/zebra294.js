/* Zebra stripes observed in PNOA, projected onto the existing asphalt mesh
   offline. No roads, curbs, physics, access, or traffic route are modified. */
const zebra294=(()=>{
 const meshes=[],material=new T.MeshStandardMaterial({color:0xd9d8c6,roughness:.96});
 material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-2;
 for(const row of zebra294Data){
  const decoded=atob(row.vertices),buf=new Uint8Array(decoded.length);for(let i=0;i<buf.length;i++)buf[i]=decoded.charCodeAt(i);
  if(buf.byteLength!==row.triangleCount*9*4)throw Error('Datos zebra294 inválidos');
  const v=new DataView(buf.buffer),f=new Float32Array(buf.length/4);for(let i=0;i<f.length;i++)f[i]=v.getFloat32(i*4,true);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.name='Zebra294 · '+row.street+' · '+row.id;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);
 }
 // Suppress only the generic road centre line where the real zebra band
 // is located; no geometry outside the measured rectangles changes.
 const nums=x=>Number(x).toFixed(7),mats=new Set(scene.children.filter(o=>o.name==='DRIVABLE paint').map(o=>o.material));
 const mask=zebra294Data.map((r,i)=>`vec2 z294_${i}=streetXZ-vec2(${nums(r.x)},${nums(r.z)}); float l294_${i}=dot(z294_${i},vec2(${nums(r.axis[0])},${nums(r.axis[1])}));float w294_${i}=dot(z294_${i},vec2(${nums(-r.axis[1])},${nums(r.axis[0])}));if(l294_${i}>=${nums(r.l[0])}&&l294_${i}<=${nums(r.l[1])}&&w294_${i}>=${nums(r.w[0])}&&w294_${i}<=${nums(r.w[1])}) discard;`).join('\n');
 for(const m of mats){const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=shader=>{old.call(m,shader);shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+mask);};m.customProgramCacheKey=()=>key+'-zebra294';}
 return {meshes,material};
})();
