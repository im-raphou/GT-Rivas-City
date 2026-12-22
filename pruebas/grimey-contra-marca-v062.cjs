const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaTraceGrimey=()=>{
  const proj=[385,697,9,404,726,60], [x,z,elev,tx,tz,field]=proj;
  cam.fov=field;cam.aspect=1440/940;cam.updateProjectionMatrix();cam.position.set(x,heightAt(x,z)+elev,z);cam.lookAt(tx,heightAt(tx,tz),tz);cam.updateMatrixWorld(true);
  const pts=[
   ['left-post-feet',58,651,0],['left-back-top',600,292,2],
   ['left-mid1-top',183,485,2],['left-mid2-top',413,371,2],
   ['front-post1-feet',688,676,0],['front-post2-feet',910,607,0],
   ['front-post3-feet',1036,574,0],['front-post4-feet',1142,527,0],
   ['front-right-turn-top',1068,398,1.5],['near-shop-top',980,377,1.5]];
  return pts.map(([id,px,py,h])=>{
   const c=new T.Vector3((px/1440)*2-1,1-(py/940)*2,.5).unproject(cam);
   const v=c.sub(cam.position).normalize();let q,ds=.10;
   for(let d=.1;d<120;d+=ds){
    q=cam.position.clone().addScaledVector(v,d);
    if(q.y<=heightAt(q.x,q.z)+h)break;
   }
   const xz=[q.x,q.z].map(a=>+a.toFixed(2));
   return {id,xz,hq:heightAt(...xz),road:curbGrid.carriageway(...xz)};
  });
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaTraceGrimey==='function',undefined,{timeout:85000});
  console.log(JSON.stringify(await p.evaluate(()=>qaTraceGrimey())));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
