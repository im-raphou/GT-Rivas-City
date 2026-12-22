const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_CENTRO_MENU_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36_Movil.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaCentroGet=()=>({god,pos:cam.position.toArray(),facility,goal:destination});
 window.qaCentroGod=(on)=>setGod(on);
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1});
 const errors=[],network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaCentroGod==='function',undefined,{timeout:85000});
  const read=()=>p.evaluate(()=>qaCentroGet());
  await p.locator('#enter').tap();
  const menu=p.locator('.mobile-menu-toggle'),centro=p.locator('summary').filter({hasText:/^Rivas Centro$/}),metro=p.locator('summary').filter({hasText:/^Metro$/});
  await menu.tap();A.ok(await centro.isVisible());A.ok(await metro.isVisible());await centro.tap();
  A.ok(await p.locator('#lorcaFacade').isVisible());A.ok(await p.locator('#bambuDoor').isVisible());A.ok(await p.locator('#rcParking').isVisible());
  A.ok(!(await p.locator('#metroPueblo').isVisible()));
  await p.evaluate(()=>qaCentroGod(false));const before=await read();
  await p.locator('#lorcaFacade').tap();const route=await read();
  A.deepEqual(route.pos,before.pos);A.equal(route.god,false);A.ok(route.goal?.length===2);A.ok(!(await p.locator('#mobileMenu').isVisible()));
  await menu.tap();if(!(await p.locator('#lorcaFacade').isVisible()))await centro.tap();
  await p.evaluate(()=>qaCentroGod(true));await p.locator('#lorcaFacade').tap();const teleported=await read();
  A.equal(teleported.facility,'culture');A.equal(teleported.goal,null);A.ok(Math.hypot(teleported.pos[0]-before.pos[0],teleported.pos[2]-before.pos[2])>2);
  A.ok(!(await p.locator('#mobileMenu').isVisible()));
  await p.setViewportSize({width:390,height:844});await menu.tap();await metro.tap();
  A.ok(await p.locator('#metroPueblo').isVisible());A.ok(await p.locator('#futura').isVisible());A.deepEqual(errors,[]);A.deepEqual(network,[]);
  console.log(JSON.stringify({grp:'Rivas Centro + Metro',route:route.goal,teleportedTo:teleported.facility,viewport:['844x390','390x844'],errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
