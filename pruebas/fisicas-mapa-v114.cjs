const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_RUEDAS_'+Date.now()+'_'+Math.random().toString(36).slice(3)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 function curbCases(){
  const out=[],groundPositions=[];
  AmbientTraffic.toggle(false);keys.clear();
  for(const block of blocks.filter(r=>r.mountableHeight>0)){
   const q=block.q,center=[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length];
   for(let j=0;j<q.length;j+=4){
    const p=fundMix(q[j],q[(j+1)%q.length],.5),vx=center[0]-p[0],vz=center[1]-p[1],l=Math.hypot(vx,vz);
    const dx=vx/l,dz=vz/l,A=[p[0]-dx*2.7,p[1]-dz*2.7],B=[p[0]+dx*2.7,p[1]+dz*2.7],yaw=forwardYaw(dx,dz);
    if(wheelCurbHeight(...A)>.04||wheelCurbHeight(...B)<.15||!clear(...A)||!clear(...B,true)||clear(...B))continue;
    riding(A,yaw);carPos.y=heightAt(...A);carSpeed=5.4;velocityX=dx*5.4;velocityZ=dz*5.4;
    let rise=0,moved=0,stops=0;
    for(let i=0;i<140;i++){
     carStep(1/120);
     moved=(carPos.x-A[0])*dx+(carPos.z-A[1])*dz;
     if(lastCollision)stops++;
     rise=Math.max(rise,wheelCurbHeight(carPos.x,carPos.z));
     if(carRollover||moved>4.65)break;
    }
    if(moved>4.65&&rise>.15&&stops===0&&!carRollover){
     out.push({moved,rise,stops,position:[carPos.x,carPos.z],yaw});groundPositions.push(A);break;
    }
   }
   if(out.length>=3)break;
  }
  let acera=null;
  for(const [q] of curbGrid.lists){
   if(acera)break;
   for(let j=1;j<q.length&&!acera;j++){
    const p=fundMix(q[j-1],q[j],.5),vx=q[j][0]-q[j-1][0],vz=q[j][1]-q[j-1][1],l=Math.hypot(vx,vz);
    if(l<3.8)continue;
    for(const dir of [-1,1]){
     const dx=-vz/l*dir,dz=vx/l*dir,A=[p[0]-dx*2.35,p[1]-dz*2.35],yaw=forwardYaw(dx,dz);
     if(!curbGrid.carriageway(...A)||curbGrid.rise(...p)<.12||!clear(...p)||!clear(...A))continue;
     roadLayer='ground';riding(A,yaw);carPos.y=heightAt(...A);carSpeed=4.5;
     velocityX=dx*4.5;velocityZ=dz*4.5;
     let steps=0,rise=0,stops=0,moved=0;
     for(let i=0;i<94;i++){
      carStep(1/120);moved=(carPos.x-A[0])*dx+(carPos.z-A[1])*dz;
      const h=curbGrid.rise(carPos.x,carPos.z);rise=Math.max(rise,h);
      if(h>.1)steps++;if(lastCollision)stops++;
      if(moved>2.65)break;
     }
     if(moved>2.65&&steps>4&&!stops&&!carRollover){acera={moved,rise,stops};break;}
    }
   }
  }
  let protectedWall=0;
  for(const b of blocks.filter(b=>b.kind==='roundIsland'&&!b.mountableHeight)){
   const q=b.q;
   const x=q.reduce((s,p)=>s+p[0],0)/q.length,z=q.reduce((s,p)=>s+p[1],0)/q.length;
   if(!clear(x,z,true))protectedWall++;
  }
  return {out,protectedWall,acera};
 }
 window.qaGroundDynamics=()=>{
  const curbs=curbCases(),p=bohemiosMapPoint;
  roadLayer='ground';riding(p,1.3);keys.add('KeyW');keys.add('Space');
  for(let i=0;i<120;i++)carStep(1/120);
  const burnout={spin:physics.burnout,rpm:physics.rpm,v:carSpeed,smoke:vehicleFX.status.emit};
  keys.delete('Space');for(let i=0;i<50;i++)carStep(1/120);
  const launch={v:carSpeed,assist:physics.launchGrip};
  keys.clear();
  roadLayer='ground';riding(p,1.3);
  const gentle=RivasRollover.trigger({sideSpeed:12,fall:.205,bank:.205,tall:0});
  carRollover=RivasRollover.trigger({sideSpeed:11.2,fall:.92,bank:.71,tall:1});
  velocityX=.45;velocityZ=.43;
  for(let i=0;i<130;i++)carStep(1/120);
  const tumble={triggered:!!carRollover,roof:carRollover?.angle,settled:carRollover?.settled,carShown:car.visible,held:gentle===null};
  riding(p,1.3);
  tumble.reset=carRollover===null&&car.rotation.z===0&&car.rotation.x===0;
  return {curbs,burnout,launch,tumble};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enterDrive').click({timeout:100000});
  const out=await p.evaluate(()=>qaGroundDynamics());console.log(JSON.stringify({out,errors}));
  assert.ok(out.curbs.out.length>=2&&out.curbs.protectedWall>=1);
  assert.ok(out.curbs.acera?.rise>.12&&out.curbs.acera.stops===0);
  assert.ok(out.burnout.spin>.80&&out.burnout.rpm>4000&&Math.abs(out.burnout.v)<.06&&out.burnout.smoke>=12);
  assert.ok(out.launch.v>1.8&&out.launch.assist>0);
  assert.ok(out.tumble.triggered&&out.tumble.held&&out.tumble.settled&&out.tumble.carShown&&out.tumble.reset&&Math.abs(out.tumble.roof-Math.PI)<.001);
  assert.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
