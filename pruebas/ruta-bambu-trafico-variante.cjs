const {chromium}=require('playwright'),fs=require('fs'),A=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n='QA_RUTA_TRAFICO_'+process.pid+'.html';
 const pk19=[],pk17=[],cristo=[];
 fs.writeFileSync(n,fs.readFileSync(fs.existsSync('Rivas_v36_Ruta_Futura_Bambu_QA.html')?'Rivas_v36_Ruta_Futura_Bambu_QA.html':'Rivas_Sector01_v36.html','utf8').replaceAll('requestAnimationFrame(frame);','/* manual QA render */').replace('return {toggle,status,update,blocksPoint,contact,impact};','return {toggle,status,update,blocksPoint,contact,impact,qaVehicles:()=>vehicles.filter(x=>x.body.visible).map((x,i)=>({x:x.p.x,y:x.p.y,z:x.p.z,motor:!!x.motor,move:x.v>0.5,circuit:x.c?.name||null,i}))};').replace(/window\.rivasStatus\s*=/,`
 const follows=${JSON.stringify(pk19.concat(pk17,cristo))};
 window.qaInfo35=()=>({starts:entry17.starts,stats:entry17.stats,pueblo:puebloLevels.audit,cristo:outerBridges.stats,cristoStart:outerBridges.cristoStart});
 function pathNear(R,p,s,back=14,forward=35){
  let near,s2,dx=0,dz=0,d=Infinity;
  for(let i=1;i<R.dist.length;i++){
   const from=R.dist[i-1],to=R.dist[i];if(from>s+forward||to<s-back)continue;
   const a=R.q[i-1],b=R.q[i],e=to-from,ux=(b[0]-a[0])/e,uz=(b[1]-a[1])/e;
   const t=clampN((p[0]-a[0])*ux+(p[1]-a[1])*uz,0,e),x=a[0]+t*ux,z=a[1]+t*uz,m=(x-p[0])**2+(z-p[1])**2;
   if(m<d){near=[x,z];dx=ux;dz=uz;d=m;s2=from+t;}
  }
  return {q:near,dx,dz,d:Math.sqrt(d),s:s2};
 }
 function plan(Q){
  const q=Q.filter((b,i)=>i===0||projected(b,Q[i-1])>.021),dist=[0];
  for(let i=1;i<q.length;i++)dist.push(dist.at(-1)+projected(q[i],q[i-1]));
  return {q,dist,total:dist.at(-1),sample:s=>planAt({q,dist,total:dist.at(-1)},s)};
 }
 window.qaDriveEntrance=(i)=>{
  RivasInterior.flush();guidedBambu.reset();let q=guidedBambu.geometry();
  const when=parking.near(140.77,-51.3).s-.5;
  if(i===2){q=q.slice(0,q.findIndex(p=>projected(p,[140.77,-51.3])<.001)+1);for(let s=when;s>=72;s-=.95){const p=parking.sample(s),v=3.85*clampN((97-s)/24,0,1);q.push([p.x-p.dz*v,p.z+p.dx*v]);}}
  const raw={name:i===2?'widened bay':'verified west interior endpoint',q},R=plan(q);
  riding(R.q[0],forwardYaw(R.sample(.1).dx,R.sample(.1).dz));
  document.getElementById('routeBambu').click();
  updateNavigation();
  const guide=solution?.kind==='road'&&god===false;
  roadLayer='ground';carTrack=null;keys.clear();
  let s=pathNear(R,playerXZ(),0,1,R.total).s??0,cur=s;const starts=[...playerXZ()];
  const used=new Set(['ground']);let done=false,step=0,stuck=0,closest=0,contacts=collisionAudit.contacts;
  let trafficProbe=0,phys=false,peakMoving=0,visiblePeak=0,trafficSamples=0,yieldSteps=0,routeContacts=0,ambientContacts=0,nearTraffic=null;
  let nearestNPC=null,nearSamples=0;
  const whereContacts=[],stops=[],contactFn=AmbientTraffic.contact;
  const sampleContact=(...args)=>{const a=contactFn(...args);if(phys&&a.depth>trafficProbe){trafficProbe=a.depth;nearTraffic=[args[0],args[2],a.depth];}return a;};
  AmbientTraffic.toggle(true);AmbientTraffic.contact=sampleContact;
  const trafficTick=()=>{
   cam.position.set(carPos.x+Math.sin(carYaw)*6,carPos.y+3,carPos.z+Math.cos(carYaw)*6);
   AmbientTraffic.update(1/30,cam,carPos,{live:true,night:false});
   const t=AmbientTraffic.status();peakMoving=Math.max(peakMoving,t.moving);visiblePeak=Math.max(visiblePeak,t.visible);trafficSamples++;
  };
  if(i===4)for(let warm=0;warm<1350;warm++)trafficTick();
  for(let j=0;j<100000;j++){
   if(j%4===0)trafficTick();
   if(j%30===0)for(const npc of AmbientTraffic.qaVehicles()){
    const d=Math.hypot(npc.x-carPos.x,npc.z-carPos.z);
    if(Math.abs(npc.y-carPos.y)<1.65){if(d<15)nearSamples++;if(!nearestNPC||d<nearestNPC.distance)nearestNPC={distance:d,step:j,player:carPos.toArray(),npc};}
   }
   const n=pathNear(R,[carPos.x,carPos.z],cur),nS=n.s??cur;cur=nS;s=Math.max(cur,s);
   if(cur>R.total-3.1&&n.d<4){done=true;break;}
   const tight=(carPos.x>120&&carPos.x<175&&carPos.z<-20&&carPos.z>-95), lead=tight?1.77:Math.max(2.4,Math.min(7.5,2.1+Math.abs(carSpeed)*.48)),look=R.sample(cur+lead),ahead=R.sample(cur+lead+5.0),now=R.sample(cur);
   const dot=now.dx*ahead.dx+now.dz*ahead.dz;
   let speed=tight?2.9:roadLayer==='parking'?4:dot<.76?4.7:dot<.92?7.2:12.5;
   let hazard=Infinity;
   if(i>=3&&roadLayer==='ground'){
    const limit=Math.max(11,carSpeed*1.35+5);
    for(let d=3.0;d<limit;d+=1.3){
     const t=R.sample(cur+d),h=heightAt(t.x,t.z);
     if(contactFn(t.x,h,t.z,forwardYaw(t.dx,t.dz)).depth>.02){hazard=d;break;}
    }
    if(isFinite(hazard)){yieldSteps++;speed=Math.min(speed,Math.sqrt(Math.max(0,2*2.7*(hazard-3.15))));}
   }
   const want=forwardYaw(look.x-carPos.x,look.z-carPos.z),delta=Math.atan2(Math.sin(want-carYaw),Math.cos(want-carYaw));
   keys.clear();if(carSpeed<speed*.86)keys.add('KeyW');if(carSpeed>Math.max(.24,speed*1.11))keys.add('KeyS');
   if(speed===0&&carSpeed<.34)keys.add('Space');
   if(delta>.052)keys.add('KeyA');if(delta<-.052)keys.add('KeyD');
   const before=collisionAudit.contacts;trafficProbe=0;nearTraffic=null;phys=true;carStep(1/120);phys=false;used.add(roadLayer);step=j;closest=n.d;
   if(collisionAudit.contacts>before){
    (trafficProbe>.001?ambientContacts++:routeContacts++);
    if(whereContacts.length<80)whereContacts.push({point:carPos.toArray(),layer:roadLayer,step:j,trafficProbe,nearTraffic,speed:carSpeed});
   }
   if(j%120===119&&stuck>4&&stops.length<30)stops.push({point:carPos.toArray(),step:j,s,hazard:isFinite(hazard)?hazard:null});
   if(j%120===119){if(Math.abs(carSpeed)<.15)stuck++;else stuck=0;}
   if(stuck>34)break;
  }
  AmbientTraffic.contact=contactFn;keys.clear();return {name:i===4?'traffic on, predictive yield, 45s varied timing':i===3?'traffic on, predictive yield':'traffic on, unchanged controller',starts,done,distance:s,length:R.total,closest,step,where:carPos.toArray(),nearest:parking.near(carPos.x,carPos.z),guide,whereContacts,levels:[...used],contacts:collisionAudit.contacts-contacts,routeContacts,ambientContacts,trafficSamples,peakMoving,visiblePeak,yieldSteps,stops,nearestNPC,nearSamples,status:AmbientTraffic.status()};
 };
 window.qaWalkFinal=(bay)=>{
  leaveCar();
  const begin=cam.position.toArray(),levels=[walkLayer], log=[];
  const path=[];
  if(bay)for(let s=parking.near(begin[0],begin[2]).s;s>1;s-=2){
    const p=parking.sample(s),v=1.81;path.push([p.x-p.dz*v,p.z+p.dx*v]);
  }
  path.push(...guidedBambu.foot);
  let distance=0;
  for(const [a,b] of path){
    let reached=false;
    for(let i=0;i<950;i++){
      const {x,z,y}=cam.position,dx=a-x,dz=b-z,d=Math.hypot(dx,dz);
      if(d<.13){reached=true;break;}
      const t=Math.min(.11,d)/d,p=[x+dx*t,z+dz*t];
      let moved=false;
      for(const [X,Z] of [p,[p[0],z],[x,p[1]]]){
       const nav=navigation(X,Z,walkLayer,y-1.72,.32,[x,z]);if(!nav||Math.hypot(X-x,Z-z)<.001)continue;
       if(levels.at(-1)!==nav.layer)levels.push(nav.layer);
       walkLayer=nav.layer;cam.position.set(X,nav.y+1.72,Z);distance+=Math.hypot(X-x,Z-z);moved=true;break;
      }
      if(!moved)break;
    }
    log.push({q:[a,b], reached, where:cam.position.toArray(), layer:walkLayer});
    if(!reached)break;
  }
  RivasInterior.updateNear();const near=RivasInterior.near;const text=document.getElementById('doorAction').textContent;
  if(near==='bambu')document.getElementById('doorAction').click();
  return {begin,levels,distance,log:log.slice(-8),near,text,interior:RivasInterior.name,god};
 };
 window.qaPic35=(i)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const defs=[[[960,1916,11],[944,1999,0]],[[2239,3300,11],[2320,3234,0]]],[[x,z,dy],[m,k,dh]]=defs[i];
  const base=heightAt(x,z);cam.position.set(x,base+dy,z);cam.lookAt(m,heightAt(m,k)+dh,k);
  sun.target.position.set(x,base,z);sun.position.set(x-170,base+240,z-170);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:980,height:635}}),errors=[],requests=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log(String(e));});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text());}});
 p.on('request',e=>{if(e.url().startsWith('http'))requests.push(e.url());});
 await p.goto(pathToFileURL(process.cwd()+'/'+n).href,{timeout:85000,waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000});
 await p.evaluate(()=>{for(const k of ['enter'])document.getElementById(k).click();});
 for(const i of [4]){
  if(i===3){await p.reload({timeout:85000,waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof rivasStatus==='function',undefined,{timeout:85000});await p.evaluate(()=>document.getElementById('enter').click());}const a=await p.evaluate(i=>qaDriveEntrance(i),i);console.log(JSON.stringify(a));
  if(a.done){const foot=await p.evaluate(i=>qaWalkFinal(true),i);console.log('walking',JSON.stringify(foot));if(a.done){A.equal(foot.interior,'bambu');A.equal(foot.god,false);A.deepEqual(foot.levels,['parking','ground']);}}
  A.equal(a.guide,true);A.equal(a.status.on,true);A.ok(a.trafficSamples>150);A.ok(a.peakMoving>0);
 }
 A.deepEqual(errors,[]);A.deepEqual(requests,[]);await b.close();fs.unlinkSync(n);console.log('Runtime and rendering clean.');
})().catch(err=>{console.error(err);process.exit(1)});
