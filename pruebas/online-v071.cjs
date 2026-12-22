const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {resolve}=require('node:path');
const {readFileSync}=require('node:fs');
(async()=>{
 const srv=spawn(process.execPath,['servidor/online.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'}});
 let browser,browserPhone;
 try{
  const [line]=await once(srv.stdout,'data');
  const base=line.toString().trim().split(' ').at(-1);
  console.error('Servidor en '+base);
  const opts={executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process','--disable-background-timer-throttling','--disable-renderer-backgrounding']};
  browser=await chromium.launch(opts);
  browserPhone=await chromium.launch(opts);
  const a=await browser.newPage({viewport:{width:920,height:545}});
  const b=await browserPhone.newPage({...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390},deviceScaleFactor:1});
  const errors=[],sockets=[];
  for(const p of [a,b]){
   if(process.env.QA_SOFTWARE)await p.route('**/assets/juego.js',async route=>{
    const body=readFileSync(resolve('docs/assets/juego.js'),'utf8')
     .replaceAll('requestAnimationFrame(frame);','setTimeout(()=>frame(performance.now()),33);')
     .replace('if (stamp !== renderKey', 'if (window.qaDrawOnline || stamp !== renderKey')
     .replace('renderer.render(scene, view);','if(window.qaDrawOnline){renderer.render(scene, view);window.qaDrawOnline=false;}');
    await route.fulfill({status:200,contentType:'text/javascript',body});
   });
   p.on('response',r=>{if(r.status()>=400)console.error(r.status()+' '+r.url());});
   p.on('console',m=>{if(m.type()==='error')console.error(m.text());});
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   p.on('websocket',ws=>{sockets.push(ws.url());console.error('WebSocket '+sockets.length);});
  }
  await a.goto(base+'/',{waitUntil:'domcontentloaded'});
  console.error('HTML escritorio cargado');
  await a.locator('#enterOnline').click({timeout:90000});
  await a.waitForFunction(()=>rivasStatus().online.connected,{},{timeout:90000});
  console.error('Entró escritorio');
  await b.goto(base+'/movil.html',{waitUntil:'domcontentloaded'});
  console.error('HTML móvil cargado');
  await b.locator('#enterOnline').tap({timeout:90000});
  await Promise.all([a,b].map(p=>p.waitForFunction(()=>rivasStatus().online.connected&&rivasStatus().online.total===2&&rivasStatus().online.peers.length===1,{},{polling:100,timeout:90000})));
  const state=p=>p.evaluate(()=>{const {online,carPos,active}=rivasStatus();return {online,carPos,active};});const [s,t]=await Promise.all([state(a),state(b)]);
  assert.equal(s.online.peers[0].id,t.online.id);
  assert.equal(t.online.peers[0].id,s.online.id);
  assert.equal(s.online.peers[0].kind,'car');
  console.error('Dos clientes conectados');
  await a.bringToFront();
  await a.keyboard.down('KeyW');
  await a.waitForFunction(p=>Math.hypot(rivasStatus().carPos[0]-p[0],rivasStatus().carPos[2]-p[2])>8,s.carPos,{polling:100,timeout:35000});
  await a.keyboard.up('KeyW');
  console.error('Coche de escritorio avanzó');
  const lights=!(await a.evaluate(()=>rivasStatus().physics.effects.signal));
  await a.keyboard.press('KeyY');
  await b.bringToFront();
  await b.waitForFunction(({p,lights})=>{
    const car=rivasStatus().online.peers[0];
    return car?.kind==='car'&&car?.lights===lights&&Math.hypot(car.actual[0]-p[0],car.actual[2]-p[2])>8;
  },{p:s.carPos,lights},{polling:100,timeout:55000});
  console.error('Desplazamiento y luces visibles en móvil');
  if(process.env.QA_PHOTO){
   if(process.env.QA_SOFTWARE){await b.evaluate(()=>{window.qaDrawOnline=true;});await b.waitForFunction(()=>window.qaDrawOnline===false,{},{polling:100,timeout:30000});}
   await b.screenshot({path:process.env.QA_PHOTO,timeout:45000});
  }
  await b.locator('#carToggle').tap({timeout:20000});
  await a.bringToFront();
  await a.waitForFunction(()=>rivasStatus().online.peers[0]?.kind==='foot',{},{timeout:55000});
  await b.bringToFront();
  await b.locator('#onlineLeave').tap({timeout:20000});
  await a.bringToFront();
  await a.waitForFunction(()=>rivasStatus().online.total===1&&rivasStatus().online.peers.length===0,{},{polling:100,timeout:35000});
  const left=await state(b);
  assert.equal(left.active,true);
  assert.equal(left.online.connected,false);
  await b.reload({waitUntil:'domcontentloaded'});
  await b.locator('#enterDrive').tap({timeout:90000});
  await b.waitForFunction(()=>rivasStatus().driving,{},{polling:100,timeout:35000});
  assert.equal((await state(b)).online.connected,false);
  assert.equal(sockets.length,2);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({ok:true,desktop:s.online.id,mobile:t.online.id,motion:true,lights:true,onFoot:true,leave:true,solo:true,sockets:sockets.length,errors},null,2));
 }finally{if(browserPhone)await browserPhone.close();if(browser)await browser.close();srv.kill();}
})().catch(err=>{console.error(err);process.exitCode=1;});
