const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,devices}=require('playwright');
// Use the generated site on localhost only, never touch public Pages or online.
(async()=>{
 const base=path.resolve('docs');
 const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg'};
 const server=http.createServer(async(req,res)=>{
  const raw=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(base,'.'+(raw==='/'?'/index.html':raw));
  if(!file.startsWith(base+path.sep)){res.writeHead(404).end();return;}
  try{
   let body=await fs.readFile(file);
   if(file.endsWith('juego.js'))body=body.toString().replace('requestAnimationFrame(frame);','/* single frame for startup QA */');
   res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(body);
  }catch{res.writeHead(raw==='/favicon.ico'?204:404).end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let b;
 try{
  b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
  const mobile=process.env.QA_MOBILE==='1';
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1250,height:800}});
  const failures=[];p.on('pageerror',e=>failures.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text())});
  const url='http://127.0.0.1:'+server.address().port;
  await p.route('**/datos/sector.json',async r=>{
   await new Promise(resolve=>setTimeout(resolve,3000));await r.continue();
  });
  await p.goto(url+(mobile?'/movil.html':'/'),{waitUntil:'domcontentloaded'});
  assert.equal(await p.locator('#bootStatus').textContent(),'Cargando datos del mapa…');
  assert((await p.locator('.eyebrow').textContent()).includes('0.150'));
  assert.equal(await p.locator('#enter').isDisabled(),true);
  assert.equal(await p.locator('#enterDrive').isDisabled(),true);
  await p.waitForFunction(()=>performance.getEntriesByName('rivas-ready').length===1,undefined,{timeout:130000});
  const ready=await p.evaluate(()=>({status:document.querySelector('#bootStatus').hidden,
    walk:!document.querySelector('#enter').disabled,car:!document.querySelector('#enterDrive').disabled}));
  assert.deepEqual(ready,{status:true,walk:true,car:true});
  await p.evaluate(()=>document.querySelector('#enterDrive').click());
  const driving=await p.evaluate(()=>({active:rivasStatus().active,drive:rivasStatus().driving,hidden:document.querySelector('#start').hidden}));
  assert.deepEqual(driving,{active:true,drive:true,hidden:true});
  assert.deepEqual(failures,[]);
  console.log({bootStatus:ready,driving,failures});
 }finally{if(b)await b.close();server.closeAllConnections();server.close();}
})().catch(err=>{console.error(err);process.exit(1)});
