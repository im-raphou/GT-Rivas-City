const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaAlmendros=()=>{
  const existing=[...D.t,...EXPANSION.t];
  const visible=almendrosTrees.out;
  const counts={},min={road:Infinity,path:Infinity};let failed=0, below=0,duplicate=0;
  for(const [i,t] of visible.entries()){
   counts[t.type]=(counts[t.type]||0)+1;
   min.road=Math.min(min.road,almendrosTrees.clearance(t.x,t.z,false)-t.r);
   min.path=Math.min(min.path,almendrosTrees.clearance(t.x,t.z,true)-t.r);
   if(!almendrosTrees.allowed(t.x,t.z,t.r))failed++;
   if(visible.slice(i+1).some(v=>Math.hypot(v.x-t.x,v.z-t.z)<1.70))duplicate++;
   if(Math.abs(heightAt(t.x,t.z)-t.ground)>.001)below++;
  }
  return {trees:visible.length,excluded:almendrosTrees.excluded,counts,min,failed,duplicate,below,avoidedDouble:existing.filter(p=>almendrosTrees.isPlaced(p)).length};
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
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaAerialShot==='function',undefined,{timeout:85000});
  const result=await p.evaluate(()=>qaAlmendros());
  console.log(JSON.stringify(result));
  if(result.trees<50||!result.counts[0]||!result.counts[1]||result.failed||result.duplicate||result.below||Object.values(result.min).some(n=>n<0))throw Error('Incorrect shaded corridor');
  const views=process.env.QA_VIEWS?JSON.parse(process.env.QA_VIEWS):[
   ['Rivas_Aerea_01_Barrio.jpg',[360,740,570,10,-145,53]],
   ['Rivas_Aerea_02_Centro.jpg',[218,-157,112,35,-84,53]]
  ];
  for(const [name,view] of views){
   const image=await p.evaluate(v=>qaAerialShot(v),view);
   fs.writeFileSync('../'+name,Buffer.from(image,'base64'));
  }
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
