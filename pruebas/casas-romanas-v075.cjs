const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaNaranjo=()=>{
   const area=q=>Math.abs(q.reduce((s,[x,z],i)=>{const [w,v]=q[(i+1)%q.length];return s+x*v-z*w},0))*.5;
   return [...casasRomanasAudit].map(([id,v])=>{
    const datum=datumOf(v.q), sourceArea=area(v.q), layers=casasRomanasSurvey[id].tiers;
    const candidateArea=layers.reduce((sum,[q])=>sum+area(q),0);
    const matches=blocks.filter(b=>b.q===v.q).length;
    return {id,sqm:sourceArea,areaDifference:Math.abs(candidateArea-sourceArea),tiers:v.tiers,matches,
     sameOriginal:D.b.some(b=>b[3]===id&&b[0]===v.q),heightDatum:datum.cy};
   });
 };
 window.qaAerialShot=([x,z,elev,tx,tz,field])=>{
  active=false;drivingCar=false;aerial=true;document.body.classList.add('cinema');lighting(1);scene.fog.density=.00076;
  const base=heightAt(x,z),g=heightAt(tx,tz);
  cam.fov=field;cam.updateProjectionMatrix();cam.position.set(x,base+elev,z);cam.lookAt(tx,g,tz);
  sun.target.position.set(tx,g,tz);sun.position.set(tx-250,g+320,tz-180);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...require('playwright').devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e))||console.error(e));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaAerialShot==='function',undefined,{timeout:85000});
  const result=await p.evaluate(()=>qaNaranjo());
  console.log(JSON.stringify(result));
  if(result.length!==17||result.filter(x=>x.tiers.length===2).length!==4||result.some(x=>x.matches!==1||!x.sameOriginal||x.areaDifference>.04||!isFinite(x.heightDatum)||x.tiers.some(t=>t.h<=2.7||t.vertices<3)))throw Error('Casas Romanas mismatch');
  const views=process.env.QA_VIEWS?JSON.parse(process.env.QA_VIEWS):[
   ['Casas_Romanas075_Aerea.jpg',[647,-1054,83,623,-1146,54]],
   ['Casas_Romanas075_Calle.jpg',[666,-1093,11,606,-1157,50]]
 ];
 for(const [name,view] of views){
   const image=await p.evaluate(v=>qaAerialShot(v),view);
   fs.writeFileSync('../'+name,Buffer.from(image,'base64'));
  }
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
