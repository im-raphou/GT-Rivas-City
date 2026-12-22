const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=casaConsistorial,R=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  function ray(ms,x,z,h=45){
   R.set(origin.set(x,heightAt(x,z)+h,z),down);
   return R.intersectObjects(ms.filter(m=>{const b=m.geometry.boundingBox;return !b||x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
  }
  let covered=0,buried=0,blocked=0,conflict=0;
  const samples=c.sample.filter((_,i)=>!(i%3));
  for(const [x,z] of samples){
   const y=ray([c.meshes.asphalt],x,z),g=ray(terrain,x,z);
   covered+=+Number.isFinite(y);buried+=+(g>y);conflict+=+!c.safe([x,z]);
   if(!navigation(x,z,'ground',heightAt(x,z),.32,[x,z]))blocked++;
  }
  let roof=0,holes=0;for(const q of c.footprints){
   const xm=Math.min(...q.map(q=>q[0])),xM=Math.max(...q.map(q=>q[0])),zm=Math.min(...q.map(q=>q[1])),zM=Math.max(...q.map(q=>q[1]));
   for(let x=xm+.21;x<xM;x+=.42)for(let z=zm+.21;z<zM;z+=.42)if(fundInside(x,z,q)){
    roof++;if(!Number.isFinite(ray([c.meshes.roof],x,z)))holes++;
   }
  }
  return {area:c.area,samples:samples.length,covered,buried,blocked,conflict,roof,holes,clock:!!c.meshes.clock,
    originalColliders:c.footprints.filter(q=>blocks.filter(b=>b.q===q).length===1).length};

 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [x,z]=casaConsistorial.O;const y=heightAt(x,z);const air=window.hallAerial===true;scene.fog.density=.0008;cam.fov=air?51:62;cam.updateProjectionMatrix();cam.position.set(x-(air?21:15),y+(air?29:3.85),z+(air?29:2));cam.lookAt(x-(air?2:0),y+3.45,z+5.0);
  sun.target.position.set(x,y,z);sun.position.set(x-192,y+240,z+212);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];const network=[];p.on('pageerror', e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaJuan==='function',undefined,{timeout:85000});
  const out=await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(out.area<6||out.covered!==out.samples||out.buried||out.blocked||out.conflict||out.holes||out.roof<300||out.originalColliders!==2||!out.clock)throw Error('Casa Consistorial failed');
  if(process.env.QA_AERIAL)fs.writeFileSync(process.env.QA_AERIAL,Buffer.from(await p.evaluate(()=>{window.hallAerial=true;const j=qaJuanShot();window.hallAerial=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
