/* Reconstruct confirmed roundabouts from complete centerline loops, or core survey arcs.
   Any open or non-round street remains unchanged. The handmade Espiral is excluded.
*/
const courtIsland202Data=[{"name":"alicante","center":[1071.4318,-2002.5339],"sourceCenter":[1068.6378,-2007.6813],"offset":5.857,"radius":17.767,"tone":"green","crowns":[[1070.6326,-2008.1943,4.1],[1077.6469,-2004.7336,4.1]]},{"name":"barcelona","center":[1176.725,-2051.189],"sourceCenter":[1176.7461,-2053.4062],"offset":2.217,"radius":18.66,"tone":"green","crowns":[[1169.7472,-2054.364,4.2],[1176.7801,-2047.8998,4.4]]},{"name":"santander_n","center":[815.2927,-1815.733],"sourceCenter":[811.0988,-1813.3514],"offset":4.823,"radius":19.563,"tone":"dry","crowns":[[805.5798,-1817.322,3.8],[818.6126,-1809.8938,3.5]]},{"name":"coruna_n","center":[712.5757,-1755.2675],"sourceCenter":[711.0439,-1757.6644],"offset":2.845,"radius":18.248,"tone":"mixed","crowns":[[710.0543,-1756.1564,4.0],[717.568,-1752.6988,3.8]]},{"name":"coruna_s","center":[791.7787,-1627.2523],"sourceCenter":[788.2676,-1627.9862],"offset":3.587,"radius":19.421,"tone":"mixed","crowns":[[787.7434,-1631.9878,4.4],[794.2613,-1628.0234,4.3]]},{"name":"santander_s","center":[893.4477,-1688.6423],"sourceCenter":[884.8045,-1687.1557],"offset":8.77,"radius":19.713,"tone":"mixed","crowns":[[882.7849,-1690.6474,4.7],[890.2987,-1687.1898,4.5]]},{"name":"sanse","center":[1034.7182,-1761.7996],"sourceCenter":[1032.6731,-1765.1659],"offset":3.939,"radius":18.413,"tone":"dry","crowns":[[1030.151,-1769.155,3.9],[1035.2169,-1757.6726,3.9]]},{"name":"almendros","center":[1376.353,-2067.9723],"sourceCenter":[1377.4246,-2072.6727],"offset":4.821,"radius":19.351,"tone":"mixed","crowns":[[1372.9046,-2076.6495,4.2],[1381.9446,-2068.6959,3.4]]},{"name":"picos","center":[1833.2047,-2127.527],"sourceCenter":[1829.1298,-2127.5371],"offset":4.075,"radius":18.931,"tone":"mixed","crowns":[[1824.616,-2130.5128,3.9],[1831.6488,-2124.0485,4.1]]}];
/* Exact non-indexed roundabout geometry is split into geographical tiles.
 * Source collision islands, network, landscaping and audit calculations stay. */
