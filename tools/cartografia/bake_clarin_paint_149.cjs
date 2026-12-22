/* Bake the entirely static Clarín road paint, not base roadway or collisions.
   Must re-run after the local road/terrain/marking polygons change.
   Output deterministic Float32 LE, group areas and diagnostic sample locations.
   CHROMIUM and NODE_PATH may target local test Chromium / Playwright. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const root=path.resolve(__dirname,'../..');
 const input=process.argv[2]||path.join(root,'Rivas_Sector01_v36.html'), output=process.argv[3]||path.join(root,'src/game/clarin_paint_baked.js');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rivas-paint149-bake-')),file=path.join(dir,'game.html');
 const html=fs.readFileSync(input,'utf8');
 fs.writeFileSync(file,require(path.join(root,'pruebas/instrumentar-html.cjs'))(html,src=>src.replaceAll('requestAnimationFrame(frame);','/* bake CPU scene only */').replace('const clarinRoadPaint=(()=>{','globalThis.__rivasBakeClarin=true;\nconst clarinRoadPaint=(()=>{').replace(/window\.rivasStatus\s*=/,`
 window.qaBake=()=>{
  const geometry=clarinRoadPaint.mesh.geometry;
  const encode=a=>{let s='';const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s);};
  return {vertices:encode(geometry.attributes.position.array),normals:encode(geometry.attributes.normal.array),samples:clarinRoadPaint.samples,groups:clarinRoadPaint.groups};
 };
 window.rivasStatus= `)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage({viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(file).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaBake==='function',undefined,{timeout:130000});
  const data=await p.evaluate(()=>qaBake());assert.deepEqual(errors,[]);
  const raw=Buffer.from(data.vertices,'base64'),norm=Buffer.from(data.normals,'base64');
  assert.equal(raw.length,data.samples.length*9*4);assert.equal(norm.length,raw.length);
  const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
  const result={format:'f32le',vertices:data.vertices,positionsSHA256:sha(raw),normalsSHA256:sha(norm),samples:data.samples,groups:data.groups};
  fs.writeFileSync(output,'/* Static Clarín paint, bake_clarin_paint_149.cjs. Regenerate after local road/terrain changes. */\nconst clarinPaintBaked='+JSON.stringify(result)+';\n');
  console.log(JSON.stringify({triangles:data.samples.length,rawBytes:raw.length,positionsSHA256:result.positionsSHA256,normalsSHA256:result.normalsSHA256}));
 }finally{await b.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
