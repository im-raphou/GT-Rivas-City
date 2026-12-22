const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('H(s,center)+specs[k][1],center[1]]','H(s,center)+specs[k][1],center[1],A]').replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=expansionBuildings, sets=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const s of sets)s.geometry.computeBoundingBox();
  const colliders=new Map();for(const b of blocks)colliders.set(b.q,(colliders.get(b.q)||0)+1);
  let samples=0,miss=0,wrongCollider=0,badFloor=0,below=0;
  let min=100,max=0;
  const ray=new T.Raycaster();
  for(const {id,q,oldH,newH,storeys,roofY} of c.surveyedMass){
   wrongCollider+=+(colliders.get(q)!==1);badFloor+=+(surveyedHighFloors[id]!==storeys);
   min=Math.min(min,storeys);max=Math.max(max,storeys);
   const inset=id==='2657417'?[c.griselda.inner]:[],all=[...q,...inset.flat()];
   for(const t of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),inset.map(a=>a.map(([x,z])=>new T.Vector2(x,z))))){
    const x=t.reduce((a,i)=>a+all[i][0],0)/3,z=t.reduce((a,i)=>a+all[i][1],0)/3;
    ray.set(new T.Vector3(x,roofY+25,z),new T.Vector3(0,-1,0));samples++;
    const hit=ray.intersectObjects(sets.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
    if(!Number.isFinite(hit)||Math.abs(hit-roofY)>.013&&(id!=='2657417'||Math.abs(hit-roofY-.27)>.013))miss++;
    if(heightAt(x,z)>roofY-.20)below++;
   }
  }
  const g=c.griselda;let patioSamples=0,badPatio=0,panelHits=0;
  for(let x=421.3;x<472;x+=1.02)for(let z=-2355.3;z<-2288;z+=1.02){
   if(!g.pointIn([x,z],g.inner))continue;
   ray.set(new T.Vector3(x,g.roofY+10,z),new T.Vector3(0,-1,0));patioSamples++;
   const hit=ray.intersectObjects(sets.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
   if(!Number.isFinite(hit)||Math.abs(hit-g.patio)>.056)badPatio++;
  }
  for(const {p,y} of g.panels){
   const x=p.reduce((a,[x])=>a+x,0)/4,z=p.reduce((a,[x,z])=>a+z,0)/4;
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   if(Math.abs((ray.intersectObjects(sets,false)[0]?.point?.y??0)-y)<.013)panelHits++;
  }
  let voids=0,roofs=0,holeSamples=0,water=0,roofFailures=0,holesAtRoof=0,waterFailures=0,colliderFailures=0,groundFailures=0;
  const subsets=(x,z)=>sets.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;});
  const rayFloor=(p,y)=>{const [x,z]=p;ray.set(new T.Vector3(x,y+20,z),new T.Vector3(0,-1,0));return ray.intersectObjects(subsets(x,z),false)[0]?.point?.y;};
  for(const entry of c.lunaVoids){
   const {q,rings,roofY,seen}=entry, all=[...q,...rings.flat()];
   colliderFailures+=+(colliders.get(q)!==1);
   const v=r=>r.map(([x,z])=>new T.Vector2(x,z));
   const interp=(pts,w=[1/3,1/3,1/3])=>[0,1].map(j=>pts.reduce((a,p,i)=>a+p[j]*w[i],0));
   for(const t of T.ShapeUtils.triangulateShape(v(q),rings.map(v))){
    const p=interp(t.map(i=>all[i]));
    roofs++;if(Math.abs((rayFloor(p,roofY)??999)-roofY)>.013)roofFailures++;
   }
   for(const {r,base,water:shape} of seen){
    voids++;
    for(const t of T.ShapeUtils.triangulateShape(v(r),[])){
     for(const w of [[1/3,1/3,1/3],[.58,.22,.20],[.16,.65,.19],[.18,.18,.64]]){
      const p=interp(t.map(i=>r[i]),w),hit=rayFloor(p,roofY);
      holeSamples++;if(Number.isFinite(hit)&&hit>roofY-.20)holesAtRoof++;
      if(base!==null&&heightAt(...p)>base-.035)groundFailures++;
     }
    }
    if(shape){
     water++;
     for(const t of T.ShapeUtils.triangulateShape(v(shape),[])){
      const p=interp(t.map(i=>shape[i])),hit=rayFloor(p,roofY);
      if(Math.abs((hit??999)-base+.031)>.013)waterFailures++;
     }
    }
   }
  }
  const lua=lunaBoulevard,mats=Object.values(lua.meshes);
  let bouSamples=0,bouFailed=0,bouNotVisible=0,roadSamples=0,roadOverlay=0,trafficBlock=0;
  for(const [k,ps] of Object.entries(lua.samples))for(let i=0;i<ps.length;i+=Math.max(1,Math.floor(ps.length/800))){
   const [x,y,z]=ps[i];bouSamples++;if(!lua.clear([x,z])||y<heightAt(x,z)-.06)bouFailed++;
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(mats,false)[0]?.point?.y;
   if(!Number.isFinite(hit)||hit<y-.018)bouNotVisible++;
  }
  for(const [q] of lua.carRoutes)for(let i=1;i<q.length;i++){
   const [a,b]=[q[i-1],q[i]],L=projected(a,b),N=Math.ceil(L/1);
   for(let j=0;j<N;j++){
    const u=j/N,x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1]);
    if(x<lua.bounds[0]-9||x>lua.bounds[2]+9||z<lua.bounds[1]-9||z>lua.bounds[3]+9)continue;
    roadSamples++;ray.set(new T.Vector3(x,heightAt(x,z)+6,z),new T.Vector3(0,-1,0));
    if(ray.intersectObjects(mats,false).length)roadOverlay++;
    if(blocks.some(b=>b.kind==='expansionBuilding'&&x>b.l&&x<b.r&&z>b.t&&z<b.b&&fundInside(x,z,b.q)))trafficBlock++;
   }
  }
  const L=c.levanteRoofs;
  let levSamples=0,levMiss=0,levWrongCol=0,levArea=0,levExpected=0,levParts=0;
  const levGroups={};const surface=r=>Math.abs(r.reduce((tot,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return tot+x*v-z*u;},0))*.5;
  for(const {q,id,family,roofProfiles} of L){
   levGroups[family]=(levGroups[family]||0)+1;
   levWrongCol+=+(colliders.get(q)!==1);
   for(const {p,y,painted,ntri} of roofProfiles){
    levParts++;levArea+=painted;levExpected+=surface(p);if(!ntri)levMiss++;
    for(const t of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])){
     const pt=t.map(i=>p[i]);
     for(const w of [[1/3,1/3,1/3],[.58,.22,.20],[.16,.65,.19],[.18,.18,.64]]){
      const xy=[0,1].map(j=>pt.reduce((a,p,i)=>a+p[j]*w[i],0));
      levSamples++;
      if(Math.abs((rayFloor(xy,y)??999)-y)>.014)levMiss++;
     }
    }
   }
  }
  const eur=europaGround,em=Object.values(eur.meshes);
  let euSamples=0,euFailed=0,euNotVisible=0,euRoad=0,euRoadOverlap=0,euLinesOutside=0;
  for(const [k,ps] of Object.entries(eur.samples))for(let i=0;i<ps.length;i+=Math.max(1,Math.floor(ps.length/440))){
   const [x,y,z]=ps[i];euSamples++;if(!eur.clear([x,z])||y<heightAt(x,z)-.06)euFailed++;
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(em,false)[0]?.point?.y;
   if(!Number.isFinite(hit)||hit<y-.018)euNotVisible++;
   if(k==='lines'&&!fundInside(x,z,eur.court))euLinesOutside++;
  }
  for(const [q] of eur.carRoutes)for(let i=1;i<q.length;i++){
    const [a,b]=[q[i-1],q[i]],L=projected(a,b),N=Math.ceil(L/1.3);
    for(let j=0;j<N;j++){
     const u=j/N,x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1]);
     if(x<eur.bounds[0]-8||x>eur.bounds[2]+8||z<eur.bounds[1]-8||z>eur.bounds[3]+8)continue;
     euRoad++;ray.set(new T.Vector3(x,heightAt(x,z)+6,z),new T.Vector3(0,-1,0));
     if(ray.intersectObjects(em,false).length)euRoadOverlap++;
    }
  }
  const fair=miguelFairground,fm=Object.values(fair.meshes);
  let faSamples=0,faFails=0,faVisible=0,faRoad=0,faRoadHit=0;
  for(const [k,ps] of Object.entries(fair.samples))for(let i=0;i<ps.length;i+=Math.max(1,Math.floor(ps.length/180))){
   const [x,y,z]=ps[i];faSamples++;if(!fair.clear([x,z])||y<heightAt(x,z)-.06)faFails++;
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(fm,false)[0]?.point?.y;
   if(!Number.isFinite(hit)||hit<y-.02)faVisible++;
  }
  for(const [q] of fair.carRoutes)for(let i=1;i<q.length;i++){
    const [a,b]=[q[i-1],q[i]],L=projected(a,b),N=Math.ceil(L/1.35);
    for(let j=0;j<N;j++){
     const u=j/N,x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1]);
     if(x<fair.bounds[0]-8||x>fair.bounds[2]+8||z<fair.bounds[1]-8||z>fair.bounds[3]+8)continue;
     faRoad++;ray.set(new T.Vector3(x,heightAt(x,z)+6,z),new T.Vector3(0,-1,0));
     if(ray.intersectObjects(fm,false).length)faRoadHit++;
    }
  }
  let fairBuildingMiss=0;
  for(const {q,y} of c.fairMass){
   const t=T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[])[0];
   const p=[0,1].map(j=>t.reduce((n,k)=>n+q[k][j],0)/3);
   if(colliders.get(q)!==1||Math.abs((rayFloor(p,y)??999)-y)>.014)fairBuildingMiss++;
  }
  const park=charlieHebdoPark, garden=Object.values(park.meshes);
  let parkSamples=0,parkFailures=0,parkRoad=0,parkRoadHit=0,walkSamples=0,walkBlocked=0;
  for(const [kind,ps] of Object.entries(park.samples))for(let i=0;i<ps.length;i+=Math.max(1,Math.floor(ps.length/300))){
   const [x,y,z]=ps[i];parkSamples++;
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(garden,false)[0]?.point?.y;
   if(!park.clear([x,z])||!Number.isFinite(hit)||hit<y-.02)parkFailures++;
   if(kind==='compact'){walkSamples++;if(!clear(x,z,0.22))walkBlocked++;}
  }
  for(const [q] of park.carRoutes)for(let i=1;i<q.length;i++){
    const [a,b]=[q[i-1],q[i]],L=projected(a,b),N=Math.ceil(L/1.35);
    for(let j=0;j<N;j++){
     const u=j/N,x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1]);
     if(x<park.bounds[0]-8||x>park.bounds[2]+8||z<park.bounds[1]-8||z>park.bounds[3]+8)continue;
     parkRoad++;ray.set(new T.Vector3(x,heightAt(x,z)+6,z),new T.Vector3(0,-1,0));
     if(ray.intersectObjects(garden,false).length)parkRoadHit++;
    }
  }
  const parkLabel=labels.some(([el])=>el.textContent==='PARQUE CHARLIE HEBDO')&&fundInside(...park.marker,park.boundary);
  const teja=tejaFinish, surf=teja.meshes.road, fmTeja=Object.values(teja.meshes);
  let tjSamples=0,tjFault=0,tjAxis=0,tjMiss=0,tjCollision=0,tjInvalidBike=0;
  for(const [kind,ps] of Object.entries(teja.samples))for(let i=0;i<ps.length;i+=Math.max(1,Math.floor(ps.length/340))){
   const [x,y,z]=ps[i];tjSamples++;
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObjects(fmTeja,false)[0]?.point?.y;
   if(!Number.isFinite(hit)||hit<y-.02)tjFault++;
   if(kind==='bike'&&ray.intersectObject(surf,false).length)tjInvalidBike++;
  }
  for(const [id,q] of teja.axes)for(let i=1;i<q.length;i++){
    const [a,b]=[q[i-1],q[i]],L=projected(a,b),N=Math.ceil(L/.65);
    for(let j=0;j<N;j++){
     const [x,z]=fundMix(a,b,j/N);
     if(projected([x,z],teja.center)>42)continue;
     tjAxis++;
     ray.set(new T.Vector3(x,heightAt(x,z)+7,z),new T.Vector3(0,-1,0));
     if(!ray.intersectObject(surf,false).length)tjMiss++;
     if(!clear(x,z))tjCollision++;
    }
  }
  const corridor=lunaCorridor, count={road:0,bike:0}, missAxis={road:0,bike:0};
  let cover=0,lost=0,bikeOnRoad=0,lostToGarden=0,blocked=0;
  const failedSurface=[];
  const at=(x,z)=>ray.set(new T.Vector3(x,heightAt(x,z)+8,z),new T.Vector3(0,-1,0));
  for(const [k,lines] of Object.entries(corridor.axes))for(const q of lines)
   for(let j=1;j<q.length;j++){
    const [a,b]=[q[j-1],q[j]],n=Math.ceil(projected(a,b)/.8);
    for(let i=0;i<n;i++){
     const [x,z]=fundMix(a,b,(i+.5)/n);count[k]++;at(x,z);
     if(!ray.intersectObject(corridor.meshes[k],false).length)missAxis[k]++;
     if(k==='road'&&!clear(x,z))blocked++;
    }
   }
  for(const [k,points] of Object.entries(corridor.samples))for(let i=0;i<points.length;i+=Math.max(1,Math.floor(points.length/1000))){
   const [x,y,z,area]=points[i];at(x,z);cover++;
   const hit=ray.intersectObject(corridor.meshes[k],false)[0]?.point?.y;
   if(!Number.isFinite(hit)||Math.abs(hit-y)>.02){
    failedSurface.push({k,x,z,y,hit,area});
    if(!Number.isFinite(area)||area>0.00006||Number.isFinite(hit)&&Math.abs(hit-y)>.05)lost++;
   }
   if(k==='bike'&&ray.intersectObject(corridor.meshes.road,false).length)bikeOnRoad++;
   const garden=ray.intersectObjects(mats,false)[0]?.point?.y;
   if(Number.isFinite(garden)&&garden>y+.007)lostToGarden++;
  }
  return {failedSurface,count,missAxis,cover,lost,bikeOnRoad,lostToGarden,blocked,lunaRoads:corridor.stats,bikeLength:corridor.bikeLength,tjSamples,tjFault,tjAxis,tjMiss,tjCollision,tjInvalidBike,tjArea:teja.stats,tjWays:teja.axes.length,parkSamples,parkFailures,parkRoad,parkRoadHit,walkSamples,walkBlocked,parkArea:park.stats,parkTrees:park.trees.length,parkLabel,fairBuildingMiss,fairBuildings:c.fairMass.length,faArea:fair.stats,faTrees:fair.trees.length,faSamples,faFails,faVisible,faRoad,faRoadHit,euArea:eur.stats,euTrees:eur.trees.length,euSamples,euFailed,euNotVisible,euRoad,euRoadOverlap,euLinesOutside,levanteBuildings:L.length,levGroups,levParts,levArea,levExpected,levSamples,levMiss,levWrongCol,bouSquares:lua.stats,bouTrees:lua.trees.length,bouSamples,bouFailed,bouNotVisible,roadSamples,roadOverlay,trafficBlock,newBlocks:c.lunaVoids.length,voids,roofs,holeSamples,water,roofFailures,holesAtRoof,waterFailures,colliderFailures,groundFailures,patioSamples,badPatio,panelHits,panels:g.panels.length,patioM2:g.patioM2,facades:g.facades.length,expected:Object.keys(surveyedHighFloors).length,observed:c.surveyedMass.length,samples,miss,badFloor,wrongCollider,below,min,max,pitched:c.pitched.length,stepped:c.stepped.length};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [x,z]=lunaCorridor.center,y=heightAt(x,z);
  scene.fog.density=.00075;cam.fov=45;cam.updateProjectionMatrix();cam.position.set(x+4,y+242,z+83);cam.lookAt(x,y+0,z);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];const network=[];p.on('pageerror', e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaJuan==='function',undefined,{timeout:85000});
  const out=process.env.QA_BASELINE?null:await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(!process.env.QA_INSPECT&&out&&(out.lunaRoads.road<7750||out.lunaRoads.road>7830||out.lunaRoads.bike<870||out.lunaRoads.bike>900||out.cover<1300||out.lost||out.bikeOnRoad||out.lostToGarden||out.blocked||out.count.road<1300||out.count.bike<420||out.missAxis.road||out.missAxis.bike||out.tjSamples<700||out.tjFault||out.tjAxis<270||out.tjMiss||out.tjCollision||out.tjInvalidBike>3||out.tjWays!==12||!out.parkLabel||out.parkSamples<700||out.parkFailures||out.parkRoad<210||out.parkRoadHit||out.walkSamples<260||out.walkBlocked||out.parkTrees<28||out.parkArea.green<8500||out.fairBuildingMiss||out.fairBuildings!==9||out.faArea.plaza<4500||out.faArea.promenade<5500||out.faTrees<20||out.faSamples<900||out.faFails||out.faVisible||out.faRoad<200||out.faRoadHit||out.euArea.court<670||out.euArea.gravel<4000||out.euArea.lines<10||out.euTrees<32||out.euSamples<1800||out.euFailed||out.euNotVisible||out.euRoad<350||out.euRoadOverlap||out.euLinesOutside||out.levanteBuildings!==76||Object.keys(out.levGroups).length!==11||out.levSamples<800||out.levMiss||out.levWrongCol||Math.abs(out.levArea-out.levExpected)>.01||out.bouTrees<16||out.bouSquares.pavement<8000||out.bouSquares.green<1700||out.bouSamples<1700||out.bouFailed||out.bouNotVisible||out.roadSamples<240||out.roadOverlay||out.trafficBlock||out.newBlocks!==11||out.voids!==17||out.water!==7||out.roofs<180||out.holeSamples<100||out.roofFailures||out.holesAtRoof||out.waterFailures||out.colliderFailures||out.groundFailures||out.patioSamples<2000||out.badPatio||out.panels<8||out.panelHits!==out.panels||out.facades<7||out.expected!==28||out.observed!==out.expected||out.samples<60||out.miss||out.badFloor||out.wrongCollider||out.below||out.min!==3||out.max!==8||out.pitched!==23||out.stepped!==77))throw Error('Mass regression');
  if(process.env.QA_APRON)fs.writeFileSync(process.env.QA_APRON,Buffer.from(await p.evaluate(()=>{window.qaApron=true;const j=qaJuanShot();window.qaApron=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
