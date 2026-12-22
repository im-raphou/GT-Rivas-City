const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=sanMarcos,R=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  function ray(ms,x,z,h=45){
   R.set(origin.set(x,heightAt(x,z)+h,z),down);
   return R.intersectObjects(ms.filter(m=>{const b=m.geometry.boundingBox;return !b||x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
  }
  let covered=0,buried=0,blocked=0,conflict=0;
  const samples=c.parkSamples.filter((_,i)=>!(i%3));
  for(const [x,z] of samples){
   const y=ray([c.meshes.paving],x,z),g=ray(terrain,x,z);
   covered+=+Number.isFinite(y);buried+=+(g>y);conflict+=+!c.safe([x,z]);
   if(!navigation(x,z,'ground',heightAt(x,z),.32,[x,z]))blocked++;
  }
  let roof=0,holes=0; const xm=Math.min(...c.q.map(q=>q[0])),xM=Math.max(...c.q.map(q=>q[0])),zm=Math.min(...c.q.map(q=>q[1])),zM=Math.max(...c.q.map(q=>q[1]));
  for(let x=xm+.21;x<xM;x+=.52)for(let z=zm+.21;z<zM;z+=.52)if(fundInside(x,z,c.q)){
   roof++;if(!Number.isFinite(ray([c.meshes.tile,c.meshes.tile2,c.meshes.slate],x,z)))holes++;
  }
  return {coords:c.center,trees:c.trees.length,absoluteTower:c.ground+22.18+594.97,area:c.area,samples:samples.length,covered,buried,blocked,conflict,roof,holes,originalColliders:blocks.filter(b=>b.q===c.q).length};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [x,z]=sanMarcos.center;const y=heightAt(x,z);scene.fog.density=.001;cam.fov=51;cam.updateProjectionMatrix();cam.position.set(x+38,y+34,z+54);cam.lookAt(x+18,y+4.0,z-2);
  sun.target.position.set(x,y,z);sun.position.set(x+192,y+240,z+212);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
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
  if(out.trees<4||out.area<180||out.covered!==out.samples||out.buried||out.blocked||out.conflict||out.holes||out.roof<400||out.originalColliders!==1)throw Error('San Marcos failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
