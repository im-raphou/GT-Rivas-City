/* Tramos segregados del eje OSM corroborados con documentos municipales.
   Anchura y acabado de representación aproximados. Sin cruces nuevos. */
function makeCycleway(name, anchors, bounds, rangeX, width=2.1) {
 const axis=D.r.find(([q,w,c])=>c==='cycleway'&&q[0][0]===anchors[0]&&q[1]?.[0]===anchors[1])?.[0];
 if(!axis)return {metres:0,samples:[],triangles:0};
 const [lo,hi,near,far]=bounds;
 const half=width*.5;
 const types=new Set(['motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','tertiary_link','motorway_link','primary_link','secondary_link']);
 const roads=D.r.filter(([q,w,c])=>types.has(c)&&q.some(([x,z])=>x>lo-120&&x<hi+120&&z>near-150&&z<far+150));
 const buildings=D.b.map(b=>b[0]).filter(q=>q.some(([x,z])=>x>lo-25&&x<hi+25&&z>near-25&&z<far+25));
// Deterministic segment cache: no temporary sliced/closed paths per sample.
const segments549=(q,closed,r)=>{
 const o=[];for(let i=1;i<q.length+(closed?1:0);i++){
  const [a,d]=q[i-1],[b,c]=q[i%q.length],u=b-a,v=c-d;
  o.push([a,d,u,v,u*u+v*v||1,Math.min(a,b)-r-1e-8,Math.min(d,c)-r-1e-8,Math.max(a,b)+r+1e-8,Math.max(d,c)+r+1e-8]);
 }return {segments:o,r2:r*r};
};
const roadSeg549=roads.map(([q,w])=>segments549(q,false,w*.5+.35));
const buildingSeg549=buildings.map(q=>segments549(q,true,.12));
const hits549=(x,z,{segments,r2})=>{
 for(const [a,d,u,v,len,l,t0,r,b] of segments){
  if(x<l||x>r||z<t0||z>b)continue;
  const t=clampN(((x-a)*u+(z-d)*v)/len,0,1);
  if((x-a-u*t)**2+(z-d-v*t)**2<r2)return true;
 }return false;
};
 // Conservative broad phase: retain the exact existing geometric predicates.
 const roadGrid595=surveyGrid(24),buildingGrid595=surveyGrid(24);
 for(const row of roadSeg549)for(const e of row.segments)roadGrid595.add([e[5],e[6],e[7],e[8]],{e,r2:row.r2});
 for(let i=0;i<buildings.length;i++){const q=buildings[i],B=surveyBounds(q),margin=.12000001;buildingGrid595.add([B[0]-margin,B[1]-margin,B[2]+margin,B[3]+margin],i);}
 const roadHit595=(x,z)=>{for(const {e,r2} of roadGrid595.at(x,z)){const [a,d,u,v,len,l,t0,r,b]=e;if(x<l||x>r||z<t0||z>b)continue;const t=clampN(((x-a)*u+(z-d)*v)/len,0,1);if((x-a-u*t)**2+(z-d-v*t)**2<r2)return true;}return false;};
 const buildingHit595=(x,z)=>{for(const i of buildingGrid595.at(x,z))if(fundInside(x,z,buildings[i])||hits549(x,z,buildingSeg549[i]))return true;return false;};
 const ok=([x,z])=>z>=near&&z<=far&&(!rangeX||(x>=rangeX[0]&&x<=rangeX[1]))&&!curbGrid.surfaceBlocked(x,z)&&!roadHit595(x,z)&&!buildingHit595(x,z);
 const verts=[[],[]],samples=[];let metres=0,along=0;
 function draw(k,ends){
  for(const p of [ends[0],ends[1],ends[2],ends[0],ends[2],ends[3]]){
   const [x,z]=p;verts[k].push(x,heightAt(x,z)+(k?.066:.044),z);
  }
 }
 const normals=axis.map((p,i)=>{
  function normal(a,b){const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [-z/l,x/l];}
  const a=i?normal(axis[i-1],p):normal(p,axis[i+1]),b=i<axis.length-1?normal(p,axis[i+1]):a;
  const d=Math.max(1,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/d,(a[1]+b[1])/d];
 });
 for(let i=1;i<axis.length;i++){
  const a=axis[i-1],b=axis[i],L=projected(a,b);
  if(!L)continue;
  const n=Math.ceil(L/.65),d=L/n;
  function p(t,w){const o=fundMix(a,b,t),v=fundMix(normals[i-1],normals[i],t);return [o[0]+v[0]*w,o[1]+v[1]*w];}
  for(let j=0;j<n;j++,along+=d){
   const s=j/n,e=(j+1)/n,m=(s+e)/2;
   const box=(w,z)=>[p(s,-w),p(e,-w),p(e,z),p(s,z)];
   if(![...box(half,half),p(m,0),p(m,-half),p(m,half)].every(ok))continue;
   draw(0,box(half,half));metres+=d;samples.push(p(m,0));
   if((along+d/2)%6<2.1)draw(1,box(.048,.048));
  }
 }
 for(const [k,v] of verts.entries()){
  if(!v.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:k?0xe1dfd2:0x555957,roughness:.96,side:T.DoubleSide});
  const m=new T.Mesh(g,mat);m.name=name+(k?'-cycle-line':'-cycle-asphalt');m.receiveShadow=true;scene.add(m);
 }
 return {metres:+metres.toFixed(2),samples,triangles:(verts[0].length+verts[1].length)/9};
}
const covibarCycleway = makeCycleway('covibar',[-369.17,-372.15],[-515,-355,-805,-492],null);
const almendrosCycleway = makeCycleway('almendros',[375.64,378.63],[375,614,-743,-598],[380,606]);

