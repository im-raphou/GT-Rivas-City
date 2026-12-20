/* Island beside the east parking access. Footprint interpreted from PNOA and
   the OSM road ring; curb height and planting design are model estimates.
   No lane, ground elevation, parking portal, or collision profile changes. */
const fundicionIsland=(()=>{
 const center=[146.9,-65.7],radius=[11.15,10.7],N=56,sub=12,lift=.118;
 const y=(x,z)=>heightAt(x,z),pt=(a,r,h)=>{
  const x=center[0]+Math.cos(a)*radius[0]*r,z=center[1]+Math.sin(a)*radius[1]*r;
  return [x,y(x,z)+h,z];
 };
 const outline=[],top=[],bed=[],rim=[];
 for(let i=0;i<N;i++){
  const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;
  quadTo(outline,pt(a,1,.028),pt(b,1,.028),pt(b,1,lift),pt(a,1,lift));
  quadTo(top,pt(a,1,lift),pt(b,1,lift),pt(b,.979,lift),pt(a,.979,lift));
  const shell=.83;
  quadTo(rim,pt(a,.979,lift-.01),pt(b,.979,lift-.01),pt(b,shell,lift-.02),pt(a,shell,lift-.02));
  for(let j=0;j<sub;j++){
   const r0=j/sub*shell,r1=(j+1)/sub*shell;
   if(j===0)bed.push(...pt(a,0,lift-.021),...pt(b,r1,lift-.021),...pt(a,r1,lift-.021));
   else quadTo(bed,pt(a,r0,lift-.021),pt(b,r0,lift-.021),pt(b,r1,lift-.021),pt(a,r1,lift-.021));
  }
 }
 function paint(array, color, name, texture){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(array,3));g.computeVertexNormals();
  const m=mat(color).clone();
  if(texture)m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 islandXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nislandXZ=position.xz;');
   s.fragmentShader='varying vec2 islandXZ;\nfloat fundNoise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float aa=1.-smoothstep(.2,.85,max(length(dFdx(islandXZ))*8.,length(dFdy(islandXZ))*8.));
    float grain=fundNoise(floor(islandXZ*16.))-.5;
    diffuseColor.rgb*=1.+.27*aa*grain+.038*sin(islandXZ.x*1.83)*sin(islandXZ.y*1.41);
   `);
  };
  const o=new T.Mesh(g,m);o.name='Fundición · '+name;o.receiveShadow=true;scene.add(o);
 }
 paint(outline,0xa7a495,'frente del bordillo');paint(top,0xc0baaa,'coronación del bordillo');
 paint(rim,0xb7ae9a,'anillo mineral',true);paint(bed,0x928879,'tierra de la isla',true);
 // Compact vegetation clusters visible in the aerial; not a tree inventory.
 const shrubs=[[-4.8,-1.7,1.52],[-2.8,-1.1,1.75],[-1.85,.85,1.90],[.10,1.75,1.55],[1.6,.03,1.47],[2.30,-3.3,1.25],[-3.40,-4.05,1.12],[-.65,-4.75,.98],[.35,3.54,1.01]];
 const shape=new T.IcosahedronGeometry(1,3),verts=shape.getAttribute('position'),tints=[];
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),v=verts.getY(i),z=verts.getZ(i);
  const c=Math.sin(34*x+15*v+47*z)*Math.cos(29*v-22*z+37*x);
  const k=1+.088*Math.sin(16*x-18*z)*Math.sin(17*v+9*z)+.045*c;
  verts.setXYZ(i,x*k,v*k,z*k);
  const t=.89+.09*c+.09*Math.max(0,v);tints.push(t,t,t*.97);
 }
 shape.computeVertexNormals();
 shape.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 const colors=[0x5c6e4c,0x67734f,0x4c6347].map(c=>{const m=mat(c).clone();m.vertexColors=true;return m;});
 shrubs.forEach(([dx,dz,r],i)=>{
  const x=center[0]+dx,z=center[1]+dz;
  const shrub=new T.Mesh(shape,colors[i%3]);shrub.name='Fundición · arbusto';
  shrub.position.set(x,y(x,z)+.30+r*.45,z);shrub.scale.set(r,r*.64,r*.81);shrub.rotation.y=i*1.216;
  shrub.castShadow=true;shrub.receiveShadow=true;scene.add(shrub);
 });
 return {center,radius,lift};
})();
