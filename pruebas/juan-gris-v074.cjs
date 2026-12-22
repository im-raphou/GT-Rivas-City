const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaJuan=()=>{
  const deck=routeById.metroBridge3, street='ground';
  const p=planAt(deck,0), begin=-5,end=deck.total+5;
  const profiles=[],drives=[];
  for(const sign of [-1,1]){
   const lane=sign*2,xy=d=>[p.x+p.dx*d-p.dz*lane,p.z+p.dz*d+p.dx*lane];
   const start=sign===1?begin:end,finish=sign===1?end:begin;
   const steps=Math.ceil(Math.abs(finish-start)/.35),transitions=[];
   let prev=null,peak=0,blocked=0,overflow=0,peakDeck=0,delta=0;
   for(let i=0;i<=steps;i++){
    const d=start+(finish-start)*i/steps,[x,z]=xy(d);
    const nav=navigation(x,z,prev?.layer||street,prev?.y??heightAt(x,z),.69,prev?.pos||[x,z]);
    if(!nav){blocked++;continue;}
    const depth=footprintDepth(x,z,forwardYaw(p.dx*sign,p.dz*sign),nav);overflow+=+(depth>.02);
    if(prev){
     const change=Math.abs(nav.y-prev.y);
     if(prev.layer!==nav.layer){transitions.push({d,to:nav.layer,change});delta=Math.max(change,delta);}
     const g=change/Math.hypot(x-prev.pos[0],z-prev.pos[1])*100;
     peak=Math.max(peak,g);if(nav.layer===deck.id&&prev.layer===deck.id)peakDeck=Math.max(peakDeck,g);
    }
    prev={...nav,pos:[x,z]};
   }
   profiles.push({sign,steps:steps+1,transitions,peak,peakDeck,blocked,overflow,delta});
   document.querySelector('#enterDrive').click();
   AmbientTraffic.toggle(false);riding(xy(start),forwardYaw(p.dx*sign,p.dz*sign));roadLayer=street;carTrack=null;
   const distance=()=>((carPos.x-p.x)*p.dx+(carPos.z-p.z)*p.dz);
   const contacts0=collisionAudit.contacts,layers=[roadLayer];
   let maxSpeed=0,maxYStep=0,maxAir=0,prior=carPos.y;
   for(let i=0;i<2200&&(finish-distance())*sign>0;i++){
    keys.clear();if(carSpeed<10.5)keys.add('KeyW');if(carSpeed>12)keys.add('KeyS');
    carStep(1/120);
    maxYStep=Math.max(maxYStep,Math.abs(carPos.y-prior));prior=carPos.y;
    maxSpeed=Math.max(maxSpeed,carSpeed*3.6);if(carAir)maxAir=Math.max(maxAir,carAir.time);
    if(layers.at(-1)!==roadLayer)layers.push(roadLayer);
   }
   keys.clear();drives.push({sign,ok:(finish-distance())*sign<=0,contacts:collisionAudit.contacts-contacts0,layers,maxSpeed,maxYStep,maxAir});
  }
  return {length:deck.total,profiles,drives};
 };
 window.qaJuanShot=()=>{
  const p=planAt(routeById.metroBridge3,0);
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=p.x-p.dx*22-p.dz*19,z=p.z-p.dz*22+p.dx*19,y=heightAt(x,z)+27,tx=2192,tz=2138;
  scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(tx,heightAt(tx,tz)+5,tz);
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaJuan==='function',undefined,{timeout:85000});
  const out=await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(out.profiles.some(x=>x.blocked||x.overflow||x.transitions.map(t=>t.to).join(',')!=='metroBridge3,ground'||x.delta>.045||x.peakDeck>10))throw Error('Road profile failed');
  if(out.drives.some(x=>!x.ok||x.contacts||x.layers.join(',')!=='ground,metroBridge3,ground'||x.maxAir||x.maxYStep>.06))throw Error('Vehicle replay failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
