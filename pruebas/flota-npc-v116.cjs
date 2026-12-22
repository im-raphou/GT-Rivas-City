const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_NPC_'+Date.now()+'_'+Math.random().toString(36).slice(3)+'.html');
 const old='return {toggle,status,update,blocksPoint,contact,impact};';
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 assert(source.includes(old));
 fs.writeFileSync(n,source.replace(old,`return {toggle,status,update,blocksPoint,contact,impact,
  qa:()=>({circuits,vehicles,position,motorwayCars})};`).replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaNpcFleet=()=>{
  const {circuits,vehicles,position,motorwayCars}=AmbientTraffic.qa(),families={},byRoute={};
  const fleetModels=new Map(),initialRoutes=new Map(vehicles.map(a=>[a,a.c]));
  for(const a of vehicles){
   const f=a.spec,id=f.id;
   const body=a.body.children[0].geometry,info=families[id]??={cars:0,ratios:[f.L,f.H,f.W],visibleMeshes:a.body.children.length,geos:[],city:0,a3:0};
   info.cars++;info[a.motor?'a3':'city']++;
   if(!info.geos.includes(body.uuid))info.geos.push(body.uuid);
   if(!fleetModels.has(id))fleetModels.set(id,a);
  }
  for(const c of circuits)byRoute[c.name]=[...new Set(vehicles.filter(a=>a.c===c).map(a=>a.spec.id))];
  const fund=circuits.find(c=>c.name==='FUNDICIÓN'),p=position(fund,28);
  cam.position.set(p.x,p.y+4,p.z);const idle={x:p.x+10000,z:p.z+10000,y:p.y+10};
  const reserved=vehicles.filter(a=>a.c===fund);
  for(let i=0;i<180;i++)AmbientTraffic.update(.05,cam,idle,{live:true,night:false});
  const car=reserved.find(a=>a.body.visible&&a.v>3.1),before=car.v,actor=position(fund,car.s+11.5);
  let min=Infinity,lit=false,brake=100,overlap=0;
  for(let i=0;i<154;i++){
   AmbientTraffic.update(.05,cam,actor,{live:true,night:false});
   lit||=car.braking&&car.body.userData.tail.material.emissiveIntensity>.9;
   brake=Math.min(brake,car.v);
   min=Math.min(min,Math.hypot(car.p.x-actor.x,car.p.z-actor.z));
   const a=AmbientTraffic.contact(actor.x,actor.y,actor.z,forwardYaw(actor.dx,actor.dz));
   overlap=Math.max(overlap,a.depth);
  }
  for(let i=0;i<125;i++)AmbientTraffic.update(.05,cam,idle,{live:true,night:false});
  const resumed=car.v,finalBrakes=car.braking;
  const route=vehicles.every(v=>v.c===initialRoutes.get(v)&&Number.isFinite(v.v));
  // Check that the actual contact boundary adapts to size while elevated traffic stays separate.
  for(const a of vehicles)a.body.visible=false;
  const fleet=[];
  for(const [id,a] of fleetModels){
   a.body.visible=true;
   const {x,y,z,dx,dz}=a.p,d=a.spec.L*.436+1.36,yaw=forwardYaw(dx,dz);
   const inner=AmbientTraffic.contact(x+dx*(d-.08),y,z+dz*(d-.08),yaw);
   const outer=AmbientTraffic.contact(x+dx*(d+.08),y,z+dz*(d+.08),yaw);
   const above=AmbientTraffic.contact(x,y+a.spec.H+.5,z,yaw);
   fleet.push({id,hull:d,in:inner.depth,out:outer.depth,above:above.depth,mesh:a.body.children[0].geometry.attributes.position.count});
   a.body.visible=false;
  }
  // Controlled lineup for visual QA, not an extra production spawn.
  const X=p.x,Z=p.z,Y=heightAt(X,Z);
  [...fleetModels.values()].forEach((a,i)=>{
   a.body.visible=true;a.body.position.set(X+2.9*(i-2),Y,Z);a.body.rotation.y=.54;
   npcModel.braking(a.body,i===2||i===3);
  });
  active=false;drivingCar=false;car.visible=false;lighting(1);
  cam.position.set(X+7.5,Y+5.25,Z+12.6);cam.lookAt(X,Y+.85,Z);cam.fov=52;cam.updateProjectionMatrix();sky.position.copy(cam.position);
  renderer.render(scene,cam);
  const photo=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  return {families,byRoute,city:vehicles.length-motorwayCars.length,a3:motorwayCars.length,route,fleet,before,min,brake,lit,resumed,finalBrakes,overlap,photo};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enterDrive').click({timeout:100000});
  const out=await p.evaluate(()=>qaNpcFleet());
  if(out.photo&&process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(out.photo,'base64'));
  delete out.photo;console.log(JSON.stringify({out,errors}));
  assert.equal(Object.keys(out.families).length,5);
  assert.ok(Object.values(out.families).every(f=>f.city>0&&f.a3>0&&f.geos.length===1&&f.visibleMeshes<=11));
  assert.ok(Object.values(out.byRoute).every(f=>f.length>=4));
  assert.ok(out.a3>40&&out.city>=30&&out.route);
  assert.equal(out.overlap,0);assert.ok(out.lit&&out.brake<out.before*.6&&out.resumed>2.8);
  assert.ok(out.fleet.every(h=>h.in>.05&&h.out===0&&h.above===0));
  assert.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
