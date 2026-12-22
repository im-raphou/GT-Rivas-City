const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_FUNDICION_'+process.pid+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaMouthShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=162,z=-68,base=heightAt(x,z),tx=139.3,tz=-46;
  cam.position.set(x,base+11.5,z);cam.lookAt(tx,heightAt(tx,tz)-.30,tz);
  sun.target.position.set(x,base,z);sun.position.set(x-170,base+240,z-170);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:980,height:635}});
 try{
  p.on('pageerror', e=>console.error('pageerror:',e));p.on('console',m=>{if(m.type()==='error')console.error(m.text());});
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaMouthShot==='function',undefined,{timeout:85000});
  const image=await p.evaluate(()=>qaMouthShot());
  fs.writeFileSync('../Rivas_Fundicion_Boca.jpg',Buffer.from(image,'base64'));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
