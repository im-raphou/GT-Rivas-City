const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_LORCA_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaLorca=()=>{
  const counts={};
  scene.traverse(m=>{if(m.name.startsWith('Lorca · '))counts[m.name.slice(8)]=(counts[m.name.slice(8)]||0)+1;});
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  cam.position.set(-6,heightAt(-6,4)+2.1,4);cam.lookAt(17,heightAt(17,-12)+1.4,-12);
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return {counts,source:localLorca.source};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:980,height:635}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaLorca==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>{
   document.getElementById('enter').click();
   document.getElementById('facadeTour').click();document.getElementById('facadeTour').click();
   const facility=rivasStatus().facility;
   document.getElementById('portals').click();
   const door=document.getElementById('doorAction');
   const label=door.textContent;
   door.click(); const inside=rivasStatus().interior;
   door.click();const outside=rivasStatus().interior;
   return {facility,label,inside,outside,...qaLorca()};
  });
  A.equal(v.facility,'culture');A.ok(v.label.includes('Federico García Lorca'));
  A.equal(v.inside,'lorca');A.equal(v.outside,null);
  A.equal(v.counts['ladrillo del volumen'],4);A.equal(v.counts['hormigón de marquesina'],4);
  A.equal(v.counts['acabado de pilastra'],5);A.equal(v.counts['vidrio de entrada'],12);
  A.equal(v.counts['antepecho del porche lateral'],1);
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
  console.log(JSON.stringify(v));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
