const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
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
 window.qaModelState=()=>({id:carModelId,box:new T.Box3().setFromObject(carModel.group).getSize(new T.Vector3()).toArray(),meshes:carModel.group.children.length,axles:wheels.map(w=>[w.position.x,w.position.z]),doorLeaves:carModel.doors.length,tune:garage.tuning(),setup:garage.setup,aero:{neon:carModel.group.children.some(o=>o.name==='Neón inferior'&&o.visible),pieces:carModel.shell.children.filter(o=>o.userData.cosmetic&&o.visible).length},stored:JSON.parse(localStorage.getItem('rivas.v58.garage')||'null')});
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
   garage.close();roadLayer='ground';carSpeed=0;lighting(1);vehicleFX.tick(1/120);if(!vehicleFX.status.signal)vehicleFX.toggleLights();vehicleFX.toggleDoor(0);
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
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1250,height:740}});
 const errors=[],network=[];
 p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaWorkshop==='function',undefined,{timeout:85000});
  const ready=await p.evaluate(()=>qaWorkshop());assert(ready.open&&ready.near);
  const rows=[];
  const models=['hatch','coupe','gt','offroad','kumo','regente'];
  for(const id of models){
   await p.locator('[data-model="'+id+'"]').click();rows.push(await p.evaluate(()=>qaModelState()));
  }
  assert.deepEqual(rows.map(r=>r.id),models);
  assert(rows.every(r=>r.axles.length===4&&r.doorLeaves===2&&r.tune.model===r.id));
  assert(new Set(rows.map(r=>r.box.map(v=>v.toFixed(2)).join('/'))).size===6);
  await p.locator('[data-model="kumo"]').click();
  await p.locator('[data-kind="motor"][data-choice="1"]').click();
  await p.locator('[data-page="style"]').click();
  for(const [kind,i] of [['body',2],['skirt',2],['wing',2],['neon',1]])await p.locator('[data-kind="'+kind+'"][data-choice="'+i+'"]').click();
  const tune=await p.evaluate(()=>qaModelState());
  assert(tune.tune.motor===1&&tune.setup.skirt===2&&tune.setup.wing===2&&tune.setup.neon===1&&tune.aero.pieces===2&&tune.aero.neon);
  await p.locator('[data-model="regente"]').click();
  const isolated=await p.evaluate(()=>qaModelState());assert(isolated.setup.skirt===0&&isolated.setup.wing===0&&isolated.setup.neon===0&&isolated.aero.pieces===0&&!isolated.aero.neon);
  if(!process.env.NO_IMAGES){
   const image=await p.evaluate(()=>qaVehicleRender([4.1,-5.7]));
   fs.writeFileSync('../Regente067.jpg',Buffer.from(image,'base64'));
   await p.evaluate(()=>qaWorkshop());
  }
  await p.locator('[data-model="kumo"]').click();
  if(!process.env.NO_IMAGES){
   await p.locator('[data-kind="neon"][data-choice="1"]').scrollIntoViewIfNeeded();
   await p.evaluate(()=>qaGarageRender());
   await p.screenshot({path:'../Kumo067_Taller.jpg',type:'jpeg',quality:94});
  }
  const fx=await p.evaluate(()=>qaFX());
  assert(fx.still.signal&&fx.still.door[0]>.95&&Math.abs(fx.angle)>.9);
  assert(fx.forced.braking&&fx.forced.live>4&&fx.forced.door[0]<.05);
  assert(fx.decayed.live===0);
  await p.reload({timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaWorkshop==='function',undefined,{timeout:85000});
  const before=await p.evaluate(()=>qaWorkshop());
  assert(before.setup.model==='kumo');
  const restored=await p.evaluate(()=>qaModelState());
  assert(restored.setup.skirt===2&&restored.setup.wing===2&&restored.setup.neon===1&&restored.aero.pieces===2&&restored.aero.neon);
  await p.locator('[data-page="style"]').click();
  for(const [kind,i] of [['skirt',2],['wing',2],['neon',1]])assert.equal(await p.locator('[data-kind="'+kind+'"][data-choice="'+i+'"]').getAttribute('aria-pressed'),'true');
  await p.locator('#resetGarage').click();
  const reset=await p.evaluate(()=>qaModelState());assert(reset.setup.skirt===0&&reset.setup.wing===0&&reset.setup.neon===0&&!reset.aero.neon&&reset.aero.pieces===0);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log(JSON.stringify({models:rows.map(({id,box,axles,doorLeaves})=>({id,box,axles,doorLeaves})),tune:tune.tune,aero:tune.aero,fx,storage:true,isolated:true,reset:true,errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
