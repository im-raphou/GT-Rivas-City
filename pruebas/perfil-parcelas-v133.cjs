const fs=require('node:fs'),path=require('node:path'),os=require('node:os');const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
const args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
async function run(game,mobile,proof){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'parcelas-bench-')),file=path.join(dir,'game.html');
 let source=fs.readFileSync(game,'utf8');
 const start='const urbanPlots=(()=>{',end='return {bounds,meshes,samples,stats,mask};';
 assert(source.includes(start)&&source.includes(end));
 source=source.replace(start,"performance.mark('rivas-plots-start');\n"+start).replace(end,"performance.mark('rivas-plots-done');\n"+end);
 source=source.replaceAll('requestAnimationFrame(frame);','/* CPU profile */').replace(/window\.rivasStatus\s*=/,`
 window.qaPlotProof=async()=>{
  const P=urbanPlots, all=[],old=[];
  const hash=async(attr)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',attr.array))).map(v=>v.toString(16).padStart(2,'0')).join('');
  for(const [kind,meshes] of Object.entries(P.meshes))for(const m of meshes){
   m.geometry.computeBoundingBox();
   const ob=[kind,m.geometry.attributes.position.count,await hash(m.geometry.attributes.position),await hash(m.geometry.attributes.normal),await hash(m.geometry.attributes.color)];
   all.push(ob);if(m.geometry.boundingBox.max.z<1000)old.push(ob);
  }
  return {all,old,stats:P.stats,counts:{ground:P.samples.ground.length,divisions:P.samples.divisions.length}};
 };
 window.rivasStatus=`);
 fs.writeFileSync(file,source);
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.CHROMIUM,args});
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(pathToFileURL(file).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>performance.getEntriesByName('rivas-ready').length>0,undefined,{timeout:130000});
  const times=await p.evaluate(()=>({ready:performance.getEntriesByName('rivas-ready')[0].startTime,plots:performance.getEntriesByName('rivas-plots-done')[0].startTime-performance.getEntriesByName('rivas-plots-start')[0].startTime}));
  const r={game:path.basename(path.dirname(path.resolve(game))),mobile,times};if(proof)r.proof=await p.evaluate(()=>qaPlotProof());
  assert.deepEqual(errors,[]);return r;
 }finally{if(b)await b.close();fs.rmSync(dir,{recursive:true,force:true});}
}
(async()=>{
 const [base,g,l]=process.argv.slice(2),mobile=!!process.env.QA_MOBILE;
 if(!base||!g||!l)throw Error('Provide old model, global model, local model');
 const old=await run(base,mobile,true),a=await run(g,mobile,true),b=await run(l,mobile,true);
 assert.deepEqual(a.proof,b.proof);assert.deepEqual(old.proof.old,b.proof.old);
 console.log(JSON.stringify({exact:true,oldTiles:old.proof.old.length,totalTiles:b.proof.all.length,counts:b.proof.counts,stats:b.proof.stats,oldTime:old.times,globalTime:a.times,localTime:b.times,mobile}));
 if(!mobile)for(const f of [l,g]){const r=await run(f,mobile,false);console.log(JSON.stringify(r));}
})().catch(err=>{console.error(err);process.exit(1);});
