const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_PI_PUBLIC_'+process.pid+'.html');
 const file=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,file.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaPublicGround=()=>{
  const {features,samples}=piPublicGround;
  return {features,checked:Object.entries(samples).map(([k,points])=>({
   k,N:points.length,bad:points.filter(([x,z])=>curbGrid.carriageway(x,z)||curbGrid.rise(x,z)).length
  }))};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaPublicGround==='function',undefined,{timeout:85000});
  const result=await p.evaluate(()=>qaPublicGround());
  console.log(JSON.stringify({...result,errors,network},null,2));
  A.deepEqual(result.features.map(f=>f.id).sort(),['1495605441','1559317283','669089582']);
  A.ok(result.features.every(r=>r.m2>5&&r.samples>5));
  A.ok(result.checked.every(r=>r.N>5&&r.bad===0));
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
