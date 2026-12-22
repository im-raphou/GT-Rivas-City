const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-residencial144-')),'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require("./instrumentar-html.cjs")(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaNorthBlocks=()=>JSON.stringify(blocks);
 window.qaRender=(key)=>{ 
  scene.updateMatrixWorld(true);
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const views={plaza:[-10,-24],partija:[1501.0228,-1832.3944],levante:[2490,1945]};
  const [x,z]=views[key],y=heightAt(x,z);
  cam.fov=55;cam.updateProjectionMatrix();cam.position.set(x-9,y+7,z+12);cam.lookAt(x,y+2,z-9);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,cam);
  return {counts:{...renderer.info.render},image:renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]};
 };
 window.rivasStatus= `)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const counts={};
  for(const key of ['plaza','partija','levante']){
   const r=await p.evaluate(k=>qaRender(k),key);counts[key]=r.counts;
   if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO+key+'.jpg',Buffer.from(r.image,'base64'));
  }
  console.log(JSON.stringify({mobile:m,counts,errors,network}));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  for(const r of Object.values(counts))assert.ok(r.calls>0&&r.triangles>0);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
