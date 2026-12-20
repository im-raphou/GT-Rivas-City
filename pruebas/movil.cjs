const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, devices} = require('playwright');

;(async () => {
 const browser = await chromium.launch({
  headless:true, executablePath:process.env.CHROMIUM || undefined,
  args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']
 });
 try {
  const page = await browser.newPage({...devices['iPhone 13'], viewport:{width:844,height:390}, deviceScaleFactor:1});
  const errors=[], external=[];
  page.on('pageerror',err=>{errors.push(String(err));console.error(err);}); page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
  const url = process.env.MOVIL_URL || pathToFileURL(path.resolve(__dirname,'../Rivas_Sector01_v36_Movil.html')).href;
  const origin = new URL(url).origin;
  page.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).origin!==origin)external.push(req.url());});
  page.on('response',resp=>{if(resp.status()>=400)errors.push(resp.status()+' '+resp.url());});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:85000}); console.log('HTML loaded');
  const state=()=>page.evaluate(()=>rivasStatus());
  const shown=async s=>assert(await page.locator(s).isVisible(),s+' no visible');
  const hidden=async s=>assert(!(await page.locator(s).isVisible()),s+' por error visible');
  const br=await page.context().newCDPSession(page);
  const point=async selector=>{
   const b=await page.locator(selector).boundingBox();
   assert(b&&b.x>=0&&b.y>=0&&b.x+b.width<=844.01&&b.y+b.height<=390.01,selector+' fuera de la pantalla');
   return {x:b.x+b.width*.5,y:b.y+b.height*.5};
  };
  await page.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000}); console.log('WebGL ready');
  await page.locator('#enter').tap();
  await shown('.mobile-menu-toggle'); await hidden('.viewbar'); await hidden('.map');
  await shown('#carToggle'); await hidden('#lighting');
  assert.equal((await state()).active,true);
  await page.locator('.mobile-menu-toggle').tap();
  await shown('#mobileMenu'); await shown('#cristoEntrance');
  const group = page.locator('#metroPueblo').locator('xpath=ancestor::details').first();
  await group.locator('summary').tap();
  await shown('#metroPueblo');
  await group.locator('summary').tap();

  await page.getByRole('button',{name:'Mapa',exact:true}).tap();
  await shown('#map'); await hidden('#cristoEntrance');
  await page.locator('#expand').tap();
  assert.equal((await state()).mapLarge,true);
  await page.getByRole('button',{name:/Cerrar ×/}).tap();
  assert.equal((await state()).mapLarge,false);
  await hidden('#mobileMenu');
  await page.locator('.mobile-menu-toggle').tap();
  await page.locator('#cristoEntrance').tap();
  await hidden('#mobileMenu'); await shown('#brake');
  const start=await state();
  assert.equal(start.driving,true);
  assert.equal(start.facility,'cristoEntrance');
  const gas=await point('[data-key="KeyW"]'), left=await point('[data-key="KeyA"]');
  assert(gas.x-left.x>490,'controles no separados por pulgares');
  await br.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...gas,id:1}]});
  await page.waitForFunction((p)=>Math.hypot(rivasStatus().carPos[0]-p[0],rivasStatus().carPos[2]-p[2])>2.25,start.carPos,{timeout:25000});
  const straight=await state();
  await br.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...gas,id:1},{...left,id:2}]});
  await page.waitForFunction(yaw=>Math.abs(rivasStatus().carYaw-yaw)>.035,straight.carYaw,{timeout:25000});
  const turning=await state();
  await br.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert(turning.speed>1,'aceleración no aplicada');
  if(process.env.MOVIL_SCREEN)await page.screenshot({path:process.env.MOVIL_SCREEN});
  await page.setViewportSize({width:390,height:844});
  await shown('.mobile-menu-toggle'); await shown('[data-key="KeyW"]');
  await page.locator('.mobile-menu-toggle').tap();
  await shown('#mobileMenu');
  await page.getByRole('button',{name:'Mapa',exact:true}).tap();
  await shown('#map');
  await page.getByRole('button',{name:/Cerrar ×/}).tap();
  await hidden('#mobileMenu'); await shown('#carToggle');
  assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
  console.log(JSON.stringify({landscape:'844x390',portrait:'390x844',url,menus:'opened map, expanded map, closed, teleported and drove',straightMeters:Math.hypot(straight.carPos[0]-start.carPos[0],straight.carPos[2]-start.carPos[2]),steerRadians:Math.abs(turning.carYaw-straight.carYaw),speed:turning.speed,errors,external}));
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
