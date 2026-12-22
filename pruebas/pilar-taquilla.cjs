const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_PILAR_TAQ_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaPilarTaquilla=()=>{
  const counts={intercoms:0,columns:0,visor:0};
  scene.traverse(m=>{if(m.name==='Pilar Bardem · pilar de acceso')counts.columns++;if(m.name==='Pilar Bardem · intercomunicador')counts.intercoms++;if(m.name==='Pilar Bardem · marquesina de taquilla')counts.visor++;});
  const block=blocks.find(b=>b.kind==='pilarBardem'),q=D.b.find(b=>b[3]==='266311886')?.[0];
  const walk=[];
  for(const i of [2,3,7,8]){
   const a=q[i],b=q[i+1],w=projected(a,b),u=(b[0]-a[0])/w,v=(b[1]-a[1])/w,
    cx=(a[0]+b[0])/2+v*1.91,cz=(a[1]+b[1])/2-u*1.91;
   const nav=navigation(cx,cz,'ground',heightAt(cx,cz),.32,[cx+v*.12,cz-u*.12]);
   walk.push(nav?.layer??null);
  }
  return {counts,walk,opening:pilarBardem.taquilla,unchangedFootprint:block.q===q};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaPilarTaquilla==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaPilarTaquilla());console.log(JSON.stringify(v));
  A.deepEqual(v.counts,{intercoms:2,columns:3,visor:1});A.equal(v.opening.glazedBays.length,2);
  A.equal(v.unchangedFootprint,true);A.ok(v.walk.every(v=>v==='ground'));
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
