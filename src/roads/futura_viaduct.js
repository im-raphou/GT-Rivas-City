/* Avenida de Aurelio Álvarez, the elevated Futura crossing (not Calle de Juan Gris).
   Axis: two OSM tagged deck ways w173026569 and w173026571. Width and access lanes modelled against the
   Ayuntamiento report of 31 Aug 2011 and Rivas al Día 103 p.34 photographs.
   Approximate IGN-based elevations; horizontal span only, not a 230 m aerial slab.
   Rail is in Futura's existing covered section HERE; never replace the station's
   roof, rails, animation or tunnel portal, and keep pedestrian and road levels separate. */
const futuraViaduct=(()=>{
 const north=[[1917.84,1563.68],[1956.15,1546.54]],
       south=[[1924.02,1576.02],[1961.21,1559.29]],
       mm=(a,b)=>a.map((v,i)=>(v+b[i])*.5), A=mm(north[0],south[0]),B=mm(north[1],south[1]),
       L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,
       wx=-dz,wz=dx;
 const start=-34.5,end=L+16.0;
 const vMin=-14.70,vMax=13.73; // includes the mapped outer pavement beyond the 25m nominal work width
 const P=(u,v)=>[A[0]+u*dx+v*wx,A[1]+u*dz+v*wz];
 const UV=(x,z)=>{const a=x-A[0],b=z-A[1];return [a*dx+b*dz,a*wx+b*wz];};
 const r=makeRoute({q:[P(start,0),A,B,P(end,0)],span:[A,B],width:vMax-vMin},'metroBridgeFutura',true);
 r.futuraDeck=true;routeById[r.id]=r;
 const profile=[[start,heightAt(...P(start,0))+.073],[-18,-18.04],[0,-16.80],[17,-15.71],[26,-15.15],[L,-14.26],[end,heightAt(...P(end,0))+.073]];
 const roof=([u,y],i)=>{
  const left=profile[Math.max(0,i-1)],right=profile[Math.min(profile.length-1,i+1)];
  return [u,y,(right[1]-left[1])/(right[0]-left[0])];
 };
 const knots=profile.map(roof);
 // Lane center interpolation is from the exact endpoints, not symmetric guesses.
 const nOff=north.map(p=>UV(...p)[1]),sOff=south.map(p=>UV(...p)[1]);
 const center=(side,u)=>{const a=side<0?nOff:sOff;return mixR(a[0],a[1],clampN(u/L,0,1));};
 const laneW=6.62,nL=u=>center(-1,u)-laneW*.5,nR=u=>center(-1,u)+laneW*.5,sL=u=>center(1,u)-laneW*.5,sR=u=>center(1,u)+laneW*.5;
 const bikeEdge=11.28;
 // Present mapped public access near the original 25m intervention.
 const paths=[
  [[1916.30,1557.82],[1948.04,1542.60]], // north sidewalk w1081001147
  [[1925.61,1579.32],[1961.68,1563.53]], // south sidewalk w1324336989
  [[1925.97,1581.29],[1962.64,1565.01]]  // green two-way cycleway w1120408844
 ];
 const pathOffsets=paths.map(q=>q.map(p=>UV(...p)));
 const lanePath=(i,u)=>{const [a,b]=pathOffsets[i];return mixR(a[1],b[1],clampN((u-a[0])/(b[0]-a[0]),0,1));};
 const northEdge=u=>lanePath(0,u)-.94;
 function h0(u){
  const u2=clampN(u,start,end);
  let i=1;while(i+1<knots.length&&knots[i][0]<u2)i++;
  const [a,y,m]=knots[i-1],[b,z,n]=knots[i],len=b-a,f=(u2-a)/len,f2=f*f,f3=f2*f;
  return (2*f3-3*f2+1)*y+(f3-2*f2+f)*m*len+(-2*f3+3*f2)*z+(f3-f2)*n*len;
 }
 const raised=(u,v)=>v<nL(u)||v> sR(u)||v>nR(u)&&v<sL(u);
 function height(u,v){
  const y=h0(u)-(Math.abs(v)*.0077),k=smoothN(Math.min(u-start,end-u)/7);
  const xz=P(u,v),ground=heightAt(...xz)+.073;
  const approach=u<0||u>L;
  const surface=approach?Math.max(y,ground):y;
  return mixR(ground,surface,k)+(raised(u,v)?.145*k:0);
 }
 // The mesh keeps its anti-flicker clearance. Physical navigation instead
 // meets the exact adjoining ground height, fading only that offset at each end.
 function travelHeight(u,v){
  const [x,z]=P(u,v),edgeOffset=.073-curbGrid.rise(x,z);
  const tie=1-smoothN(Math.min(u-start,end-u)/7);
  return height(u,v)-edgeOffset*tie;
 }
 function at(route,d,side=0){const u=clampN(d+start,start,end),[x,z]=P(u,side);return {x,z,dx,dz,y:travelHeight(u,side),side,covered:false};}
 function entry(x,z,layer,currentY,radius,from){
  const own=layer===r.id;
  if(!own&&layer!=='ground')return null;
  if(x<1870||x>2030||z<1510||z>1620)return null;
  const [u,v]=UV(x,z), outside=u<start-.08||u>end+.08;
  if(own&&outside){
   const y=heightAt(x,z)+(typeof curbGrid==='undefined'?0:curbGrid.rise(x,z));
   return Math.abs(y-currentY)<1.07?{layer:'ground',y,hit:null}:null;
  }
  if(outside||v<northEdge(u)+radius+.08||v>vMax-radius-.08)return null;
  if(radius>=.55&&!((v>nL(u)+radius+.035&&v<nR(u)-radius-.035)||(v>sL(u)+radius+.035&&v<sR(u)-radius-.035)))return null;
  const y=travelHeight(clampN(u,start,end),v),onEnd=(u<=start+9.5||u>=end-9.5);
  // Only from either end. A player already below mid-span cannot snap to the roadway.
  if(!own&&(!onEnd||Math.abs(y-currentY)>1.00))return null;
  return {layer:r.id,y,hit:{s:u-start,side:v,r,dist:Math.abs(v)}};
 }
 function omit(q){
  if(q.length!==2)return false;
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.15;
  return [north,south,...paths].some(([a,b])=>(near(q[0],a)&&near(q[1],b))||(near(q[1],a)&&near(q[0],b)));
 }
 const g={};const quad=(k,a,b,c,d)=>(g[k]??=[]).push(...a,...b,...c,...a,...c,...d);
 const xyz=(u,v,y=0)=>{const [x,z]=P(u,v);return [x,height(u,v)+y,z];};
 const datum=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};
 const fn=x=>typeof x==='function'?x:()=>x;
 function strip(k,a,b,x0,x1,y=0){
  const v=fn(x0),w=fn(x1);quad(k,xyz(a,v(a),y),xyz(b,v(b),y),xyz(b,w(b),y),xyz(a,w(a),y));
 }
 function curb(k,a,b,x){
  const v=fn(x),p=v(a),q=v(b),m=.060,kR=p<0?-1:1;
  quad(k,xyz(a,p+.01*kR,.046),xyz(b,q+.01*kR,.046),xyz(b,q-.013*kR,-.085),xyz(a,p-.013*kR,-.085));
  strip(k,a,b,u=>v(u)-m,u=>v(u)+m,.085);
 }
 const N=Math.ceil((end-start)/.84);
 for(let i=0;i<N;i++){
  const a=mixR(start,end,i/N),b=mixR(start,end,(i+1)/N),m=(a+b)/2;
  for(const [x0,x1] of [[nL,nR],[sL,sR]])strip('road',a,b,x0,x1,.026);
  strip('green',a,b,nR,sL,.03);
  strip('grey',a,b,northEdge,nL,.034);
  strip('grey',a,b,sR,bikeEdge,.034);
  strip('bike',a,b,bikeEdge,vMax,.032);
  const mask=smoothN(Math.min(m-start,end-m)/3);
  if(mask>.25){
   for(const c of [nL,nR,sL,sR])curb('coping',a,b,c);
   strip('paint',a,b,u=>nL(u)+.13,u=>nL(u)+.215,.053);
   strip('paint',a,b,u=>sR(u)-.205,u=>sR(u)-.12,.053);
   if((m-start)%6.4<3.12)for(const k of [-1,1])strip('paint',a,b,u=>center(k,u)-.060,u=>center(k,u)+.060,.057);
   if((m-start)%4.8<2.1)strip('paint',a,b,(bikeEdge+vMax)*.5-.034,(bikeEdge+vMax)*.5+.034,.055);
  }
  if(a<0||b>L)continue;
  for(const side of [northEdge,()=>vMax]){
   const x=side(a),z=side(b);
   quad('face',xyz(a,x,-.74),xyz(b,z,-.74),xyz(b,z,.10),xyz(a,x,.10));
   quad('face',xyz(a,x-.08,-.66),xyz(b,z-.08,-.66),xyz(b,z-.08,-.43),xyz(a,x-.08,-.43));
  }
  quad('underside',xyz(a,northEdge(a),-.745),xyz(b,northEdge(b),-.745),xyz(b,vMax,-.745),xyz(a,vMax,-.745));
 }
 // Long and low railings, with one support per abutment rather than invented track piers.
 function beam(k,a,b,r=.04,d=.04){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p),len=dir.length();
  if(len<.007)return;
  inst.push([k,p.clone().lerp(q,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),new T.Vector3(r,len,d)]);
 }
 const inst=[];
 for(const side of [u=>northEdge(u)+.14,()=>vMax-.12]){
  for(let u=-8;u<L+5;u+=2.46)beam('rail',xyz(u,side(u),.15),xyz(u,side(u),1.14),.068,.064);
  for(const h of [.46,.73,1.11])for(let u=-8;u<L+5;u+=2.46){const b=Math.min(L+5,u+2.46);beam('rail',xyz(u,side(u),h),xyz(b,side(b),h),h===1.11?.060:.042,.046);}
 }
 // The concrete ends are set back onto existing banks instead of blocking the rail trench.
 for(const u of [1.26,L-1.10]){
  const lo=heightAt(...P(u,0))-.23;
  quad('face',datum(u,northEdge(u)+.15,lo),datum(u,vMax-.15,lo),xyz(u,vMax-.15,-.68),xyz(u,northEdge(u)+.15,-.68));
 }
 // Paired simple municipality luminaires and low vegetation, deliberately not tall trees.
 for(const u of [-25.5,2.4,29.3,52.7]){
  const x=(nR(u)+sL(u))*.5;
  beam('lamp',xyz(u,x,.15),xyz(u,x,7.50),.119,.129);
  for(const side of [-1,1]){
   beam('lamp',xyz(u,x,7.45),xyz(u,x+side*1.55,7.65),.058,.064);
   beam('lamp',xyz(u,x+side*1.53,7.65),xyz(u,x+side*2.00,7.65),.114,.315);
  }
 }
 for(let u=-26;u<L+8;u+=1.88){
  const x=.84*Math.sin(u*2.417),w=.22+.12*Math.sin(u*3.4)**2;
  beam('shrub',xyz(u,x,.08),xyz(u,x+.05,.26+.19*Math.cos(u*2.31)**2),w,w*1.28);
 }
 // White compact bike direction arrows and recognizable side-on bicycle glyphs.
 function paintLine(u,v,x,y,w=.066){
  const L=Math.hypot(x-u,y-v),nx=-(y-v)/L*w,nz=(x-u)/L*w;
  quad('paint',xyz(u+nx,v+nz,.067),xyz(x+nx,y+nz,.067),xyz(x-nx,y-nz,.067),xyz(u-nx,v-nz,.067));
 }
 for(const s of [-25,5,28,47])for(const side of [-1,1]){
  const v=(bikeEdge+vMax)*.5+side*.52,dir=side;
  paintLine(s,v,s+dir*.84,v,.05);
  paintLine(s+dir*.53,v-.137,s+dir*.88,v,.044);paintLine(s+dir*.53,v+.137,s+dir*.88,v,.044);
  const c=s-dir*1.36;
  for(const u of [-.26,.26])for(let i=0;i<14;i++){
   const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;paintLine(c+u+.165*Math.cos(a),v+.112*Math.sin(a),c+u+.165*Math.cos(b),v+.112*Math.sin(b),.020);
  }
  paintLine(c-.26,v,c-.08,v-.13,.027);paintLine(c-.08,v-.13,c+.07,v+.008,.026);
  paintLine(c+.07,v+.008,c-.26,v,.026);paintLine(c+.07,v+.008,c+.24,v-.115,.026);
  paintLine(c+.24,v-.115,c+.271,v,.026);paintLine(c+.20,v-.13,c+.31,v-.13,.024);
 }
 const colors={road:urbanAsphaltColor,green:0x677852,grey:0xbab9ad,bike:0x517644,coping:0xc2bdb1,paint:0xe4e5d7,face:0x858780,underside:0x6a6d66,rail:0x76877c,lamp:0x848e88,shrub:0x597447};
 const paver=new T.MeshStandardMaterial({color:colors.grey,roughness:.92,side:T.DoubleSide});
 paver.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 FV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nFV=vec2(dot(position.xz,vec2(.9124,-.4093)),dot(position.xz,vec2(.4093,.9124)));');
  s.fragmentShader='varying vec2 FV;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 p=FV/vec2(.265,.185); p.x+=.5*mod(floor(p.y),2.); vec2 db=abs(fract(p)-.5); diffuseColor.rgb*=1.-(1.-smoothstep(.10,.55,max(length(dFdx(p)),length(dFdy(p)))))*.24*smoothstep(.419,.492,max(db.x,db.y));');
 };
 paver.customProgramCacheKey=()=> 'futura-pavers';
 const deckAsphalt=new T.MeshStandardMaterial({color:colors.road,roughness:.94,side:T.DoubleSide});
 deckAsphalt.onBeforeCompile=makeRoadFinish('asphalt');
 deckAsphalt.customProgramCacheKey=()=> 'rivas-deck-shared-asphalt';
 for(const [key,arr] of Object.entries(g)){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(arr,3));geom.computeVertexNormals();
  const o=new T.Mesh(geom,key==='grey'?paver:key==='road'?deckAsphalt:new T.MeshStandardMaterial({color:colors[key],roughness:.94,side:T.DoubleSide}));
  o.name='Aurelio Álvarez: '+key;o.castShadow=key==='face'||key==='underside';o.receiveShadow=true;scene.add(o);
 }
 for(const key of ['rail','lamp','shrub']){
  const rows=inst.filter(r=>r[0]===key),mat0=new T.MeshStandardMaterial({color:colors[key],roughness:.89}),og=key==='shrub'?new T.IcosahedronGeometry(.70,1):new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(og,mat0,rows.length),matrix=new T.Matrix4();
  rows.forEach(([,p,q,s],i)=>mesh.setMatrixAt(i,matrix.compose(p,q,s)));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 }
 function audit(){
  const examples=[],planes=[...[-1,1].map(side=>({key:'two car lanes '+side,n:2,a:side,radius:.69})),{key:'north walkway',path:0,radius:.32},{key:'south walkway',path:1,radius:.32},{key:'two-way cycle path',path:2,radius:.32}];
  for(const sample of planes)for(let k=0;k<(sample.n||1);k++){
   const y0=[],checks=[];
   for(const u of [start+.5,start+8,0,8,17,26,L-2,L+8,end-1]){
    const v=sample.a?center(sample.a,u)+(k===0?-1.56:1.56):lanePath(sample.path,u);
    const [x,z]=P(u,v),y=travelHeight(u,v),s=navigation(x,z,r.id,y,sample.radius,P(u-.2,v));
    checks.push(!!s&&s.layer===r.id&&Math.abs(s.y-y)<.02);y0.push(y);
   }
   examples.push({name:sample.key+(sample.n?':'+k:''),checks,y0});
  }
  const lower=[];
  for(const u of [9,15,20,24,28])for(const v of [-10.2,0,10.2]){
   const [x,z]=P(u,v),y=heightAt(x,z),answer=navigation(x,z,'ground',y,.32,P(u-.25,v));
   lower.push({u,v,level:answer?.layer||null,switched:answer?.layer===r.id,gap:height(u,v)-y});
  }
  return {examples,lower,span:L,widthAtCentre:vMax-northEdge(L/2),north,south,paths};
 }
 return {id:r.id,r,at,entry,omit,audit,point:P,level:height,visit:P(-21,9),look:P(18,3)};
})();
