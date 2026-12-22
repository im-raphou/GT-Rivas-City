const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_OESTE_PARKING_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaWestParking=()=>{
  scene.updateMatrixWorld(true);
  const c=parkingBase.sample(0);
  const P=(u,v)=>[c.x+c.dx*u-c.dz*v,c.z+c.dz*u+c.dx*v];
  const ramp=scene.getObjectByName('Rivas Centro · rampas'),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
  const rays=[];
  for(const s of [-1.60,0,2,4,6.0])for(const v of [-1.1,0,1.1]){
   const [x,z]=P(s,v);
   ray.set(new T.Vector3(x,heightAt(x,z)+3,z),down);
   rays.push({s,v,mesh:ray.intersectObject(ramp,false).some(x=>x.distance<9),cut:parking.isCut(x,z)});
  }
  const attempt=(a,b,v,layer,radius)=>{
   const p=P(a,v),q=P(b,v),y=layer==='parking'?parking.floor(Math.max(0,a)):heightAt(...p)+curbGrid.rise(...p);
   return navigation(q[0],q[1],layer,y,radius,p)?.layer??null;
  };
  return {rays,entry:attempt(-.6,.68,0,'ground',.69),carExit:attempt(.76,-.55,0,'parking',.69),footExit:attempt(.76,-.55,0,'parking',.32)};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaWestParking==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaWestParking());console.log(JSON.stringify(v));
  A.ok(v.rays.every(r=>!r.mesh&&!r.cut));A.equal(v.entry,'parking');A.notEqual(v.carExit,'ground');A.equal(v.footExit,'ground');A.deepEqual(errors,[]);A.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
