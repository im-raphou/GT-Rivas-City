const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaClarin=()=>{
  const {axis,levels,flights,steps,maxRise,width}=clarinSteps;
  const lower=clarinAccess[0],upper=clarinAccess[1],walk=[];
  const bottom=lower?.to,top=upper?.to,all=[bottom,...axis,top];
  const accesses=clarinAccess.map(({trace,...x})=>x);
  for(const order of [all,all.slice().reverse()]){
   const [x,z]=order[0];
   let y=heightAt(x,z),last=[x,z],distance=0,passed=0,fail=[],jump=0,cars=0;
   for(let i=1;i<order.length;i++){
    const a=order[i-1],b=order[i],L=projected(a,b),n=Math.ceil(L/.10);
    for(let s=1;s<=n;s++){
     const [x,z]=fundMix(a,b,s/n);
     const state=navigation(x,z,'ground',y,.32,last);
     if(!state){fail.push([i,s,x,z,y]);continue;}
     if(clarinSteps.at(x,z)!==null&&navigation(x,z,'ground',y,.69,last))cars++;
     passed++;jump=Math.max(jump,Math.abs(y-state.y));distance+=Math.hypot(x-last[0],z-last[1]);last=[x,z];y=state.y;
    }
   }
   walk.push({distance,passed,fail,jump,vehiclesAdmitted:cars,end:y});
  }
  const buildings=naranjoAudit.map(({q,...r})=>({...r,colliders:blocks.filter(b=>b.q===q).length}));
  return {flights,steps,maxRise,width,rise:levels.at(-1)-levels[0],walk,buildings,accesses};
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
  const result=await p.evaluate(()=>qaClarin());console.log(JSON.stringify(result));
  if(!process.env.QA_UNCHECKED){
   if(result.flights!==5||result.steps<40||result.maxRise>=.16)throw Error('Incorrect stair risers');
   if(result.walk.some(v=>v.fail.length||v.vehiclesAdmitted||v.jump>.36))throw Error('Stair navigation');
   if(result.accesses.length!==2||result.accesses.some(x=>x.length<1||x.minBikeGap<.08))throw Error('Approach overlaps or missing');
   if(result.buildings.length!==2||result.buildings.some(b=>b.floors!==6||b.h!==19.1||b.colliders!==1))throw Error('Naranjo original polygons');
  }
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
