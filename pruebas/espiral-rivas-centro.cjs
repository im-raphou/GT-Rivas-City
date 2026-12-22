const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaRoads=()=>{
   scene.updateMatrixWorld(true);
   const from=[-54,-34], radius=69;
   const ray=new T.Raycaster();
   const target=scene.children.filter(m=>m.isMesh&&((m.name.startsWith('DRIVABLE')&&m.name!=='DRIVABLE paint')||m.name==='CORE TERRAIN'));
   const tri=target.filter(m=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;return b.min.x<from[0]+radius&&b.max.x>from[0]-radius&&b.min.z<from[1]+radius&&b.max.z>from[1]-radius;});
   const info=[];
   for(const ii of [54,77,87,414,511,549,560,561,610,611,613]){
     const [q,w,c]=D.r[ii];
     let centerFree=0, centerBlocked=0,samples=0, buried=0, noStrip=0, minDelta=Infinity,maxLift=0,mask=0;
     for(let k=1;k<q.length;k++){
       const a=q[k-1],b=q[k], len=projected(a,b);
       for(let s=.5;s<len;s+=1.3)for(const off of [-.30,0,.30]){
         const x=a[0]+s*(b[0]-a[0])/len-off*w*(b[1]-a[1])/len,z=a[1]+s*(b[1]-a[1])/len+off*w*(b[0]-a[0])/len;
         if(Math.hypot(x-from[0],z-from[1])>radius)continue;
         if(outsideCut(x,z)||parking.isCut(x,z,.02)){mask++;continue;}
         ray.ray.origin.set(x,150,z);ray.ray.direction.set(0,-1,0);const hit=ray.intersectObjects(tri,false);
         const road=hit.find(h=>h.object.name.startsWith('DRIVABLE')), ground=hit.find(h=>h.object.name==='CORE TERRAIN');
         samples++;
         if(!off){
           const nav=navigation(x,z,'ground',heightAt(x,z),.69,[x,z]);
           const face=forwardYaw((b[0]-a[0])/len,(b[1]-a[1])/len);
           if(nav?.layer==='ground'&&footprintDepth(x,z,face,nav)<.0005)centerFree++;else centerBlocked++;
         }
         if(!road){noStrip++;continue;}
         if(ground){const d=road.point.y-ground.point.y;minDelta=Math.min(d,minDelta);maxLift=Math.max(maxLift,d);if(d<=0)buried++;}
       }
     }
     if(samples)info.push({ii,c,w,centerFree,centerBlocked,samples,buried,noStrip,minDelta,maxLift,mask});
   }
   return {info,drape:urbanRoads.drapedTriangles};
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
  console.log(JSON.stringify(await p.evaluate(()=>qaRoads())));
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
