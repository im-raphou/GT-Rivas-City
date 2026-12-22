const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  const c=expansionBuildings,sets=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of sets)m.geometry.computeBoundingBox();
  const rays=new T.Raycaster(), colliders=new Map();
  for(const b of blocks){colliders.set(b.q,(colliders.get(b.q)||0)+1);}
  const roofMap=new Map(c.pitched.map(f=>[f.q,f]));
  let verified=0, below=0, hidden=0, missing=0, wrongCollider=0, tested=0,lostLevels=0;
  let minCoverage=1;
  const area=(q)=>Math.abs(q.reduce((sum,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return sum+(x-q[0][0])*(v-q[0][1])-(z-q[0][1])*(u-q[0][0]);},0))*.5;
  for(const entry of c.stepped){
   wrongCollider+=+(colliders.get(entry.q)!==1);lostLevels+=+(new Set(entry.spans.map(o=>o.floors)).size!==2);
   minCoverage=Math.min(minCoverage,entry.spans.reduce((a,b)=>a+area(b.p),0)/area(entry.q));
   for(const v of entry.spans){
    const q=v.p,qs=q.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(qs,[]);
    if(!tri.length){missing++;continue;}
    for(const pick of tri){
     if(area(pick.map(i=>q[i]))<.015)continue;
     const x=pick.reduce((s,j)=>s+q[j][0],0)/3,z=pick.reduce((s,j)=>s+q[j][1],0)/3;
     tested++;rays.set(new T.Vector3(x,v.roofY+26,z),new T.Vector3(0,-1,0));
     const hits=rays.intersectObjects(sets.filter(zm=>{const b=zm.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false);
     const wanted=roofMap.get(q)?.roofY([x,z])??v.roofY;
     const target=hits.find(h=>Math.abs(h.point.y-wanted)<.006);
     if(target){
      verified++;if(hits[0].point.y-wanted>.30)hidden++;
      if(heightAt(x,z)>v.roofY-.15)below++;
     }else missing++;
    }
   }
  }
  const e=enebroParking, a=e.samples.asphalt.filter((_,i)=>!(i%73)), b=e.samples.island.filter((_,i)=>!(i%9));let buried=0,bad=0,nav=0,hit=0;
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  for(const [k,q] of [['asphalt',a],['island',b]])for(const [x,z] of q){
   rays.set(new T.Vector3(x,heightAt(x,z)+3,z),new T.Vector3(0,-1,0));
   const g=rays.intersectObjects(terrain.filter(m=>{const b=m.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
   const surf=rays.intersectObject(e.meshes[k],false)[0]?.point?.y;
   bad+=+(!Number.isFinite(surf));buried+=+(g>surf);
  }
  for(const q of e.routes)for(let i=1;i<q.length;i++){
   const A=q[i-1],B=q[i],steps=Math.ceil(projected(A,B)/.7);
   for(let j=0;j<steps;j++){
    const [x,z]=fundMix(A,B,(j+.5)/steps);nav++;
    if(!navigation(x,z,'ground',heightAt(x,z),.80,[x,z]))hit++;
   }
  }
  const counts={},families=new Set();let slopeTests=0,roofErrors=0,roofsWithoutBothSlopes=0,roofColliderErrors=0;
  for(const f of c.pitched){
   families.add(f.family);counts[f.family]=(counts[f.family]||0)+1;
   const b=EXPANSION.b.find(row=>row[3]===f.id);
   roofColliderErrors+=+(colliders.get(b[0])!==1);
   const fits=sets.filter(o=>f.q.some(([x,z])=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}));
   let signs=0;
   for(const t of T.ShapeUtils.triangulateShape(f.q.map(p=>new T.Vector2(...p)),[]))for(const sign of [-1,1]){
    const p=f.clip(t.map(i=>f.q[i]),sign);if(p.length<3||area(p)<.03)continue;
    const x=p.reduce((a,b)=>a+b[0],0)/p.length,z=p.reduce((a,b)=>a+b[1],0)/p.length;
    rays.set(new T.Vector3(x,f.y+6,z),new T.Vector3(0,-1,0));const h=rays.intersectObjects(fits,false)[0];
    roofErrors+=+(!h||Math.abs(h.point.y-f.roofY([x,z]))>.012);slopeTests++;signs|=sign<0?1:2;
   }
   roofsWithoutBothSlopes+=+(signs!==3);
  }
  return {roofs:{count:c.pitched.length,families:families.size,counts,slopeTests,roofErrors,roofsWithoutBothSlopes,roofColliderErrors},expected:Object.keys(lowTierFit).length,buildings:c.stepped.length,tested,verified,below,hidden,missing,wrongCollider,lostLevels,minCoverage,
   eneo:{area:e.area,checked:a.length+b.length,buried,bad,nav,hit,trees:e.trees.length}};


 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=window.qaApron?1990:1893,z=window.qaApron?-1509:-1524,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x+54,y+64,z+42);cam.lookAt(x,y+2,z+2);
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
  if(out&&(out.expected!==out.buildings||out.tested!==out.verified||out.expected<35||out.below||out.hidden||out.missing||out.wrongCollider||out.lostLevels||out.minCoverage<.9998||out.eneo.area.asphalt<1700||out.eneo.area.island<140||out.eneo.buried||out.eneo.bad||out.eneo.hit||out.eneo.trees<4||out.roofs.count!==23||out.roofs.families!==5||out.roofs.roofErrors||out.roofs.roofsWithoutBothSlopes||out.roofs.roofColliderErrors))throw Error('Stepped footprints failed');
  if(process.env.QA_APRON)fs.writeFileSync(process.env.QA_APRON,Buffer.from(await p.evaluate(()=>{window.qaApron=true;const j=qaJuanShot();window.qaApron=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