const roundBake386=mobileLite&&mobileStream&&globalThis.__RIVAS_ROUND_MANIFEST__?.schema==='ROUND386'&&globalThis.__RIVAS_QA!==true;
class RoundCount386{constructor(){this.length=0;}push(...v){this.length+=v.length;return this.length;}}
const roundBuffer386=()=>roundBake386?new RoundCount386():[];
const roundStream386=(()=>{
 if(!roundBake386)return {register:()=>{},finish:()=>{},detach:()=>{},update:()=>0,stats:()=>({enabled:false})};
 const manifest=globalThis.__RIVAS_ROUND_MANIFEST__,sources=new Map(manifest.sourceRows.map(r=>[r.source,r])),rows=new Map(manifest.rows.map(r=>[r.id,r])),tiles=manifest.tiles,guards=new Map(),materials=new Map(),live=new Map(),loading=new Map(),failed=new Map();let wanted=new Map(),queue=[],cx=NaN,cz=NaN,radiusStamp=-1,serial=0;
 function setBounds(g,r){g.boundingBox=new T.Box3(new T.Vector3(...r.bounds.slice(0,3)),new T.Vector3(...r.bounds.slice(3,6)));g.boundingSphere=new T.Sphere(new T.Vector3(...r.sphere.slice(0,3)),r.sphere[3]);}
 function register(id,count,mat){const r=sources.get(id),p=r?.material;if(!r||guards.has(id)||r.attributes.some(a=>a.count!==count)||!p||mat.color.getHex()!==p.color||mat.roughness!==p.roughness||mat.metalness!==p.metalness||mat.side!==p.side||mat.customProgramCacheKey()!==p.program||mat.polygonOffset!==p.polygonOffset||mat.polygonOffsetFactor!==p.polygonOffsetFactor||mat.polygonOffsetUnits!==p.polygonOffsetUnits)throw Error('Roundabout source mismatch '+id);const g=new T.BufferGeometry();
  for(const a of r.attributes){const v=new T.BufferAttribute(new Float32Array(0),a.size,a.normalized);v.count=a.count;Object.defineProperty(v,'array',{get(){throw Error('Roundabout unexpected boot read '+id+' '+a.name);}});g.setAttribute(a.name,v);}setBounds(g,r);g.computeBoundingBox=()=>g.boundingBox;g.computeBoundingSphere=()=>g.boundingSphere;
  const m=new T.Mesh(g,mat);m.name=r.name;m.castShadow=r.cast;m.receiveShadow=r.receive;m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;guards.set(id,m);materials.set(id,mat);scene.add(m);
 }
 function finish(){if(guards.size!==sources.size)throw Error('Roundabout source count mismatch');}
 function detach(){finish();for(const [id,m]of guards){if(!scene.children.includes(m))throw Error('Roundabout source placeholder changed '+id);scene.remove(m);m.geometry=null;}}
 const digest=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).map(v=>v.toString(16).padStart(2,'0')).join('');
 async function load(tile){const ctrl=new AbortController();loading.set(tile.key,ctrl);try{await sectorGate365.run(2,ctrl.signal,async()=>{if(!/^round386-\d+-[a-f0-9]{12}\.bin$/.test(tile.filename)||tile.raw>10*1024*1024)throw Error('Roundabout tile invalid');const response=await fetch(new URL('assets/roundabouts/'+tile.filename,document.baseURI),{credentials:'same-origin',signal:ctrl.signal});if(!response.ok)throw Error('Roundabout HTTP '+response.status);const packed=await response.arrayBuffer();if(packed.byteLength!==tile.bytes)throw Error('Roundabout compressed length mismatch');const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(raw.byteLength!==tile.raw||await digest(raw)!==tile.sha)throw Error('Roundabout raw integrity failed');if(ctrl.signal.aborted||!wanted.has(tile.key))return;
  const built=[];try{for(const id of tile.ids){const r=rows.get(id),source=sources.get(r?.source);if(!r||!source||r.tile!==tile.key||!materials.has(r.source)||r.offset%4||r.offset+r.raw>raw.byteLength||r.count%3||r.raw!==r.count*24)throw Error('Roundabout row invalid '+id);const g=new T.BufferGeometry();for(let i=0;i<source.attributes.length;i++){const a=source.attributes[i],b=r.buffers[i];if(a.type!=='Float32Array'||b.offset%4||b.bytes!==r.count*a.size*4||b.offset+b.bytes>r.raw)throw Error('Roundabout attribute invalid '+id);g.setAttribute(a.name,new T.BufferAttribute(new Float32Array(raw,r.offset+b.offset,b.bytes/4),a.size,a.normalized));}setBounds(g,r);const m=new T.Mesh(g,materials.get(r.source));m.name=source.name;m.castShadow=source.cast;m.receiveShadow=source.receive;m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;built.push(m);}}catch(e){for(const m of built)m.geometry.dispose();throw e;}for(const m of built)scene.add(m);live.set(tile.key,{tile,built});serial++;
 });}catch(e){if(!ctrl.signal.aborted){failed.set(tile.key,String(e));console.warn('Rotondas móvil '+tile.key+': '+e);}}finally{if(loading.get(tile.key)===ctrl)loading.delete(tile.key);pump();}}
 function pump(){while(loading.size<2&&queue.length){const t=queue.shift();if(wanted.has(t.key)&&!live.has(t.key)&&!loading.has(t.key)&&!failed.has(t.key))void load(t);}}
 const budget=16*1024*1024,step=mobileEconomy403?60:120,near=475,far=800;const distance=(r,x,z)=>{const a=r.bounds;return Math.hypot(Math.max(a[0]-x,0,x-a[3]),Math.max(a[2]-z,0,z-a[5]));};
 function update(x,z){const a=Math.floor(x/step),b=Math.floor(z/step);if(a!==cx||b!==cz||radiusStamp!==bootRadiusStamp383){cx=a;cz=b;radiusStamp=bootRadiusStamp383;const list=sectorSelection586(tiles,x,z,live,near,far,1);let used=0;wanted=new Map();for(const {r}of list){if(used+r.raw>budget&&wanted.size)continue;wanted.set(r.key,r);used+=r.raw;}for(const [key,q]of live)if(!wanted.has(key)){for(const m of q.built){scene.remove(m);m.geometry.dispose();}live.delete(key);serial++;}for(const [key,c]of loading)if(!wanted.has(key)){c.abort();loading.delete(key);}queue=list.filter(({r})=>wanted.has(r.key)&&!live.has(r.key)&&!loading.has(r.key)&&!failed.has(r.key)).map(({r})=>r);pump();}return serial;}
 return {register,finish,detach,update,stats:()=>({enabled:true,sourceMeshes:sources.size,tiles:tiles.length,meshes:[...live.values()].reduce((s,q)=>s+q.built.length,0),sector:[cx,cz],loaded:live.size,loading:loading.size,pending:queue.length,failures:failed.size,bytes:[...live.values()].reduce((s,q)=>s+q.tile.raw,0),budget})};
})();

