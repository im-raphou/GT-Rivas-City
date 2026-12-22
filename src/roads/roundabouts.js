/* Reconstruct confirmed roundabouts from complete centerline loops, or core survey arcs.
   Any open or non-round street remains unchanged. The handmade Espiral is excluded.
*/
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
 const lanes=[],curbs=[],coping=[],median=[],green=[],gravel=[],red=[],paint=[],shrubs=[],northSoil=[],northPlant=[],northStone=[];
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
   const section=k=>!isCovibarNorth?fill:k/insideSteps<.23?northStone:k/insideSteps<.58?northPlant:northSoil;
   section(0).push(...centerH,...pin(lb,1/insideSteps),...pin(la,1/insideSteps));
   for(let k=1;k<insideSteps;k++){
    const t=k/insideSteps,u=(k+1)/insideSteps;
    quadTo(section(k),pin(lb,t),pin(la,t),pin(la,u),pin(lb,u));
   }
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
 for(const [positions,material] of [[lanes,fabric(0x555b64,'asphalt')],[curbs,mat(0xa7a391)],[coping,mat(0xbab5a8)],[median,fabric(0xb4aea0,'paving')],[red,fabric(0x977662,'paving')],[green,fabric(0x7d8554,'grass')],[gravel,fabric(0xa79e88,'gravel')],[paint,mat(0xdfdccc)],[northSoil,fabric(0x9a806d,'gravel')],[northPlant,fabric(0x79845a,'grass')],[northStone,fabric(0xc5c1a8,'gravel')]]){
  if(positions.length)fromTriangles(positions,material).castShadow=false;
 }
 if(shrubs.length){
  const bush=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0xffffff),shrubs.length),o=new T.Object3D();
  const a=new T.Color(0x495635),b=new T.Color(0x738758);
  shrubs.forEach(([p,w,h,shade],i)=>{
   o.position.set(p[0],heightAt(...p)+.205+h*.72,p[1]);o.rotation.y=shade*6.28;o.scale.set(w,h,w*.85);
   o.updateMatrix();bush.setMatrixAt(i,o.matrix);bush.setColorAt(i,a.clone().lerp(b,shade));
  });bush.receiveShadow=true;scene.add(bush);
 }
 return {count:rounds.length,network:rounds.map(r=>({x:r.c[0],z:r.c[1],width:r.w,centreline:r.r,trace:r.q}))};
})();
