const {chromium,devices}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n='QA_PERSONAJE_'+process.pid+'.html',mobile=!!process.env.QA_MOBILE;
 fs.writeFileSync(n,fs.readFileSync(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8')
  .replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
   const qaFigure=scene.children.find(o=>o.name==='Jugador · a pie');
   window.qaWalker={
    setup:()=>{riding([142,-40],-Math.PI/2);},
    angles:()=>qaFigure.children.filter(o=>o.isGroup).map(o=>o.rotation.x),
    tick:(draw=false)=>{
     const v=walkerView.camera(1/60,!drivingCar,false);
     if(draw){v.updateMatrixWorld();sky.position.copy(v.position);renderer.render(scene,v);}
     return {third:walkerView.enabled,actor:qaFigure.position.toArray(),seen:qaFigure.visible,drive:drivingCar,parked:car.visible,car:carPos.toArray(),camera:v.position.toArray(),isFollow:v===walkerView.view};
    },
    walk:()=>{const p=cam.position.clone();keys.add('KeyW');for(let i=0;i<34;i++){stepFoot(1/60);walkerView.camera(1/60,true,false);}keys.clear();return cam.position.distanceTo(p);},
    jump:()=>{const y=cam.position.y;keys.add('Space');for(let i=0;i<13;i++)stepFoot(1/60);keys.clear();return cam.position.y-y;},
    picture:()=>{window.qaWalker.tick(true);return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];}
   };window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enter').click({timeout:110000});
  await p.evaluate(()=>qaWalker.setup());
  const control=()=>mobile?p.locator('#carToggle').tap():p.keyboard.press('c');
  const tick=()=>p.evaluate(()=>qaWalker.tick());
  const initial=await tick();assert.equal(initial.drive,true);assert.equal(initial.seen,false);
  await control();const out=await tick();assert.equal(out.drive,false);assert.equal(out.parked,true);assert.equal(out.seen,false);
  if(mobile){
   await p.locator('.mobile-menu-toggle').tap();
   await p.locator('summary').filter({hasText:'Ajustes'}).tap();
   await p.locator('#footView').tap();assert.equal(await p.locator('#mobileMenu').isVisible(),false);
  }else await p.keyboard.press('q');
  const follow=await tick();assert.equal(follow.seen,true);assert.equal(follow.isFollow,true);
  assert.deepEqual(follow.car,initial.car);assert.ok(Math.hypot(follow.actor[0]-follow.camera[0],follow.actor[2]-follow.camera[2])>=.88);
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaWalker.picture()),'base64'));
  await control();const again=await tick();assert.equal(again.drive,true);assert.equal(again.seen,false);assert.equal(again.isFollow,false);
  await control();const walk=await p.evaluate(()=>qaWalker.walk()),angles=await p.evaluate(()=>qaWalker.angles());
  assert.ok(walk>1.3);assert.ok(angles.some(v=>Math.abs(v)>.12));
  const jump=await p.evaluate(()=>qaWalker.jump());assert.ok(jump>.30);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({mobile,follow,walk,angles,jump,errors}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
