/* Scrutinize real browser reload behavior in a temporary project copy. */
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{chromium}=require('playwright');
(async()=>{
 const work=await fs.mkdtemp(path.join(os.tmpdir(),'rivas-preview-test-'));
 let child,browser;
 try{
  for(const name of ['src','data','assets','vendor','build_html.py','tools/vista_previa.py'])
   await fs.cp(name,path.join(work,name),{recursive:true});
  // Suppress animation frames only in the isolated test copy, not the live tool.
  const loop=path.join(work,'src/game/bucle-renderizado.js'),boot=path.join(work,'src/game/diagnostico-y-arranque.js');
  for(const file of [loop,boot]){
   const js=await fs.readFile(file,'utf8');
   await fs.writeFile(file,js.replaceAll('requestAnimationFrame(frame);','/* one scene boot */'));
  }
  child=spawn(process.env.PYTHON||'python',['tools/vista_previa.py','--puerto','0'],{cwd:work,stdio:['ignore','pipe','pipe']});
  let lines='',err='';
  child.stderr.on('data',x=>err+=x);
  const url=await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error('No URL from preview: '+err)),12000);
   child.stdout.on('data',x=>{lines+=x;const u=lines.match(/https?:\/\/127\.0\.0\.1:[0-9]+\//);
    if(u){clearTimeout(timer);ok(u[0]);}});
   child.once('exit',c=>{clearTimeout(timer);fail(Error('Preview exited: '+c+' '+err));});
  });
  const stat=async()=>await (await fetch(url+'_rivas/revision')).json();
  assert.deepEqual(await stat(),{full:0,css:0,error:null});
  const get=async f=>await(await fetch(url+f)).text();
  const oldJs=await get('assets/juego.js');
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
   args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
  const page=await browser.newPage({viewport:{width:1280,height:840}});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>performance.getEntriesByName('rivas-ready').length===1,undefined,{timeout:130000});
  await page.locator('#enterDrive').click();
  const before=await page.evaluate(()=>({origin:performance.timeOrigin,status:rivasStatus().driving,pos:rivasStatus().pos}));
  assert.equal(before.status,true);
  const t=Date.now();
  await fs.appendFile(path.join(work,'src/styles/mapa-y-barra.css'),'\nbody{--qa-preview-rivas: cambio-visible;}\n');
  await page.waitForFunction(()=>getComputedStyle(document.body).getPropertyValue('--qa-preview-rivas').trim()==='cambio-visible',undefined,{timeout:6000});
  const cssLatency=Date.now()-t;
  const after=await page.evaluate(()=>({origin:performance.timeOrigin,status:rivasStatus().driving,pos:rivasStatus().pos}));
  assert.deepEqual(after,before);
  assert.deepEqual(await stat(),{full:0,css:1,error:null});
  assert.equal(await get('assets/juego.js'),oldJs);
  await browser.close();browser=null;
  await fs.appendFile(loop,'\n/* verify new JS build */\n');
  for(let i=0;i<35&&(await stat()).full===0;i++)await new Promise(r=>setTimeout(r,120));
  assert.deepEqual(await stat(),{full:1,css:1,error:null});
  assert.match(await get('assets/juego.js'),/verify new JS build/);
  const folder=path.join(work,'docs');
  await assert.rejects(fs.stat(folder),{code:'ENOENT'});
  console.log(JSON.stringify({cssLatencyMS:cssLatency,noReload:true,sameDrivingPosition:true,jsRebuilt:true,console:lines.trim().split('\n').slice(1)}));
 }finally{
  if(browser)await browser.close();
  if(child)child.kill();
  await fs.rm(work,{recursive:true,force:true});
 }
})().catch(err=>{console.error(err);process.exit(1)});
