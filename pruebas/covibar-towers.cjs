const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
async function run(mobile){
 const source=process.env.QA_GAME||('Rivas_Sector01_v36'+(mobile?'_Movil':'')+'.html');
 const n=path.resolve('QA_COVIBAR_'+process.pid+'.html');
 fs.writeFileSync(n,fs.readFileSync(source,'utf8').replace(/window\.rivasStatus\s*=/,`
 window.qaCovibar=()=>{
  const results=covibarFamily.results, ids=[...covibarFamily.ids];
  return {results,ids,elapsed:covibarFamily.elapsed,
   meshChecks:ids.map(id=>{
    const row=D.b.find(b=>b[3]===id),q=row[0];
    const colliders=blocks.filter(b=>b.q===q);
    const k=datumOf(q);
    const section=sections.get(sectionName(row));
    let facadeTris=0;
    for(let i=0;i<section.walls.length;i+=51){
     const a=section.walls.slice(i,i+17);
     if(a[16]>=6&&a[15]===(Number(id)%10007)*.1&&a[13]===1&&a[14]===10)facadeTris++;
    }
    return {id,outlinePoints:q.length,colliders:colliders.length,base:k.cy,roof:k.cy+row[1],facadeTris};
   })};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts});
 const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1440,height:940}});
 const errors=[]; p.on('pageerror', e=>errors.push(String(e))); p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaCovibar==='function',undefined,{timeout:85000});
  const data=await p.evaluate(()=>qaCovibar());
  assert.deepEqual([...data.ids].sort(),['465777450','465777451']);
  assert.ok(data.results.some(r=>r.id==='668838842' && r.reason==='other-outline'));
  for(const a of data.meshChecks){
   assert.equal(a.colliders,1);
   assert.equal(a.outlinePoints,21);
   assert.ok(Math.abs((a.roof-a.base)-31.5)<1e-8);
   assert.equal(a.facadeTris,42);
  }
  assert.notEqual(data.meshChecks[0].base,data.meshChecks[1].base);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mobile,elapsedMs:data.elapsed,candidates:data.results.length,accepted:data.meshChecks,rejected:data.results.filter(r=>r.reason!=='family')},null,2));
 }finally{await b.close();fs.unlinkSync(n);}
}
(async()=>{for(const mobile of [false,true])await run(mobile);})().catch(err=>{console.error(err);process.exit(1)});
