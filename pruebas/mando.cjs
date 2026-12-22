const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
 try{
  const page=await browser.newPage({viewport:{width:980,height:640}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{
   const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
   window.controller=pad; Object.defineProperty(navigator,'getGamepads',{value:()=>[pad.connected?pad:null]});
  });
  const url=process.env.MANDO_URL || pathToFileURL(path.resolve(__dirname,'../Rivas_Sector01_v36.html')).href;
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:85000});
  await page.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000});
  await page.locator('#enter').click();
  const wait=(f,a)=>page.waitForFunction(f,a,{timeout:30000});
  await page.locator('.pad-status').waitFor();
  const walk=async y=>{
   await page.evaluate(y=>{controller.axes[1]=y;},y);
  };
  await walk(-.10);
  await wait(()=>rivasStatus().controller.axes.y===0);
  const old=await page.evaluate(()=>[rivasStatus().pos[0],rivasStatus().pos[2]]);
  await walk(-.95);
  await wait(p=>Math.hypot(rivasStatus().pos[0]-p[0],rivasStatus().pos[2]-p[1])>1.5,old);
  await walk(0);
  const facing=await page.evaluate(()=>rivasStatus().heading);
  await page.evaluate(()=>controller.axes[2]=.70);
  await wait(y=>Math.abs(rivasStatus().heading-y)>.14,facing);
  await page.evaluate(()=>{controller.axes[2]=0;controller.buttons[3]={value:1,pressed:true};});
  await wait(()=>rivasStatus().driving);
  await page.evaluate(()=>{controller.buttons[3]={value:0,pressed:false};controller.buttons[7]={value:.65,pressed:false};});
  await wait(()=>Math.abs(rivasStatus().controller.vehicleInput.throttle-.65)<.001 && Math.abs(rivasStatus().speed)>2.0);
  await page.evaluate(()=>{controller.axes[0]=-.74;controller.buttons[2]={value:1,pressed:true};});
  await wait(()=>rivasStatus().controller.vehicleInput.hand && rivasStatus().controller.vehicleInput.steering>.55);
  const outcome=await page.evaluate(()=>({speed:rivasStatus().speed,steer:rivasStatus().controller.vehicleInput.steering,throttle:rivasStatus().controller.vehicleInput.throttle}));
  await page.evaluate(()=>{controller.connected=false;});
  await wait(()=>!rivasStatus().controller.vehicleInput.throttle && !rivasStatus().controller.vehicleInput.hand && !rivasStatus().controller.vehicleInput.steering);
  await page.keyboard.down('KeyW');
  await wait(()=>rivasStatus().controller.vehicleInput.throttle===1);
  await page.keyboard.up('KeyW');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({deadzone:true,walk:true,look:true,toggleCar:true,...outcome,handbrake:true,disconnectClears:true,keyboardStillWorks:true,errors},null,2));
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
