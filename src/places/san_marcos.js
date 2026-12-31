/* Exterior of San Marcos, Casco Antiguo. Municipal catalogue 002 establishes
 the materials and facade. Plan traced against the existing OSM outline,
 DGC BU 28123 (6044202VK5664S) and IGN PNOA. Heights/details estimated. */
const sanMarcos=(()=>{
 const q=EXPANSION.b.find(row=>row[3]==='368076271')[0];
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const xy=(e,n)=>{e-=E;n-=N;return [(e*d-n*c)/det,(n*a-e*b)/det];};
 const image=(u,v)=>xy(455890+u/8,4464310-v/8);
 const plinth=xy(455931.6,4464239.8);
 const ground=heightAt(...plinth);
 const data=new Map(),types={brick:0xa2664c,cream:0xd9cdb5,shadow:0x362c26,
  tile:0xa77858,tile2:0xb18465,slate:0x3e4c54,zinc:0x929895,paving:0xc2b7a5};
 const point=(p,y)=>[p[0],y,p[1]];
 const tri=(k,...v)=>{if(!data.has(k))data.set(k,[]);data.get(k).push(...v.flat());};
 const quad=(k,A,B,C,D)=>{tri(k,A,B,C);tri(k,A,C,D);};
 const plane=(k,Q,Y)=>{for(const t of T.ShapeUtils.triangulateShape(Q.map(p=>new T.Vector2(...p)),[]))tri(k,...t.map(i=>point(Q[i],Y(Q[i]))));};
 const mix=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t);
 const full=(k,Q,lo,hi)=>{for(let i=0;i<Q.length;i++){
  const p=Q[i],s=Q[(i+1)%Q.length];quad(k,point(p,lo(p)),point(s,lo(s)),point(s,hi(s)),point(p,hi(p)));
 }};
 const side=([x,z])=>(x-plinth[0])*.915-(z-plinth[1])*.403;
 const ridge=[-2.9,10.7], eave=ground+7.6;
 const roofH=p=>eave+Math.max(0,2.4-Math.min(...ridge.map(m=>Math.abs(m-side(p))))*.54);
 function clip(Q,f,sign){
  const out=[];let A=Q.at(-1),u=sign*(side(A)-f);
  for(const B of Q){const v=sign*(side(B)-f);if((u>0)!==(v>0))out.push(mix(A,B,u/(u-v)));if(v>0)out.push(B);A=B;u=v;}return out;
 }
 const cuts=[-50,-7.344,-2.9,1.544,6.256,10.7,15.144,50];
 for(let i=1;i<cuts.length;i++){
  const s=clip(clip(q,cuts[i-1],1),cuts[i],-1);if(s.length>2)plane(i%2?'tile':'tile2',s,roofH);
 }
 const sign=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0));
 for(let i=0;i<q.length;i++){
  const A=q[i],B=q[(i+1)%q.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);
  const normal=[(B[1]-A[1])*sign/L,(A[0]-B[0])*sign/L];
  const ts=[0,1,...cuts.map(f=>(f-side(A))/(side(B)-side(A))).filter(t=>t>.001&&t<.999)].sort((u,v)=>u-v);
  for(let j=1;j<ts.length;j++){
   const p=mix(A,B,ts[j-1]),s=mix(A,B,ts[j]);
   quad('brick',point(p,heightAt(...p)-.2),point(s,heightAt(...s)-.2),point(s,roofH(s)),point(p,roofH(p)));
  }
  const front=(u,y,v=.028)=>[A[0]+(B[0]-A[0])*u+normal[0]*v,y,A[1]+(B[1]-A[1])*u+normal[1]*v];
  function band(k,x1,x2,y1,y2,v){quad(k,front(x1,y1,v),front(x2,y1,v),front(x2,y2,v),front(x1,y2,v));}
  band('cream',0,1,ground+.10,ground+.65);band('cream',0,1,eave-.31,eave+.02);
  if(L<5)continue;
  if(i===11 || i===12){
   if(i===11){
    const y=eave-.34;
    band('cream',.04,.96,y-.04,y+.15,.14);
    tri('cream',front(.025,y+.14,.12),front(.975,y+.14,.12),front(.50,y+2.35,.12));
    tri('brick',front(.116,y+.29,.133),front(.884,y+.29,.133),front(.50,y+2.055,.133));
    for(let j=0;j<20;j++){
     const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
     tri('cream',front(.5,y+1.06,.144),front(.5+.049*Math.cos(a),y+1.06+.50*Math.sin(a),.144),front(.5+.049*Math.cos(b),y+1.06+.50*Math.sin(b),.144));
    }
   }
   band('cream',.36,.63,ground+.55,ground+4.4,.07);
   band('shadow',.401,.589,ground+.55,ground+3.57,.083);
   for(let j=0;j<12;j++){
    const p=j/12,s=(j+1)/12;
    tri('shadow',front(.495,ground+3.55,.083),front(.495-.094*Math.cos(p*Math.PI),ground+3.55+.72*Math.sin(p*Math.PI),.083),front(.495-.094*Math.cos(s*Math.PI),ground+3.55+.72*Math.sin(s*Math.PI),.083));
   }
  }else if(L>7){for(const x of [.28,.58,.81]){
   band('cream',x-.033,x+.033,ground+4.86,ground+6.6,.051);
   band('shadow',x-.021,x+.021,ground+5.05,ground+6.43,.063);
  }}
 }
 // Tower is located on the southwest corner, not at the centroid of the L.
 const center=xy(455932.1,4464233.5);
 const TQ=(half)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
   center[0]+(.916*u-.401*v)*half,center[1]+(.401*u+.916*v)*half]);
 const towerTop=ground+15.2,towerBase=TQ(2.40);
 full('brick',towerBase,()=>ground+5.4,()=>towerTop);
 for(const [h,w] of [[11.7,2.47],[14.9,2.54],[15.2,2.69]])full('cream',TQ(w),()=>ground+h,()=>ground+h+.24);
 for(let i=0;i<4;i++){
  const p=towerBase[i],s=towerBase[(i+1)%4];
  const F=(u,h,v=1.012)=>point(mix(center,mix(p,s,u),v),ground+h);
  for(const [u,v] of [[0,.105],[.895,1]])for(let j=0;j<14;j++){
   const H=6.9+j*.584;quad('cream',F(u,H),F(v,H),F(v,H+.48),F(u,H+.48));
  }
  quad('cream',F(.288,12.0),F(.712,12.0),F(.712,14.4),F(.288,14.4));
  quad('shadow',F(.35,12.15,1.016),F(.65,12.15,1.016),F(.65,14.22,1.016),F(.35,14.22,1.016));
 }
 const roofRing=(u,v,h1,h2)=>{
  for(let i=0;i<4;i++){const j=(i+1)%4;quad('slate',point(u[i],ground+h1),point(u[j],ground+h1),point(v[j],ground+h2),point(v[i],ground+h2));}
 };
 roofRing(TQ(2.68),TQ(1.34),15.43,17.05);roofRing(TQ(1.34),TQ(.19),17.05,21.08);
 plane('zinc',TQ(.19),()=>ground+21.09);
 full('zinc',TQ(.038),()=>ground+21.08,()=>ground+22.18);
 // Central paving away from roads; no invented stairs or extra colliders.
 const plaza=[[410,570],[501,542],[562,688],[477,730]].map(p=>image(...p));
 const parkSamples=[],size={area:0};
 const localSolid=EXPANSION.b.map(b=>b[0]).filter(B=>B.some(p=>Math.hypot(p[0]-center[0],p[1]-center[1])<72));
 // The original ray test remains authoritative for every plausible polygon.
 const solidBounds653=localSolid.map(B=>({q:B,...boundsOnly653(B)}));
 const containsLocal653=([x,z])=>solidBounds653.some(({q,l,r,t,b})=>x>=l-1e-7&&x<=r+1e-7&&z>=t-1e-7&&z<=b+1e-7&&fundInside(x,z,q));
 const safe=p=>!containsLocal653(p)&&!curbGrid.carriageway(...p)&&!outsideCut(...p);
 function subdiv(A,B,C,depth=0){
  const U=mix(A,B,.5),V=mix(B,C,.5),W=mix(C,A,.5);
  if(depth<6&&Math.max(projected(A,B),projected(B,C),projected(C,A))>.84){
   subdiv(A,U,W,depth+1);subdiv(U,B,V,depth+1);subdiv(W,V,C,depth+1);subdiv(U,V,W,depth+1);return;
  }
  const M=A.map((v,i)=>(v+B[i]+C[i])/3);
  if(![A,B,C,U,V,W,M].every(safe))return;
  const cross=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
  tri('paving',...(cross<0?[A,B,C]:[A,C,B]).map(p=>point(p,heightAt(...p)+.082)));
  size.area+=Math.abs(cross)*.5;parkSamples.push(M);
 }
 subdiv(...plaza.slice(0,3));subdiv(plaza[0],plaza[2],plaza[3]);
 const canopy=[[354,713,3.8],[445,729,2.1],[430,767,2.6],[382,756,2.8],[554,468,4.4],[598,383,3.8],[626,439,3.2],[674,470,3.2],[703,551,3.0],[733,606,3.5]]
  .map(([u,v,r])=>[...image(u,v),r])
  .filter(([x,z])=>safe([x,z])&&!fundInside(x,z,plaza)&&!D.t.some(p=>projected(p,[x,z])<3));
 const meshes={};
 for(const [key,p] of data){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:types[key],roughness:.92,side:T.DoubleSide});
  if(['brick','tile','tile2','paving'].includes(key)){
   mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 smPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsmPos=position;');
    s.fragmentShader='varying vec3 smPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 grid=${key==='brick'?'vec2(dot(smPos.xz,vec2(.916,.401))+dot(smPos.xz,vec2(-.401,.916)),smPos.y)/vec2(.278,.075)':key==='paving'?'vec2(dot(smPos.xz,vec2(.916,.401)),dot(smPos.xz,vec2(-.401,.916)))/vec2(.56,.49)':'vec2(dot(smPos.xz,vec2(.916,.401)),dot(smPos.xz,vec2(-.401,.916)))/vec2(.21,.41)'};
     grid.x+=.5*mod(floor(grid.y),2.);float g=max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5));
     float aa=1.-smoothstep(.15,.80,max(length(dFdx(grid)),length(dFdy(grid))));
     diffuseColor.rgb *= 1.-aa*.17*smoothstep(.43,.50,g);
    `);
   };mat.customProgramCacheKey=()=> 'san-marcos-'+key;
  }
  const mesh=new T.Mesh(g,mat);mesh.name='San Marcos · '+key;mesh.receiveShadow=true;mesh.castShadow=key!=='paving';scene.add(mesh);meshes[key]=mesh;
 }
 return {q,center,ground,towerTop,trees:canopy,parkSamples,meshes,area:size.area,safe};
})();
