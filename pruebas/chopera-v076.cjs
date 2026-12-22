const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`

 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const c=choperaIsland,R=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const terrain=scene.children.filter(m=>m.name.endsWith(' TERRAIN'));
  const asphalt=scene.children.filter(m=>m.name==='DRIVABLE asphalt');
  const zebras=scene.children.filter(m=>m.name==='CORE ZEBRAS');
  for(const m of [...terrain,...asphalt,...zebras])m.geometry.computeBoundingBox();
  function ray(ms,x,z){
   R.set(origin.set(x,heightAt(x,z)+3,z),down);
   return R.intersectObjects(ms.filter(m=>{const b=m.geometry.boundingBox;return !b||x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0]?.point?.y;
  }
  let buried=0,covered=0,blocked=0,collides=0,samples=0,gap=0;
  for(const [x,z] of c.centres.filter((_,i)=>!(i%11))){
   const visible=ray(c.meshes,x,z),ground=ray(terrain,x,z);
   covered+=+Number.isFinite(visible);buried+=+(ground>visible);
  }
  for(const [i,a] of c.road.entries()){
   const b=c.road[(i+1)%c.road.length], orient=forwardYaw(b[0]-a[0],b[1]-a[1]);
   for(let j=0;j<20;j++){
    const [x,z]=fundMix(a,b,j/20),y=heightAt(x,z);
    const nav=navigation(x,z,'ground',y,.69,[x,z]);
    if(!nav)blocked++;else collides+=+(footprintDepth(x,z,orient,nav)>.02);
    const road=ray(asphalt,x,z),ground=ray(terrain,x,z);
    gap+=+(!Number.isFinite(road)||ground>road+.006);samples++;
   }
  }
  const crossings=D.coreDetails.crossings.slice(-4).map(q=>{
   const a=q[0],b=q.at(-1), L=projected(a,b);
   let painted=0,inRoad=0,buried=0,walking=0,offRoad=0;
   const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   for(let i=0;i<36;i++){const [x,z]=fundMix(a,b,(i+.5)/36);walking+=+!!navigation(x,z,'ground',heightAt(x,z),.32,[x,z]);}
   for(const u of coreStreet.crossingOffsets(q)){
    const [x,z]=fundMix(a,b,u/L),road=ray(asphalt,x,z),ground=ray(terrain,x,z);
    for(const i of [-.20,.20])for(const j of [-1.17,1.17])offRoad+=+!Number.isFinite(ray(asphalt,x+dx*i-dz*j,z+dz*i+dx*j));
    if(!Number.isFinite(road))continue;
    inRoad++;const expected=ray(zebras,x,z);
    if(Math.max(road??-Infinity,ground??-Infinity)>expected)buried++;
    else painted+=+Number.isFinite(expected);
   }
   return {q,painted,inRoad,buried,walking,offRoad};
  });
  return {trees:c.trees.length,covered,buried,blocked,collides,samples,gap,crossings};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [x,z]=choperaIsland.center, y=heightAt(x,z);
  scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x+38,y+74,z+43);cam.lookAt(x,y+2,z);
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
  if(out.trees<3||out.covered<60||out.buried||out.samples<360||out.collides||out.blocked||out.gap||out.crossings.some(x=>x.painted<6||x.buried>1||x.walking!==36||x.offRoad))throw Error('Chopera failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