/* Calle Junkal (works opened Sep 2026). Only the intermediate straight;
   do not draw either end crossing until their layout is surveyed. */
const junkalCycleway=(()=>{
 const flanks=D.r.filter(([q,w,c,name])=>c==='residential'&&name==='Calle de Junkal');
 const none={metres:0,samples:[],triangles:0};
 if(flanks.length!==2)return none;
 const lerp=(a,b,t)=>a+(b-a)*t;
 function atZ(q,z){
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i];
   if(z>=Math.min(a[1],b[1])&&z<=Math.max(a[1],b[1])&&a[1]!==b[1])return lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]));
  }
 }
 function row(z){const xx=flanks.map(([q])=>atZ(q,z)).sort((a,b)=>a-b);return xx.every(Number.isFinite)?[(xx[0]+xx[1])*.5,z,xx]:null;}
 const verts=[[],[],[]],samples=[];let metres=0,triangles=0,maxRubber=0;
 function quad(k,a,b,c,d,dy){
  for(const [x,z] of [a,b,c,a,c,d])verts[k].push(x,heightAt(x,z)+dy,z);
  triangles+=2;
 }
 for(let z=-480;z< -365;z+=.5){
  const a=row(z),b=row(z+.5),c=row(z+.25);if(!a||!b||!c)continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;
  // Flanks keep their traffic paths, model width and vertical profile.
  const lx=flanks[0][1]*.5,rx=flanks[1][1]*.5;
  if((c[2][1]-c[2][0])*nx<7.5)continue;
  const P=([x,z],w)=>[x+nx*w,z+nz*w], Q=(p,w)=>[p[0]+w,p[1]];
  // Match existing carriageway color to bridge their cartographic split.
  quad(0,Q(a,a[2][0]-a[0]+(Math.min(lx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),Q(b,b[2][0]-b[0]+(Math.min(lx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),
      Q(b,b[2][1]-b[0]-(Math.min(rx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),Q(a,a[2][1]-a[0]-(Math.min(rx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),.048);
  const band=(k,w,half,h)=>quad(k,P(a,w-half),P(b,w-half),P(b,w+half),P(a,w+half),h);
  for(const w of [-1.56,-1.1,1.1,1.56])band(1,w,.037,.073);
  if(metres%5<2.1)band(1,0,.048,.073);
  if(metres%8<.45){band(2,-1.33,.12,.08);band(2,1.33,.12,.08);maxRubber++;}
  metres+=l;samples.push(c.slice(0,2));
 }
 for(const [k,v] of verts.entries()){
  if(!v.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:[0x555b64,0xdedbc9,0x444442][k],roughness:.96,side:T.DoubleSide});
  const m=new T.Mesh(g,mat);m.name=['junkal-median-asphalt','junkal-cycle-line','junkal-cycle-separators'][k];m.receiveShadow=true;scene.add(m);
 }
 return {metres:+metres.toFixed(2),samples,triangles,maxRubber};
})();

/* Avenida de Levante: two physically separated median runs either side of the
   intermediate junction. Geometry derived from the four directed OSM traces.
   Leave both roundabouts and the crossing between runs untouched. */
const levanteCycleway=(()=>{
 const none={metres:0,samples:[],triangles:0,runs:[]};
 const axes=[[[2315.71,1431.67],[2411.44,1635.72]],[[2414.45,1661.4],[2547.93,1965.37]]].map(pair=>pair.map(([x,z])=>D.r.find(([q,w,c])=>c==='cycleway'&&q[0][0]===x&&q[0][1]===z)?.[0]));
 if(axes.some(q=>!q.every(Boolean)))return none;
 const motor=new Set(['motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','tertiary_link','motorway_link','primary_link','secondary_link']);
 const roads=D.r.filter(([q,w,c])=>motor.has(c)&&q.some(([x,z])=>x>2220&&x<2660&&z>1350&&z<2050));
 const buildings=D.b.map(b=>b[0]).filter(q=>q.some(([x,z])=>x>2288&&x<2595&&z>1422&&z<1980));
 function xAt(q,z){
  for(let i=1;i<q.length;i++){const [x,v]=q[i-1],[X,V]=q[i];
   if(v!==V&&z>=Math.min(v,V)&&z<=Math.max(v,V))return x+(X-x)*(z-v)/(V-v);
  }
  return NaN;
 }
 const fast391=mobileLite&&mobileStream&&globalThis.__RIVAS_QUERY_BASELINE391__!==true,verify391=fast391&&globalThis.__RIVAS_QUERY_PROOF391__===true,grid391=new Map(),cell391=32,stats391={queries:0,candidates:0,baselineCandidates:0,checked:0,segments:0};
 if(fast391){for(const [q,w] of roads)for(let i=1;i<q.length;i++){const [u,v]=q[i-1],[X,Z]=q[i],dx=X-u,dz=Z-v,rad=w*.5+.075,margin=rad+1e-6,o={u,v,dx,dz,den:dx*dx+dz*dz||1,r2:rad**2};stats391.segments++;for(let a=Math.floor((Math.min(u,X)-margin)/cell391);a<=Math.floor((Math.max(u,X)+margin)/cell391);a++)for(let b=Math.floor((Math.min(v,Z)-margin)/cell391);b<=Math.floor((Math.max(v,Z)+margin)/cell391);b++){const k=a+':'+b;if(!grid391.has(k))grid391.set(k,[]);grid391.get(k).push(o);}}}
 function originalRoad391(x,z){return roads.some(([q,w])=>q.slice(1).some(([X,Z],i)=>{const [u,v]=q[i],dx=X-u,dz=Z-v,s=clampN(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1);return (x-u-dx*s)**2+(z-v-dz*s)**2<(w*.5+.075)**2;}));}
 function indexedRoad391(x,z){stats391.queries++;stats391.baselineCandidates+=stats391.segments;const rows=grid391.get(Math.floor(x/cell391)+':'+Math.floor(z/cell391))||[];const result=rows.some(({u,v,dx,dz,den,r2})=>{stats391.candidates++;const s=clampN(((x-u)*dx+(z-v)*dz)/den,0,1);return (x-u-dx*s)**2+(z-v-dz*s)**2<r2;});if(verify391){stats391.checked++;if(result!==originalRoad391(x,z))throw Error('Levante road query differs');}return result;}
 const buildingRows391=fast391?buildings.map(q=>{const x=q.map(p=>p[0]),z=q.map(p=>p[1]);return {q,l:Math.min(...x)-1e-6,r:Math.max(...x)+1e-6,t:Math.min(...z)-1e-6,b:Math.max(...z)+1e-6};}):[];
 function safe([x,z]){if(curbGrid.carriageway(x,z))return false;const blocked=fast391?buildingRows391.some(o=>x>=o.l&&x<=o.r&&z>=o.t&&z<=o.b&&fundInside(x,z,o.q)):buildings.some(q=>fundInside(x,z,q));if(verify391&&blocked!==buildings.some(q=>fundInside(x,z,q)))throw Error('Levante building query differs');if(blocked)return false;return !(fast391?indexedRoad391(x,z):originalRoad391(x,z));}

 // The desktop terrain triangles do not always match the height sampler.
 // Index only the neighbourhood and use the rendered terrain for this visual surface.
 const cell=8,bins=new Map();
 for(const m of scene.children){
  if(m.name!=='CORE TERRAIN'&&m.name!=='EXPANDED TERRAIN')continue;
  const g=m.geometry,v=g.attributes.position,j=g.index;g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  if(max.x<2308||min.x>2560||max.z<1428||min.z>1970)continue;
  for(let i=0;i<(j?.count??v.count);i+=3){
   const f=[i,i+1,i+2].map(k=>{const s=j?j.getX(k):k;return [v.getX(s),v.getZ(s),v.getY(s)];});
   const l=Math.min(...f.map(p=>p[0])),r=Math.max(...f.map(p=>p[0])),t=Math.min(...f.map(p=>p[1])),b=Math.max(...f.map(p=>p[1]));
   if(r<2308||l>2560||b<1428||t>1970)continue;
   for(let x=Math.floor(l/cell);x<=Math.floor(r/cell);x++)for(let z=Math.floor(t/cell);z<=Math.floor(b/cell);z++){
    const n=x+':'+z;if(!bins.has(n))bins.set(n,[]);bins.get(n).push(f);
   }
  }
 }
 function floorAt(x,z){
  const n=Math.floor(x/cell)+':'+Math.floor(z/cell);let h=-Infinity;
  for(const [a,b,c] of bins.get(n)||[]){
   const den=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(den)<1e-8)continue;
   const u=((x-a[0])*(c[1]-a[1])-(z-a[1])*(c[0]-a[0]))/den,v=((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/den;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)h=Math.max(h,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
  }
  return Number.isFinite(h)?h:heightAt(x,z);
 }
 const v=[[],[],[]],samples=[],runs=[];
 const surface=(k,points,dy)=>{for(const n of [0,1,2,0,2,3]){
  const [x,z]=points[n];v[k].push(x,floorAt(x,z)+dy[n],z);
 }};
 performance.mark("queries391-levante-start");for(const [index,[z0,z1]] of [[1437,1634],[1665,1964]].entries()){
  const [A,B]=axes[index],at=z=>[(xAt(A,z)+xAt(B,z))*.5,z],samplesLocal=[];let d=0,rejected=0;
  const widths=[1.04,.98,.92,.86,.80,.74,.68,.62,.56],row=z=>{
   const p=at(z),a=at(Math.max(z0,z-.40)),b=at(Math.min(z1,z+.40)),x=b[0]-a[0],Z=b[1]-a[1],l=Math.hypot(x,Z);
   return w=>[p[0]+Z/l*w,p[1]-x/l*w];
  };
  for(let z=z0;z<z1;z+=.50){
   const b=Math.min(z1,z+.50),q=row(z),r=row(b),m=row((z+b)/2);
   const width=f=>widths.find(w=>[f(-w),f(w),f(0)].every(safe));
   const u=width(q),v=width(r),w=width(m);if(!u||!v||!w){rejected++;continue;}
   const a0=Math.min(u,w),a1=Math.min(v,w),h0=a0-.08,h1=a1-.08;
   const l=projected(q(0),r(0));
   surface(0,[q(-h0),r(-h1),r(h1),q(h0)],[.150,.150,.150,.150]);
   surface(1,[q(-a0),r(-a1),r(-h1),q(-h0)],[.024,.024,.150,.150]);
   surface(1,[q(h0),r(h1),r(a1),q(a0)],[.150,.150,.024,.024]);
   if(d%5.8<1.92)surface(2,[q(-.044),r(-.044),r(.044),q(.044)],[.157,.157,.157,.157]);
   d+=l;samplesLocal.push(m(0));samples.push(m(0));
  }
  runs.push({metres:+d.toFixed(2),samples:samplesLocal,rejected,limits:[z0,z1]});
 }
 performance.mark("queries391-levante-end");if(mobileStream)globalThis.__RIVAS_LEVANTE391__=stats391;
 const mats=[0x575958,0xb5b0a5,0xe4ddca],names=['asphalt','kerbs','line'];
 v.forEach((a,i)=>{if(!a.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:mats[i],roughness:.96,side:T.DoubleSide}));
  mesh.name='levante-cycle-'+names[i];mesh.receiveShadow=true;scene.add(mesh);
 });
 return {metres:+runs.reduce((sum,o)=>sum+o.metres,0).toFixed(2),samples,triangles:v.reduce((s,a)=>s+a.length/9,0),runs};
})();