const cityRoundabouts=(()=>{
 const rounds=[],seen=[],key=p=>p[0].toFixed(2)+','+p[1].toFixed(2),drivable=new Set(['secondary','tertiary','residential','unclassified','primary']);
 const center=q=>q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]);
 function add(q,w,n){
  if(q.length<8||Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])>.10)return;
  q=q.slice(0,-1);
  const c=center(q),rx=q.map(p=>projected(c,p)),r=rx.reduce((a,k)=>a+k/q.length,0);
  if(min(rx)<3||r>55||max(rx)-min(rx)>Math.max(4,r*.39)||seen.some(p=>projected(p,c)<r*.55)||projected(c,[-210,42])<65)return;
  if(c[0]<left+r||c[0]>right-r||c[1]<top+r||c[1]>bottom-r)return;
  if(projected(c,[22,106])<9||projected(c,[18.60,-202.10])<12)return; // existing fountain and Fundición hand-model
  if(projected(c,[146.7,-64.9])<14)return; // Protected Rivas Centro east ramp and its two portal lanes.
  seen.push(c);rounds.push({q,c,r,w,n:Math.max(1,Math.min(3,n||Math.round(w/4)))});
 }
 const min=a=>Math.min(...a),max=a=>Math.max(...a);
 const arcs=(D.coreRoadSurvey?.roads||[]).filter(a=>a[6]).map(a=>[a[0],a[1],a[4]]);
 let live=arcs.map((a,i)=>i);
 while(live.length){
  let j=live.shift(),[q,w,n]=arcs[j];q=[...q];
  for(let k=0;k<14&&key(q[0])!==key(q.at(-1));k++){
   const where=live.findIndex(i=>key(arcs[i][0][0])===key(q.at(-1))||key(arcs[i][0].at(-1))===key(q.at(-1)));
   if(where<0)break;
   const [r,ww,nn]=arcs[live.splice(where,1)[0]];w=Math.max(w,ww);n=Math.max(n,nn||1);
   q.push(...(key(r[0])===key(q.at(-1))?r:r.slice().reverse()).slice(1));
  }add(q,w,n);
 }
 for(const [q,w,c] of D.r)if(drivable.has(c))add(q,w,1);
 const lanes=roundBuffer386(),curbs=roundBuffer386(),coping=roundBuffer386(),median=roundBuffer386(),green=roundBuffer386(),gravel=roundBuffer386(),red=roundBuffer386(),paint=roundBuffer386(),shrubs=[],northSoil=roundBuffer386(),northPlant=roundBuffer386(),northStone=roundBuffer386(),courtSoil=[],courtPlant=[],courtAudit=[],courtTrees=[];
 // Inferred visually from the included PNOA orthophoto, not a planting survey.
 const planted=[[146.7,-64.9],[86.1,-1133.6],[221.3,-968.8],[-210,-912.7],[379.3,-889.7],[1103.6,1769],[2182.9,470.7]];
 const paverRed=[[1414.2,2239.3]], stone=[[1018.1,1769.6]];
 const matches=(a,p)=>a.some(q=>projected(p,q)<4);

 const near=inMap();
 function inMap(){
  const m=new Map(),l=50;
  for(const [q,w,c] of D.r){if(!drivable.has(c))continue;
   for(const p of [q[0],q.at(-1)]){
    const idx=Math.floor(p[0]/l)+':'+Math.floor(p[1]/l),a=m.get(idx)||[];
    a.push({p,w});m.set(idx,a);
   }
  }
  return (x,z)=>{
   const a=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)a.push(...(m.get((Math.floor(x/l)+i)+':'+(Math.floor(z/l)+j))||[]));return a;
  };
 }
 function surf(p,y=.0){return [p[0],heightAt(...p)+y,p[1]];}
 for(const r of rounds){
  const cycle=r.q.flatMap((p,i)=>{
   const q=r.q[(i+1)%r.q.length],n=Math.max(1,Math.ceil(projected(p,q)/1.20));
   return Array.from({length:n},(_,j)=>fundMix(p,q,j/n));
  }),qd=cycle.concat([cycle[0]]),line=surfaceRoute(qd);
  const isSmall=r.r<8.5,half=r.w*.5;
  const inner=cycle.map(p=>{const d=projected(r.c,p);return fundMix(r.c,p,Math.max(.15,(d-half+.18)/d));});
  const outer=cycle.map(p=>{const d=projected(r.c,p);return fundMix(r.c,p,Math.max(.15,(d+half)/d));});
  const lift=isSmall?.096:.205, isGreen=matches(planted,r.c);
  const isCovibarNorth=projected(r.c,[111.181,-2103.032])<3;
  const court=courtIsland202Data.find(o=>projected(o.center,r.c)<.10&&Math.abs(o.radius-r.r)<.05);
  const oldSoil=courtSoil.length,oldPlant=courtPlant.length;

  const fill=isGreen?green:matches(paverRed,r.c)?red:matches(stone,r.c)?gravel:median;
  const lip=p=>fundMix(p,r.c,Math.min(.13,.25/projected(p,r.c)));

  const centerH=surf(r.c,lift);
  const radialSteps=Math.max(2,Math.ceil(r.w/1.5));
  const insideSteps=Math.max(2,Math.ceil(Math.max(0,r.r-half)/1.55));
  for(let i=0;i<cycle.length;i++){
   const j=(i+1)%cycle.length,ra=inner[i],rb=inner[j];
   for(let k=0;k<radialSteps;k++){
    const t=k/radialSteps,u=(k+1)/radialSteps;
    quadTo(lanes,surf(fundMix(ra,outer[i],t),.046),surf(fundMix(rb,outer[j],t),.046),
      surf(fundMix(rb,outer[j],u),.046),surf(fundMix(ra,outer[i],u),.046));
   }
   const la=lip(ra),lb=lip(rb),Ya=surf(ra,lift+.018),Yb=surf(rb,lift+.018),ya=surf(ra,.045),yb=surf(rb,.045);
   quadTo(curbs,ya,yb,Yb,Ya);
   quadTo(coping,Ya,Yb,surf(lb,lift+.018),surf(la,lift+.018));
   const pin=(p,t)=>surf(fundMix(r.c,p,t),lift);
   const section=k=>court?(court.tone==='dry'||k/insideSteps>.70?courtSoil:courtPlant):!isCovibarNorth?fill:k/insideSteps<.23?northStone:k/insideSteps<.58?northPlant:northSoil;
   section(0).push(...centerH,...pin(lb,1/insideSteps),...pin(la,1/insideSteps));
   for(let k=1;k<insideSteps;k++){
    const t=k/insideSteps,u=(k+1)/insideSteps;
    quadTo(section(k),pin(lb,t),pin(la,t),pin(la,u),pin(lb,u));
   }
  }
  if(court){
   const parts=[courtSoil.slice(oldSoil),courtPlant.slice(oldPlant)],ring=inner.map(lip),trees=[];
   const at=p=>{
    const [x,z]=p;let h=-Infinity;
    for(const a of parts)for(let i=0;i<a.length;i+=9){
     const u=[a[i],a[i+2]],v=[a[i+3],a[i+5]],w=[a[i+6],a[i+8]];
     const dx=v[0]-u[0],dz=v[1]-u[1],ex=w[0]-u[0],ez=w[1]-u[1],D=dx*ez-dz*ex;
     if(Math.abs(D)<1e-10)continue;
     const b=((x-u[0])*ez-(z-u[1])*ex)/D,c=(dx*(z-u[1])-dz*(x-u[0]))/D;
     if(b>=-1e-6&&c>=-1e-6&&b+c<=1+1e-6)h=Math.max(h,a[i+1]+b*(a[i+4]-a[i+1])+c*(a[i+7]-a[i+1]));
    }return h;
   };
   const boundary=p=>Math.min(...ring.map((a,i)=>{const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);}));
   for(const [x,z,r0] of court.crowns){
    const p=[x,z],edge=boundary(p),y=at(p),r=Math.min(r0,edge-.5);
    if(!fundInside(x,z,ring)||!Number.isFinite(y)||r<1.6||D.t.some(t=>projected(t,p)<2.8)||trees.some(t=>projected(t.p,p)<2.8))continue;
    const h=r*1.52+1.55,tree={p,r,h,y,name:court.name};trees.push(tree);courtTrees.push(tree);
   }
   courtAudit.push({name:court.name,center:r.c,inner,ring,trees,lift,parts});
  }
  const crossings=near(...r.c).filter(o=>Math.abs(projected(o.p,r.c)-r.r)<2.7&&o.w>=5).map(o=>o.p);
  for(let s=0;s<line.total;s+=.53){
   const t=Math.min(line.total,s+.53),p=line.sample((s+t)*.5);
   if(crossings.some(v=>projected(v,p)<3.15))continue;
   if(r.n>1&&s%8.5<3.6)quadTo(paint,surf(line.sample(s,-.077),.067),surf(line.sample(t,-.077),.067),surf(line.sample(t,.077),.067),surf(line.sample(s,.077),.067));
   if(s%6<3.9)for(const e of [-half+.29,half-.29]){
    // Avoid painting the outbound lip where an approach joins.
    const a=surf(line.sample(s,e-.055),.067),b=surf(line.sample(t,e-.055),.067),c=surf(line.sample(t,e+.055),.067),d=surf(line.sample(s,e+.055),.067);
    quadTo(paint,a,b,c,d);
   }
  }
  if(isCovibarNorth)shrubs.push([r.c,1.15,.85,.58]);
  if(isGreen&&!isSmall){
   const seed=(i,t)=>.5+.5*Math.sin(i*12.193+t*21.841+r.c[0]*2.83+r.c[1]*9.56);
   const count=Math.floor(r.r/2)+3;
   for(let i=0;i<count;i++){
    const a=6.283*i/count+r.c[0],rr=(r.r-half-1.6)*(.35+seed(i,1)*.52),p=[r.c[0]+rr*Math.cos(a),r.c[1]+rr*Math.sin(a)];
    shrubs.push([p,.36+seed(i,0)*.62,.35+seed(i,2)*.42,seed(i,3)]);
   }
  }
  if(!isSmall){
   // The raised island is physical for cars.
   blocks.push({q:inner,l:min(inner.map(a=>a[0])),r:max(inner.map(a=>a[0])),t:min(inner.map(a=>a[1])),b:max(inner.map(a=>a[1])),kind:'roundIsland',mountableHeight:isGreen?0:lift});
  }
 }
 function fabric(color,kind){
  const m=mat(color).clone(), paving=kind==='paving';
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 loopPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloopPos=position.xz;');
   shader.fragmentShader='varying vec2 loopPos; float loopHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    float noiseAA=1.-smoothstep(.2,.8,max(length(dFdx(loopPos))*16.,length(dFdy(loopPos))*16.));
    float fleck=mix(loopHash(floor(loopPos*26.)),loopHash(floor(loopPos*115.)),.33)-.5;
    diffuseColor.rgb*=1.+noiseAA*fleck*${paving?'.17':'.35'};
    ${paving?'vec2 tile=loopPos/vec2(.65,.46);tile.x+=mod(floor(tile.y),2.)*.5;vec2 e=abs(fract(tile)-.5);float grout=smoothstep(.444,.49,max(e.x,e.y))*(1.-smoothstep(.18,.60,max(length(dFdx(tile)),length(dFdy(tile)))));diffuseColor.rgb*=1.-.24*grout;':''}
    `);
  };
  m.customProgramCacheKey=()=> 'rivas-round-30-'+kind;
  return m;
 }
 let roundSource386=0;
 for(const [positions,material] of [[lanes,fabric(0x555b64,'asphalt')],[curbs,mat(0xa7a391)],[coping,mat(0xbab5a8)],[median,fabric(0xb4aea0,'paving')],[red,fabric(0x977662,'paving')],[green,fabric(0x7d8554,'grass')],[gravel,fabric(0xa79e88,'gravel')],[paint,mat(0xdfdccc)],[northSoil,fabric(0x9a806d,'gravel')],[northPlant,fabric(0x79845a,'grass')],[northStone,fabric(0xc5c1a8,'gravel')],[courtSoil,fabric(0xb4a78b,'gravel')],[courtPlant,fabric(0x858765,'grass')]]){
  const source=roundSource386++;if(positions.length){if(roundBake386)roundStream386.register(source,positions.length/3,material);else{const m=fromTriangles(positions,material);m.castShadow=false;if(positions===courtSoil)m.name='Plazoletas · suelo';if(positions===courtPlant)m.name='Plazoletas · jardín';}}
 }
 roundStream386.finish();
 if(shrubs.length){
  const bush=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0xffffff),shrubs.length),o=new T.Object3D();
  const a=new T.Color(0x495635),b=new T.Color(0x738758);
  shrubs.forEach(([p,w,h,shade],i)=>{
   o.position.set(p[0],heightAt(...p)+.205+h*.72,p[1]);o.rotation.y=shade*6.28;o.scale.set(w,h,w*.85);
   o.updateMatrix();bush.setMatrixAt(i,o.matrix);bush.setColorAt(i,a.clone().lerp(b,shade));
  });bush.receiveShadow=true;scene.add(bush);
 }
 const bark=new T.InstancedMesh(new T.CylinderGeometry(.70,1,1,7),new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),courtTrees.length);
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),courtTrees.length*5);
 const obj=new T.Object3D();
 function place(mesh,i,x,y,z,w,h,d,a,col){obj.position.set(x,y,z);obj.rotation.set(0,a,0);obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);if(col!=null)mesh.setColorAt(i,new T.Color(col));}
 courtTrees.forEach(({p:[x,z],y,r,h},i)=>{
  place(bark,i,x,y+h*.34-.04,z,.14+r*.032,h*.68+.10,.14+r*.032,0);
  place(leaves,i*5,x,y+h*.73,z,r*.72,h*.33,r*.69,i,0x4b6940);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+i*.73;place(leaves,i*5+k+1,x+Math.sin(a)*r*.38,y+h*(.68+k*.041),z+Math.cos(a)*r*.38,r*.65,h*.25,r*.65,a,[0x4e7045,0x5b754b,0x637b4b,0x496747][k]);}
 });
 for(const [m,name] of [[bark,'Plazoletas · troncos'],[leaves,'Plazoletas · copas']]){m.name=name;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}
 return {courtAudit,courtTrees,courtBark:bark,count:rounds.length,network:rounds.map(r=>({x:r.c[0],z:r.c[1],width:r.w,centreline:r.r,trace:r.q}))};
})();
