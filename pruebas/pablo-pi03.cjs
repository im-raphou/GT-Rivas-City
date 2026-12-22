const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_PABLO_PI03_'+Date.now()+'.html');
 const file=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,file.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaPablo=()=>pabloPi03Mass.map(b=>{
  const q=D.b.find(r=>r[3]===b.id)[0],block=blocks.find(v=>v.kind==='pi03-'+b.id);
  const external=[.22,.47,.74].map(t=>[2.2,3.8,5.4,7.1,10].some(s=>{
   const p=localPt(b.view,b.view.L*t,s);return navigation(p[0],p[1],'ground',heightAt(...p),.32)?.layer==='ground';
  }));
  return {id:b.id,original:block.q===q,levels:b.levels,compact:b.compact,volume:b.modules.length,
   allInside:b.modules.every(m=>m.points.every(([x,z])=>fundInside(x,z,q))),external};
 });
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:opts}),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaPablo==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaPablo());console.log(JSON.stringify({v,errors}));
  A.equal(v.length,6);A.ok(v.every(r=>r.original&&r.levels===4&&(r.compact?r.volume===2:r.volume>=3)&&r.allInside&&r.external.filter(Boolean).length>=2));
  A.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
