const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_PISTA_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaTrack=()=>({active,drivingCar,facility,layer:roadLayer,x:carPos.x,z:carPos.z});
 window.qaTrackRun=fast=>{
 const t=jumpTrack,dt=1/120;
 if(fast){riding([t.x0+t.crest-46,t.z0],-Math.PI/2);velocityX=carSpeed=200/3.6;}
 let air=0,peak=0,first=null,last=null,shot=null,airSpeed=0;
 for(let j=0;j<3200;j++){
  const prev=carAir;carStep(dt);
  if(carAir){
    air++;
    if(!first){first=carPos.x-t.x0;airSpeed=carSpeed*3.6;}
    peak=Math.max(peak,carPos.y-carAir.ground);
    if(!shot&&!fast&&air===45){
      const x=carPos.x,z=carPos.z,y=carPos.y;
      cam.position.set(x-13,y+4.0,z+10);cam.lookAt(x+7,y-1.6,z);cam.fov=65;cam.updateProjectionMatrix();sky.position.copy(cam.position);
      sun.target.position.set(x,y,z);sun.position.set(x-180,y+260,z-250);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,cam);shot=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
  }else if(prev){last=carPos.x-t.x0;break;}
  if(carPos.x>t.x0+t.L-6||Math.abs(carPos.z-t.z0)>1.2)break;
 }
 return {first,last,airSec:air*dt,peak,speed:airSpeed,x:carPos.x,z:carPos.z,facility,shot};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1440,height:940}});
 const errors=[],network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaTrack==='function',undefined,{timeout:85000});
  if(process.env.QA_MOBILE){
   await p.locator('#enter').tap();
   await p.locator('.mobile-menu-toggle').tap();
   await p.getByText('Explorar',{exact:true}).tap();
   await p.locator('#jumpTrack').tap();
  }else{
   await p.locator('#enter').click();
   if(await p.locator('#moreControls').isVisible())await p.locator('#moreControls').click();
   await p.locator('#jumpTrack').click();
  }
  const spawned=await p.evaluate(()=>qaTrack());
  assert(spawned.active&&spawned.drivingCar&&spawned.facility==='jumpTrack'&&spawned.layer==='ground');
  let touch;
  if(process.env.QA_MOBILE){
   const gas=await p.getByRole('button',{name:'Acelerar',exact:true}).boundingBox();
   touch=await p.context().newCDPSession(p);
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:gas.x+gas.width/2,y:gas.y+gas.height/2}]});
  }
  else await p.keyboard.down('w');
  const normal=await p.evaluate(()=>qaTrackRun(false));
  const fast=await p.evaluate(()=>qaTrackRun(true));
  if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('w');
  if(normal.shot)fs.writeFileSync(process.env.QA_SHOT||'../Rivas064_Salto.jpg',Buffer.from(normal.shot,'base64'));
  delete normal.shot;delete fast.shot;
  console.log(JSON.stringify({spawned,normal,fast,errors,network}));
  for(const a of [normal,fast])assert(a.first>166&&a.first<174&&a.last>a.first&&a.airSec>.8&&a.peak>1.0,JSON.stringify(a));
  assert(fast.speed>180);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
