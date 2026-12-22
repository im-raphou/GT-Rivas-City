const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`

 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=antaresExterior, R=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  function ray(ms,x,z){
   R.set(origin.set(x,heightAt(x,z)+36,z),down);
   return R.intersectObjects(ms.filter(m=>{const b=m.geometry.boundingBox;return !b||x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
  }
  const footprintTests=c.footprints.map(q=>{
   const d=datumOf(q), block=blocks.filter(m=>m.q===q);let missed=0,tested=0,minAbove=Infinity,maxAbove=-Infinity;
   for(let x=d.l;x<d.r;x+=2.6)for(let z=d.t;z<d.b;z+=2.6)if(fundInside(x,z,q)){
    tested++;const top=ray(c.partMeshes,x,z);
    if(!Number.isFinite(top)){missed++;continue;}
    const above=top-heightAt(x,z);minAbove=Math.min(minAbove,above);maxAbove=Math.max(maxAbove,above);
   }
   return {tested,missed,minAbove,maxAbove,colliders:block.length};
  });
  let buried=0,paveMiss=0,blocked=0,conflict=0,maxGap=0,prev;
  for(const [x,z] of c.walk){
   if(!c.clear([x,z]))conflict++;
   if(prev)maxGap=Math.max(maxGap,projected(prev,[x,z]));prev=[x,z];
   const ground=ray(terrain,x,z),pave=ray([c.paving],x,z);
   if(!Number.isFinite(pave))paveMiss++;else if(ground>pave)buried++;
   if(!navigation(x,z,'ground',heightAt(x,z),.32,[x,z]))blocked++;
  }
  const courtTests=c.courts.map(([x,z])=>{
   const cover=ray([c.courtMesh],x,z), g=ray(terrain,x,z);
   return {visible:Number.isFinite(cover)&&!(g>cover),onRoad:curbGrid.carriageway(x,z)};
  });
  return {footprintTests,courtTests,levels:c.layers.map(x=>x.storeys),walk:c.walk.length,metres:c.metres,trees:c.trees.length,buried,paveMiss,blocked,conflict,maxGap};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=2635,z=355,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x,y+72,z);cam.lookAt(2735,heightAt(2735,285)+3,282);
  sun.target.position.set(2715,heightAt(2715,280),280);sun.position.set(2415,heightAt(2715,280)+350,115);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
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
  if(out.footprintTests.length!==2||out.footprintTests.some(x=>x.tested<170||x.missed||x.colliders!==1||x.minAbove<3.5)||
     out.levels.join(',')!=='3,2,1'||out.metres<135||out.maxGap>.60||out.blocked||out.conflict||out.buried||out.paveMiss||
     out.trees<5||out.courtTests.length!==2||out.courtTests.some(t=>!t.visible||t.onRoad))throw Error('Antares failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
