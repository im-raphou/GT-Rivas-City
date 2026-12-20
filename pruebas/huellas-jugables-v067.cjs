const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_HUELLAS_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 function replaySkid(point,dir,steer,keyMode){
  const [x,z]=point,dt=1/120,d0=skidIndex;
  riding([x,z],dir);roadLayer='ground';carPos.y=heightAt(x,z);carSpeed=14;
  velocityX=-Math.sin(dir)*14;velocityZ=-Math.cos(dir)*14;carMode=1;keys.clear();
  if(keyMode==='drift'){keys.add(steer);keys.add('Space');}
  else {carMode=0;keys.add('KeyS');}
  let maxSlip=0;
  for(let i=0;i<118;i++){
   carStep(dt);maxSlip=Math.max(maxSlip,slipMps);if(i===56)keys.delete('Space');
  }
  keys.clear();return {made:skidIndex-d0,slip:maxSlip,end:[carPos.x,carPos.z],entryRoad:roadGrip(x,z,'ground').name};
 }
 window.qaSkids=()=>{
  const way=guidedBambu.geometry(),trials=[];
  for(let i=3;i<way.length-4;i+=5){
   const a=way[i],b=way[i+1],x=a[0],z=a[1],dir=forwardYaw(b[0]-x,b[1]-z);
   if(!clear(x,z)||outsideCut(x,z)||parking.isCut(x,z,.9)||roadGrip(x,z,'ground').loose)continue;
   const hit=replaySkid(a,dir,'KeyD','drift');trials.push({start:a,dir,...hit});
  }
  trials.sort((a,b)=>b.made-a.made);
  const best=trials[0];skidCount=skidIndex=0;skidGeo.setDrawRange(0,0);
  const brake=replaySkid(best.start,best.dir,'KeyD','brake');
  const end=replaySkid(best.start,best.dir,'KeyD','drift');
  const a=skidPos.array, widths=[];
  for(let v=0;v<skidCount;v++){const i=v*18;widths.push(Math.hypot(a[i]-a[i+15],a[i+2]-a[i+17]));}
  const x=best.start[0],z=best.start[1],y=heightAt(x,z),axis=-Math.sin(best.dir),axisZ=-Math.cos(best.dir);
  cam.position.set(x-6*axis-7*axisZ,y+5.25,z-6*axisZ+7*axis);cam.lookAt((x+end.end[0])/2,y+.46,(z+end.end[1])/2);cam.fov=65;cam.updateProjectionMatrix();sky.position.copy(cam.position);
  renderer.render(scene,cam);
  const pic=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
  return {best,end,brake,minWidth:Math.min(...widths),maxWidth:Math.max(...widths),geometry:skidGeo.drawRange.count,bufferBytes:skidTint.array.byteLength+a.byteLength,pic};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1440,height:940}});
 const errors=[],network=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaSkids==='function',undefined,{timeout:85000});
  if(process.env.QA_MOBILE)await p.locator('#enter').tap();else await p.locator('#enter').click();
  const r=await p.evaluate(()=>qaSkids());
  fs.writeFileSync(process.env.QA_SHOT||'../Huellas067.jpg',Buffer.from(r.pic,'base64'));
  delete r.pic;console.log(JSON.stringify({r,errors,network}));
  assert(r.end.made>8&&r.maxWidth>.29&&r.minWidth>.22);
  assert.equal(r.brake.made,0); assert(r.geometry>=r.end.made*6);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
