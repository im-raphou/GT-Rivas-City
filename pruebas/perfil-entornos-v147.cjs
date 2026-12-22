/* Sequential measurement in an isolated browser. No render loop or network.
   Measures time to scene ready; not browser/player FPS or render completion. */
const fs=require('node:fs'),path=require('node:path');
const os=require('node:os');const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');const {chromium,devices}=require('playwright');
const args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
const start='const urbanRoads=(()=>{';
const end='return {ways,metres:Math.round(metres),joins,marks,skips,foundRings,triangles,drapedTriangles,apronTriangles,tiles:bins.size};';
function measured(source){
 const markers=[['const loadGame=()=>{','world-start',true],['const curbGrid=(()=>{','curbs-start'],
 ['let terrainTiles=0','terrain-start'], ['const atlas=document.createElement','atlas-start'],
 ["for(const [q,w] of driving)linePaint(q,w,'#535965');",'road-dashes-start',true],
 ['for(const [id,q,lanes,link] of D.motorways||[]){','road-dashes-end'],['const gavilanesRoofAudit=','facades-start'],['const coreStreet=(()=>{','detail-start'],
 ['const urbanPlots=(()=>{','plots-start'],['const outsideTrees =','furniture-start'],
 ['const router = RivasWaypoints.create([','routes-start'],
 ['const car=new T.Group();','vehicle-start'], ["loadVehicle('hatch');",'player-model-start'],
 ["loadVehicle('hatch');",'player-model-end',true], ['contactContext.drawImage(atlas,0,0,512,512);','contact-draw-start'],
 ['const contactData=contactContext.getImageData(0,0,512,512).data;','contact-read-start'],
 ['const contactData=contactContext.getImageData(0,0,512,512).data;','contact-read-end',true],
 ['const SKID_CAP=640,','skid-start'], ['const roofContactProbe=','rollover-start'], ['const npcModel=(()=>{','npc-start']];
 const put=(s,k,after=false)=>{assert(source.includes(s),s);const m=";performance.mark('rivas-profile-"+k+"');\n";
   source=source.replace(s,after?s+'\n'+m:m+s);};
 for(const [s,k,after] of markers)put(s,k,after);
 put(start,'roads-start');put(end,'roads-end');
 const startEntorno=source.indexOf('function makeCovibarEntorno('),endEntorno=source.indexOf('const covibarEntorno=makeCovibarEntorno(',startEntorno);assert(endEntorno>startEntorno);let entorno=source.slice(startEntorno,endEntorno);
 for(const [needle,key] of [['const {features,axes,crowns}=data;','start'],['const samples={},verts={},stats={},meshes={};','layout'],['for(const {kind,rings} of work){','triangulate'],['for(const [kind,v] of Object.entries(verts)){','mesh'],['const skirt=[],skirtSamples=[];','skirts'],['const inRings=','trees'],['return {bounds,axes,meshes,stats,samples,trees,rejected,treeSafe,safe,roadMask,walkMask,features,bark,leaves,ground,curbs,skirtSamples,curbHeight};','end']]){
  assert(entorno.includes(needle),needle);entorno=entorno.replace(needle,";performance.mark('rivas-profile-covibar-'+label+'-"+key+"');\n"+needle);
 }
 if(process.env.PROFILE_COUNT==='1'){
   entorno=entorno.replace('const {features,axes,crowns}=data;', " const counts={classifications:0,childCorners:0,height:0,accepted:0};globalThis.__envCounts??={};globalThis.__envCounts[label]=counts;\n const {features,axes,crowns}=data;");
   entorno=entorno.replace('const checks=', "counts.classifications+=typeof known==='undefined'||!known?7:4;if(typeof known!=='undefined'&&known)counts.childCorners+=3;\n  const checks=");
   entorno=entorno.replace('const y=q=>H(t,q)+', "counts.accepted++;const y=q=>(counts.height++,H(t,q))+");
 }
 source=source.slice(0,startEntorno)+entorno+source.slice(endEntorno);
 source=source.replace(/^(const ([A-Za-z_$][\w$]*)\s*=\s*\(\(\)\s*=>\s*\{)/gm,
  (line,match,name)=>";performance.mark('rivas-profile-iife-"+name+"');\n"+line);

 source=source.replace(/window\.rivasStatus\s*=/, `
  window.rivasPreflight=async()=>{
    const surfaces=scene.children.filter(m=>m.name.startsWith('DRIVABLE '));
    const hash=async(attr)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',attr.array)))
     .map(v=>v.toString(16).padStart(2,'0')).join('');
    const proof=await Promise.all(surfaces.map(async m=>[m.name,m.geometry.attributes.position.count,
      await hash(m.geometry.attributes.position),await hash(m.geometry.attributes.normal)]));
    const unique=new Map(),nodes=[];
    const digestText=(t)=>hash({array:new TextEncoder().encode(t)});
    scene.updateMatrixWorld(true);
    function geometry(g){
      if(!unique.has(g))unique.set(g,Promise.all(Object.entries(g.attributes).map(async ([name,a])=>[name,a.count,a.itemSize,a.normalized,await hash(a)]))
        .then(async attrs=>[attrs,g.index?await hash(g.index):null,g.groups]));
      return unique.get(g);
    }
    const spareCanvas = c=>c?.getContext ? c.getContext('2d').getImageData(0,0,c.width,c.height).data : null;
    const canvases=Promise.all([atlas,roadCanvas,cutCanvas].map(c=>hash({array:spareCanvas(c)})));
    scene.traverse(o=>{
     if(!o.geometry)return;
     nodes.push(Promise.all([geometry(o.geometry),o.instanceMatrix?hash(o.instanceMatrix):null,o.instanceColor?hash(o.instanceColor):null]).then(attrs=>
       [o.type,o.name,attrs,o.count??null,o.visible,o.castShadow,o.receiveShadow,o.matrixWorld.elements]));
    });
    const meshes=await digestText(JSON.stringify(await Promise.all(nodes)));
    const collision=await digestText(JSON.stringify(blocks));
    const local=await digestText(JSON.stringify([covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround].map(g=>({stats:g.stats,samples:g.samples,trees:g.trees,rejected:g.rejected,skirtSamples:g.skirtSamples}))));
    return {local,roads:urbanRoads,proof,renderObjects:scene.children.length,meshes,collision,contactProof:await hash({array:contactData}),atlasProof:await canvases};
  };
  window.rivasStatus =`);
 return source.replaceAll('requestAnimationFrame(frame);','/* CPU-only preflight */');
}
async function run(game,mobile,proof){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rivas-bench-'));
 const file=path.join(dir,'snapshot.html');
 fs.writeFileSync(file,require('./instrumentar-html.cjs')(fs.readFileSync(game,'utf8'),measured));
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args});
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
  const failures=[];p.on('pageerror',e=>failures.push(String(e)));p.on('console',m=>{if(m.type()==='error')failures.push(m.text());});
  await p.goto(pathToFileURL(file).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>performance.getEntriesByName('rivas-ready').length>0,undefined,{timeout:130000});
  const result=await p.evaluate(()=>Object.fromEntries(performance.getEntriesByType('mark')
    .filter(x=>x.name.startsWith('rivas-profile-')||x.name==='rivas-ready').map(x=>[x.name,x.startTime])));
  const r={game:path.basename(path.dirname(path.resolve(game))),edition:mobile?'mobile':'desktop',
   readyMS:Math.round(result['rivas-ready']),roadsMS:Math.round(result['rivas-profile-roads-end']-result['rivas-profile-roads-start']),marks:result};
  if(proof)r.geometry=await p.evaluate(()=>rivasPreflight());
  if(process.env.PROFILE_COUNT==='1')r.counts=await p.evaluate(()=>globalThis.__envCounts);
  assert.deepEqual(failures,[]);
  return r;
 }finally{if(b)await b.close();fs.rmSync(dir,{recursive:true,force:true});}
}
(async()=>{
 if (process.env.PROFILE_SINGLE==='1') {console.log(JSON.stringify(await run(process.argv[2],process.env.QA_MOBILE==='1',false)));return;}
 const baseline=process.argv[2],current=process.argv[3],loops=Number(process.env.PROFILE_RUNS||2);
 if(!baseline||!current||!Number.isInteger(loops)||loops<1)throw Error('Usage: perfil-carga-v112.cjs base.html candidate.html');
 const mobile=process.env.QA_MOBILE==='1';
 for(let i=0;i<loops;i++){
  const files=i%2?[current,baseline]:[baseline,current];
  let left=await run(files[0],mobile,i===0);
  let right=await run(files[1],mobile,i===0);
  if(i===0){
   assert.deepEqual(left.geometry,right.geometry,'Road meshes or urbanRoads counters changed');
   const {roads,proof,renderObjects,meshes,collision,atlasProof,contactProof,local}=left.geometry;
   console.log(JSON.stringify({exactRoadGeometry:true,tiles:proof.length,roads,renderObjects,meshes,collision,atlasProof,contactProof,local}));
   delete left.geometry;delete right.geometry;
  }
  console.log(JSON.stringify(left));console.log(JSON.stringify(right));
 }
})().catch(err=>{console.error(err);process.exit(1)});
