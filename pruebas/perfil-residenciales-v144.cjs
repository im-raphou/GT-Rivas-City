/* Sequential CPU-to-ready and expansion-mass measurements; not FPS. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright'),{pathToFileURL}=require('node:url');
const args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
async function run(game,mobile){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'rivas-mass144-'));const f=path.join(d,'game.html');
 const raw=fs.readFileSync(game,'utf8');
 fs.writeFileSync(f,require('./instrumentar-html.cjs')(raw,src=>{
  assert(src.includes('const expansionBuildings=(()=>{'));
  src=src.replace('const expansionBuildings=(()=>{',";performance.mark('mass-start');\nconst expansionBuildings=(()=>{");
  const i=src.indexOf('const expansionBuildings=(()=>{'),e=src.indexOf('})();',i);
  assert(e>i);src=src.slice(0,e+5)+"\n;performance.mark('mass-end');\n"+src.slice(e+5);
  return src.replaceAll('requestAnimationFrame(frame);','/* cpu preflight */').replace(/window\.rivasStatus\s*=/,`
   window.qaMass=()=>{let buckets={};for(const o of scene.children.filter(m=>m.name==='Expansion · walls'||m.name==='Expansion · roofs')){const a=buckets[o.name]??={meshes:0,triangles:0};a.meshes++;a.triangles+=o.geometry.attributes.position.count/3;}
    return {ready:performance.getEntriesByName('rivas-ready')[0]?.startTime,phase:performance.getEntriesByName('mass-end')[0].startTime-performance.getEntriesByName('mass-start')[0].startTime,buckets};};
   window.rivasStatus=`)
 }));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args});
 try{
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(pathToFileURL(f).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.waitForFunction(()=>performance.getEntriesByName('rivas-ready').length>0,undefined,{timeout:130000});
  const result=await p.evaluate(()=>qaMass());assert.deepEqual(errors,[]);return {game:path.dirname(game),mobile,...result};
 }finally{await b.close();fs.rmSync(d,{recursive:true,force:true});}
}
(async()=>{let [a,b]=process.argv.slice(2);for(let i=0;i<2;i++)for(const g of i?[b,a]:[a,b])console.log(JSON.stringify(await run(g,process.env.QA_MOBILE==='1')));})().catch(e=>{console.error(e);process.exit(1)});
