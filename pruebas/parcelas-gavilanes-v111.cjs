const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('H(s,center)+specs[k][1],center[1]]','H(s,center)+specs[k][1],center[1],A]').replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaCastanosState=(bohemios=false)=>({target:bohemios?bohemiosMapPoint:castanosMapPoint,here:playerXZ(),active,drivingCar,god,
  route:destination,clear:clear(...(bohemios?bohemiosMapPoint:castanosMapPoint)),road:curbGrid.carriageway(...(bohemios?bohemiosMapPoint:castanosMapPoint)),jump:jump?.point});
 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const roofs=scene.children.filter(m=>m.material===roofsMaterial);
  for(const ob of roofs)ob.geometry.computeBoundingBox();
  const ray=new T.Raycaster(),counts={},levelMismatch=[],missing=[],badHeight=[],collision=[],idSeen=new Set();
  const byId=new Map(D.b.map(r=>[r[3],r]));
  const inputs=new Set(Object.keys(gavilanesRoofFamilies));
  let sampleCount=0,maxAreaError=0,totalArea=0;
  const southeast={families:{},tierCount:{},errors:[],roofs:0};
  const areaSum=new Map(),tierSeen={};
  for(const {id,h,family,levels,q,original,y,faces} of gavilanesRoofAudit){
   if(!idSeen.has(id))counts[family]=(counts[family]||0)+1;idSeen.add(id);
   const source=byId.get(id);
   const tier=gavilanesTierFit[id];if(tier)(tierSeen[id]??=[]).push(levels);
   if(source[5]!==2||source[0]!==original||!inputs.has(id)||(!tier&&levels!==2)||tier&&!tier.some(([l,p])=>l===levels&&p===q))levelMismatch.push(id);
   const coll=blocks.filter(b=>b.q===original).length;if(coll!==1)collision.push([id,coll]);
   const actual=faces.reduce((s,f)=>s+f.area,0);
   const area=Math.abs(q.reduce((s,[x,z],i)=>{const [w,k]=q[(i+1)%q.length];return s+x*k-z*w;},0))/2;
   totalArea+=actual;areaSum.set(id,(areaSum.get(id)||0)+actual);maxAreaError=Math.max(maxAreaError,Math.abs(actual-area));
   for(const {x,z,area} of faces){
    if(area<.012)continue;sampleCount++;
    ray.set(new T.Vector3(x,y+15,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&z>=b.min.z&&x<=b.max.x&&z<=b.max.z;}),false)[0]?.point?.y;
    if(!Number.isFinite(hit)||Math.abs(hit-y)>.025)badHeight.push([id,x,z,hit,y]);
   }
  }
  for(const id of inputs){
   if(!idSeen.has(id)){missing.push(id);continue;}
   const q=byId.get(id)[0],area=Math.abs(q.reduce((s,[x,z],i)=>{const [w,k]=q[(i+1)%q.length];return s+x*k-z*w;},0))/2;
   maxAreaError=Math.max(maxAreaError,Math.abs((areaSum.get(id)||0)-area));
  }
  const g=gavilanesGround, all=Object.values(g.meshes);
  let onStreet=0,visible=0,below=0,foot=0,footMiss=0,blocked=0,roads=0,treeConflict=0;
  let length=0;
  for(const [k,ps] of Object.entries(g.samples))for(let i=0;i<ps.length;i+=Math.max(1,Math.floor(ps.length/800))){
   const [x,y,z]=ps[i];
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(all,false)[0]?.point?.y;
   visible+=+(Number.isFinite(hit)&&hit>y-.021);below+=+(y<heightAt(x,z)-.065);
  }
  for(const q of g.axes)for(let j=1;j<q.length;j++){
   const [a,b]=[q[j-1],q[j]],L=projected(a,b),N=Math.ceil(L/.65);
   for(let i=0;i<N;i++){
    const [x,z]=fundMix(a,b,(i+.5)/N);
    if(!g.clear([x,z],.05))continue;
    foot++;ray.set(new T.Vector3(x,heightAt(x,z)+3,z),new T.Vector3(0,-1,0));
    if(ray.intersectObject(g.meshes.stone,false).length)length+=L/N;else footMiss++;
    if(!clear(x,z))blocked++;
   }
  }
  for(const [q] of g.carRoutes)for(let j=1;j<q.length;j++){
   const [a,b]=[q[j-1],q[j]],L=projected(a,b),N=Math.ceil(L/.65);
   for(let i=0;i<N;i++){
    const [x,z]=fundMix(a,b,(i+.5)/N);
    if(x<g.bounds[0]-5||x>g.bounds[2]+5||z<g.bounds[1]-5||z>g.bounds[3]+5)continue;
    roads++;ray.set(new T.Vector3(x,heightAt(x,z)+3,z),new T.Vector3(0,-1,0));
    if(ray.intersectObjects(all,false).length)onStreet++;
   }
  }
  for(const [x,z] of g.trees)if(!g.clear([x,z],.55)||!clear(x,z))treeConflict++;
  const asphalt=scene.children.filter(m=>m.name==='DRIVABLE asphalt');
  for(const ob of asphalt)ob.geometry.computeBoundingBox();
  const aprons={}; 
  for(const {name,q,bounds:[l,t,r,b]} of bohemiosAprons.polygons){
   const roads=asphalt.filter(o=>{const box=o.geometry.boundingBox;return r>=box.min.x&&l<=box.max.x&&b>=box.min.z&&t<=box.max.z;});
   let samples=0,holes=0,curbs=0,collisions=0,level=0;
   for(let x=l+.19;x<r-.15;x+=.57)for(let z=t+.21;z<b-.15;z+=.57){
    if(!fundInside(x,z,q))continue;
    samples++;const h=heightAt(x,z);ray.set(new T.Vector3(x,h+6,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObjects(roads,false)[0]?.point?.y;
    if(!Number.isFinite(hit))holes++;
    else level=Math.max(level,Math.abs(hit-h));
    curbs+=+(curbGrid.rise(x,z)>.001);collisions+=+!clear(x,z);
   }
   aprons[name]={samples,holes,curbs,collisions,level};
  }
  const areaOf=q=>Math.abs(q.reduce((s,[x,z],i)=>{const [w,k]=q[(i+1)%q.length];return s+x*k-z*w;},0))*.5;
  const cov=new Map(), seen=new Map(), alm={count:0,splits:0,rays:0,maxAreaError:0,levels:{},errors:[]};
  for(const a of almendrosAudit){
   const {id,q,original,group,levels,base,h,y,style,axis,faces}=a, src=byId.get(id);
   if(!src||src[0]!==original||style!==0||Math.abs(y-base-(levels*2.78+.40))>.001||group!==almendrosBodies[id]?.[0])alm.errors.push(['profile',id]);
   if(group.startsWith('sureste-')){
    const def=almendrosBodies[id];
    if(axis!==def[2]||Math.abs(Math.hypot(...axis)-1)>.0001)southeast.errors.push(['axis',id]);
    southeast.roofs+=faces.filter(f=>f.area>=.011).length;
   }
   cov.set(id,(cov.get(id)||0)+faces.reduce((s,f)=>s+f.area,0));
   if(!seen.has(id))seen.set(id,[]);
   seen.get(id).push(levels);alm.levels[levels]=(alm.levels[levels]||0)+1;
   for(const v of faces){
    if(v.area<.011)continue;
    const {x,z}=v;alm.rays++;
    ray.set(new T.Vector3(x,y+15,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&z>=b.min.z&&x<=b.max.x&&z<=b.max.z;}),false)[0]?.point?.y;
    if(!Number.isFinite(hit)||Math.abs(hit-y)>.025)alm.errors.push(['roof',id,hit,y]);
   }
  }
  for(const [id,[group,data]] of Object.entries(almendrosBodies)){
   const src=byId.get(id),actual=seen.get(id)||[],expect=data.map(e=>e[0]);
   if(actual.length!==expect.length||actual.some((f,i)=>f!==expect[i]))alm.errors.push(['Floors',id,actual,expect]);
   if(blocks.filter(b=>b.q===src[0]).length!==1)alm.errors.push(['Collider',id]);
   alm.maxAreaError=Math.max(alm.maxAreaError,Math.abs((cov.get(id)||0)-areaOf(src[0])));
   alm.splits+=+(expect.length>1);alm.count+=+(actual.length>0);
   if(group.startsWith('sureste-')){
    southeast.families[group]=(southeast.families[group]||0)+1;
    const heights=[...new Set(expect)].sort((a,b)=>a-b).join('/');
    southeast.tierCount[heights]=(southeast.tierCount[heights]||0)+1;
    if(src[4]!=='house'||src[1]!==6.2||expect.length<2)southeast.errors.push(['classification',id]);
   }
  }
  const c=higueraCorridor, surfaces=Object.values(c.meshes);
  const localRoads=asphalt.filter(o=>{const b=o.geometry.boundingBox;return c.bounds[2]>=b.min.x&&c.bounds[0]<=b.max.x&&c.bounds[3]>=b.min.z&&c.bounds[1]<=b.max.z;});
  const section={area:c.stats,lengths:c.lengths,issues:[],checks:0,carCenters:0,trees:c.trees.length,axisHits:{}};
  function hits(x,z,objs) {
   ray.set(new T.Vector3(x,heightAt(x,z)+3,z),new T.Vector3(0,-1,0));return ray.intersectObjects(objs,false);
  }
  for(const [key,pts] of Object.entries(c.samples)) {
   for(let i=0;i<pts.length;i+=Math.max(1,Math.floor(pts.length/650))){
    const [x,y,z,area]=pts[i];if(area<.002)continue;section.checks++;
    const a=hits(x,z,surfaces);
    const road=hits(x,z,localRoads)[0];
    if(!a.length||a[0].object!==c.meshes[key]||Math.abs(a[0].point.y-y)>.025||road&&road.point.y>y-.035||curbGrid.carriageway(x,z))section.issues.push([key,x,z,road?.point.y,a[0]?.object?.name]);
   }
  }
  const axes=new Set(Object.values(c.axes).flat());
  for(const index of axes){
   const q=D.r[index][0];let withSurface=0;
   for(let j=1;j<q.length;j++){
    const [a,b]=[q[j-1],q[j]],L=projected(a,b),N=Math.ceil(L/.65);
    for(let i=0;i<N;i++){
     const [x,z]=fundMix(a,b,(i+.5)/N);
     if(!fundInside(x,z,c.frame))continue;
     if(hits(x,z,surfaces).length){withSurface++;if(!clear(x,z))section.issues.push(['blocked axis',index,x,z]);}
    }
   }
   section.axisHits[index]=withSurface;
  }
  for(const [q,w,k] of D.r)if(['tertiary','secondary','residential','service'].includes(k))
   for(let j=1;j<q.length;j++){
    const [a,b]=[q[j-1],q[j]],L=projected(a,b),N=Math.ceil(L/1);
    if(Math.max(a[0],b[0])<c.bounds[0]||Math.min(a[0],b[0])>c.bounds[2]||Math.max(a[1],b[1])<c.bounds[1]||Math.min(a[1],b[1])>c.bounds[3])continue;
    for(let i=0;i<N;i++){
     const [x,z]=fundMix(a,b,(i+.5)/N);
     if(!fundInside(x,z,c.frame))continue;
     section.carCenters++;if(hits(x,z,surfaces).length)section.issues.push(['motor center',x,z]);
    }
   }
  for(const [x,z] of c.trees)if(!c.treeFits([x,z])||hits(x,z,surfaces).length)section.issues.push(['tree',x,z]);
  const hedges=gardenEdges105, grounds=scene.children.filter(m=>m.name==='EXPANDED TERRAIN');
  const boot={hedgeLength:hedges.hedgeLength,shrubs:hedges.shrubs,meshes:hedges.meshes.length,
    vegetationInstances:hedges.meshes.reduce((s,m)=>s+m.count,0),unfitted:0,
    terrainVertices:grounds.reduce((s,m)=>s+m.geometry.attributes.position.count,0),
    terrainStoredBytes:grounds.reduce((s,m)=>s+[...Object.values(m.geometry.attributes),m.geometry.index].reduce((a,v)=>a+(v?.array.byteLength||0),0),0),
    terrainIndices:grounds.reduce((s,m)=>s+(m.geometry.index?.count??0),0),
    terrainTiles:grounds.length,readyMark:performance.getEntriesByName('rivas-ready')[0]?.startTime};
  const vertex=new T.Vector3(),probe=new T.Matrix4();
  for(const ob of hedges.meshes)for(let i=0;i<ob.count;i++){
   ob.getMatrixAt(i,probe);vertex.setFromMatrixPosition(probe);const {x,z}=vertex;
   if(!Number.isFinite(vertex.y)||curbGrid.carriageway(x,z)||curbGrid.rise(x,z)||outsideCut(x,z))boot.unfitted++;
  }
  const site=alamosSportCourts, siteMeshes=Object.values(site.meshes);
  const sportsQA={area:site.stats,trees:site.trees.length,hits:0,tests:0,byKey:{},errors:[],roads:0,routePaths:0,baseY:{}};
  const cover={courtGreen:['courtBlue','lines','greenLines'],courtBlue:['lines'],courtOchre:['lines'],
    coping:['waterMain','waterSmall','poolLanes'],waterMain:['poolLanes'],plaza:['paths'],paths:['courtOchre','courtGreen','coping'],
    waterSmall:[],lines:[],greenLines:[],poolLanes:[]};
  const materialKeys=new Map(Object.entries(site.meshes).map(([k,o])=>[o,k]));
  for(const [k,s] of Object.entries(site.samples)){
   let count=0,y0=Infinity,y1=-Infinity;
   for(let i=0;i<s.length;i+=Math.max(1,Math.floor(s.length/260))){
    const [x,y,z,area]=s[i];
    if(area<.002)continue;
    count++;sportsQA.tests++;y0=Math.min(y0,y);y1=Math.max(y1,y);
    ray.set(new T.Vector3(x,y+3,z),new T.Vector3(0,-1,0));
    const rt=ray.intersectObjects(siteMeshes,false);
    const target=rt.find(a=>a.object===site.meshes[k]);
    if(target&&Math.abs(target.point.y-y)<.018&&site.safe([x,z])&&
       (materialKeys.get(rt[0]?.object)===k||cover[k]?.includes(materialKeys.get(rt[0]?.object))))sportsQA.hits++;
    else sportsQA.errors.push([k,x,z,y,target?.point?.y,materialKeys.get(rt[0]?.object)]);
   }
   sportsQA.byKey[k]=count;sportsQA.baseY[k]=[y0,y1];
  }
  for(const [q,_,kind] of D.r)if(['tertiary','secondary','residential','service'].includes(kind))
   for(let j=1;j<q.length;j++){
    const [a,b]=[q[j-1],q[j]],L=projected(a,b);
    if(Math.max(a[0],b[0])<site.bounds[0]-4||Math.min(a[0],b[0])>site.bounds[2]+4||Math.max(a[1],b[1])<site.bounds[1]-4||Math.min(a[1],b[1])>site.bounds[3]+4)continue;
    const N=Math.ceil(L/.7);
    for(let i=0;i<N;i++){
     const [x,z]=fundMix(a,b,(i+.5)/N);
     if(x<site.bounds[0]-4||x>site.bounds[2]+4||z<site.bounds[1]-4||z>site.bounds[3]+4)continue;
     sportsQA.roads++;if(hits(x,z,siteMeshes).length)sportsQA.errors.push(['motor center',x,z]);
    }
   }
  for(const [index,lo,hi] of [[2425,0,5],[2429,0,2],[2430,1,5]]){
   const q=D.r[index][0].slice(lo,hi);
   for(let j=1;j<q.length;j++){
    const [p,q0]=[q[j-1],q[j]],N=Math.ceil(projected(p,q0)/.9);
    for(let i=0;i<N;i++){
     const [x,z]=fundMix(p,q0,(i+.5)/N);
     if(!site.safe([x,z]))continue;
     sportsQA.routePaths++;
     if(!hits(x,z,[site.meshes.paths]).length)sportsQA.errors.push(['path gap',index,x,z]);
    }
   }
  }
  for(const [x,z] of site.trees)
   if(!site.safe([x,z])||site.walking(x,z)||site.courtZone(x,z))sportsQA.errors.push(['tree',x,z]);
  const pairs107={count:0,tests:0,pairCount:0,seams:0,worst:0,families:{},errors:[]},paired=new Map();
  for(const p of pareadosSurAudit){
   const {id,family,faces,q,ids,rise}=p,base=byId.get(id);
   pairs107.count++;pairs107.families[family]=(pairs107.families[family]||0)+1;
   if(base?.[0]!==q||base?.[4]!=='house'||rise<.5||blocks.filter(b=>b.q===q).length!==1)pairs107.errors.push(['profile',id]);
   const wanted=areaOf(q),got=faces.reduce((s,f)=>s+f.area,0);
   pairs107.worst=Math.max(pairs107.worst,Math.abs(wanted-got));
   for(const f of faces){
    if(f.area<.015)continue;
    pairs107.tests++;
    ray.set(new T.Vector3(f.x,f.y+5,f.z),new T.Vector3(0,-1,0));
    const top=ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return f.x>=b.min.x&&f.z>=b.min.z&&f.x<=b.max.x&&f.z<=b.max.z;}),false)[0]?.point?.y;
    if(!Number.isFinite(top)||Math.abs(top-f.y)>.019||Math.abs(p.h([f.x,f.z])-f.y)>.003)pairs107.errors.push(['roof',id,top,f.y]);
   }
   const key=ids.join(',');
   if(!paired.has(key))paired.set(key,[]);
   paired.get(key).push(p);
  }
  for(const [key,p] of paired){
   if(p.length!==2){pairs107.errors.push(['pair',key]);continue;}
   pairs107.pairCount++;
   const [a,b]=p,shared=a.q.filter(([x,z])=>b.q.some(q=>q[0]===x&&q[1]===z));
   if(shared.length<2||new Set(p.flatMap(v=>v.faces.map(f=>f.plane))).size!==4)pairs107.errors.push(['shared',key,shared.length]);
   const s=[...shared];
   for(let i=1;i<shared.length;i++)s.push(fundMix(shared[i-1],shared[i],.5));
   for(const pt of s){pairs107.seams++;if(Math.abs(a.h(pt)-b.h(pt))>1e-8)pairs107.errors.push(['seam',key]);}
  }
  const edges=pareadosStreetEdges,[left,near,right,far]=edges.bounds;
  const mixEdges=Object.values(edges.meshes);
  const localAsp=asphalt.filter(o=>{const b=o.geometry.boundingBox;return right>=b.min.x&&left<=b.max.x&&far>=b.min.z&&near<=b.max.z;});
  const green=edges.green,edgeQA={stats:edges.stats,hedges:green.hedgeLength,shrubs:green.shrubs,meshes:green.meshes.length,
    tested:0,carCenters:0,visibility:0,paintRoad:0,other:[]};
  for(const [k,pts] of Object.entries(edges.samples)){
   for(let i=0;i<pts.length;i+=Math.max(1,Math.floor(pts.length/925))){
    const [x,y,z,area]=pts[i];if(area<.004)continue;
    edgeQA.tested++;if(!edges.safe(x,z)){edgeQA.other.push(['mask',k,x,z]);continue;}
    ray.set(new T.Vector3(x,y+3,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(edges.meshes[k],false)[0],r=ray.intersectObjects(localAsp,false)[0];
    if(hit&&Math.abs(hit.point.y-y)<.021)edgeQA.visibility++;
    if(r&&r.point.y>=y-.022)edgeQA.paintRoad++;
   }
  }
  for(const [q, ,kind] of D.r)if(['tertiary','secondary','residential','service','cycleway'].includes(kind))for(let j=1;j<q.length;j++){
    const [a,b]=[q[j-1],q[j]];
    if(Math.max(a[0],b[0])<left||Math.min(a[0],b[0])>right||Math.max(a[1],b[1])<near||Math.min(a[1],b[1])>far)continue;
    const L=projected(a,b),N=Math.ceil(L/.85);
    for(let i=0;i<N;i++){const [x,z]=fundMix(a,b,(i+.5)/N);
     if(x<left||x>right||z<near||z>far)continue;edgeQA.carCenters++;
     if(hits(x,z,[...mixEdges,...green.meshes]).length)edgeQA.other.push(['car lane',x,z]);
    }
  }
  if(green.placed.some(([x,z])=>!edges.safePlant(x,z)))edgeQA.other.push(['vegetation']);
  const lots=urbanPlots,[xl,zt,xr,zb]=lots.bounds;
  const objects=Object.values(lots.meshes).flat();
  const tileHits=(which,x,y,z)=>{
    const ms=lots.meshes[which].filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&z>=b.min.z&&x<=b.max.x&&z<=b.max.z;});
    ray.set(new T.Vector3(x,y+3,z),new T.Vector3(0,-1,0));return ray.intersectObjects(ms,false)[0];
  };
  const lotQA={stats:lots.stats,groundSamples:0,wallSamples:0,seenGround:0,seenWalls:0,carCenters:0,blockages:[],surfaces:lots.meshes.ground.length,walls:lots.meshes.divisions.length};
  const stableGround=lots.samples.ground.filter(p=>p[3]>=.012);
  for(let i=0;i<stableGround.length;i+=Math.max(1,Math.floor(stableGround.length/980))){
   const [x,y,z]=stableGround[i];lotQA.groundSamples++;
   const h=tileHits('ground',x,y,z);
   if(h&&Math.abs(h.point.y-y)<.018)lotQA.seenGround++;
  }
  for(let i=0;i<lots.samples.divisions.length;i+=3){
   const [x,y,z]=lots.samples.divisions[i];lotQA.wallSamples++;
   const h=tileHits('divisions',x,y,z);
   if(h&&Math.abs(h.point.y-y)<.024&&lots.mask(x,z))lotQA.seenWalls++;
  }
  for(const [q, ,kind] of D.r)if(['tertiary','secondary','residential','service','cycleway','footway'].includes(kind))for(let j=1;j<q.length;j++){
    const [a,b]=[q[j-1],q[j]];
    if(Math.max(a[0],b[0])<xl||Math.min(a[0],b[0])>xr||Math.max(a[1],b[1])<zt||Math.min(a[1],b[1])>zb)continue;
    const L=projected(a,b),N=Math.ceil(L/.5);
    for(let i=0;i<N;i++){const [x,z]=fundMix(a,b,(i+.5)/N);
     if(x<xl||x>xr||z<zt||z>zb)continue;lotQA.carCenters++;
     if(tileHits('divisions',x,heightAt(x,z),z)||tileHits('ground',x,heightAt(x,z),z))lotQA.blockages.push([kind,x,z]);
    }
  }
  const newZoneQA={g:0,b:0,entrances:0,encroached:[]};
  const boundsN=surveyBounds([[430,525],[1254,525],[1254,1350],[430,1350]].map(bohemiosAprons.loc));
  const okN=(x,z)=>x>boundsN[0]&&x<boundsN[2]&&z>boundsN[1]&&z<boundsN[3];
  for(const [x,y,z,area] of lots.samples.ground)if(okN(x,z)&&area>.012)newZoneQA.g++;
  for(const [x,y,z] of lots.samples.divisions)if(okN(x,z))newZoneQA.b++;
  for(const {q,bounds:[l,t,r,b]} of bohemiosAprons.polygons)
   for(let x=l;x<=r;x+=.39)for(let z=t;z<=b;z+=.39){
    if(!fundInside(x,z,q))continue;
    newZoneQA.entrances++;
    if(tileHits('divisions',x,heightAt(x,z),z)||tileHits('ground',x,heightAt(x,z),z))newZoneQA.encroached.push([x,z]);
   }
  return {newZoneQA,lotQA,edgeQA,pairs107,sportsQA,boot,southeast,section,alm,aprons,visible,below,foot,footMiss,blocked,roads,onStreet,length,treeConflict,trees:g.trees.length,area:g.stats,counts,tierSeen,missing,levelMismatch,collision,badHeight,sampleCount,maxAreaError,totalArea};
 };
 window.qaJuanShot=(south=true)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  // The PNOA windows share a projection; 2 px/m for the continuation
  // overlay, then back into the older 3 px/m reference.
  const point=([u,v])=>bohemiosAprons.loc([1095+1.5*u,900+1.5*v]);
  const [x,z]=bohemiosMapPoint,y=heightAt(x,z);
  scene.fog.density=.00075;cam.fov=54;cam.updateProjectionMatrix();cam.position.set(x-(south?29:2),y+(south?116:8),z-(south?46:17));cam.lookAt(x,y+2,z);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];const network=[];p.on('pageerror', e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:190000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaJuan==='function',undefined,{timeout:190000});
  const out=process.env.QA_BASELINE?null:await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(!process.env.QA_INSPECT&&out&&(out.visible<900||out.below||out.foot<300||out.footMiss>3||out.blocked||out.onStreet||out.roads<100||out.treeConflict||out.trees<12||out.missing.length||out.levelMismatch.length||out.collision.length||out.badHeight.length||out.sampleCount<200||out.maxAreaError>.012||Object.keys(out.tierSeen).length!==2||Object.values(out.tierSeen).some(a=>a.length!==2||!a.includes(1)||!a.includes(2))||out.counts.gavilanes!==7||out.counts['bohemios-oeste']!==10||out.counts['bohemios-este']!==10))throw Error('Roof regression');
  if(process.env.QA_APRON)fs.writeFileSync(process.env.QA_APRON,Buffer.from(await p.evaluate(()=>{window.qaApron=true;const j=qaJuanShot();window.qaApron=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(out&&!process.env.QA_INSPECT&&Object.values(out.aprons).some(a=>a.samples<100||a.holes||a.curbs||a.collisions||a.level>.36))throw Error(JSON.stringify(out.aprons));
  if(out&&!process.env.QA_INSPECT&&(out.alm.count<122||out.alm.splits<54||out.alm.rays<1400||out.alm.maxAreaError>.004||out.alm.errors.length))throw Error(JSON.stringify(out.alm));
  if(process.env.QA_NORTH)fs.writeFileSync(process.env.QA_NORTH,Buffer.from(await p.evaluate(()=>qaJuanShot(false)),'base64'));
  if(out&&!process.env.QA_INSPECT&&(out.southeast.errors.length||Object.keys(out.southeast.families).length!==3||out.southeast.roofs<500||out.southeast.tierCount['1/2/3']<12))throw Error('South-east tier regression');
  if(out&&!process.env.QA_INSPECT&&(out.section.checks<350||out.section.issues.length||out.section.carCenters<100||out.section.trees<12||out.section.axisHits[2126]<370||out.section.axisHits[2365]<260))throw Error('La Higuera surface regression');
  const ui=await p.evaluate(()=>({loaded:document.querySelector('#bootStatus')?.hidden,enter:!document.querySelector('#enter')?.disabled,drive:!document.querySelector('#enterDrive')?.disabled}));
  if(!out.boot.readyMark||out.boot.unfitted||out.boot.shrubs<12||out.boot.hedgeLength<75||out.boot.terrainIndices<out.boot.terrainVertices*2||!ui.loaded||!ui.enter||!ui.drive)throw Error(JSON.stringify({boot:out.boot,ui}));
  if(out&&!process.env.QA_INSPECT&&(out.sportsQA.tests<630||out.sportsQA.errors.length||
   out.sportsQA.trees<12||out.sportsQA.routePaths<170||out.sportsQA.area.courtOchre<530||
   out.sportsQA.area.courtBlue<210||out.sportsQA.area.waterMain<230||out.sportsQA.area.waterSmall<65||
   out.sportsQA.baseY.waterMain[1]-out.sportsQA.baseY.waterMain[0]>.0001||out.sportsQA.baseY.waterSmall[1]-out.sportsQA.baseY.waterSmall[0]>.0001))
    throw Error('Sports floor regression');
  if(out&&!process.env.QA_INSPECT&&(out.pairs107.count!==46||out.pairs107.pairCount!==23||out.pairs107.seams<65||
    out.pairs107.tests<500||out.pairs107.worst>.001||out.pairs107.errors.length))throw Error('Paired roof regression');
  if(out&&!process.env.QA_INSPECT&&(out.edgeQA.stats.walk<110||out.edgeQA.stats.apron<40||out.edgeQA.hedges<65||
    out.edgeQA.shrubs<14||out.edgeQA.tested!==out.edgeQA.visibility||out.edgeQA.paintRoad||out.edgeQA.carCenters<180||out.edgeQA.other.length))
    throw Error(JSON.stringify(out.edgeQA));
  if(out&&!process.env.QA_INSPECT&&(out.lotQA.stats.internal<2800||out.lotQA.stats.outer<1400||
    out.lotQA.stats.ground<23000||out.lotQA.groundSamples<450||out.lotQA.wallSamples<550||
    out.lotQA.seenGround/out.lotQA.groundSamples<.997||out.lotQA.seenWalls/out.lotQA.wallSamples<.997||out.lotQA.blockages.length))
    throw Error(JSON.stringify(out.lotQA));
  if(out&&!process.env.QA_INSPECT&&(out.newZoneQA.g<500||out.newZoneQA.b<550||
     out.newZoneQA.entrances<4000||out.newZoneQA.encroached.length))
    throw Error(JSON.stringify(out.newZoneQA));
  await p.locator('#enter').click();
  const open=async()=>{
   if(process.env.QA_MOBILE){
    await p.getByRole('button',{name:'☰ Menú',exact:true}).click();
    await p.getByRole('button',{name:'Mapa',exact:true}).click();
   }else await p.keyboard.press('m');
  };
  const button=p.locator('#castanosJump');
  await open();await p.locator('#god').click();
  if(process.env.QA_PHOTO_MAP)await p.screenshot({path:process.env.QA_PHOTO_MAP,type:'jpeg',quality:90});
  const before=await p.evaluate(()=>qaCastanosState());
  await button.click();
  const routed=await p.evaluate(()=>qaCastanosState());
  if(!before.active||before.god||!before.clear||!before.road||routed.god||
    String(routed.route)!==String(before.target)||String(routed.here)!==String(before.here))
    throw Error('Waypoint must route, never teleport with Godmode off');
  await open();await p.locator('#god').click();await button.click();
  const final=await p.evaluate(()=>qaCastanosState());
  if(!final.god||Math.hypot(final.here[0]-final.target[0],final.here[1]-final.target[1])>.05||
    (process.env.QA_MOBILE&&await p.locator('#mobileMenu').isVisible()))
    throw Error('Waypoint did not visit Castaños');
  console.log(JSON.stringify({before,routed,final}));
  await open();const bohemios=p.locator('#bohemiosJump');await bohemios.click();
  const next=await p.evaluate(()=>qaCastanosState(true));
  if(!next.clear||!next.road||!next.god||Math.hypot(next.here[0]-next.target[0],next.here[1]-next.target[1])>.05)
   throw Error('Waypoint did not visit Bohemios');
  if(process.env.QA_GAV_PHOTO){
   fs.writeFileSync(process.env.QA_GAV_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot(true)),'base64'));
   fs.writeFileSync(process.env.QA_GAV_CLOSE,Buffer.from(await p.evaluate(()=>qaJuanShot(false)),'base64'));
  }
  console.log(JSON.stringify({next}));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
