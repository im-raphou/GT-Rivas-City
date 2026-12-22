const {chromium,devices}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n='QA_APARCADO_'+process.pid+'.html',mobile=!!process.env.QA_MOBILE;
 fs.writeFileSync(n,fs.readFileSync(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8')
  .replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
   let lastExitFoot;
   window.qaPark={
    start:(level)=>{
     const p=level==='parking'?parking.sample(73):{x:142,z:-40,dx:1,dz:0};
     const v=level==='parking'?3.85:0;
     riding([p.x-p.dz*v,p.z+p.dx*v],forwardYaw(p.dx,p.dz));
     roadLayer=level;if(level==='parking')carPos.y=parking.floor(73);
     cam.position.set(carPos.x,carPos.y+6,carPos.z);
    },
    speed:a=>{carSpeed=a;velocityX=a;},
    state:()=>({in:drivingCar,visible:car.visible,layer:drivingCar?roadLayer:walkLayer,foot:cam.position.toArray(),car:carPos.toArray(),pose:car.position.toArray(),yaw:carYaw,installed:carModelId,blocked:parkedBlocks(carPos.x,carPos.y,carPos.z,parkedLayer),otherFloor:parkedBlocks(carPos.x,carPos.y+2.7,carPos.z,parkedLayer),doors:doorLandings(drivingCar?roadLayer:parkedLayer).length}),
    walk:()=>{
     lastExitFoot=cam.position.clone();const k=carYaw+Math.PI/2;
     yaw=k;keys.add('KeyW');for(let i=0;i<60;i++)stepFoot(1/60);
     keys.clear();return cam.position.distanceTo(lastExitFoot);
    },
    return:()=>cam.position.copy(lastExitFoot),
    wrong:()=>{cam.position.copy(lastExitFoot);cam.position.y+=2.7;},
    draw:()=>minimap(),
    photo:()=>{
     cam.lookAt(carPos.x,carPos.y+.7,carPos.z);sky.position.copy(cam.position);
     lighting(0);renderer.render(scene,cam);
     return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
   };window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const control=()=>mobile?p.locator('#carToggle').tap({timeout:4000}):p.keyboard.press('c');
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enter').click({timeout:110000});
  const proof=[];
  for(const level of ['ground','parking']){
   await p.evaluate(level=>qaPark.start(level),level); const state=()=>p.evaluate(()=>qaPark.state());
   const origin=await state();assert.equal(origin.layer,level);assert.ok(origin.doors>0,JSON.stringify(origin));
   await p.evaluate(()=>qaPark.speed(12));await control();assert.equal((await state()).in,true);
   await p.evaluate(()=>qaPark.speed(0));await control();
   const out=await state();assert.equal(out.in,false);assert.equal(out.layer,level);assert.equal(out.visible,true);
   assert.deepEqual(out.pose,origin.car);assert.equal(out.blocked,true);assert.equal(out.otherFloor,false);assert.ok(Math.hypot(out.car[0]-out.foot[0],out.car[2]-out.foot[2])>1.3);
   const walked=await p.evaluate(()=>qaPark.walk());assert.ok(walked>3,JSON.stringify(out));
   await control();assert.equal((await state()).in,false);
   await p.evaluate(()=>qaPark.draw());
   await p.evaluate(()=>qaPark.wrong());await control();assert.equal((await state()).in,false);
   await p.evaluate(()=>qaPark.return());await control();
   const inAgain=await state();assert.equal(inAgain.in,true);assert.equal(inAgain.layer,level);assert.deepEqual(inAgain.car,origin.car);assert.equal(inAgain.yaw,origin.yaw);assert.equal(inAgain.installed,origin.installed);
   proof.push({level,position:out.car,actorDistance:Math.hypot(out.car[0]-out.foot[0],out.car[2]-out.foot[2]),walked,reentered:inAgain.in});
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({mobile,proof,errors}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
