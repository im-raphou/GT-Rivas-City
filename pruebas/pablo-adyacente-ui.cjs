const assert=require('node:assert/strict'),{chromium,devices}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 for(const mobile of process.env.QA_MOBILE_ONLY?[true]:[false,true]){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
 try{
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1150,height:768}});
  const errors=[],network=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
  await p.goto(pathToFileURL(path.resolve(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html')).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000});
  if(mobile){
   await p.locator('#enter').tap();
   await p.locator('.mobile-menu-toggle').tap();
   await p.getByRole('button',{name:'Mapa',exact:true}).tap();
  }else{
   await p.locator('#enter').click();
   await p.keyboard.press('KeyM');
  }
  if(!(await p.evaluate(()=>rivasStatus().mapLarge)))await p.locator('#expand').click();
  await p.waitForTimeout(410);
  const bounds=await p.locator('#map').boundingBox();
  assert.ok(bounds&&bounds.width>20);
  assert.equal(await p.evaluate(()=>rivasStatus().god),true);
  const target=[-197,-113.9];
  const px=await p.evaluate(([x,z])=>{const [l,t,r,b]=rivasStatus().expansion.extent, n=document.querySelector('#map').width, s=(n-28)/Math.max(r-l,b-t);return [.5+(x-(l+r)/2)*s/n,.5+(z-(t+b)/2)*s/n]},target);
  const click=[bounds.x+px[0]*bounds.width,bounds.y+px[1]*bounds.height];
  if(mobile)await p.touchscreen.tap(...click);else await p.mouse.click(...click);
  console.log(JSON.stringify({mobile,pre:target,px,bounds,out:(await p.evaluate(()=>{const s=rivasStatus();return [s.pos,s.mapLarge,s.god,document.querySelector('#notice').textContent]}))}));
  await p.waitForFunction(([x,z])=>{const [a,,c]=rivasStatus().pos;return Math.hypot(a-x,c-z)<28&&!rivasStatus().mapLarge;},target,{timeout:25000});
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log(JSON.stringify({mobile,final:(await p.evaluate(()=>rivasStatus())).pos}));
 }finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exit(1)});
