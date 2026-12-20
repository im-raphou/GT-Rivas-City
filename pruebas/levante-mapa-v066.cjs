const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium,devices}=require('playwright');

(async()=>{
 const f=path.resolve('Rivas_Sector01_v36_Movil.html');
 const qa=path.resolve('QA_MAPA_MOVIL_'+Date.now()+'.html');
 const data=fs.readFileSync(f,'utf8');
 // Pin only the render loop for deterministic canvas checks, not the game/map handlers.
 fs.writeFileSync(qa,data.replaceAll('requestAnimationFrame(frame);','/* manual QA */'));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
  args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
 try{
  const p=await b.newPage({...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1});
  const failures=[];
  p.on('pageerror',e=>failures.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text())});
  p.on('request',req=>{if(/^https?:/.test(req.url()))failures.push(req.url())});
  await p.goto(pathToFileURL(qa).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000});
  await p.locator('#enter').tap();
  await p.locator('.mobile-menu-toggle').tap();
  await p.getByRole('button',{name:'Mapa',exact:true}).tap();
  const button=p.locator('#ortho');
  await p.waitForFunction(()=>!document.querySelector('#ortho').disabled,undefined,{timeout:15000});
  const capture=()=>p.evaluate(()=>document.querySelector('#map').toDataURL('image/png'));
  const jpg=fs.readFileSync('assets/ortofoto/pnoa-mobile.jpg').toString('base64');
  assert(fs.readFileSync(f,'utf8').includes(jpg));
  const dimensions=await p.evaluate(async jpg=>{
   const image=new Image();image.src='data:image/jpeg;base64,'+jpg;await image.decode();
   return [image.naturalWidth,image.naturalHeight];
  },jpg);
  assert.deepEqual(dimensions,[486,648]);
  await p.locator('#expand').tap();
  await p.waitForFunction(()=>rivasStatus().mapLarge);
  const waitForCyanAt=(world)=>p.waitForFunction(([x,z])=>{
   const map=document.querySelector('#map'), n=map.width, [l,t,r,b]=rivasStatus().expansion.extent;
   const scale=(n-28)/Math.max(r-l,b-t), px=Math.round((x-(l+r)/2)*scale+n/2), pz=Math.round((z-(t+b)/2)*scale+n/2);
   const d=map.getContext('2d').getImageData(px-4,pz-4,9,9).data;
   return Array.from({length:81},(_,i)=>d.slice(i*4,i*4+3)).some(([r,g,b])=>g>194&&b>176&&g-r>57);
  },world,{timeout:16000});
  const covibar=[-473.93,-752.135];
  const almendros=[496.89,-663.72];
  const junkal=[473.37,-422.5];
  await waitForCyanAt(almendros);
  await waitForCyanAt(junkal);
  await waitForCyanAt([2367.2,1540]);
  await waitForCyanAt([2484.2,1820]);
  await waitForCyanAt(covibar);
  const vector=await capture();
  await button.tap();
  assert.equal(await button.getAttribute('aria-pressed'),'true');
  await p.waitForFunction(v=>document.querySelector('#map').toDataURL('image/png')!==v,vector,{timeout:12000});
  const photo=await capture();
  assert.notEqual(photo,vector);
  await waitForCyanAt(covibar);
  await waitForCyanAt(almendros);
  await waitForCyanAt(junkal);
  await waitForCyanAt([2367.2,1540]);
  await waitForCyanAt([2484.2,1820]);
  await button.tap();
  assert.equal(await button.getAttribute('aria-pressed'),'false');
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({profile:'iPhone 13 emulado, 844×390',ortofoto:dimensions,mapaBici:'Covibar, Los Almendros, Junkal y ambos tramos de Levante visibles en vector y foto',controles:'Entrar → Menú → Mapa → Ampliar → Foto → Mapa',failures}));
 }finally{await b.close();fs.unlinkSync(qa)}
})().catch(err=>{console.error(err);process.exit(1)});
