const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const n=path.resolve('QA_PEATONES_'+process.pid+'.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,h.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaWalkers=()=>{
  const cfg=[[1901,1479],[89,-1140],[1628,1926],[2332,3018],[1656,61],[2865,1115]],idle={x:9999,y:9999,z:9999};
  const groups=[],totalLines=[];
  for(const [x,z] of cfg){
   const view={x,y:heightAt(x,z)+3,z};
   const begin=performance.now();districtWalkers.tick(1/30,view,idle);const lazyMs=performance.now()-begin;
   const walkers=districtWalkers.inspect().filter(v=>v.shown);
   let maxStep=0,maxDeltaY=0,unsafe=0,blocks=0,paused=0,redirected=0,resumed=0;
   for(const v of walkers){
    const geometry=v.line.map(p=>[p.x,p.z,p.y]);
    totalLines.push({name:v.name,len:v.to-v.from,samples:geometry.length});
    for(const [x,z,y] of geometry){
     const n=navigation(x,z,'ground',y,.32);if(!n||v.excluded(x,z))unsafe++;
    }
    const p0={...v.p},s=v.s;
    for(let i=0;i<70;i++)districtWalkers.tick(1/30,view,idle);
    const at=planAt(v.plan,v.s),y=v.p.y,normal=.24;
    const person={x:at.x+at.dx*.95*v.dir-at.dz*normal,y,z:at.z+at.dz*.95*v.dir+at.dx*normal,vehicle:true};
    const old=v.s;let side=0;
    for(let i=0;i<100;i++){districtWalkers.tick(1/30,view,person);side=Math.max(side,Math.abs(v.side));}
    if(v.reactions&&Math.abs(v.s-old)<.30&&v.v<.07)paused++;
    if(side>.09)redirected++;
    let last={...v.p};
    for(let i=0;i<990;i++){
     districtWalkers.tick(1/30,view,idle);
     maxStep=Math.max(maxStep,Math.hypot(last.x-v.p.x,last.z-v.p.z));maxDeltaY=Math.max(maxDeltaY,Math.abs(last.y-v.p.y));
     if(v.excluded(v.p.x,v.p.z)||!clear(v.p.x,v.p.z))blocks++;
     last={...v.p};
    }
    if(v.v>.55&&v.reactions)resumed++;
   }
   const meshes=scene.children.filter(g=>g.isInstancedMesh&&['Ropa de peatones','Caras de peatones'].includes(g.name)).map(g=>g.count);
   groups.push({walkers:walkers.length,maxStep,maxDeltaY,unsafe,blocks,paused,redirected,resumed,meshes,lazyMs});
  }
  districtWalkers.tick(1/30,idle,idle);
  const far=scene.children.filter(g=>g.isInstancedMesh&&['Ropa de peatones','Caras de peatones'].includes(g.name)).map(g=>[g.visible,g.count]);
  return {groups,totalLines,far};
 };
 window.qaPic=()=>{
  const view={x:2329,z:3016};districtWalkers.tick(.033,view,{x:9999,y:9999,z:9999});
  const p=districtWalkers.inspect().filter(v=>v.shown)[0]?.p;if(!p)return null;
  cam.position.set(p.x-5.7,p.y+2.4,p.z-4.1);cam.lookAt(p.x,p.y+1,p.z);sky.position.copy(cam.position);
  renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const t=await p.evaluate(()=>qaWalkers());console.log(JSON.stringify({mobile:m,t,errors}));
  assert.ok(t.totalLines.length>=10&&t.groups.every(g=>g.walkers>=1&&g.maxStep<.14&&g.maxDeltaY<.17&&g.unsafe===0&&g.blocks===0&&g.paused>=1&&g.resumed>=1));
  assert.ok(t.groups.some(g=>g.redirected>=1));
  assert.deepEqual(t.far,[[false,0],[false,0]]);assert.deepEqual(errors,[]);
  if(process.env.QA_PHOTO){const img=await p.evaluate(()=>qaPic());if(img)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(img,'base64'));}
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
