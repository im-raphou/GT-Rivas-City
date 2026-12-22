const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
 try{
  const p=await b.newPage({...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const url=pathToFileURL(path.resolve('Rivas_Sector01_v36_Movil.html')).href;
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:85000});
  await p.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000});
  await p.locator('#enter').tap();
  const hud=p.locator('#routeHud'),menu=p.locator('.mobile-menu-toggle');
  assert.equal(await hud.isVisible(),false);
  await p.keyboard.press('KeyG');
  await menu.tap(); await p.locator('summary').filter({hasText:/^Rivas Centro$/}).tap();
  await p.locator('#hallWalk').tap();
  await hud.waitFor({state:'visible',timeout:20000});
  assert.match(await hud.innerText(),/Ruta aprox\.|En línea recta/);
  const old=await p.locator('#routeArrow').evaluate(e=>e.style.transform);
  await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(t=>document.querySelector('#routeArrow').style.transform!==t,old,{timeout:20000});
  await p.keyboard.up('ArrowLeft');
  await p.setViewportSize({width:390,height:844}); const box=await hud.boundingBox();
  assert.ok(box && box.x>=0 && box.x+box.width<=390);
  await menu.tap(); await hud.waitFor({state:'hidden',timeout:12000});
  await p.locator('.mobile-menu-close').tap(); await hud.waitFor({state:'visible',timeout:12000});
  await p.keyboard.press('Delete');await hud.waitFor({state:'hidden',timeout:12000});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({fullscreenMapNotNeeded:true,reactsToTurn:true,portraitFits:true,drawerHides:true,clearHides:true,errors}));
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
