const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_ESCALINATA_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaEscalinata=()=>{
  const results=[];
  for(const [a,i] of [[.55,0],[.55,1],[.51,2],[.53,3]]){
   const L=fundMix(fundLow[i],fundLow[i+1],a),H=fundMix(fundHigh[i],fundHigh[i+1],a);
   for(const reverse of [false,true]){
    const q0=fundMix(L,H,reverse?1.18:-.18),q1=fundMix(L,H,reverse?-.18:1.18),levels=new Set(['ground']),steps=new Set();
    let y=reverse?fundDeckSurface(...q0):heightAt(...q0),l='ground',p=q0,blocked=0,max=0;
    for(let j=1;j<=120;j++){
     const next=fundMix(q0,q1,j/120),nav=navigation(next[0],next[1],l,y,.32,p);
     if(!nav){blocked++;continue;}
     max=Math.max(max,Math.abs(nav.y-y));y=nav.y;l=nav.layer;p=next;levels.add(l);
     if(l==='hallNorth')steps.add(y.toFixed(3)); 
    }
    const mid=fundMix(L,H,.5);results.push({range:i,reverse,steps:steps.size,blocked,max,levels:[...levels],vehicle:navigation(mid[0],mid[1],'ground',heightAt(...mid),.69,q0)?.layer??null});
   }
  }
  return {results,material:[scene.getObjectByName('Fundición · huellas de la escalinata')?.material.type,scene.getObjectByName('Fundición · adoquín de la explanada')?.material.type]};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaEscalinata==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaEscalinata());console.log(JSON.stringify(v));
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
  A.deepEqual(v.material,['MeshStandardMaterial','MeshStandardMaterial']);
  for(const r of v.results){A.equal(r.blocked,0);A.equal(r.steps,9);A.ok(r.max<.45);A.equal(r.vehicle,null);}
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
