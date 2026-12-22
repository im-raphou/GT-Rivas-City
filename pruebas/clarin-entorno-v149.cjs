const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-clarin149-')),'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require('./instrumentar-html.cjs')(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaClarin=async()=>{
  const E=clarinGround,meshes=Object.values(E.meshes),terrain=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  const old=[...Object.values(covibarNorthStreet.meshes),...Object.values(covibarComplexGround.meshes),...Object.values(covibarEntorno.meshes),...Object.values(partijaGround.meshes),...scene.children.filter(g=>g.name==='Clarín accesos pavimentados'||g.name==='Clarín escalones')];
  scene.updateMatrixWorld(true);
  for(const a of [...old,...terrain,...meshes])a.geometry.computeBoundingBox();
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3(),stats={},roofs=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of roofs)m.geometry.computeBoundingBox();
  const near=(m,x,z)=>{const a=m.geometry.boundingBox;return x>=a.min.x-.01&&x<=a.max.x+.01&&z>=a.min.z-.01&&z<=a.max.z+.01;};
  for(const [k,q] of Object.entries(E.samples)){
   let count=0,hit=0,above=0,safe=0,unique=0,oldOverlap=0,roofOverlap=0;
   for(let i=0;i<q.length;i+=Math.max(1,Math.floor(q.length/650))){
    const [x,y,z]=q[i];ray.set(origin.set(x,y+3,z),down);
    const p=ray.intersectObjects(meshes.filter(o=>near(o,x,z)),false),base=ray.intersectObjects(terrain.filter(o=>near(o,x,z)),false)[0];count++;
    if(p[0]?.object===E.meshes[k]&&Math.abs(p[0].point.y-y)<.006)hit++;
    if(new Set(p.map(h=>h.object)).size===1)unique++;
    if(p[0]&&base&&p[0].point.y-base.point.y>=.025)above++;
    if(E.safe(x,z,k))safe++;
    if(ray.intersectObjects(old.filter(o=>near(o,x,z)),false).length)oldOverlap++;
    ray.set(origin.set(x,y+45,z),down);if(ray.intersectObjects(roofs.filter(o=>near(o,x,z)),false).length)roofOverlap++;
   }
   stats[k]={count,hit,above,safe,unique,oldOverlap,roofOverlap,area:E.stats[k],triangles:q.length};
  }
  let roadChecks=0,roadOverlay=0,stepChecks=0,stepOverlay=0;
  for(const [q,w,k] of D.r)if(/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|steps)$/.test(k)){
   for(let j=1;j<q.length;j++){
    const a=q[j-1],b=q[j],L=projected(a,b);if(L<.01)continue;
    for(let i=0;i<=Math.ceil(L);i++){
     const x=mixR(a[0],b[0],i/Math.ceil(L)),z=mixR(a[1],b[1],i/Math.ceil(L));
     if(x<E.bounds[0]||x>E.bounds[2]||z<E.bounds[1]||z>E.bounds[3])continue;
     if(k==='steps')stepChecks++;else roadChecks++;
     ray.set(origin.set(x,heightAt(x,z)+3,z),down);if(ray.intersectObjects(meshes.filter(o=>near(o,x,z)),false).length){if(k==='steps')stepOverlay++;else roadOverlay++;}
    }
   }
  }
  const roots=E.trees.map(({x,y,z,r,h},i)=>{
   const m=new T.Matrix4(); E.bark.getMatrixAt(i,m);
   const p=new T.Vector3(0,-.5,0).applyMatrix4(m);
   return {x,z,grounded:Math.abs(p.y-y+.09)<.03,position:Math.abs(p.x-x)+Math.abs(p.z-z)<.001,safe:E.treeSafe(x,z),clear:clear(x,z),notRoad:!E.roadMask(x,z,.65),notWalk:!E.walkMask(x,z)};
  });
  const {axis,levels,flights,steps,maxRise,width}=clarinSteps;
  const lower=clarinAccess[0],upper=clarinAccess[1],walk=[];
  const bottom=lower?.to,top=upper?.to,all=[bottom,...axis,top];
  for(const order of [all,all.slice().reverse()]){
   const [x,z]=order[0];let y=heightAt(x,z),last=[x,z],distance=0,passed=0,fail=[],jump=0,cars=0;
   for(let i=1;i<order.length;i++){
    const a=order[i-1],b=order[i],L=projected(a,b),n=Math.ceil(L/.10);
    for(let s=1;s<=n;s++){
     const [x,z]=fundMix(a,b,s/n),state=navigation(x,z,'ground',y,.32,last);
     if(!state){fail.push([i,s,x,z,y]);continue;}
     if(clarinSteps.at(x,z)!==null&&navigation(x,z,'ground',y,.69,last))cars++;
     passed++;jump=Math.max(jump,Math.abs(y-state.y));distance+=Math.hypot(x-last[0],z-last[1]);last=[x,z];y=state.y;
    }
   }
   walk.push({distance,passed,fail,jump,vehiclesAdmitted:cars,end:y});
  }
  let paintHits=0,paintSupported=0,paintClear=0;
  for(const [x,y,z] of clarinRoadPaint.samples){
    ray.set(origin.set(x,y+3,z),down);
    const paint=ray.intersectObject(clarinRoadPaint.mesh,false)[0],asphalt=ray.intersectObjects(clarinRoadPaint.asphalt.filter(o=>near(o,x,z)),false)[0];
    if(paint&&Math.abs(paint.point.y-y)<.006)paintHits++;
    if(paint&&asphalt&&paint.point.y-asphalt.point.y>=.005&&paint.point.y-asphalt.point.y<=.030)paintSupported++;
    if(clear(x,z,true)&&!curbGrid.rise(x,z)&&!noCarStair(x,z,0))paintClear++;
  }
  const hash=async arr=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',arr))).map(v=>v.toString(16).padStart(2,'0')).join('');
  const positionHash=await hash(clarinRoadPaint.mesh.geometry.attributes.position.array),normalHash=await hash(clarinRoadPaint.mesh.geometry.attributes.normal.array);
  const paint={count:clarinRoadPaint.samples.length,paintHits,paintSupported,paintClear,groups:clarinRoadPaint.groups,positionHash,normalHash,bakeMatches:positionHash===clarinPaintBaked.positionsSHA256&&normalHash===clarinPaintBaked.normalsSHA256};
  const crossings=[];
  for(const [key,w] of [['paso-acceso-norte',3.7],['paso-avenida',6]]){
   const qs=clarinRoadPaintData[key],center=q=>q.reduce((p,r)=>[p[0]+r[0]/4,p[1]+r[1]/4],[0,0]),p0=center(qs[0]),p1=center(qs.at(-1)),L=projected(p0,p1),u=[(p1[0]-p0[0])/L,(p1[1]-p0[1])/L],c=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];
   const landings=[];
   for(const sign of [-1,1]){
    let hits=0,clearCount=0;for(const d of [.55,.85,1.15]){const x=c[0]+sign*u[0]*(w/2+d),z=c[1]+sign*u[1]*(w/2+d);ray.set(origin.set(x,heightAt(x,z)+3,z),down);const p=ray.intersectObject(E.meshes.paving,false)[0];if(p)hits++;if(clear(x,z))clearCount++;}
    landings.push({hits,clearCount});
   }
   crossings.push({key,width:w,bars:qs.length,spanCentres:L,landings});
  }

  const roofTone={buildings:expansionBuildings.clarinToneOnly.length,expected:Object.keys(clarinRoofToneData).length,rays:0,correct:0,fail:[]};
  const expect=new T.Color(0xaa6c5a);
  for(const r of expansionBuildings.clarinToneOnly){
   if(r.fit)roofTone.fail.push({id:r.id,why:'pitched'});
   const tris=T.ShapeUtils.triangulateShape(r.q.map(p=>new T.Vector2(...p)),[]);
   for(const t of tris)for(const w of [[.33,.33,.34],[.5,.25,.25]]){
    const x=t.reduce((a,i,j)=>a+r.q[i][0]*w[j],0),z=t.reduce((a,i,j)=>a+r.q[i][1]*w[j],0);roofTone.rays++;
    ray.set(origin.set(x,r.y+35,z),down);
    const hits=ray.intersectObjects(roofs.filter(o=>near(o,x,z)),false),h=hits.find(x=>Math.abs(x.point.y-r.y)<.007);
    if(!h){roofTone.fail.push({id:r.id,why:'miss',x,z});continue;}
    const c=h.object.geometry.attributes.color,i=h.face.a;
    if(hits[0].point.y-r.y>.08||heightAt(x,z)>r.y-.2||Math.abs(c.getX(i)-expect.r)+Math.abs(c.getY(i)-expect.g)+Math.abs(c.getZ(i)-expect.b)>.00001){roofTone.fail.push({id:r.id,why:'hidden or color',x,z});continue;}
    roofTone.correct++;
   }
  }

  return {crossings,roofTone,paint,stats,roadChecks,roadOverlay,stepChecks,stepOverlay,trees:E.trees.length,roots,rejected:E.rejected.length,stairs:{flights,steps,maxRise,width,rise:levels.at(-1)-levels[0],walk,accesses:clarinAccess.map(({trace,...x})=>x)},culling:scene.children.filter(m=>m.name.startsWith('FACADE DETAIL')&& !m.name.endsWith(' all')).map(m=>m.count).reduce((a,b)=>a+b,0)};
 };
 window.qaDrive=()=>{
  const R=EXPANSION.r[919][0],dist=[0];
  for(let i=1;i<R.length;i++)dist.push(dist.at(-1)+projected(R[i-1],R[i]));
  const total=dist.at(-1);
  function sample(s){
   s=Math.max(0,Math.min(total,s));let i=1;while(i<R.length-1&&dist[i]<s)i++;
   const a=R[i-1],b=R[i],L=dist[i]-dist[i-1],t=(s-dist[i-1])/L;
   return {x:mixR(a[0],b[0],t),z:mixR(a[1],b[1],t),dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L};
  }
  function near(x,z){
   let best={d:Infinity,s:0};for(let i=1;i<R.length;i++){
    const a=R[i-1],b=R[i],L=dist[i]-dist[i-1],dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const t=Math.max(0,Math.min(L,(x-a[0])*dx+(z-a[1])*dz)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
    if(d<best.d)best={d,s:dist[i-1]+t};
   }return best;
  }
  AmbientTraffic.toggle(false);const start=sample(4.5);riding([start.x,start.z],forwardYaw(start.dx,start.dz));roadLayer='ground';carTrack=null;keys.clear();const begin=collisionAudit.contacts;
  let maxDeviation=0,air=0,vMax=0,done=false,step=0,progress=0;
  for(let i=0;i<9500;i++){
   const n=near(carPos.x,carPos.z);progress=n.s;maxDeviation=Math.max(maxDeviation,n.d);if(n.s>total-4){done=true;break;}
   const lead=sample(n.s+Math.max(3,Math.min(7,3+Math.abs(carSpeed)*.4)));
   const want=forwardYaw(lead.x-carPos.x,lead.z-carPos.z),delta=Math.atan2(Math.sin(want-carYaw),Math.cos(want-carYaw));
   keys.clear();if(carSpeed<7.7)keys.add('KeyW');if(carSpeed>9.2)keys.add('KeyS');
   if(delta>.040)keys.add('KeyA');if(delta<-.040)keys.add('KeyD');
   carStep(1/120);if(carAir)air++;vMax=Math.max(vMax,carSpeed);step=i;
  }
  keys.clear();return {length:total,distance:progress-4.5,done,maxDeviation,contacts:collisionAudit.contacts-begin,air,layer:roadLayer,maxKmh:vMax*3.6,step};
 };
 window.qaVisit=()=>({active,god,here:[cam.position.x,cam.position.z],target:clarinMapPoint,clear:clear(...clarinMapPoint,true)});
 window.qaBlocks=()=>JSON.stringify(blocks);
 window.qaShot=(key)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [x,z]=key==='cruce'?[-526.33,-847.65]:clarinMapPoint,y=heightAt(x,z);
  if(key==='cruce'){cam.fov=52;cam.position.set(x-13,y+32,z+9);cam.lookAt(x,y+1,z);}
  else if(key==='aire'){cam.fov=52;cam.position.set(x-42,y+230,z+15);cam.lookAt(x,y+4,z);}
  else if(key==='norte'){cam.fov=55;cam.position.set(x+4,y+2.9,z-2);cam.lookAt(x+38,y+3,z-39);}
  else{cam.fov=55;cam.position.set(x-5,y+4.4,z+4);cam.lookAt(x-42,y+2,z+42);}
  cam.updateProjectionMatrix();sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
 };
 window.rivasStatus= `)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 try {
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const result=await p.evaluate(()=>qaClarin()),hash=crypto.createHash('sha256').update(await p.evaluate(()=>qaBlocks())).digest('hex');
  if(m){await p.getByRole('button',{name:'☰ Menú',exact:true}).tap();await p.getByRole('button',{name:'Mapa',exact:true}).tap();}else await p.keyboard.press('m');
  const start=await p.evaluate(()=>qaVisit());if(!start.god)await p.locator('#god').click();
  if(m)await p.locator('#clarinJump').tap();else await p.locator('#clarinJump').click();
  const visit=await p.evaluate(()=>qaVisit());
  const drive=await p.evaluate(()=>qaDrive());
  if(process.env.QA_PHOTO)for(const k of ['aire','norte','sur','cruce'])fs.writeFileSync(process.env.QA_PHOTO+k+'.jpg',Buffer.from(await p.evaluate(k=>qaShot(k),k),'base64'));
  console.log(JSON.stringify({mobile:m,result,hash,visit,drive,errors,network}));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  for(const [k,s] of Object.entries(result.stats)){assert.equal(s.count,s.hit,k);assert.equal(s.count,s.above,k);assert.equal(s.count,s.safe,k);assert.equal(s.count,s.unique,k);assert.equal(s.oldOverlap,0,k);assert.equal(s.roofOverlap,0,k);}
  assert.equal(result.roadOverlay,0);assert.equal(result.stepOverlay,0);
  assert(result.trees>=65);assert(result.roots.every(r=>r.grounded&&r.position&&r.safe&&r.clear&&r.notRoad&&r.notWalk));
  assert.equal(result.stairs.flights,5);assert(result.stairs.steps>=40&&result.stairs.maxRise<.16);
  assert(result.stairs.walk.every(r=>!r.fail.length&&!r.vehiclesAdmitted&&r.jump<=.36));
  assert(result.roofTone.buildings===result.roofTone.expected&&result.roofTone.rays===result.roofTone.correct&&!result.roofTone.fail.length);
  assert(result.paint.bakeMatches);
  assert(result.crossings.every(c=>c.landings.every(l=>l.hits>=2&&l.clearCount>=2)));
  assert(result.paint.count>0&&result.paint.paintHits===result.paint.count&&result.paint.paintSupported===result.paint.count&&result.paint.paintClear===result.paint.count);
  assert(drive.done&&drive.contacts===0&&drive.maxDeviation<.8&&drive.air===0);
  assert.equal(result.culling,57988);assert.equal(hash,'cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab');
  assert(visit.active&&visit.god&&visit.clear&&Math.hypot(visit.here[0]-visit.target[0],visit.here[1]-visit.target[1])<.05);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
