const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_COCHES_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaWorkshop=()=>{
  document.querySelector('#enter').click();
  const p=parking.sample(garage.point.station),g=garage.point;
  riding([g.x,g.z],forwardYaw(p.dx,p.dz));
  carPos.y=g.y;roadLayer='parking';car.position.copy(carPos);car.rotation.y=carYaw;garage.open();
  return {open:garage.on,near:garage.near(),setup:garage.setup};
 };
 window.qaModelState=()=>({id:carModelId,box:new T.Box3().setFromObject(carModel.group).getSize(new T.Vector3()).toArray(),meshes:carModel.group.children.length,axles:wheels.map(w=>[w.position.x,w.position.z]),doorLeaves:carModel.doors.length,tune:garage.tuning(),setup:garage.setup,stored:JSON.parse(localStorage.getItem('rivas.v58.garage')||'null')});
 window.qaVehicleRender=(angle)=>{
  // Real WebGL scene/render, on an asphalt pullout by the lower avenue.
  const x=-57,z=-39,y=heightAt(x,z);
  garage.close();riding([x,z],.41);car.visible=true;car.position.set(x,y,z);car.rotation.y=.41;lighting(1);
  vehicleFX.tick(1/120);
  document.body.classList.add('cinema');
  const [dx,dz]=angle;cam.position.set(x+dx*.79,y+1.94,z+dz*.79);cam.lookAt(x,y+.68,z);
  sun.target.position.set(x,y,z);sun.position.set(x-80,y+110,z-65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
 };
 window.qaGarageRender=()=>{
   const p=parking.sample(garage.point.station),g=garage.point;car.position.set(g.x,g.y,g.z);car.rotation.y=forwardYaw(p.dx,p.dz);
   const v=garage.camera();scene.fog.density=.00037;renderer.shadowMap.needsUpdate=true;
   sky.position.copy(v.position);renderer.render(scene,v);
 };
 window.qaFX=()=>{
   garage.close();roadLayer='ground';carSpeed=0;vehicleFX.toggleLights();vehicleFX.toggleDoor(0);
   for(let i=0;i<60;i++)vehicleFX.tick(1/120);
   const still=vehicleFX.status,angle=carModel.doors[0].pivot.rotation.y;
   slipMps=4.2;velocityX=2;velocityZ=-11;carSpeed=12;
   for(let i=0;i<70;i++)vehicleFX.tick(1/120,{brake:true,drift:true});
   const forced=vehicleFX.status;
   cam.position.set(carPos.x+6,carPos.y+2.6,carPos.z+6.6);cam.lookAt(carPos.x,carPos.y+.6,carPos.z);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   carSpeed=0;velocityX=velocityZ=0;for(let i=0;i<180;i++)vehicleFX.tick(1/120);
   return {still,angle,forced,decayed:vehicleFX.status};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1250,height:740}});
 const errors=[],network=[];
 p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaWorkshop==='function',undefined,{timeout:85000});
  const ready=await p.evaluate(()=>qaWorkshop());assert(ready.open&&ready.near);
  const rows=[];
  for(const id of ['hatch','coupe','gt','offroad']){
   await p.locator('[data-model="'+id+'"]').click();
   rows.push(await p.evaluate(()=>qaModelState()));
  }
  assert.deepEqual(rows.map(r=>r.id),['hatch','coupe','gt','offroad']);
  assert(rows.every(r=>r.axles.length===4&&r.doorLeaves===2&&r.tune.model===r.id));
  assert(new Set(rows.map(r=>r.box.map(v=>v.toFixed(2)).join('/'))).size===4);
  await p.locator('[data-model="coupe"]').click();
  await p.locator('[data-kind="motor"][data-choice="1"]').click();
  await p.locator('[data-kind="brakes"][data-choice="2"]').click();
  await p.locator('[data-kind="spring"][data-choice="1"]').click();
  await p.locator('[data-page="style"]').click();
  await p.locator('[data-kind="body"][data-choice="2"]').click();
  const tune=await p.evaluate(()=>qaModelState());
  assert(tune.tune.motor===1&&tune.tune.brakes===2&&tune.tune.suspension===2&&tune.stored.fleet.coupe.body===2);
  await p.locator('[data-model="hatch"]').click();
  assert((await p.evaluate(()=>qaModelState())).tune.brakes===0);
  await p.locator('[data-model="coupe"]').click();
  assert((await p.evaluate(()=>qaModelState())).tune.brakes===2);
  if(!process.env.NO_IMAGES){
   await p.locator('[data-page="parts"]').click();
   await p.evaluate(()=>qaGarageRender());
   await p.screenshot({path:'../GT_Rivas_v058_Taller.jpg',type:'jpeg',quality:94});
  }
  const fx=await p.evaluate(()=>qaFX());
  assert(fx.still.signal&&fx.still.door[0]>.95&&Math.abs(fx.angle)>.9);
  assert(fx.forced.braking&&fx.forced.live>4&&fx.forced.door[0]<.05);
  assert(fx.decayed.live===0);
  if(!process.env.NO_IMAGES)for(const id of ['hatch','coupe','gt','offroad']){
   await p.evaluate(()=>qaWorkshop());
   await p.locator('[data-model="'+id+'"]').click();
   const shot=await p.evaluate(()=>qaVehicleRender([4.1,-5.7]));
   fs.writeFileSync('../Coche058-'+id+'.jpg',Buffer.from(shot,'base64'));
  }
  await p.reload({timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaWorkshop==='function',undefined,{timeout:85000});
  const before=await p.evaluate(()=>qaWorkshop());
  assert(before.setup.model===(process.env.NO_IMAGES?'coupe':'offroad'));
  const restored=await p.evaluate(()=>qaModelState());assert(restored.stored.fleet.coupe.brakes===2);
  await p.locator('[data-model="coupe"]').click();
  await p.locator('#resetGarage').click();
  assert((await p.evaluate(()=>qaModelState())).tune.brakes===0);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log(JSON.stringify({models:rows.map(({id,box,axles,doorLeaves})=>({id,box,axles,doorLeaves})),tune:tune.tune,fx,storage:true,errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
