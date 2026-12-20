/* Pablo Iglesias ↔ Rivas Centro: exact OSM w1495605441 and w669089582 axes,
   and tagged grass polygon w1559317283. Width and finish of paths not tagged;
   restrained mineral and modular appearances are interpretations. Visual only. */
const piPublicGround=(()=>{
 const roads=D.r.filter(([q,w,c])=>['living_street','residential','service','tertiary','secondary','primary','unclassified'].includes(c)&&q.some(([x,z])=>x>-235&&x<-10&&z>-164&&z<4));
 const paths=[
  ['1495605441',[-216.94,-.78],.73,'walk'],
  ['669089582',[-97.1,-117.95],1.19,'link']
 ];
 const turf=D.p.find(q=>q.some(p=>p[0]===-50&&p[1]===-90.54)&&q.some(p=>p[0]===-16.07&&p[1]===-170.13));
 const roofs=D.b.map(b=>b[0]).filter(q=>q.some(([x,z])=>x>-238&&x<0&&z>-180&&z<9));
 const fences=D.coreDetails.fences.map(r=>r[0]).filter(q=>q.some(([x,z])=>x>-237&&x<-50&&z>-178&&z<9));
 const bins={},stat=[],samples={},frac=clampN;
 function dist(x,z,q,stop){
  for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],[u,v]=q[i],dx=u-a,dz=v-b,f=frac(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   if(Math.hypot(x-a-dx*f,z-b-dz*f)<stop)return true;
  }
  return false;
 }
 function ok(x,z,grass){
  return !curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&!outsideCut(x,z)&&!parking.isCut(x,z,.19)&&!mallCourtyard.contains(x,z,.19)&&
   !roofs.some(q=>fundInside(x,z,q)||dist(x,z,[...q,q[0]],.12))&&!fences.some(q=>dist(x,z,q,.17))&&
   !roads.some(([q,w])=>dist(x,z,q,w*.5+.09))&&(!grass||!D.coreDetails.sidewalks.some(([q])=>dist(x,z,q,.9)));
 }
 function face(k,a,b,c){
  const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3;
  const g=k==='grass';
  if(![a,b,c,[(a[0]+b[0])/2,(a[1]+b[1])/2],[(b[0]+c[0])/2,(b[1]+c[1])/2],[(c[0]+a[0])/2,(c[1]+a[1])/2],[x,z]].every(p=>ok(...p,g)))return false;
  const f=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),out=bins[k]??=[];
  for(const [x,z] of f>0?[a,c,b]:[a,b,c])out.push(x,heightAt(x,z)+(g?.015:.038),z);
  (samples[k]??=[]).push([x,z]);return Math.abs(f)*.5;
 }
 for(const [id,p,w,k] of paths){
  const [q]=D.r.find(([q,w,c])=>(c==='footway'||c==='pedestrian')&&q[0][0]===p[0]&&q[0][1]===p[1])||[];
  if(!q)continue;
  let m2=0;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,N=Math.ceil(L/.8);
   const p=(u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx];
   for(let j=0;j<N;j++)for(let n=0;n<4;n++){
    const u=j*L/N,v=(j+1)*L/N,l=(n*.5-1)*w,r=l+w*.5;
    m2+=Number(face(k,p(u,l),p(v,l),p(v,r)))+Number(face(k,p(u,l),p(v,r),p(u,r)));
   }
  }
  stat.push({id,m2:+m2.toFixed(2),samples:samples[k]?.length||0});
 }
 if(turf){
  let area=0;
  function sub(a,b,c,depth){
   if(depth<=0||Math.max(projected(a,b),projected(b,c),projected(c,a))<1.38){area+=Number(face('grass',a,b,c));return;}
   const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],u=mid(a,b),v=mid(b,c),w=mid(c,a);
   sub(a,u,w,depth-1);sub(u,b,v,depth-1);sub(w,v,c,depth-1);sub(u,v,w,depth-1);
  }
  for(const p of T.ShapeUtils.triangulateShape(turf.map(a=>new T.Vector2(...a)),[]))sub(...p.map(i=>turf[i]),5);
  stat.push({id:'1559317283',m2:+area.toFixed(2),samples:samples.grass?.length||0});
 }
 const colors={walk:0xbdb7a5,link:0xb8ac99,grass:0x788452};
 for(const [k,v] of Object.entries(bins)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:colors[k],roughness:.96});
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 picGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npicGround=position.xz;');
   s.fragmentShader='varying vec2 picGround;\nfloat picRand(vec2 p){return fract(sin(dot(p,vec2(71.11,18.79)))*9471.75);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=picGround;
    float textureA=picRand(floor(p*${k==='grass'?'32.':'83.'}))-.5;
    float textureB=picRand(floor(p*${k==='grass'?'2.2':'14.'}))-.5;
    float damp=1.-smoothstep(.07,.58,max(fwidth(p.x),fwidth(p.y)));
    diffuseColor.rgb*=1.+textureA*damp*.11+textureB*.10;
    ${k==='link'?`vec2 q=mat2(.971,-.238,.238,.971)*p/vec2(.45,.32);
      q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5);
      float anti=1.-smoothstep(.15,.55,max(fwidth(q.x),fwidth(q.y)));
      diffuseColor.rgb*=1.-anti*.21*smoothstep(.454,.499,max(f.x,f.y));`:''}
   `);
  };
  m.customProgramCacheKey=()=> 'pi48-'+k;
  const o=new T.Mesh(g,m);o.name='PI acceso público · '+k;o.receiveShadow=true;scene.add(o);
 }
 return {features:stat,samples};
})();
