const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'rivas-pick329-')),'game.html'),h=fs.readFileSync(process.env.QA_GAME,'utf8'),source=JSON.parse(fs.readFileSync(process.env.QA_PATH));
 const payload=`window.qaPick329=(source)=>{
 const p=source.polygons[0][0],x=(Math.min(...p.map(a=>a[0]))+Math.max(...p.map(a=>a[0])))/2,z=(Math.min(...p.map(a=>a[1]))+Math.max(...p.map(a=>a[1])))/2,y=heightAt(x,z),L=100;
 active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
 cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-L*.36,y+L*.95,z+L*.68);cam.lookAt(x,y+3,z);cam.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 const pixels=[[80,320],[80,338],[100,330],[113,310],[113,350],[55,330],[130,285],[145,296],[25,370],[45,380],[180,275],[210,245]];
 const ray=new T.Raycaster(),ndc=new T.Vector2(),res=[];
 for(const [u,v]of pixels){
  ndc.set((u+.5)/1280*2-1,1-(v+.5)/840*2);ray.setFromCamera(ndc,cam);
  const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.isMesh&&h.object.visible).slice(0,5).map(h=>({name:h.object.name||'(unnamed)',point:h.point.toArray(),material:h.object.material?.color?.getHexString()||'',distance:h.distance}));
  res.push({pixel:[u,v],hits});
 } return {camera:cam.position.toArray(),res};
 };`;
 fs.writeFileSync(n,require('./instrumentar-html.cjs')(h,s=>s.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,payload+'\nwindow.rivasStatus=')));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process','--js-flags=--max-old-space-size=4096']});const p=await b.newPage({viewport:{width:1280,height:840}}),errors=[],network=[];
 p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try{await p.goto(pathToFileURL(n).href,{timeout:150000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});const q=await p.evaluate(source=>qaPick329(source),source);assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log(JSON.stringify({q,errors,network}));}finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});
