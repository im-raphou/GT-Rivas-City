const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('H(s,center)+specs[k][1],center[1]]','H(s,center)+specs[k][1],center[1],A]').replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  const roofs=scene.children.filter(m=>m.material===roofsMaterial);
  for(const ob of roofs)ob.geometry.computeBoundingBox();
  const ray=new T.Raycaster(),counts={},levelMismatch=[],missing=[],badHeight=[],collision=[],idSeen=new Set();
  const byId=new Map(D.b.map(r=>[r[3],r]));
  const inputs=new Set(Object.keys(gavilanesRoofFamilies));
  let sampleCount=0,maxAreaError=0,totalArea=0;
  const areaSum=new Map(),tierSeen={};
  for(const {id,h,family,levels,q,original,y,faces} of gavilanesRoofAudit){
   if(!idSeen.has(id))counts[family]=(counts[family]||0)+1;idSeen.add(id);
   const source=byId.get(id);
   const tier=gavilanesTierFit[id];if(tier)(tierSeen[id]??=[]).push(levels);
   if(source[5]!==2||source[0]!==original||!inputs.has(id)||(!tier&&levels!==2)||tier&&!tier.some(([l,p])=>l===levels&&p===q))levelMismatch.push(id);
   const coll=blocks.filter(b=>b.q===original).length;if(coll!==1)collision.push([id,coll]);
   const actual=faces.reduce((s,f)=>s+f.area,0);
   const area=Math.abs(q.reduce((s,[x,z],i)=>{const [w,k]=q[(i+1)%q.length];return s+x*k-z*w;},0))/2;
   totalArea+=actual;areaSum.set(id,(areaSum.get(id)||0)+actual);maxAreaError=Math.max(maxAreaError,Math.abs(actual-area));
   for(const {x,z,area} of faces){
    if(area<.012)continue;sampleCount++;
    ray.set(new T.Vector3(x,y+15,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&z>=b.min.z&&x<=b.max.x&&z<=b.max.z;}),false)[0]?.point?.y;
    if(!Number.isFinite(hit)||Math.abs(hit-y)>.025)badHeight.push([id,x,z,hit,y]);
   }
  }
  for(const id of inputs){
   if(!idSeen.has(id)){missing.push(id);continue;}
   const q=byId.get(id)[0],area=Math.abs(q.reduce((s,[x,z],i)=>{const [w,k]=q[(i+1)%q.length];return s+x*k-z*w;},0))/2;
   maxAreaError=Math.max(maxAreaError,Math.abs((areaSum.get(id)||0)-area));
  }
  return {counts,tierSeen,missing,levelMismatch,collision,badHeight,sampleCount,maxAreaError,totalArea};
 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const selected=gavilanesRoofAudit.flatMap(s=>s.q);
  const x=selected.reduce((s,q)=>s+q[0],0)/selected.length,z=selected.reduce((s,q)=>s+q[1],0)/selected.length,y=heightAt(x,z);
  scene.fog.density=.00075;cam.fov=43;cam.updateProjectionMatrix();cam.position.set(x-26,y+110,z+74);cam.lookAt(x,y+2,z);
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
  await p.goto(pathToFileURL(n).href,{timeout:190000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaJuan==='function',undefined,{timeout:190000});
  const out=process.env.QA_BASELINE?null:await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(out&&(out.missing.length||out.levelMismatch.length||out.collision.length||out.badHeight.length||out.sampleCount<200||out.maxAreaError>.012||Object.keys(out.tierSeen).length!==2||Object.values(out.tierSeen).some(a=>a.length!==2||!a.includes(1)||!a.includes(2))||out.counts.gavilanes!==7||out.counts['bohemios-oeste']!==10||out.counts['bohemios-este']!==10))throw Error('Roof regression');
  if(process.env.QA_APRON)fs.writeFileSync(process.env.QA_APRON,Buffer.from(await p.evaluate(()=>{window.qaApron=true;const j=qaJuanShot();window.qaApron=false;return j}), 'base64'));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
