const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_COVIBAR_CYCLE_'+Date.now()+'.html');
 const file=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,file.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaCycling=()=>({metres:covibarCycleway.metres,triangles:covibarCycleway.triangles,
 count:covibarCycleway.samples.length,centres:covibarCycleway.samples.filter(([x,z])=>!curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)).length,
 walkable:covibarCycleway.samples.filter(([x,z])=>navigation(x,z,'ground',heightAt(x,z),.32)?.layer==='ground').length,
 gaps:covibarCycleway.samples.slice(1).map((p,i)=>projected(p,covibarCycleway.samples[i])).filter(d=>d>1).map(x=>+x.toFixed(2)),
 midpoint:covibarCycleway.samples[Math.floor(covibarCycleway.samples.length/2)],
 meshes:['covibar-cycle-line','covibar-cycle-asphalt'].map(n=>!!scene.getObjectByName(n))});
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:opts}),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaCycling==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaCycling());console.log(JSON.stringify({v,errors}));
  A.ok(v.metres>100); A.equal(v.centres,v.count); A.equal(v.walkable,v.count); A.deepEqual(v.gaps,[]); A.ok(v.meshes.every(Boolean));
  A.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
