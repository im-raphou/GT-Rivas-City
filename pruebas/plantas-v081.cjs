const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  const c=expansionBuildings,sets=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of sets)m.geometry.computeBoundingBox();
  const rays=new T.Raycaster(), colliders=new Map();
  for(const b of blocks){colliders.set(b.q,(colliders.get(b.q)||0)+1);}
  let verified=0, below=0, hidden=0, missing=0, unchanged=0, wrongCollider=0;
  let tall=0;
  for(const v of c.revised){
   const q=v.q,qs=q.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(qs,[]);
   if(!tri.length){missing++;continue;}
   const pick=tri[Math.floor(tri.length/2)],x=pick.reduce((s,j)=>s+q[j][0],0)/3,z=pick.reduce((s,j)=>s+q[j][1],0)/3;
   rays.set(new T.Vector3(x,v.roofY+26,z),new T.Vector3(0,-1,0));
   const hits=rays.intersectObjects(sets.filter(zm=>{const b=zm.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false);
   const target=hits.find(h=>Math.abs(h.point.y-v.roofY)<.006);
   if(target){
    verified++;if(hits[0].point.y-v.roofY>.30)hidden++;
    if(heightAt(x,z)>v.roofY-.15)below++;
   }else missing++;
   wrongCollider+=+(colliders.get(q)!==1);unchanged+=+(v.newH>=v.oldH);tall+=+(v.storeys>2);
  }
  return {expected:Object.keys(analyzedLowFloors).length,verified,below,hidden,missing,unchanged,wrongCollider,tall};

 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=2552,z=3211,y=heightAt(x,z);scene.fog.density=.0008;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-20,y+48,z+23);cam.lookAt(x,y+1,z-8);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;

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
  const out=process.env.QA_BASELINE?null:await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(out&&(out.expected!==out.verified||out.expected<40||out.below||out.hidden||out.missing||out.unchanged||out.wrongCollider||out.tall))throw Error('Footprint floors failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
