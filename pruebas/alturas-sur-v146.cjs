const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-residencial144-')),'game.html'),m=!!process.env.QA_MOBILE;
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
  const fails=[],badIds=new Set(),palette={grafito:0x59636b,claro:0xb1b1a9,teja:0xa07559,arena:0xb1a58f};
  function inspect(id,tone,q,holes,roofY,shade,isTone,original){
   const all=[...q,...holes.flat()],tri=T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),holes.map(r=>r.map(p=>new T.Vector2(...p))));
   if(!tri.length){triMissing++;badIds.add(id);return;}
   const expect=new T.Color(palette[tone]??original).multiplyScalar(shade);
   for(const t of tri){
    if(area(t.map(i=>all[i]))<.002)continue;
    for(const w of [[1/3,1/3,1/3],[.58,.22,.20]]){
     const x=t.reduce((s,j,k)=>s+all[j][0]*w[k],0),z=t.reduce((s,j,k)=>s+all[j][1]*w[k],0);
     if(isTone)toneRays++;else rayCount++;
     rays.set(new T.Vector3(x,roofY+25,z),new T.Vector3(0,-1,0));
     const hits=rays.intersectObjects(sets.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false);
     const target=hits.find(v=>Math.abs(v.point.y-roofY)<.006);
     if(!target){miss++;badIds.add(id);if(fails.length<35)fails.push({id,x,z,roofY,hit:hits[0]?.point?.y,area:area(t.map(i=>all[i]))});continue;}
     if(hits[0].point.y-roofY>.08){hidden++;badIds.add(id);if(fails.length<35)fails.push({id,x,z,roofY,hidden:hits[0].point.y});}
     if(heightAt(x,z)>roofY-.20){below++;badIds.add(id);}
     const ca=target.object.geometry.attributes.color,k=target.face.a;
     if(Math.abs(ca.getX(k)-expect.r)+Math.abs(ca.getY(k)-expect.g)+Math.abs(ca.getZ(k)-expect.b)<.00001){if(isTone)toneCorrect++;else correct++;}
     else {wrongColor++;badIds.add(id);if(fails.length<35)fails.push({id,x,z,roofY,expected:expect.toArray(),actual:[ca.getX(k),ca.getY(k),ca.getZ(k)]});}
     if(!clear(x,z,true))clearSamples++;else badIds.add(id);
    }
   }
  }
  for(const r of c.residentialSouthMass){
   const {id,q,base,spans,tone,group}=r;const seed=Number(id)%10007||1;
   wrongCollider+=+(colliders.get(q)!==1);if(new Set(spans.map(s=>s.floors)).size>1)steps++;
   const sum=spans.reduce((a,{rings})=>a+area(rings[0])-rings.slice(1).reduce((a,p)=>a+area(p),0),0)/area(q);
   coverage=Math.min(coverage,sum);maxCoverage=Math.max(maxCoverage,sum);
   for(const s of spans){pieces++;shared+=s.shared;exposed+=s.exposed;if(Math.abs(s.roofY-base-s.floors*2.95-.31)>.00001)badIds.add(id);inspect(id,s.tone||tone,s.rings[0],s.rings.slice(1),s.roofY,.96+(seed%7)*.006,false,r.originalRoof);}
   reports[group]=(reports[group]||0)+1;
  }
  for(const r of c.southToneOnly){
   wrongCollider+=+(colliders.get(r.q)!==1);if(r.fit)badIds.add(r.id);
   inspect(r.id,r.tone,r.q,[],r.y,1,true);
  }
  for(const id of Object.keys(residentialDuplicateData)){const base=EXPANSION.b.find(r=>r[3]===id);if(!base||colliders.get(base[0])!==1)badIds.add(id);}
  return {expected:Object.keys(residentialSouthData).length,houses:c.residentialSouthMass.length,onlyTone:c.southToneOnly.length,steps,pieces,shared,exposed,reports,coverage,maxCoverage,rayCount,correct,toneRays,toneCorrect,miss,hidden,wrongColor,below,triMissing,wrongCollider,clearSamples,badIds:[...badIds],fails};
 };
 window.qaShot=(sector)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const centers={"03":[-555,-790],"09":[2530,1410],"11":[2490,1945],"10":[2611,3255]};const [x,z]=centers[sector],y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-155,y+235,z+150);cam.lookAt(x,y+3,z);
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
  const t=await p.evaluate(()=>qaNorth());console.log(JSON.stringify({mobile:m,t,colliderHash,errors,network}));
  if(process.env.QA_PHOTO)for(const z of ['03','09','11'])fs.writeFileSync(process.env.QA_PHOTO+z+'.jpg',Buffer.from(await p.evaluate(z=>qaShot(z),z),'base64'));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  assert.ok(t.expected===t.houses&&t.houses===27&&t.onlyTone===30&&t.steps===27&&t.coverage>.998&&t.maxCoverage<1.002);
  assert.ok(t.rayCount===t.correct&&t.toneRays===t.toneCorrect&&t.miss===0&&t.wrongColor===0&&t.below===0&&t.hidden===0&&t.triMissing===0&&t.wrongCollider===0);
  assert.equal(t.clearSamples,t.rayCount+t.toneRays);assert.deepEqual(t.badIds,[]);
  if(process.env.QA_COMPARE)assert.equal(colliderHash,JSON.parse(fs.readFileSync(process.env.QA_COMPARE,'utf8')).colliderHash);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
