const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const n=path.resolve('QA_ELECTRODO_'+process.pid+'.html'),m=!!process.env.QA_MOBILE;
 const mark='return {toggle,status,update,blocksPoint,contact,impact};',html=fs.readFileSync(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8');
 assert(html.includes(mark));
 fs.writeFileSync(n,html.replace(mark,'return {toggle,status,update,blocksPoint,contact,impact,qa:()=>({circuits,vehicles,position,branchPose})};')
 .replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaElectrodo=()=>{
  const {circuits,vehicles,position,branchPose}=AmbientTraffic.qa(),c=circuits.find(c=>c.name==='PLAZA'),b=c.detour;
  const fleet=vehicles.filter(v=>v.c===c),car=fleet.find(v=>v.pilot),main=fleet.filter(v=>v!==car);
  const wp=(u)=>position(c,u),merge=wp(b.to),blocked=wp(b.from+23),idle={x:9999,y:9999,z:9999};
  cam.position.set(-80,b.main?heightAt(-80,110)+3:0,110);
  const h=.05,step=actor=>AmbientTraffic.update(h,cam,actor,{live:true,night:false});
  const wrap=(u,t)=>((u%t)+t)%t;
  function place(v,d,speed){v.s=wrap(d,c.total);v.v=speed;v.p=wp(v.s);v.branchS=null;}
  const seed=()=>{
   main.forEach((v,i)=>place(v,b.from+60+i*74,4.0));
   place(car,b.from-7,4.5);b.reserved=null;b.used=0;
  };
  seed();for(let i=0;i<80;i++)step(idle);
  const control=b.used;
  seed();let entered=false,rejoined=false,stopped=false,waited=0,trafficWait=0,protectedMain=false,reserveFrames=0,steps=0,maxDelta=0,maxAngle=0,previous=car.p,near=999,unsafe=0,release=false,branchMeters=0;
  const split=new Set();
  for(let i=0;i<3200;i++){
   const was=car.branchS;
   let actor=!entered?blocked:!release?merge:idle;
   // Leave the player clear of the merge only after the NPC has settled at the hold line.
   if(was!=null&&b.finish-was<10&&car.v<.06){stopped=true;if(!release&&++waited>=52){release=true;actor=idle;}}
   if(release&&trafficWait<44){
    place(main[0],b.to-13,0);actor=idle;trafficWait++;
   }
   step(actor);steps++;
   if(trafficWait>0&&trafficWait<44&&!b.reserved&&car.v<.07)protectedMain=true;
   const p=car.p;
   const move=Math.hypot(p.x-previous.x,p.z-previous.z),dot=p.dx*previous.dx+p.dz*previous.dz;
   if(was!=null||car.branchS!=null){maxDelta=Math.max(maxDelta,move);maxAngle=Math.max(maxAngle,Math.acos(clampN(dot,-1,1)));}
   if(car.branchS!=null){entered=true;branchMeters=Math.max(branchMeters,car.branchS-b.start);split.add(car.branchS);if(b.reserved===car)reserveFrames++;}
   if(entered){for(const v of main){
    const dist=Math.hypot(p.x-v.p.x,p.z-v.p.z);if(Math.abs(p.y-v.p.y)<1.9){near=Math.min(near,dist);if(dist<3.75)unsafe++;}
   }}
   previous=p;
   if(entered&&car.branchS==null){rejoined=true;break;}
  }
  let samples=0,blockedRoad=0,maxRise=0,y0;
  for(let s=b.start;s<=b.finish;s+=.47){
   const p=branchPose(b,s);
   if([-.82,0,.82].some(o=>!clear(p.x-p.dz*o,p.z+p.dx*o)||outsideCut(p.x-p.dz*o,p.z+p.dx*o)))blockedRoad++;
   if(y0!=null)maxRise=Math.max(maxRise,Math.abs(p.y-y0));y0=p.y;samples++;
  }
  return {control,entered,rejoined,stopped,waited,trafficWait,protectedMain,reserveFrames,steps,maxDelta,maxAngle,near,unsafe,branchMeters,samples,blockedRoad,maxRise,length:b.finish-b.start,split:split.size,used:b.used,holdReleased:b.reserved===null};
 };window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const t=await p.evaluate(()=>qaElectrodo());console.log(JSON.stringify({mobile:m,t,errors}));
  assert.equal(t.control,0); assert.equal(t.used,1);
  assert.ok(t.entered&&t.rejoined&&t.stopped&&t.holdReleased&&t.reserveFrames>0&&t.waited>=52&&t.protectedMain&&t.trafficWait===44);
  assert.ok(t.branchMeters>195&&t.split>450&&t.maxDelta<.57&&t.maxAngle<.14);
  assert.ok(t.near>4.0&&t.unsafe===0&&t.samples>400&&t.blockedRoad===0&&t.maxRise<.18);assert.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
