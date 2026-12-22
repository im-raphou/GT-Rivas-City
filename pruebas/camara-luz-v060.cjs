const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_CAMARA_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaChaseSetup=()=>{
   document.querySelector('#enter').click();
   lighting(3); // same selector exposed as the fourth T position
   vehicleView=0;
   riding([-85.5,-11.2],forwardYaw(-.88,.40));clearMotion();roadLayer='ground';
   carStep(1/120);
   return qaChaseState();
 };
 window.qaChaseState=()=>{
   carStep(1/120);
   const p=carPos.toArray(),c=cam.position.toArray();
   return {id:vehicleView,name:driveViews[vehicleView].name,dist:Math.hypot(p[0]-c[0],p[2]-c[2]),lift:c[1]-p[1],mode:lightModes[mode].label};
 };
 window.qaChaseShot=()=>{
   vehicleView=0;firstCarCam=true;for(let i=0;i<34;i++)carStep(1/120);
   const [x,y,z]=carPos.toArray();document.body.classList.add('cinema');
   sun.target.position.set(x,y,z);sun.position.set(x+lightModes[mode].pos[0],y+lightModes[mode].pos[1],z+lightModes[mode].pos[2]);
   sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
   sky.position.copy(cam.position);renderer.render(scene,cam);
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1250,height:755}});
 const errors=[],network=[];
 p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
   await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof qaChaseState==='function',undefined,{timeout:85000});
   const low=await p.evaluate(()=>qaChaseSetup());
   await p.locator('#carView').click();const wide=await p.evaluate(()=>qaChaseState());
   await p.keyboard.press('KeyQ');const hood=await p.evaluate(()=>qaChaseState());
   assert.equal(low.name,'Baja');assert.equal(wide.name,'Amplia');assert.equal(hood.name,'Capó');
   assert(low.dist<wide.dist&&hood.dist<low.dist&&low.lift<wide.lift);
   assert.equal(low.mode,'LUZ DORADA');
   const shot=await p.evaluate(()=>qaChaseShot());
   fs.writeFileSync('../Rivas060_AlVolante.jpg',Buffer.from(shot,'base64'));
   assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
   console.log(JSON.stringify({low,wide,hood,errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
