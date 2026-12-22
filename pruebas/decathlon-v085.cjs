const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const a=decathlonApron,c=rivasCommercial['170349647'], q=c.footprint, ray=new T.Raycaster();
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  let tests=0,errors=0,inside=0;
  for(const [k,s] of Object.entries(a.samples))for(const [x,y,z] of s){
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));tests++;
   const t=ray.intersectObjects(terrain.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
   const h=ray.intersectObject(a.meshes[k],false)[0]?.point?.y;
   if(!Number.isFinite(t)||!Number.isFinite(h)||h<t+.033)errors++;
   if(fundInside(x,z,q))inside++;
  }
  let nav=0,blocked=0;
  for(let i=1;i<a.approach.length;i++){
   const p=a.approach[i-1],s=a.approach[i],n=Math.ceil(projected(p,s)/.8);
   for(let j=0;j<n;j++){const [x,z]=fundMix(p,s,(j+.5)/n);nav++;
    if(!navigation(x,z,'ground',heightAt(x,z),.80,[x,z]))blocked++;
   }
  }
  return {areas:a.measures,tests,errors,inside,nav,blocked,door:c.portal,colliders:blocks.filter(b=>b.q===q).length};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const c=rivasCommercial['170349647'],[x,z]=c.portal,y=heightAt(x,z);
  const dx=c.look[0]-x,dz=c.look[1]-z;
  scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();
  if(window.qaApron){cam.position.set(x+dx*3.9-13,y+54,z+dz*3.9+23);cam.lookAt(x+7,y+1,z+29);}
  else {cam.position.set(x+dx*1.35-4,y+2.60,z+dz*1.35+6);cam.lookAt(x,y+4.4,z);}
  sun.target.position.set(x,y,z);sun.position.set(x+125,y+155,z-46);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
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
  if(out&&(out.errors||out.inside||out.blocked||out.nav<70||out.tests<100||out.areas.court<400||out.colliders!==1))throw Error('Decathlon frontage failed');
  if(process.env.QA_APRON)fs.writeFileSync(process.env.QA_APRON,Buffer.from(await p.evaluate(()=>{window.qaApron=true;const j=qaJuanShot();window.qaApron=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
