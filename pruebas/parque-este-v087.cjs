const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=typeof futuraEastCourt==='undefined'?null:futuraEastCourt;
  const ids=[1715,1718,1731,1733,3075,3086,3090,3091,3638,3642,3645];
  const R=ids.map(i=>D.r[i][0]);
  const q=D.b.filter(b=>['100391870','100391878'].includes(b[3])).map(b=>b[0]);
  const navStats=[];
  for(const path of R){let count=0,blocked=0;
   for(let i=1;i<path.length;i++){
    const A=path[i-1],B=path[i],N=Math.ceil(projected(A,B)/.7);
    for(let j=0;j<N;j++){
     const [x,z]=fundMix(A,B,(j+.5)/N);count++;
     if(!navigation(x,z,'ground',heightAt(x,z),.80,[x,z]))blocked++;
    }
   }navStats.push([count,blocked]);
  }
  if(!c)return {navStats};
  const ray=new T.Raycaster(), terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  for(const m of terrain)m.geometry.computeBoundingBox();
  let tests=0,buried=0,inside=0,paintRoad=0;
  for(const [k,s] of Object.entries(c.samples))for(const [x,y,z] of s){
   ray.set(new T.Vector3(x,y+5,z),new T.Vector3(0,-1,0));tests++;
   const t=ray.intersectObjects(terrain.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
   const h=ray.intersectObject(c.meshes[k],false)[0]?.point?.y;
   if(!Number.isFinite(t)||!Number.isFinite(h)||h<t+.020)buried++;
   if(q.some(p=>fundInside(x,z,p)))inside++;
   if(k==='paint'&&c.roadDistance([x,z])<2.07)paintRoad++;
  }
  return {navStats,trees:c.trees.length,areas:c.measures,baysDesign:c.bays,tests,buried,inside,paintRoad,colliders:q.map(p=>blocks.filter(b=>b.q===p).length)};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const paths=D.r[1718][0], [x,z]=paths[9],y=heightAt(x,z);
  scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();
  if(window.qaApron){cam.position.set(x+55,y+158,z-62);cam.lookAt(x,y+.4,z-5);}
  else {cam.position.set(x+28,y+20,z-22);cam.lookAt(x-16,y+1,z+6);}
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
  const out=await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(!process.env.QA_BASELINE&&(out.buried||out.inside||out.paintRoad||out.tests<120||out.areas.north<4500||out.areas.south<4500||out.colliders.some(n=>n!==1)))throw Error('Futura parking test failed');
  if(process.env.QA_APRON)fs.writeFileSync(process.env.QA_APRON,Buffer.from(await p.evaluate(()=>{window.qaApron=true;const j=qaJuanShot();window.qaApron=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
