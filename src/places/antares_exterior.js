/* IES Antares exterior, not a playable campus. Existing OSM footprints,
   roof levels inferred from IGN MDS05 and Catastro BU 28123; facade colours
   adapted from the municipal exterior photograph. No images are embedded. */
const antaresExterior=(()=>{
 const ids=['454589732','454589733'], footprints=ids.map(id=>EXPANSION.b.find(row=>row[3]===id)?.[0]);
 if(footprints.some(q=>!q))return {footprints:[],trees:[],walk:[]};
 const batches=new Map(), partMeshes=[];
 const finish={
  stone:0xcec4aa, siding:0xcac1a4, plinth:0x9d947a, fascia:0x7d8171,
  frame:0x34434a, glass:0x466274, pane:0x627a80, roof:0x9ca4a5, annexRoof:0x9a9e9d, sidewalk:0xbbafa0, court:0xa7a49c, courtEdge:0xb8b3a5, courtPaint:0xe1dcc8
 };
 const V=(p,y)=>[p[0],y,p[1]];
 const emit=(key,a,b,c)=>{
  const row=batches.get(key)||[];row.push(...a,...b,...c);batches.set(key,row);
 };
 const Q=(k,a,b,c,d)=>{emit(k,a,b,c);emit(k,a,c,d);};
 const plane=(k,q,h)=>{
  for(const tri of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))emit(k,...tri.map(i=>V(q[i],h)));
 };
 const storeys=[3,2,1], absolute=[634,637,637], heights=absolute.map(y=>y-594.97);
 const phase=p=>p[1]-294-(p[0]-2714)*.187;
 function clip(q,dir){
  const out=[];let a=q.at(-1),d=phase(a)*dir;
  for(const b of q){
   const f=phase(b)*dir;
   if((d>=0)!==(f>=0))out.push(fundMix(a,b,d/(d-f)));
   if(f>=0)out.push(b);
   a=b;d=f;
  }
  return out;
 }
 const clipNorth=clip(footprints[0],-1),clipSouth=clip(footprints[0],1);
 const volumes=[clipNorth,clipSouth,footprints[1]];
 const layers=[];
 for(const [i,q] of volumes.entries()){
  const roof=heights[i];
  const winding=Math.sign(q.reduce((s,[x,z],k)=>{const [u,v]=q[(k+1)%q.length];return s+x*v-z*u;},0));
  const isGym=i===2;
  for(const [j,a] of q.entries()){
   const b=q[(j+1)%q.length],L=projected(a,b);
   if(L<.1)continue;
   if(i!==2&&Math.abs(phase(a))<.001&&Math.abs(phase(b))<.001){
    if(i===1) Q('siding',V(a,heights[0]),V(b,heights[0]),V(b,roof-.25),V(a,roof-.25));
    continue;
   }
   const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=dz*winding,nz=-dx*winding;
   const P=(u,y,v=.01)=>[a[0]+u*dx+nx*v,y,a[1]+u*dz+nz*v];
   const ground=u=>heightAt(a[0]+u*dx,a[1]+u*dz);
   const wall=(k,x1,x2,y1,y2,offset)=>{
    if(x2-x1<.02||y2-y1<.012)return;
    Q(k,P(x1,y1,offset),P(x2,y1,offset),P(x2,y2,offset),P(x1,y2,offset));
   };
   const sections=Math.max(1,Math.ceil(L/4.6));
   for(let s=0;s<sections;s++){
    const u=L*s/sections,v=L*(s+1)/sections,ga=ground(u),gb=ground(v);
    const y=roof-.26,base=Math.min(y-.35,ga+.69,gb+.69);
    Q('plinth',P(u,Math.min(base-.08,ga-.19)),P(v,Math.min(base-.08,gb-.19)),P(v,base),P(u,base));
    wall(isGym?'siding':'stone',u,v,base,y,.011);
    wall('fascia',u,v,y,roof,.034);
   }
   // The photographed facade reads as dark ribbon glazing in pale masonry,
   // not as repeated square apartment windows.
   if(L>5&&!isGym){
    const southEnd=i===1&&j===0;
    for(const level of [roof-2.95,roof-5.86,...(i===0?[roof-8.76]:[])]){
     if((southEnd&&level===roof-5.86)||L<=7&&level<roof-3)continue;
     const count=Math.max(2,Math.round((L-1.6)/1.44));
     for(let k=0;k<count;k++){
      const left=.63+(L-1.26)*k/count,right=.63+(L-1.26)*(k+1)/count;
      if(level<Math.max(ground(left),ground(right))+.55)continue;
      wall('frame',left,right,level-.079,level+.87,.042);
      wall(k%4?'glass':'pane',left+.034,right-.036,level-.018,level+.805,.054);
      if(k%2===0)wall('pane',left+.051,right-.048,level+.60,level+.759,.059);
     }
    }
   }else if(isGym&&L>22){
    for(let s=1.1;s<L-.72;s+=1.48)wall('fascia',s,s+.035,roof-4.9,roof-.30,.069);
   }
  }
  plane(isGym?'annexRoof':'roof',q,roof-.028);
  layers.push({storeys:storeys[i],roof,xz:q});
 }
 // Public street-side pavement only: traced along the existing through road.
 const path=[[2691.08,221.48],[2688.95,231.31],[2687.01,241.13],[2684.88,252.16],
  [2682.75,262.78],[2680.82,273.61],[2679.08,283.03],[2677.72,290.25],[2675.98,299.87],
  [2673.86,311.50],[2671.92,321.32],[2669.98,330.94],[2668.25,341.57],[2666.12,352.19],[2664.17,360.22]];
 const nearRoad=D.r.filter(([q,w,c])=>q.some(([x,z])=>x>2630&&x<2735&&z>170&&z<420)&&['residential','service','tertiary','secondary'].includes(c));
 function roadDistance([x,z]){
  let clearance=100;
  for(const [q,w] of nearRoad)for(let j=1;j<q.length;j++){
   const [a,b]=q[j-1],[u,v]=q[j],dx=u-a,dz=v-b,f=clampN(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   clearance=Math.min(clearance,Math.hypot(x-a-dx*f,z-b-dz*f)-w*.5);
  }
  return clearance;
 }
 const outsideCampus=([x,z])=>x<2695.61+(2671.27-2695.61)*(z-212.98)/(342.77-212.98)-.25;
 const clear=p=>outsideCampus(p)&&roadDistance(p)>.16&&!footprints.some(q=>fundInside(...p,q));
 const walk=[];let metres=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],L=projected(a,b),N=Math.ceil(L/.45),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const P=(j,s)=>[a[0]+j*dx*L/N-s*dz,a[1]+j*dz*L/N+s*dx];
  for(let j=0;j<N;j++){
   const q=[P(j,-.76),P(j+1,-.76),P(j+1,.76),P(j,.76)];
   if(!q.every(clear))continue;
   Q('sidewalk',...q.map(p=>V(p,heightAt(...p)+.103)));
   const x=P(j+.5,0);walk.push(x);metres+=L/N;
  }
 }
 // The two exterior courts are visible on PNOA. Render only original
 // surfaces/paint, without adding a route, new collider or usable interior.
 const pad=[2747.67,293.19],d=[.9839,.1785],w=44.45,h=40.70;
 const pitch=(u,v)=>[pad[0]+d[0]*u-d[1]*v,pad[1]+d[1]*u+d[0]*v];
 const point=(u,v,lift)=>{const a=pitch(u,v);return V(a,heightAt(...a)+lift);};
 const courts=[];
 function slab(x,z,X,Z,k,lift){
  const n=Math.ceil((X-x)/1.45),m=Math.ceil((Z-z)/1.45);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=x+(X-x)*i/n,b=x+(X-x)*(i+1)/n,c=z+(Z-z)*j/m,d=z+(Z-z)*(j+1)/m;
   Q(k,point(a,c,lift),point(b,c,lift),point(b,d,lift),point(a,d,lift));
  }
 }
 function paint(a,b,width=.082){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/.8);
  const p=(j,s)=>point(a[0]+dx*j/n-dz/L*s,a[1]+dz*j/n+dx/L*s,.142);
  for(let j=0;j<n;j++)Q('courtPaint',p(j,-width*.5),p(j+1,-width*.5),p(j+1,width*.5),p(j,width*.5));
 }
 slab(0,0,w,h,'courtEdge',.107);
 for(const [a,b] of [[.62,21.98],[22.46,43.82]]){
  slab(a,.58,b,40.12,'court',.119);
  const x=(a+b)*.5;
  for(const [A,B] of [
   [[a+.53,1.53],[b-.53,1.53]],[[a+.53,39.17],[b-.53,39.17]],
   [[a+.53,1.53],[a+.53,39.17]],[[b-.53,1.53],[b-.53,39.17]],
   [[a+.53,20.35],[b-.53,20.35]]
  ])paint(A,B);
  for(const [cap,sign] of [[1.53,1],[39.17,-1]]){
   const edge=cap+4.96*sign;
   paint([x-3.1,cap],[x-3.1,edge]);paint([x+3.1,cap],[x+3.1,edge]);paint([x-3.1,edge],[x+3.1,edge]);
  }
  for(let k=0;k<32;k++){
   const f=t=>[x+Math.cos(t*2*Math.PI/32)*2.30,20.35+Math.sin(t*2*Math.PI/32)*2.30];
   paint(f(k),f(k+1));
  }
  courts.push(pitch(x,20.35));
 }
 const trees=[[2745.97,277.99,3.8],[2750.62,286.57,3.4],[2758.03,289.53,3.9],[2776.97,282.20,3.8],
  [2785.4,288.96,3.25],[2733.74,302.09,3.2],[2731.80,312.92,3.0],[2731.07,323.33,2.9],[2729.53,332.15,3.2]]
  .filter(([x,z])=>!footprints.some(q=>fundInside(x,z,q))&&roadDistance([x,z])>.4&&
   !EXPANSION.t.some(p=>Number.isFinite(p[0])&&projected(p,[x,z])<2.8));
 let paving=null,courtMesh=null;
 for(const [key,pts] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();
  const isWalk=key==='sidewalk',isGround=isWalk||key.startsWith('court'),m=new T.Mesh(g,new T.MeshStandardMaterial({color:finish[key],roughness:key==='glass'?.38:.93,side:T.DoubleSide}));
  m.name='Antares · '+key;m.castShadow=!isGround;m.receiveShadow=true;scene.add(m);
  if(isWalk)paving=m;else if(key==='court')courtMesh=m;else if(!isGround)partMeshes.push(m);
 }
 return {footprints,ids,layers,trees,walk,metres,paving,courts,courtMesh,partMeshes,clear,roadDistance};
})();
