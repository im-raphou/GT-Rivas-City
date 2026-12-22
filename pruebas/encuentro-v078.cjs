const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=encuentroPark,R=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  function ray(ms,x,z){
   R.set(origin.set(x,heightAt(x,z)+3,z),down);
   return R.intersectObjects(ms.filter(m=>{const b=m.geometry.boundingBox;return !b||x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
  }
  return {trees:c.trees.length,features:c.features.map(f=>{
   const m=c.meshes[f.kind],ps=f.centres.filter((_,i)=>!(i%Math.max(1,Math.floor(f.centres.length/110))));
   let covered=0,buried=0,blocked=0,conflict=0;
   for(const [x,z] of ps){
    const y=ray([m],x,z),g=ray(terrain,x,z);
    covered+=+Number.isFinite(y);buried+=+(g>y);conflict+=+!c.okay([x,z]);
    if(!navigation(x,z,'ground',heightAt(x,z),.32,[x,z]))blocked++;
   }
   const walk=f.walk?.filter(([x,z])=>!!navigation(x,z,'ground',heightAt(x,z),.32,[x,z])).length||0;
   return {name:f.name,kind:f.kind,area:f.area,length:f.length,tested:ps.length,covered,buried,blocked,conflict,walk,testedWalk:f.walk?.length||0};
  })};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=-137,z=-449,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x,y+143,z);cam.lookAt(-59,heightAt(-59,-535),-537);
  sun.target.position.set(-59,heightAt(-59,-535),-537);sun.position.set(-309,heightAt(-59,-535)+350,-702);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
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
  if(out.trees<8||out.features.length!==9||out.features.some(f=>!f.area||f.tested!==f.covered||f.buried||f.conflict||f.blocked||f.walk!==f.testedWalk)||
     out.features.filter(f=>f.length>0).reduce((a,b)=>a+b.length,0)<240)throw Error('Encuentro failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
