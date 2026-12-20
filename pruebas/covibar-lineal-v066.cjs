const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_COVIBAR_LINEAL_'+Date.now()+'.html');
 const source=process.env.QA_GAME||'Rivas_Sector01_v36.html';
 fs.writeFileSync(n,fs.readFileSync(source,'utf8').replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaLineal=()=>({
  rejected:covibarLineal.excluded,
  accepted:[...covibarLineal.ids].map(([id,f])=>{
   const row=D.b.find(b=>b[3]===id),q=row[0], k=datumOf(q), section=sections.get(sectionName(row));
   const colliders=blocks.filter(b=>b.q===q).length,seed=(Number(id)%10007)*.1;
   let facadeTris=0,maxY=-Infinity,floors;
   for(let i=0;i<section.walls.length;i+=17){
    if(section.walls[i+16]<10||section.walls[i+16]>=12||section.walls[i+15]!==seed)continue;
    floors=section.walls[i+14];facadeTris++;maxY=Math.max(maxY,section.walls[i+1]);
   }
   return {...f,facadeTris:facadeTris/3,colliders,floors,base:k.cy,newHeight:maxY-k.cy,beforeHeight:D.coreFacade?.[id]?.[0]?4*2.99+.47:row[1]};
  })
 });
 window.qaLinealShot=([x,z,elev,tx,tz,field])=>{
  active=false;drivingCar=false;aerial=true;document.body.classList.add('cinema');lighting(1);scene.fog.density=.00066;
  const g=heightAt(tx,tz);
  cam.fov=field;cam.updateProjectionMatrix();cam.position.set(x,heightAt(x,z)+elev,z);cam.lookAt(tx,g+5,tz);
  sun.target.position.set(tx,g,tz);sun.position.set(tx-230,g+290,tz+160);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1440,height:940}});
 const errors=[],network=[];
 p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaLineal==='function',undefined,{timeout:85000});
  if(process.env.QA_MOBILE)await p.locator('#enter').tap();else await p.locator('#enter').click();
  const data=await p.evaluate(()=>qaLineal());
  assert.equal(data.accepted.length,22);
  assert.equal(data.rejected.length,12);
  for(const a of data.accepted){
   assert.equal(a.colliders,1);
   assert.equal(a.floors,4);
   assert.ok(Math.abs(a.newHeight-a.beforeHeight)<1e-8);
   assert.equal(a.facadeTris,a.corners*2);
   assert.ok(a.sills>0);
  }
  assert.ok(data.rejected.some(r=>r.id==='666205254'&&r.height===7.5));
  const trace=await p.evaluate(rows=>qaLinealShot(rows),JSON.parse(process.env.QA_CAM||"[12,-420,28,90,-535,64]"));
  fs.writeFileSync(process.env.QA_SHOT||'../Covibar066_Bloques.jpg',Buffer.from(trace,'base64'));
  console.log(JSON.stringify({data,errors,network}));
  assert.deepEqual(errors,[]);
  assert.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
