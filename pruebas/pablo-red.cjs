const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_PABLO_RED_'+process.pid+'.html');
 const file=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 const start=[['1102984367',-153.72,32.9],['197955811',-277.68,-110.97],['1102984377',-271.62,-185.42],['197955807',-284.59,-94.47]];
 fs.writeFileSync(n,file.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaPabloRed=(start)=>({
  paving:coreStreet.pabloWalk,
  fixture:coreStreet.mappedFurniture.find(m=>m.id==='12468845263')||null,
  paths:start.map(([id,x,z])=>{
   const row=D.r.find(([q,w,t])=>q[0][0]===x&&q[0][1]===z&&t==='footway');
   if(!row)return {id,found:false};
   let tested=0,clear=0,road=0;
   for(let j=1;j<row[0].length;j++) { const a=row[0][j-1],b=row[0][j];
    const L=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const n=Math.max(2,Math.ceil(L/2));
    for(let i=0;i<n;i++){
     const t=(i+.5)/n,X=a[0]+(b[0]-a[0])*t,Z=a[1]+(b[1]-a[1])*t;
     const h=heightAt(X,Z)+curbGrid.rise(X,Z);
     if(curbGrid.carriageway(X,Z)){road++;continue;}
     tested++;
     if(navigation(X,Z,'ground',h,.28)?.layer==='ground')clear++;
    }
   }
   return {id,found:true,tested,clear,road};
  })
 });
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaPabloRed==='function',undefined,{timeout:85000});
  const result=await p.evaluate(start=>qaPabloRed(start),start);
  console.log(JSON.stringify({...result,errors,network},null,2));
  A.equal(result.paving.length,6);
  for(const [id] of start) A.ok(result.paving.find(r=>r.osm===id&&r.metres>5),id);
  A.ok(result.paths.every(r=>r.found&&r.tested>5&&r.clear/r.tested>.85));
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
