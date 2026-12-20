const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_RASANTE_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 function replayCrest(row,kmh,dist,shotAt=0){
  const {x,z,dx,dz}=row,dt=1/120,t0=[x-dx*dist,z-dz*dist],V=kmh/3.6;
  riding(t0,forwardYaw(dx,dz));roadLayer='ground';carPos.y=heightAt(...t0);carSpeed=V;velocityX=dx*V;velocityZ=dz*V;keys.clear();
  let first=null,last=null,frames=0,peak=0,hi=0,startHeight=0,shot=null,contacts=0,slow=null;
  for(let i=0;i<560;i++){
   const was=carAir;carStep(dt);
   const along=(carPos.x-x)*dx+(carPos.z-z)*dz;
   if(lastCollision)contacts++;
   if(carAir){
    if(!first){first={x:carPos.x,z:carPos.z,along,kmh:carSpeed*3.6,vy:carAir.vy};startHeight=carPos.y;}
    frames++;peak=Math.max(peak,carPos.y-carAir.ground);hi=Math.max(hi,carPos.y-startHeight);
    if(shotAt&&frames===shotAt){
     const x=carPos.x,z=carPos.z,y=carPos.y;
     cam.position.set(x-dx*11+dz*6,y+3.2,z-dz*11-dx*6);
     cam.lookAt(x+dx*4,y-.6,z+dz*4);cam.fov=65;cam.updateProjectionMatrix();sky.position.copy(cam.position);
     sun.target.position.set(x,y,z);sun.position.set(x-180,y+260,z-250);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
     renderer.render(scene,cam);shot=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
    }
   }else if(was){last={along,x:carPos.x,z:carPos.z};break;}
   if(along>(row.label==='Calle de Juana Doña'&&dx>0?65:Math.min(row.after-2,45))||Math.abs((carPos.z-z)*dx-(carPos.x-x)*dz)>2.0)break;
   if(i===540)slow=carSpeed*3.6;
  }
  return {row,kmh,first,last,airSec:frames*dt,peak,hi,contacts,slow,shot};
 }
 window.qaCrest=(cases,shot=false)=>{
  if(!active)document.getElementById('enter').click();
  if(!document.querySelector("#traffic")?.getAttribute("aria-pressed").includes("false"))document.querySelector("#traffic")?.click();
  let rows=cases.map(r=>replayCrest(r,100,Math.min(13,r.before-1)));
  rows.sort((a,b)=>(b.last&&b.contacts===0?b.peak:0)-(a.last&&a.contacts===0?a.peak:0));
  const top=rows.find(a=>a.last&&a.contacts===0&&a.peak>.26);
  return {rows,slow:top?replayCrest(top.row,30,Math.min(13,top.row.before-1)):null,
   picture:shot&&top?replayCrest(top.row,100,Math.min(13,top.row.before-1),Math.max(4,Math.floor(top.airSec*120*.52))).shot:null};
 };
 window.qaFlat=()=>[0,.05,.22].every(g=>{const y=d=>g*d;return (y(1.6)+y(-1.6)-2*y(0))===0;});
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1440,height:940}});
 const errors=[],network=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaCrest==='function',undefined,{timeout:85000});
  if(process.env.QA_MOBILE)await p.locator('#enter').tap();else await p.locator('#enter').click();
  const cases=JSON.parse(fs.readFileSync('pruebas/RASANTES-CANDIDATAS-v065.json')).filter(r=>!r.label.includes('Gistau')).slice(0,42);
  const r=await p.evaluate(rows=>qaCrest(rows,true),cases);
  if(r.picture)fs.writeFileSync(process.env.QA_SHOT||'../Rivas065_Rasante.jpg',Buffer.from(r.picture,'base64'));
  delete r.picture;
  console.log(JSON.stringify({top:r.rows.slice(0,8),juana:r.rows.filter(a=>a.row.label.includes('Juana')),slow:r.slow,summary:{sampled:r.rows.length,long:r.rows.filter(a=>a.last&&a.airSec>.25&&a.contacts===0).length},errors,network}));
  assert(r.rows[0].last&&r.rows[0].contacts===0&&r.rows[0].peak>.28);
  assert(r.slow&&r.slow.airSec===0);
  assert.equal(await p.locator('#jumpTrack').count(),0);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
