const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const vm=require('node:vm');const {pathToFileURL}=require('node:url');
const {chromium,devices}=require('playwright');
const control=vm.runInThisContext(fs.readFileSync('src/driving/air_contact.js','utf8')+'\nRivasAirContact');
for(const [vx,vz,nx,nz] of [[22,0,-1,0],[22,4,-1,0],[12,-3,0,1],[-12,9,1,0]]){
 const q=control.settle(vx,vz,nx,nz);
 assert.ok(Math.hypot(q.vx,q.vz)<=Math.hypot(vx,vz));
 assert.ok(Math.abs(q.vx*nx+q.vz*nz)<1e-8);
}
const q=control.init(0);for(let n=0;n<960;n++)control.tilt(q,1,1,1/120);
assert.equal(q.yawOffset,.49);assert.ok(q.pitch<=-.20&&q.pitch>=-.211);
(async()=>{
 const n=path.resolve('QA_AIRNPC_'+Date.now()+'_'+Math.random().toString(36).slice(3)+'.html');
 const old='return {toggle,status,update,blocksPoint,contact,impact};';
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 assert(source.includes(old));
 fs.writeFileSync(n,source.replace(old,`return {toggle,status,update,blocksPoint,contact,impact,
   qa:()=>({c:circuits.find(c=>c.name==='FUNDICIÓN'),vehicles,position})};`)
  .replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 function replayAir(row,kmh,steer,pedal,photo=false){
  const {x,z,dx,dz}=row,dt=1/120,V=kmh/3.6,t0=[x-dx*13,z-dz*13];
  riding(t0,forwardYaw(dx,dz));roadLayer='ground';carPos.y=heightAt(...t0);carSpeed=V;velocityX=dx*V;velocityZ=dz*V;
  keys.clear();
  let first=null,last=null,frames=0,peak=0,contacts=0,yaw=0,pitch=0,shot=null;
  for(let i=0;i<460;i++){
   const was=carAir;
   if(was&&steer)keys.add(steer<0?'KeyA':'KeyD');
   if(was&&pedal)keys.add(pedal<0?'KeyS':'KeyW');
   carStep(dt);
   if(lastCollision)contacts++;
   if(carAir){
    if(!first)first={vx:velocityX,vz:velocityZ,yaw:carYaw};
    frames++;peak=Math.max(peak,carPos.y-carAir.ground);
    if(Math.abs(carAir.pose.yawOffset)>Math.abs(yaw))yaw=carAir.pose.yawOffset;
    if(Math.abs(carAir.pose.pitch)>Math.abs(pitch))pitch=carAir.pose.pitch;
    if(photo&&frames===57){
     cam.position.set(carPos.x-dx*10+dz*4,carPos.y+2.7,carPos.z-dz*10-dx*4);
     cam.lookAt(carPos.x,carPos.y,carPos.z);cam.fov=61;cam.updateProjectionMatrix();sky.position.copy(cam.position);
     lighting(1);renderer.render(scene,cam);shot=renderer.domElement.toDataURL('image/jpeg',.90).split(',')[1];
    }
   }else if(was){last={x:carPos.x,z:carPos.z,vx:velocityX,vz:velocityZ,heading:carYaw};break;}
   if((carPos.x-x)*dx+(carPos.z-z)*dz>32)break;
  }
  keys.clear();return {frames,peak,yaw,pitch,first,last,contacts,shot};
 }
 window.qaAirNpc=(input)=>{
  AmbientTraffic.toggle(false);
  const air={straight:replayAir(input,100,0,0),left:replayAir(input,100,-1,-1),
     right:replayAir(input,100,1,1,true),slow:replayAir(input,30,0,0)};
  const {c,vehicles,position}=AmbientTraffic.qa();
  AmbientTraffic.toggle(true);
  const npc=vehicles.find(a=>a.c===c);let chosen=null;
  // Seed ONE test car from the curated street path, others remain invisible.
  for(let s=10;s<c.total-8;s+=2){
   const p=position(c,s),head=forwardYaw(p.dx,p.dz),norm=[p.dx,p.dz];
   const edge=npc.spec?npc.spec.L*.436+1.36:3.05,far=edge+.17,near=edge-.15;
   const start=[p.x+norm[0]*far,p.z+norm[1]*far],target=[p.x+norm[0]*near,p.z+norm[1]*near],
    oldY=heightAt(...start),nav=navigation(...target,'ground',oldY,.69,start);
   if(nav?.layer==='ground'&&footprintDepth(...target,head,nav)<.0005){chosen={p,head,norm,start,target,oldY,s};break;}
  }
  if(!chosen)throw Error('No safe asphalt fixture');
  const {p,head,norm,start,target,oldY,s}=chosen;
  npc.p=p;npc.s=s;npc.body.visible=true;npc.v=6;
  roadLayer='ground';carAir=null;
  const [nx,nz]=norm,dt=1/120,vx=(target[0]-start[0])/dt,vz=(target[1]-start[1])/dt;
  const impact=driveContact(start[0],oldY,start[1],head,target[0],target[1],head,vx,vz,1,0,dt);
  const level=AmbientTraffic.contact(p.x,p.y,p.z,head).depth;
  const high=AmbientTraffic.contact(p.x,p.y+2.7,p.z,head).depth;
  const stopped={flag:!!impact?.traffic,startSpeed:6,afterSpeed:npc.v,react:npc.incident,
   normalOut:impact?impact.vx*nx+impact.vz*nz:null,velocity:impact?Math.hypot(impact.vx,impact.vz):null,
   depth:impact?AmbientTraffic.contact(impact.x,impact.nav.y,impact.z,impact.dir).depth:null,level,high};
  const idle={x:p.x+1e4,y:p.y+10,z:p.z+1e4};
  cam.position.set(p.x,p.y+3,p.z);
  for(let i=0;i<60;i++)AmbientTraffic.update(.05,cam,idle,{live:true,night:false});
  stopped.resumed=npc.v;stopped.ended=npc.incident;stopped.routeResidual=Math.hypot(npc.p.x-position(c,npc.s).x,npc.p.z-position(c,npc.s).z);
  return {air,stopped};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enterDrive').click({timeout:100000});
  const row=JSON.parse(fs.readFileSync('pruebas/RASANTES-MAPA-v065.json')).top[0].row;
  const r=await p.evaluate(row=>qaAirNpc(row),row);
  if(r.air.right.shot&&process.env.QA_SHOT)fs.writeFileSync(process.env.QA_SHOT,Buffer.from(r.air.right.shot,'base64'));
  for(const a of Object.values(r.air))delete a.shot;
  console.log(JSON.stringify({r,errors}));
  const {straight,left,right,slow}=r.air;
  assert.ok(straight.frames>75&&straight.peak>1.3&&straight.last&&straight.contacts===0);
  assert.ok(left.yaw>.28&&right.yaw<-.28&&left.pitch>.12&&right.pitch<-.12);
  for(const a of [left,right]){
   assert.ok(a.last&&a.contacts===0);
   assert.ok(Math.abs(a.frames-straight.frames)<4);
   assert.ok(Math.hypot(a.last.x-straight.last.x,a.last.z-straight.last.z)<.7);
   assert.ok(Math.hypot(a.last.vx-straight.last.vx,a.last.vz-straight.last.vz)<.25);
  }
  assert.equal(slow.frames,0);
  const t=r.stopped;
  assert.ok(t.flag&&Math.abs(t.normalOut)<.2&&t.velocity<.25&&t.depth<.001);
  assert.ok(t.afterSpeed<t.startSpeed&&t.react>0&&t.resumed>1&&t.ended===0&&t.routeResidual<1e-9);
  assert.ok(t.level>.3&&t.high===0);
  assert.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
