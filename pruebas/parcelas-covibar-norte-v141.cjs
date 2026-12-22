const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'rivas-cp141-')),'game.html'),mobile=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require('./instrumentar-html.cjs')(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaPlots141=async(baseline)=>{
  const P=urbanPlots,region=(x,z)=>x>=-131&&x<=366&&z>=-2261&&z<=-1976;
  const digest=async(array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',array))).map(v=>v.toString(16).padStart(2,'0')).join('');
  const old=[];
  for(const [kind,meshes] of Object.entries(P.meshes))for(const m of meshes){
   const b=m.geometry.boundingBox;if(b.min.z>-1976){const attrs=m.geometry.attributes;old.push([kind,attrs.position.count,await digest(attrs.position.array),await digest(attrs.normal.array),await digest(attrs.color.array)]);}
  }
  const colliderHash=await digest(new TextEncoder().encode(JSON.stringify(blocks)));
  if(baseline)return {old,colliderHash,stats:P.stats};
  const gs=P.meshes.ground.filter(m=>m.geometry.boundingBox.max.z<-1976);
  const ws=P.meshes.divisions.filter(m=>m.geometry.boundingBox.max.z<-1976);
  const ts=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  for(const m of ts)if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const candidates=(ms,x,z)=>ms.filter(m=>{const b=m.geometry.boundingBox;return b.min.x<=x&&b.max.x>=x&&b.min.z<=z&&b.max.z>=z;});
  const rayAt=(x,y,z,ms)=>{ray.set(origin.set(x,y+3,z),down);return ray.intersectObjects(candidates(ms,x,z),false)[0];};
  const buildings=surveyFootprints([...D.b,...EXPANSION.b].filter(b=>b[0].some(p=>region(...p))).map(b=>b[0]));
  const t={old,colliderHash,stats:P.stats,ground:0,groundVisible:0,groundM2:0,wall:0,wallVisible:0,internal:0,outer:0,buildingConflicts:0,roadConflicts:0,roadCenters:0,roadIntrusions:0,below:0,errors:[]};
  const report=(type,x,z,y,v)=>{if(t.errors.length<20)t.errors.push({type,x,z,y,actual:v?.point.y})};
  for(const [x,y,z,A] of P.samples.ground){
   if(!region(x,z))continue;
   t.ground++;t.groundM2+=A;
   const hit=rayAt(x,y,z,gs);
   if(hit&&Math.abs(hit.point.y-y)<.018)t.groundVisible++;else report('ground',x,z,y,hit);
   if(buildings(x,z))t.buildingConflicts++;
   if(curbGrid.carriageway(x,z))t.roadConflicts++;
   const floorHit=rayAt(x,y,z,ts);if(floorHit&&floorHit.point.y>y-.020)t.below++;
  }
  for(const [x,y,z,shared] of P.samples.divisions){
   if(!region(x,z))continue;t.wall++;if(shared)t.internal++;else t.outer++;
   const hit=rayAt(x,y,z,ws);
   if(hit&&Math.abs(hit.point.y-y)<.045)t.wallVisible++;else report('wall',x,z,y,hit);
   if(buildings(x,z))t.buildingConflicts++;
   if(curbGrid.carriageway(x,z))t.roadConflicts++;
  }
  for(const [q,w,type] of D.r){
   if(!/^(residential|tertiary|secondary|primary|footway|cycleway|path|service|living_street)$/.test(type))continue;
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i],L=projected(a,b);
    for(let j=.35;j<L;j+=.65){
     const x=mixR(a[0],b[0],j/L),z=mixR(a[1],b[1],j/L);if(!region(x,z))continue;
     t.roadCenters++;if(rayAt(x,heightAt(x,z),z,[...gs,...ws]))t.roadIntrusions++;
    }
   }
  }
  return t;
 };
 window.qaShot141=(east)=>{
   active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
   const x=east?205:17,z=east?-2090:-2115,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-110,y+155,z+100);cam.lookAt(x,y+3,z);
   sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
   sky.position.copy(cam.position);renderer.render(scene,cam);
   return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus =`)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try {
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const t=await p.evaluate(base=>qaPlots141(base),!!process.env.QA_BASELINE);
  console.log(JSON.stringify({mobile,t,errors,network}));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  if(process.env.QA_BASELINE)return;
  if(process.env.QA_COMPARE){const prev=JSON.parse(fs.readFileSync(process.env.QA_COMPARE)).t;assert.deepEqual(t.old,prev.old);assert.equal(t.colliderHash,prev.colliderHash);}
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaShot141(false)),'base64'));
  if(process.env.QA_EAST)fs.writeFileSync(process.env.QA_EAST,Buffer.from(await p.evaluate(()=>qaShot141(true)),'base64'));
  assert.ok(t.ground>300&&t.ground===t.groundVisible&&t.wall>100&&t.wall===t.wallVisible&&t.internal>20&&t.outer>20);
  assert.ok(t.buildingConflicts===0&&t.roadConflicts===0&&t.roadIntrusions===0&&t.roadCenters>500&&t.below===0);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1)});
