const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaEventLit=()=>grimeyFactory.lights.visible;
 window.qaGate=()=>{
 const y=grimeyYard,[a,b]=y.gateSpan,L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
 const mid=fundMix(a,b,.5),normal=[-dz,dx];
 const res=[];
 for(const sign of [-1,1]){
  let R=0,blocked=0,peakGrade=0,prev;
  for(let i=0;i<=36;i++){
   const h=sign*(i-18)*.22,x=mid[0]+h*normal[0],z=mid[1]+h*normal[1];
   const p=navigation(x,z,'ground',prev?.y??heightAt(x,z),.69,prev?.pos||null);
   if(!p||footprintDepth(x,z,forwardYaw(normal[0]*sign,normal[1]*sign),p)>.02){blocked++;prev=null;continue;}
   if(prev)peakGrade=Math.max(peakGrade,100*Math.abs(p.y-prev.y)/.22);
   prev={y:p.y,pos:[x,z]};R++;
  }
  res.push({direction:sign,clear:R,blocked,peakGrade:+peakGrade.toFixed(2)});
 }
 return {gate:y.gateOpen,width:y.gateWidth,height:y.retainingHeight,parkingLines:y.parkingLines,res};
 };
 window.qaYardPrep=()=>{
   document.getElementById('enter').click();
   document.getElementById('grimeyVisit').click();
   grimeyStageUI();
   return {f:facility,walking:!drivingCar,stageButton:!grimeyStageBtn.hidden,stage:grimeyYard.event,lampsOff:!grimeyFactory.lights.visible,hoop:grimeyYard.hoop,mural:grimeyYard.mural,vents:grimeyYard.vents,barrier:grimeyYard.fenceMetres,muralMetres:grimeyYard.muralMetres,wallBlocks:grimeyYard.fenceRuns.every(([a,b])=>!clear((a[0]+b[0])/2,(a[1]+b[1])/2)),roadFree:grimeyYard.fenceRuns.every(([a,b])=>[a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2]].every(([x,z])=>!curbGrid.carriageway(x,z))),entryFree:clear(...grimeyApron),mesh:grimeyYard.forecourtTriangles||0};
 };
 window.qaAerialShot=([x,z,elev,tx,tz,field,light])=>{
  active=false;drivingCar=false;aerial=true;document.body.classList.add('cinema');lighting(light);scene.fog.density=.00076;
  const base=heightAt(x,z),g=heightAt(tx,tz);
  cam.fov=field;cam.updateProjectionMatrix();cam.position.set(x,base+elev,z);cam.lookAt(tx,g+1.35,tz);
  sun.target.position.set(tx,g,tz);sun.position.set(tx-250,g+(light===2?-320:320),tz-180);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaAerialShot==='function',undefined,{timeout:85000});
  const ready=await p.evaluate(()=>qaYardPrep());
  const gate=await p.evaluate(()=>qaGate());
  if(!gate.gate||gate.width<5||gate.height<2.8||gate.parkingLines<2||gate.res.some(r=>r.blocked))throw Error(JSON.stringify(gate));
  if(ready.f!=='grimey'||!ready.stageButton||ready.stage||!ready.lampsOff||!ready.hoop||!ready.mural||ready.barrier<57||ready.muralMetres<27||!ready.roadFree||!ready.wallBlocks||!ready.entryFree||ready.vents!==4||!ready.walking||ready.mesh===0)throw Error(JSON.stringify(ready));
  await p.locator('#grimeyStage').click();
  if(!(await p.evaluate(()=>rivasStatus().grimey?.stage&&qaEventLit())))throw Error('Stage failed to activate');
  const img=await p.evaluate(v=>qaAerialShot(v),JSON.parse(process.env.QA_CAMERA||"[377,741,2.4,410,718,56,1]"));
  fs.writeFileSync(process.env.QA_SHOT||'../Grimey063_DesdeCincel.jpg',Buffer.from(img,'base64'));
  await p.evaluate(()=>document.body.classList.remove('cinema'));
  await p.locator('#grimeyStage').click();
  if(await p.evaluate(()=>rivasStatus().grimey?.stage||qaEventLit()))throw Error('Stage failed to clear');
  console.log(JSON.stringify({ready,gate,toggle:'off→on→off',errors,network}));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
