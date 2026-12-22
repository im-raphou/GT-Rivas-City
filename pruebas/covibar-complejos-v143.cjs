const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-complejos143-')),'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require("./instrumentar-html.cjs")(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaNorthBlocks=()=>JSON.stringify(blocks);
 window.qaNorth=()=>{
  scene.updateMatrixWorld(true);
  const c=expansionBuildings,sets=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of sets)m.geometry.computeBoundingBox();
  const rays=new T.Raycaster(),colliders=new Map(),reports={};
  for(const b of blocks)colliders.set(b.q,(colliders.get(b.q)||0)+1);
  const area=(q)=>Math.abs(q.reduce((sum,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return sum+(x-q[0][0])*(v-q[0][1])-(z-q[0][1])*(u-q[0][0]);},0))*.5;
  let pieces=0,steps=0,wrongCollider=0,miss=0,correct=0,hidden=0,wrongColor=0,below=0,shared=0,exposed=0,triMissing=0,coverage=1,maxCoverage=1,clearSamples=0,rayCount=0,toneRays=0,toneCorrect=0;
  const fails=[],palette={grafito:0x59636b,claro:0xb1b1a9,teja:0xa07559};
  function inspect(id,tone,q,holes,roofY,shade,isTone,floor){
   const all=[...q,...holes.flat()],tri=T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),holes.map(r=>r.map(p=>new T.Vector2(...p))));
   if(!tri.length){triMissing++;return;}
   const expect=new T.Color(floor<=2?palette.claro:palette[tone]).multiplyScalar(shade);
   for(const t of tri){
    if(area(t.map(i=>all[i]))<.002)continue;
    for(const w of [[1/3,1/3,1/3],[.58,.22,.20]]){
     const x=t.reduce((s,j,k)=>s+all[j][0]*w[k],0),z=t.reduce((s,j,k)=>s+all[j][1]*w[k],0);
     if(isTone)toneRays++;else rayCount++;
     rays.set(new T.Vector3(x,roofY+25,z),new T.Vector3(0,-1,0));
     const hits=rays.intersectObjects(sets.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false);
     const target=hits.find(v=>Math.abs(v.point.y-roofY)<.006);
     if(!target){miss++;if(fails.length<35)fails.push({id,x,z,roofY,hit:hits[0]?.point?.y,area:area(t.map(i=>all[i]))});continue;}
     if(hits[0].point.y-roofY>.08){hidden++;if(fails.length<35)fails.push({id,x,z,roofY,hidden:hits[0].point.y});}
     if(heightAt(x,z)>roofY-.20)below++;
     const ca=target.object.geometry.attributes.color,k=target.face.a;
     if(Math.abs(ca.getX(k)-expect.r)+Math.abs(ca.getY(k)-expect.g)+Math.abs(ca.getZ(k)-expect.b)<.00001){if(isTone)toneCorrect++;else correct++;}
     else {wrongColor++;if(fails.length<35)fails.push({id,x,z,roofY,expected:expect.toArray(),actual:[ca.getX(k),ca.getY(k),ca.getZ(k)]});}
     if(!clear(x,z,true))clearSamples++;
    }
   }
  }
  for(const r of c.complexMass){
   const {id,q,base,spans,tone,group}=r;const seed=Number(id)%10007||1;
   wrongCollider+=+(colliders.get(q)!==1);if(new Set(spans.map(s=>s.floors)).size>1)steps++;
   const sum=spans.reduce((a,{rings})=>a+area(rings[0])-rings.slice(1).reduce((a,p)=>a+area(p),0),0)/area(q);
   coverage=Math.min(coverage,sum);maxCoverage=Math.max(maxCoverage,sum);
   for(const s of spans){pieces++;shared+=s.shared;exposed+=s.exposed;inspect(id,tone,s.rings[0],s.rings.slice(1),s.roofY,.96+(seed%7)*.006,false,s.floors);}
   reports[group]=(reports[group]||0)+1;
  }
  for(const r of []){
   wrongCollider+=+(colliders.get(r.q)!==1);
   inspect(r.id,r.tone,r.q,[],r.y,1,true);
  }
  return {expected:Object.keys(covibarComplexData).length,houses:c.complexMass.length,onlyTone:0,steps,pieces,shared,exposed,reports,coverage,maxCoverage,rayCount,correct,toneRays,toneCorrect,miss,hidden,wrongColor,below,triMissing,wrongCollider,clearSamples,fails};
 };
 window.qaGround=()=>{
  const E=covibarComplexGround,meshList=Object.values(E.meshes),old=Object.values(covibarNorthStreet.meshes),terrain=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3(),stats={},roofs=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of roofs)m.geometry.computeBoundingBox();
  for(const [k,q] of Object.entries(E.samples)){
   let count=0,hit=0,above=0,safe=0,unique=0,oldOverlap=0,roofOverlap=0;
   for(let i=0;i<q.length;i+=Math.max(1,Math.floor(q.length/1100))){
    const [x,y,z]=q[i];ray.set(origin.set(x,y+3,z),down);
    const p=ray.intersectObjects(meshList,false),base=ray.intersectObjects(terrain,false)[0];count++;
    if(p[0]?.object===E.meshes[k]&&Math.abs(p[0].point.y-y)<.006)hit++;
    if(new Set(p.map(h=>h.object)).size===1)unique++;
    if(p[0]&&base&&p[0].point.y-base.point.y>=.025)above++;
    if(E.safe(x,z,k)&&clear(x,z,true))safe++;
    if(ray.intersectObjects(old,false).length)oldOverlap++;
    ray.set(origin.set(x,y+45,z),down);
    if(ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false).length)roofOverlap++;
   }
   stats[k]={count,hit,above,safe,unique,oldOverlap,roofOverlap,area:E.stats[k],triangles:q.length};
  }
  let roadChecks=0,roadOverlay=0;
  for(const [q,w,k] of D.r)if(/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway)$/.test(k)){
   for(let j=1;j<q.length;j++){
    const a=q[j-1],b=q[j],L=projected(a,b);if(L<.01)continue;
    for(let i=0;i<=Math.ceil(L);i++){
     const x=mixR(a[0],b[0],i/Math.ceil(L)),z=mixR(a[1],b[1],i/Math.ceil(L));
     if(x<E.bounds[0]||x>E.bounds[2]||z<E.bounds[1]||z>E.bounds[3])continue;
     roadChecks++;ray.set(origin.set(x,heightAt(x,z)+3,z),down);if(ray.intersectObjects(meshList,false).length)roadOverlay++;
    }
   }
  }
  const inF=(x,z,r)=>inside(x,z,r[0])&&!r.slice(1).some(q=>inside(x,z,q));
  const pools=E.features.water.map(r=>E.samples.water.filter(([x,y,z])=>inF(x,z,r)).reduce((a,p)=>a+p[3],0));
  return {stats,roadChecks,roadOverlay,pools,trees:E.trees.length,rejected:E.rejected.length,safeTrees:E.trees.filter(t=>E.treeSafe(t.x,t.z)).length};
 };
 window.qaVisit=()=>({target:covibarMapPoint,here:playerXZ(),active,god,clear:clear(...covibarMapPoint,true),road:curbGrid.carriageway(...covibarMapPoint)});
 window.qaShot=(east)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [L,Tt,R,B]=covibarComplexGround.bounds,x=east?L+(R-L)*.69:L+(R-L)*.29,z=east?Tt+(B-Tt)*.36:Tt+(B-Tt)*.67,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-110,y+155,z+100);cam.lookAt(x,y+3,z);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const raw=await p.evaluate(()=>qaNorthBlocks()),colliderHash=crypto.createHash('sha256').update(raw).digest('hex');
  if(process.env.QA_BASELINE){console.log(JSON.stringify({colliderHash,errors,network}));return;}
  const t=await p.evaluate(()=>qaNorth()),g=await p.evaluate(()=>qaGround());
  const open=async()=>{if(m){await p.getByRole('button',{name:'☰ Menú',exact:true}).tap();await p.getByRole('button',{name:'Mapa',exact:true}).tap();}else await p.keyboard.press('m');};
  await open();const initial=await p.evaluate(()=>qaVisit());
  if(!initial.god)await p.locator('#god').click();
  if(m)await p.locator('#covibarJump').tap();else await p.locator('#covibarJump').click();
  const visit=await p.evaluate(()=>qaVisit());assert.ok(visit.active&&visit.god&&visit.clear&&visit.road&&Math.hypot(visit.here[0]-visit.target[0],visit.here[1]-visit.target[1])<.05);
  if(m)assert.equal(await p.locator('#mobileMenu').isVisible(),false);
  console.log(JSON.stringify({mobile:m,t,g,visit,colliderHash,errors,network}));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaShot(false)),'base64'));
  if(process.env.QA_EAST)fs.writeFileSync(process.env.QA_EAST,Buffer.from(await p.evaluate(()=>qaShot(true)),'base64'));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  assert.ok(t.expected===t.houses+t.onlyTone&&t.houses===8&&t.steps===8&&t.coverage>.998&&t.maxCoverage<1.002);
  assert.ok(t.rayCount===t.correct&&t.toneRays===t.toneCorrect&&t.miss===0&&t.wrongColor===0&&t.below===0&&t.hidden===0&&t.triMissing===0&&t.wrongCollider===0);
  assert.equal(t.clearSamples,t.rayCount+t.toneRays);
  assert.equal(g.roadOverlay,0); assert.ok(g.roadChecks>100&&g.pools.length===3&&g.pools.every(a=>a>50));
  for(const v of Object.values(g.stats)){assert.equal(v.count,v.hit);assert.equal(v.count,v.above);assert.equal(v.count,v.safe);assert.equal(v.count,v.unique);assert.equal(v.oldOverlap,0);assert.equal(v.roofOverlap,0);}
  assert.equal(g.trees,g.safeTrees);
  if(process.env.QA_COMPARE)assert.equal(colliderHash,JSON.parse(fs.readFileSync(process.env.QA_COMPARE,'utf8')).colliderHash);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
