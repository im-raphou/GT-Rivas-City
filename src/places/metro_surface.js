/* Reference-driven open portion of TFM L9B. Both exact OSM rail axes, 1,445 mm gauge,
   two surface stretches and the covered Futura join distinguished. 6000-inspired
   trains stop at the two modeled Pueblo platforms; boardability is not simulated.
   Sources: © OpenStreetMap contributors; Comunidad de Madrid Prolongación línea 9;
   Metro Madrid report, strategic noise map fase IV. */
const metroSurface=(()=>{
 if(typeof metroSurfaceData==='undefined'||metroSurfaceData.length!==2)return null;
 const gauge=1.445, maps=metroSurfaceData.map((d,i)=>({...d,openSouth:d.openSouth.concat(puebloMetroData.extension[i])})), layers=[0,1];
 const routes=maps.map(d=>{
  const q=d.openNorth.concat(d.cover.slice(1),d.openSouth.slice(1));
  let rows=[],total=0;for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],vx=b[0]-a[0],vz=b[1]-a[1],L=Math.hypot(vx,vz);
   if(L<.01)continue;
   rows.push({a,b,s:total,L,nx:vz/L,nz:-vx/L,dx:vx/L,dz:vz/L});total+=L;
  }
  const cover0=rows[d.openNorth.length-1]?.s??total;
  const cover1=rows[d.openNorth.length+d.cover.length-2]?.s??total;
  const sampleXY=(s,extend=false)=>{
   const end=Math.max(0,Math.min(total-.000001,s));let a=0,b=rows.length-1;
   while(a<b){const m=(a+b+1)>>1;if(rows[m].s<=end)a=m;else b=m-1;}
   const q=rows[a],u=(extend?s:end)-q.s;
   return {x:q.a[0]+q.dx*u,z:q.a[1]+q.dz*u,nx:q.nx,nz:-q.dx,dx:q.dx,dz:q.dz};
  };
  const closest=(x,z)=>{
   let best=Infinity, arc=0;
   for(const r of rows){
    const t=clampN((x-r.a[0])*r.dx+(z-r.a[1])*r.dz,0,r.L),dx=x-r.a[0]-t*r.dx,dz=z-r.a[1]-t*r.dz;
    const d=dx*dx+dz*dz;if(d<best){best=d;arc=r.s+t;}
   }
   return arc;
  };
  const n=Math.ceil(total/2.5),step=total/n,grade=.054,launchCut=9;
  const groundAt=(s)=>{
   const a=sampleXY(s);
   return Math.max(...[-.88,0,.88].map(d=>heightAt(a.x+a.nx*d,a.z+a.nz*d)));
  };
  const A=groundAt(cover0-4.9),B=groundAt(cover1+4.9);
  const measured=Array.from({length:n+1},(_,i)=>{
   const d=i*step;
   // The DEM mixes the northern portal cap and Futura concourse with the
   // underground alignment. Interpolate the actual grade through that envelope.
   if(d>=cover0-4.9&&d<=cover1+4.9)return mixR(A,B,(d-cover0+4.9)/(cover1-cover0+9.8));
   return groundAt(Math.max(d,launchCut));
  });
  const robust=measured.map((v,i)=>{
   const a=measured.slice(Math.max(0,i-2),Math.min(n+1,i+3)).sort((a,b)=>a-b);
   return a[a.length>>1];
  });
  const filter=(src,rad,sigma)=>src.map((v,i)=>{
   let num=0,den=0;for(let j=-rad;j<=rad;j++){
    const k=Math.max(0,Math.min(n,i+j)),w=Math.exp(-.5*(j/sigma)**2);
    num+=src[k]*w;den+=w;
   }
   return num/den;
  });
  const soft=filter(robust,10,3.8);
  // A small positive, spatially smoothed ballast allowance prevents floating
  // or buried sleeper heads without turning DEM spikes into carriage hops.
  const pad=filter(robust.map((v,i)=>Math.max(0,Math.min(.57,v-soft[i]-.10))),8,3.1);
  const bound=soft.map((y,i)=>y+pad[i]+.043);
  for(let i=1;i<=n;i++)bound[i]=Math.max(bound[i],bound[i-1]-grade*step);
  for(let i=n-1;i>=0;i--)bound[i]=Math.max(bound[i],bound[i+1]-grade*step);
  const profile=filter(bound,5,1.9);
  const gradeAtKnot=profile.map((y,i)=>{
   const left=(y-profile[Math.max(0,i-1)])/step,right=(profile[Math.min(n,i+1)]-y)/step;
   if(i===0)return right;
   if(i===n)return left;
   return left*right<=0?0:2*left*right/(left+right);
  });
  function yAt(s){
   if(s<0)return profile[0]+s*gradeAtKnot[0];
   if(s>total)return profile[n]+(s-total)*gradeAtKnot[n];
   const i=Math.min(n-1,Math.floor(s/step)),u=s/step-i,u2=u*u,u3=u2*u;
   return (2*u3-3*u2+1)*profile[i]+(u3-2*u2+u)*step*gradeAtKnot[i]
    +(-2*u3+3*u2)*profile[i+1]+(u3-u2)*step*gradeAtKnot[i+1];
  }
  function at(s,u=0,extend=false){
   const q=sampleXY(s,extend),x=q.x+u*q.nx,z=q.z+u*q.nz;
   return {...q,x,z,y:Math.abs(u)<=1.44?yAt(s):heightAt(x,z)};
  }
  return {q,rows,total,cover0,cover1,at,yAt,closest,profileStep:step};});
 const colors={ballast:0x797871,ballast2:0x8c8a83,rail:0x7d8480,head:0xa0aaa5,rust:0x67605a,tie:0xa7a39a,post:0x777e78,wire:0x414844,liner:0x929087,portal:0xaaa79a};
 function V(p,h=0){return [p.x,p.y+h,p.z];}
 function quad(a,...v){a.push(...v[0],...v[1],...v[2],...v[0],...v[2],...v[3]);}
 function flatMesh(V,c,shadow=false){
  if(!V.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.computeVertexNormals();
  const o=new T.Mesh(g,typeof c==='number'?mat(c):c);o.receiveShadow=true;o.castShadow=shadow;scene.add(o);
 }
 const ballastMat=new T.MeshStandardMaterial({color:colors.ballast,roughness:.98,side:T.DoubleSide});
 ballastMat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 rockP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockP=position;');
  shader.fragmentShader='varying vec3 rockP;\nfloat rndRock(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}\n'+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat aRock=rndRock(floor(rockP.xz*17.));float bRock=rndRock(floor(rockP.xz*38.));diffuseColor.rgb *= .78+.32*aRock+.17*bRock;');
 };
 const cube=new T.BoxGeometry(1,1,1);
 function record(all,c,a,b,w,h){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A),L=dir.length();
  if(L<.009)return;
  const p=new T.Object3D();p.position.copy(A).lerp(B,.50);p.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize());p.scale.set(L,h,w);p.updateMatrix();
  if(!all.has(c))all.set(c,[]);all.get(c).push(p.matrix);
 }
 function flush(all,shadow=false){
  for(const [col,arr] of all){
   const o=new T.InstancedMesh(cube,mat(col),arr.length);for(let i=0;i<arr.length;i++)o.setMatrixAt(i,arr[i]);
   o.castShadow=shadow;o.receiveShadow=true;scene.add(o);
  }
  all.clear();
 }
 function topRail(a,b,x0,x1,h,col,rows){
  const points=[V(a(x0),h),V(b(x0),h),V(b(x1),h),V(a(x1),h)];
  quad(rows[col],...points);
 }
 function sideRail(a,b,x,h0,h1,col,rows){quad(rows[col],V(a(x),h0),V(b(x),h0),V(b(x),h1),V(a(x),h1));}
 const length=routes[0].cover0+routes[0].total-routes[0].cover1;
 const railStream729=mobileEconomy403,railSections729=[],railRadius729=1600,railUnload729=1800;
 let railLast729=null,railCreated729=0,railRemoved729=0;
 function buildRail729(r,mark,to){
   const start729=scene.children.length,rail={ballast:[],sides:[],steel:[],cap:[],inner:[]},fixtures=new Map();
   const cuts=Array.from(new Set([mark,to,...r.rows.filter(p=>p.s>mark&&p.s<to).map(p=>p.s),
    ...Array.from({length:Math.ceil((to-mark)/1.30)},(_,i)=>mark+i*1.30)])).sort((a,b)=>a-b);
   let prev728=new Map();
    for(let i=1;i<cuts.length;i++){
    const s=cuts[i-1],t=cuts[i],left728=prev728,right728=new Map(),sample728=(cache,s,u)=>{let v=cache.get(u);if(v===undefined){v=r.at(s,u);cache.set(u,v);}return v;},A=u=>sample728(left728,s,u),B=u=>sample728(right728,t,u);
    prev728=right728;
    for(const [u,v] of [[-1.42,-.75],[-.75,0],[0,.75],[.75,1.42]])topRail(A,B,u,v,.061,'ballast',rail);
    for(const sign of [-1,1]){
     const x=sign*gauge/2;
     quad(rail.sides,V(A(sign*1.42),.061),V(B(sign*1.42),.061),V(B(sign*1.89),.007),V(A(sign*1.89),.007));
     for(const [u,v,y,col] of [[x-.056,x+.056,.130,'steel'],[x-.032,x+.032,.213,'cap']])topRail(A,B,u,v,y,col,rail);
     for(const d of [-.032,.032])sideRail(A,B,x+d,.134,.213,'inner',rail);
    }
   }
   for(let s=Math.ceil(mark/.70)*.70;s<to-.047;s+=.70){
    record(fixtures,colors.tie,V(r.at(s,-1.27),.113),V(r.at(s,1.27),.113),.231,.113);
   }
   flatMesh(rail.ballast,ballastMat);flatMesh(rail.sides,ballastMat);flatMesh(rail.steel,colors.rust);
   flatMesh(rail.cap,colors.head);flatMesh(rail.inner,colors.rail);flush(fixtures);
   return scene.children.slice(start729);
 }
 for(const r of routes)for(const [begin,end] of [[0,r.cover0],[r.cover1,r.total]]){
   for(let mark=begin;mark<end-.1;mark+=138){
    const to=Math.min(end,mark+138),a=r.at(mark),b=r.at(to),points=[a,b,...r.rows.filter(p=>p.s>mark&&p.s<to).map(p=>({x:p.a[0],z:p.a[1]}))];
    const bounds=[Math.min(...points.map(p=>p.x))-4,Math.min(...points.map(p=>p.z))-4,Math.max(...points.map(p=>p.x))+4,Math.max(...points.map(p=>p.z))+4];
    const row={i:railSections729.length,r,mark,to,bounds,meshes:null};railSections729.push(row);
    if(!railStream729){row.meshes=buildRail729(r,mark,to);railCreated729++;}
   }
 }
 function syncRail729(viewer){
  if(!railStream729||!viewer||!Number.isFinite(viewer.x)||!Number.isFinite(viewer.z))return false;
  const x=viewer.x,z=viewer.z;
  if(railLast729&&Math.hypot(x-railLast729[0],z-railLast729[1])<18)return false;
  railLast729=[x,z];let changed=false;
  for(const row of railSections729){
   const [l,t,r,b]=row.bounds,d=Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b));
   if(!row.meshes&&d<=railRadius729){row.meshes=buildRail729(row.r,row.mark,row.to);railCreated729++;changed=true;}
   else if(row.meshes&&d>railUnload729){
    for(const o of row.meshes){scene.remove(o);if(o.isInstancedMesh&&typeof o.dispose==='function')o.dispose();if(o.geometry&&o.geometry!==cube)o.geometry.dispose();}
    row.meshes=null;railRemoved729++;changed=true;
   }
  }
  return changed;
 }
 function railStat729(){return {enabled:railStream729,total:railSections729.length,loaded:railSections729.filter(s=>s.meshes).length,created:railCreated729,removed:railRemoved729,radius:railRadius729};}
 // This is the actual open span, so attach contact wire only where both tracks are visible.
 const cat=new Map(),oa=routes[0],ob=routes[1],bridgeCentres=[[435.1,18.2],[695.1,376.1],[1520.1,1007.1],[2188.5,2139.6]];
 const gapToBridge=({x,z})=>Math.min(...bridgeCentres.map(([a,b])=>Math.hypot(x-a,z-b)));
 function wireHeight(q){return 4.92-1.10*(1-smoothN(gapToBridge(q)/19));}
 function interpolateSpan(s,startA,endA,startB,endB){return startB+(endB-startB)*(s-startA)/(endA-startA);}
 for(const [a0,a1,b0,b1] of [[0,oa.cover0,0,ob.cover0],[oa.cover1,oa.total,ob.cover1,ob.total]]){
  const len=a1-a0,P=Math.ceil(len/48);
  for(let i=0;i<=P;i++){
   const s=a0+(i+.16)*len/(P+.32), t=interpolateSpan(s,a0,a1,b0,b1);
   const a=oa.at(s),b=ob.at(t),g=Math.max(a.y,b.y),dx=b.x-a.x,dz=b.z-a.z,det=Math.hypot(dx,dz);
   if(det<1.6||det>8)continue;
   const A=[a.x-dx/det*3.06,0,a.z-dz/det*3.06],B=[b.x+dx/det*3.06,0,b.z+dz/det*3.06];
   const p=(v,y)=>[v[0],y,v[2]];
   if(gapToBridge(a)>10.0)for(const v of [A,B]){
    const h=heightAt(v[0],v[2]);
    record(cat,colors.post,p(v,h-.19),p(v,g+5.73),.144,.216);
    record(cat,colors.liner,p(v,h-.13),p(v,h+.19),.53,.54);
   }
   if(gapToBridge(a)>10.0)record(cat,colors.post,p(A,g+5.68),p(B,g+5.68),.139,.16);
   if(gapToBridge(a)>10.0)for(const x of [a,b])record(cat,colors.wire,[x.x,g+5.68,x.z],[x.x,x.y+wireHeight(x),x.z],.045,.055);
   const lo=Math.max(a0,s-24),hi=Math.min(a1,s+24);
   for(const [r,from,to] of [[oa,lo,hi],[ob,interpolateSpan(lo,a0,a1,b0,b1),interpolateSpan(hi,a0,a1,b0,b1)]]){
    const L=Math.ceil((to-from)/12);for(let k=0;k<L;k++){
     const v=r.at(mixR(from,to,k/L)),w=r.at(mixR(from,to,(k+1)/L));
     record(cat,colors.wire,V(v,wireHeight(v)),V(w,wireHeight(w)),.041,.039);
    }
   }
  }
  flush(cat);
 }
 // Short rectangular tunnel mouths at verified endpoints; never show rail on the
 // surface over Urbanizaciones or on top of the Futura station concourse.
 const mouths=new Map();
 for(const [s,t,dir] of [[0,0,1],[oa.cover0,ob.cover0,-1],[oa.cover1,ob.cover1,1]]){
  const a=oa.at(s),b=ob.at(t),x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=Math.min(a.y,b.y),nx=(b.x-a.x)/Math.hypot(a.x-b.x,a.z-b.z),nz=(b.z-a.z)/Math.hypot(a.x-b.x,a.z-b.z);
  const gap=Math.hypot(a.x-b.x,a.z-b.z)*.5+2.10;
  const P=(u,h,slide=0)=>[x+u*nx+a.dx*slide,y+h,z+u*nz+a.dz*slide];
  for(const f of [-1,1]){
   record(mouths,colors.portal,P(f*gap,.00),P(f*gap,5.25),.73,.63);
   record(mouths,colors.liner,P(f*(gap+.47),1.22,-.20*dir),P(f*(gap+4.35),1.62,-.20*dir),.81,2.62);
  }
  record(mouths,colors.portal,P(-gap-.34,5.16),P(gap+.34,5.16),1.45,.57);
  record(mouths,colors.shadow||0x525850,P(-gap,4.87,-dir*.50),P(gap,4.87,-dir*.50),1.77,.16);
 }
 flush(mouths,true);
 const fleet=[];
 const spanRadius=9.27, bogie=5.52, wheelRail=.213, layover=68, clipMaterial=new Map();
 renderer.localClippingEnabled=true;
 function rendererMatFor(car,color){
  const k=car.id+':'+color;
  if(!clipMaterial.has(k)){
   const m=mat(color).clone();m.clippingPlanes=[car.userData.cut];m.clipShadows=true;clipMaterial.set(k,m);
  }
  return clipMaterial.get(k);
 }
 function carriage(cab=false,endCab=false){
  const meshes=new Map(), root=new T.Group();
  root.userData.cut=new T.Plane(new T.Vector3(0,1,0),1000);
  function box(col,x,y,z,w,h,d){
   const a=meshes.get(col)||[];a.push([x,y,z,w,h,d]);meshes.set(col,a);
  }
  box(0xe4e5e0,0,1.90,0,2.776,2.45,17.92);
  box(0x346789,0,.98,0,2.793,.90,17.97);
  box(0xb7bfbb,0,3.124,0,2.48,.23,17.59);
  box(0x26373e,0,.49,0,2.44,.32,17.73);
  box(0x6a7470,0,3.30,-3.05,1.52,.17,3.2);
  box(0x6a7470,0,3.30,3.34,1.52,.17,3.2);
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const z=-6.66+i*4.44;
   box(0x95a3a4,side*1.401,1.86,z,.031,1.98,1.46);
   box(0x3e5964,side*1.424,2.17,z,.022,1.13,1.15);
   box(0xd0d5ce,side*1.443,1.90,z,.019,1.90,.036);
   if(i<3)box(0x304955,side*1.400,2.18,z+2.22,.034,1.02,2.12);
   box(0x9ca7a9,side*1.424,1.04,z,.030,.053,1.40);
   box(0x354752,side*1.20,.53,z,.35,.48,1.63);
  }
  for(const [front,sign] of [[cab,1],[endCab,-1]]){
   const z=8.99*sign;
   box(front?0x477895:0x2d3e43,0,1.86,z,front?2.51:1.55,front?2.15:1.75,.155);
   if(front){
    box(0x20333e,0,2.435,z+sign*.09,2.16,.879,.088);
    box(0x9c5e74,0,2.965,z+sign*.11,.69,.19,.093);
    for(const k of [-.82,.82])box(0xf0f0d7,k,1.126,z+sign*.10,.33,.198,.090);
   }
   box(0x3e4947,0,.60,z+sign*.17,1.08,.24,.31);
  }
  for(const [c,arr] of meshes){
   const m=new T.InstancedMesh(cube,rendererMatFor(root,c),arr.length),o=new T.Object3D();
   for(let i=0;i<arr.length;i++){const [x,y,z,w,h,d]=arr[i];o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);}
   m.castShadow=true;m.receiveShadow=true;root.add(m);
  }
  for(const x of [-gauge/2,gauge/2])for(const z of [-6.46,-4.58,4.61,6.45]){
   const w=new T.Mesh(new T.CylinderGeometry(.343,.343,.142,12),rendererMatFor(root,0x303738));
   w.rotation.z=Math.PI/2;w.position.set(x,.343,z);root.add(w);
  }
  scene.add(root);return root;
 }
 // Record one repeatable cycle per direction, then place three trains at
 // equally spaced times. Spacing by position would re-bunch at a station.
 const serviceStep=.075, trainsPerDirection=3;
 const services=layers.map(i=>{
  const r=routes[i],dir=i?-1:1,stopArc=r.closest(2288.10,2997.07)+dir*18.50;
  const initial=dir===1?-layover:r.total+layover;
  const f={r,dir,stopArc,pos:initial,speed:19.5,dwell:0,served:false};
  const rows=[];
  for(let n=0;n<10000;n++){
   rows.push([f.pos,f.speed,f.dwell]);
   if(advance(f,serviceStep))break;
  }
  if(rows.length===10000)throw Error('Metro service cycle failed to close');
  // The lead trains emerge from opposite sides of the covered section soon
  // after startup. Other trains remain separated by a third of each cycle.
  const exit=dir>0?r.cover1:r.cover0;
  const lead=Math.max(0,rows.findIndex(([s])=>(s-exit)*dir>=-95));
  return {r,dir,stopArc,rows,lead,period:rows.length*serviceStep};
 });
 let serviceTime=0;
 for(let j=0;j<trainsPerDirection;j++)for(const service of services){
  const {r,dir,stopArc,rows,lead}=service;
  fleet.push({r,dir,stopArc,service,phase:lead+j*rows.length/trainsPerDirection,
   pos:0,speed:0,dwell:0,cars:[carriage(true),carriage(false),carriage(false,true)]});
 }
 function visibleSpan(r,s){
  if(s< -spanRadius||s>r.total+spanRadius)return null;
  if(s<=r.cover0+spanRadius)return [0,r.cover0];
  if(s>=r.cover1-spanRadius)return [r.cover1,r.total];
  return null;
 }
 function pose(r,s,dir){
  const A=r.at(s-dir*bogie,0,true),B=r.at(s+dir*bogie,0,true);
  const vx=B.x-A.x,vz=B.z-A.z,vy=B.y-A.y;
  return {x:(A.x+B.x)*.5,y:(A.y+B.y)*.5+wheelRail,z:(A.z+B.z)*.5,
   yaw:Math.atan2(vx,vz),pitch:-Math.atan2(vy,Math.max(.001,Math.hypot(vx,vz)))};
 }
 function stepArc(r,s,dir,movement){
  s+=dir*movement;
  const loop=r.total+2*layover;
  if(s>r.total+layover)s-=loop;
  if(s< -layover)s+=loop;
  return s; // all cars are hidden at both sides of any wrap, including the tail
 }
 function showCar(car,r,s,dir){
  const limits=visibleSpan(r,s);
  car.visible=limits!==null;
  if(!limits)return null;
  const [lo,hi]=limits,cut=car.userData.cut;
  let n=0,e=0;
  if(s<lo+spanRadius){n=1;e=lo;}
  else if(s>hi-spanRadius){n=-1;e=hi;}
  if(n){
   const P=r.at(e);
   cut.normal.set(P.dx*n,0,P.dz*n);cut.constant=-(P.x*cut.normal.x+P.z*cut.normal.z);
  }else cut.setComponents(0,1,0,1000);
  const P=pose(r,s,dir);
  car.position.set(P.x,P.y,P.z);
  car.rotation.set(0,P.yaw,0);
  car.rotateX(P.pitch);
  return P;
 }
 function advance(f,dt){
  const {r,dir}=f;
  const nearStop=Math.min(Math.abs(f.pos-r.cover0),Math.abs(f.pos-r.cover1));
  const cruise=mixR(12.5,19.5,smoothN(Math.min(1,nearStop/85)));
  const remaining=(f.stopArc-f.pos)*dir;
  if(f.dwell>0){f.dwell=Math.max(0,f.dwell-dt);return false;}
  const approach=!f.served&&remaining>=0;
  const target=approach?Math.min(cruise,Math.max(0,Math.sqrt(2*.94*remaining)-.04)):cruise;
  const next=f.speed+clampN(target-f.speed,-1.12*dt,.95*dt);
  const ds=(f.speed+next)*dt*.5;
  f.speed=next;
  if(approach&&(ds>=remaining||(remaining<.002&&next<.05))){
   f.pos=f.stopArc;f.speed=0;f.dwell=11;f.served=true;
  }else{
   const before=f.pos;
   f.pos=stepArc(r,before,dir,ds);
   if((f.pos-before)*dir<0){f.served=false;return true;}
  }
  return false;
 }
 function update(dt,viewer){
  serviceTime+=Math.max(0,Math.min(.075,dt||0));
  let near=syncRail729(viewer);
  for(const f of fleet){
   const {r,dir}=f,rows=f.service.rows;
   const t=(f.phase+serviceTime/serviceStep)%rows.length,i=Math.floor(t),alpha=t-i;
   const a=rows[i],b=rows[(i+1)%rows.length];
   // Discontinuity only during the hidden turnaround, never on a rail deck.
   f.pos=Math.abs(a[0]-b[0])>r.total*.5?a[0]:mixR(a[0],b[0],alpha);
   f.speed=mixR(a[1],b[1],alpha);
   f.dwell=a[2]>0&&b[2]>0?mixR(a[2],b[2],alpha):a[2];
   const lead=r.at(f.pos),far=viewer&&Math.hypot(lead.x-viewer.x,lead.z-viewer.z)>1700;
   for(let i=0;i<f.cars.length;i++){
    if(far){f.cars[i].visible=false;continue;}
    const P=showCar(f.cars[i],r,f.pos-dir*i*18.50,dir);
    if(P&&(!viewer||Math.hypot(P.x-viewer.x,P.z-viewer.z)<1120))near=true;
   }
  }
  return near;
 }
 function audit(){
  return routes.map((r,i)=>{
   let worstGrade=0,worstAngle=0,worstStep=0,last=null;const dir=i?-1:1,delta=.65;
   for(let s=0;s+delta<r.total;s+=delta){
    if(!visibleSpan(r,s)){last=null;continue;}
    const v=pose(r,s,dir),a=r.at(s);
    worstGrade=Math.max(worstGrade,Math.abs((r.at(s+delta).y-a.y)/delta));
    if(last){
     worstStep=Math.max(worstStep,Math.abs(v.y-last.y));
     worstAngle=Math.max(worstAngle,Math.abs(v.pitch-last.pitch));
    }
    last=v;
   }
   const before=dir>0?r.total+layover-.02:-layover+.02,after=stepArc(r,before,dir,.64);
   const wrapsHidden=[before,after].every(s=>[0,1,2].every(k=>!visibleSpan(r,s-dir*k*18.50)));
   return {worstGrade,worstAngle,worstStep,wrapsHidden,portalClips:4};
  });
 }
 update(0);
 return {update,audit,openRanges:i=>[[0,routes[i].cover0],[routes[i].cover1,routes[i].total]],
  serviceSeconds:services.map(s=>s.period), sampleAt:(i,x,z)=>{const a=routes[i],s=a.closest(x,z);return {...a.at(s),arcM:s};},paths:maps.map(x=>[x.openNorth,x.openSouth]),data:maps,
  stat:()=>({railStreaming:railStat729(),trackPairs:2,exposedMeters:Math.round(length),coveredFuturaMeters:Math.round(routes[0].cover1-routes[0].cover0),
   gaugeMM:gauge*1000,trains:fleet.map(f=>({direction:f.dir,arcM:f.pos,speedMS:f.speed,dwellSeconds:f.dwell,stopArcM:f.stopArc,visible:f.cars.filter(c=>c.visible).length,position:f.cars[0].position.toArray()}))})};
})();
