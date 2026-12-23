const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
 const mobile=!!process.env.QA_MOBILE;
 const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1440,height:810}});
 const errors=[],network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 const shown=async s=>assert(await p.locator(s).isVisible(),s+' invisible'),hidden=async s=>assert(!(await p.locator(s).isVisible()),s+' visible'),state=()=>p.evaluate(()=>rivasStatus());
 try{
  await p.goto(pathToFileURL(path.resolve(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html')).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:130000});await p.locator('#enter').click();
  if(mobile){await shown('.mobile-menu-toggle');await p.locator('.mobile-menu-toggle').tap();await shown('#mobileMenu');await hidden('#deskMenu');await p.getByRole('button',{name:'Mapa',exact:true}).tap();await shown('#map');console.log(JSON.stringify({mobile,errors,network,menu:'ok'}));return;}
  await shown('.desk-menu-toggle');await hidden('#deskMenu');await hidden('.viewbar');await p.keyboard.press('Escape');await shown('#deskMenu');
  const tabs=await p.locator('#deskMenu [role=tab]').allTextContents(); const ids=await p.locator('#deskMenu .desk-pages button[id]').evaluateAll(xs=>xs.map(x=>x.id));assert.equal(new Set(ids).size,ids.length);
  const old=await state();
  await p.keyboard.press('KeyG');assert.equal((await state()).god,old.god);
  await p.keyboard.press('Escape');await hidden('#deskMenu');await p.keyboard.press('KeyM');assert.equal((await state()).mapLarge,true);await p.keyboard.press('Escape');assert.equal((await state()).mapLarge,false);await hidden('#deskMenu');
  await p.keyboard.press('Escape');await shown('#deskMenu');await p.getByRole('tab',{name:'Carreteras',exact:true}).click();
  await p.locator('#cristoEntrance').click();await hidden('#deskMenu');const dest=await state();assert.equal(dest.facility,'cristoEntrance');assert.equal(dest.driving,true);
  await p.keyboard.press('Escape');await shown('#deskMenu');await p.getByRole('tab',{name:'Coche y cámara',exact:true}).click();await p.locator('#garage').click();await hidden('#deskMenu');
  const garage=await state();
  const shot=process.env.QA_SHOT;if(shot)await p.screenshot({path:shot});
  console.log(JSON.stringify({mobile,tabs,buttons:ids.length,escapePriority:true,blockedKey:true,cristo:dest.facility,garage:garage.garage,errors,network}));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
