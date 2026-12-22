/* Expansion height decoder + geometry. Insert before terrain.js's baseHeight definition. */
function makeExpandedHeight(E,H,legacyFn) {
 const raw=atob(E.h), q=new Int16Array(E.cols*E.rows);
 let pos=0,above=0;
 for(let j=0;j<E.rows;j++){
  let previous=above;
  for(let i=0;i<E.cols;i++){
   let f=0,k=0,v;do{v=raw.charCodeAt(pos++);f|=(v&127)<<k;k+=7;}while(v&128);
   previous+=(f>>>1)^-(f&1);if(i===0)above=previous;
   q[j*E.cols+i]=previous;
  }
 }
 if(pos!==raw.length||E.origin!==H.origin)throw Error('MDE de ampliación incompatible');
 const core=[H.x0,H.z0,H.x0+(H.cols-1)*H.step,H.z0+(H.rows-1)*H.step];
 const clampH=(v,a,b)=>Math.max(a,Math.min(v,b));
 const coarse=(x,z)=>{
  const u=clampH((x-E.x0)/E.step,0,E.cols-1.00001);
  const v=clampH((z-E.z0)/E.step,0,E.rows-1.00001);
  const i=Math.floor(u),j=Math.floor(v),fx=u-i,fz=v-j,k=j*E.cols+i;
  const a=q[k],b=q[k+E.cols],c=q[k+E.cols+1],d=q[k+1];
  return (fx+fz<1?a+(d-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(d-c)*(1-fz))*E.quantM;
 };
 const get=(x,z)=>{
  const p=clampH(x,core[0],core[2]),rz=clampH(z,core[1],core[3]);
  if(p===x&&rz===z)return legacyFn(x,z);
  const u=Math.min(1,Math.hypot(x-p,z-rz)/95);
  return coarse(x,z)+(1-u*u*(3-2*u))*(legacyFn(p,rz)-coarse(p,rz));
 };
 return {get,core,coarse};
}
/* Call after v30 terrain mesh: addExpandedTerrain(T,scene,heightAt,expHeight.core,D.bounds). */
function addExpandedTerrain(THREE,scene,heightAt,core,extent){
 const [L,T,R,B]=core,[A,C,East,E]=extent;
 const mats=new Map(), step=25, density=5;
 // Four open-interior bands cover the entire complement and meet only at shared edges.
 const rings=[[A,C,East,T],[A,B,East,E],[A,T,L,B],[R,T,East,B]];
 const axes=(a,b,extra)=>[a,...[...Array(Math.max(0,Math.ceil(b/step)-Math.floor(a/step)-1)).keys()].map(i=>(Math.floor(a/step)+i+1)*step),...extra.filter(v=>a<v&&v<b),b].sort((a,b)=>a-b).filter((v,i,arr)=>!i||v!==arr[i-1]);
 const mids=(a,b,origin)=>{const d=b[0]===a[0]?1:0,s=a[d]<b[d]?1:-1,q=[];
  let v=origin+(s>0?Math.floor((a[d]-origin)/density)+1:Math.ceil((a[d]-origin)/density)-1)*density;
  for(;s*(b[d]-v)>.0001;v+=s*density)q.push(d===0?[v,a[1]]:[a[0],v]);return q;};
 const vert=(p,out)=>{
  const [x,z]=p,key=x+':'+z;
  let index=out.vertices.get(key);
  if(index!==undefined){out.indices.push(index);return;}
  index=out.pos.length/3;out.vertices.set(key,index);out.indices.push(index);
  const y=heightAt(x,z);
  const a=heightAt(x+2,z)-heightAt(x-2,z),b=heightAt(x,z+2)-heightAt(x,z-2),m=Math.hypot(a,4,b);
  out.pos.push(x,y,z);out.norm.push(-a/m,4/m,-b/m);out.uv.push((x-A)/(East-A),1-(z-C)/(E-C));
 };
 let count=0;
 for(const [l,t,r,b] of rings){
  if(l>=r||t>=b)continue;
  const xs=axes(l,r,[L,R]),zs=axes(t,b,[T,B]);
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
   const x=xs[i],z=zs[j],X=xs[i+1],Z=zs[j+1];
   const k=Math.floor((x+x+X)/1500)+','+Math.floor((z+z+Z)/1500);
   let out=mats.get(k);if(!out){out={pos:[],norm:[],uv:[],indices:[],vertices:new Map()};mats.set(k,out);}
   if(cristoRelief.contains((x+X)/2,(z+Z)/2)){
    for(let i=x;i<X;i+=5)for(let j=z;j<Z;j+=5){
     const u=Math.min(X,i+5),v=Math.min(Z,j+5);
     for(const a of [[i,j],[i,v],[u,j],[i,v],[u,v],[u,j]])vert(a,out);
    }
    continue;
   }
   const ring=[[x,z],[x,Z],[X,Z],[X,z]], poly=[];
   for(let p=0;p<4;p++){
    const a=ring[p],b=ring[(p+1)%4];poly.push(a);
    const [cl,ct,cr,cb]=cristoRelief.bounds;
    if(a[1]===b[1]&&(a[1]===ct||a[1]===cb)&&Math.min(a[0],b[0])>=cl&&Math.max(a[0],b[0])<=cr)poly.push(...mids(a,b,cl));
    if(a[0]===b[0]&&(a[0]===cl||a[0]===cr)&&Math.min(a[1],b[1])>=ct&&Math.max(a[1],b[1])<=cb)poly.push(...mids(a,b,ct));

    if(a[1]===b[1]&&(a[1]===T||a[1]===B)&&Math.min(a[0],b[0])>=L&&Math.max(a[0],b[0])<=R)poly.push(...mids(a,b,L));
    if(a[0]===b[0]&&(a[0]===L||a[0]===R)&&Math.min(a[1],b[1])>=T&&Math.max(a[1],b[1])<=B)poly.push(...mids(a,b,T));
   }
   if(poly.length===4){
    for(const n of [0,1,3,1,2,3])vert(poly[n],out);
   }else{
    const c=[(x+X)/2,(z+Z)/2];
    for(let n=0;n<poly.length;n++){vert(c,out);vert(poly[n],out);vert(poly[(n+1)%poly.length],out);}
   }
  }
 }
 const tex=document.createElement('canvas'),N=touch?1536:2560;tex.width=tex.height=N;
 const ctx=tex.getContext('2d');ctx.scale(N/(East-A),N/(E-C));ctx.translate(-A,-C);
 ctx.fillStyle='#a49c81';ctx.fillRect(A,C,East-A,E-C);ctx.lineJoin='round';ctx.lineCap='round';
 const trace=q=>{ctx.beginPath();q.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));};
 // Built-up blocks sit on compact ground; mapped green space remains green.
 ctx.fillStyle='rgba(185,177,158,.74)';
 for(const [q] of EXPANSION.b){const x=q[0][0],z=q[0][1];ctx.fillRect(x-9,z-9,24,24);}
 ctx.fillStyle='rgba(102,127,82,.65)';
 for(const q of EXPANSION.p){trace(q);ctx.closePath();ctx.fill();}
 const tags=new Map(EXPANSION.r.map((row,i)=>[row,EXPANSION.rTags[i]]));
 for(const row of D.r){
  const [q,w,c]=row,tag=tags.get(row);
  if(tag&&(outerBridges.omit(q,tag[0])||tag[0]==='30111327'))continue;
  if(c==='steps'||c==='footway'||c==='pedestrian'||c==='cycleway'||c==='path'||c==='track'){
   trace(q);ctx.lineWidth=Math.max(c==='track'?2:w,c==='pedestrian'?4:1.55);
   ctx.strokeStyle=c==='track'?'#ad9e7f':c==='path'?'#b4a890':'#bdb5a3';ctx.stroke();continue;
  }
  trace(q);ctx.lineWidth=w+.38;ctx.strokeStyle='#898779';ctx.stroke();
  const surface=tag?.[4],soft=['unpaved','compacted','gravel','ground','dirt'].includes(surface);
  ctx.strokeStyle=soft?'#a69b82':surface==='paving_stones'||c==='living_street'?'#90897f':surface==='concrete'?'#797e7a':c==='service'?'#686b6e':'#555b64';
  ctx.lineWidth=w+.10;ctx.stroke();
 }
 const mapped=new THREE.CanvasTexture(tex);mapped.colorSpace=THREE.SRGBColorSpace;
 mapped.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const material=new THREE.MeshStandardMaterial({map:mapped,color:0xffffff,roughness:.98});
 material.onBeforeCompile=shader=>{
  shader.uniforms.nearAtlas={value:texture};shader.uniforms.nearEdge={value:new THREE.Vector4(L,T,R,B)};
  shader.vertexShader='varying vec2 farXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfarXZ=position.xz;');
  shader.fragmentShader='varying vec2 farXZ; uniform sampler2D nearAtlas; uniform vec4 nearEdge;\nfloat farHash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    ${puebloLevels.glsl('farXZ')}
    vec2 p=farXZ,e=clamp(p,nearEdge.xy,nearEdge.zw),uv=(e-nearEdge.xy)/(nearEdge.zw-nearEdge.xy);
    vec3 n=texture2D(nearAtlas,vec2(uv.x,1.-uv.y)).rgb;
    float blend=smoothstep(0.,24.,length(p-e));
    diffuseColor.rgb=mix(n,diffuseColor.rgb,blend);
    float nm=1.-smoothstep(.17,.95,max(length(dFdx(p))*13.,length(dFdy(p))*13.));
    diffuseColor.rgb*=1.+nm*(farHash(floor(p*22.))-.5)*.24;
  `);
 };
 material.customProgramCacheKey=()=> 'rivas-outside-paving-v31';
 for(const out of mats.values()){
  const g=new THREE.BufferGeometry();g.setIndex(out.indices);g.setAttribute('position',new THREE.Float32BufferAttribute(out.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(out.norm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(out.uv,2));g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,material);mesh.name="EXPANDED TERRAIN";mesh.receiveShadow=true;scene.add(mesh);count++;
 }
 return count;
}
