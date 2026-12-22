const {chromium}=require('playwright'),fs=require('fs'),A=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n='QA_RUTA_'+process.pid+'.html';
 const pk19=[],pk17=[],cristo=[];
 fs.writeFileSync(n,fs.readFileSync(fs.existsSync('Rivas_v36_Ruta_Futura_Bambu_QA.html')?'Rivas_v36_Ruta_Futura_Bambu_QA.html':'Rivas_Sector01_v36.html','utf8').replaceAll('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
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
  const whereContacts=[];const used=new Set(['ground']);let done=false,step=0,stuck=0,closest=0,contacts=collisionAudit.contacts;
  for(let j=0;j<62000;j++){
   const n=pathNear(R,[carPos.x,carPos.z],cur),nS=n.s??cur;cur=nS;s=Math.max(cur,s);
   if(cur>R.total-3.1&&n.d<4){done=true;break;}
   const tight=(carPos.x>120&&carPos.x<175&&carPos.z<-20&&carPos.z>-95), lead=tight?1.77:Math.max(2.4,Math.min(7.5,2.1+Math.abs(carSpeed)*.48)),look=R.sample(cur+lead),ahead=R.sample(cur+lead+5.0),now=R.sample(cur);
   const dot=now.dx*ahead.dx+now.dz*ahead.dz,speed=tight?2.9:roadLayer==='parking'?4:dot<.76?4.7:dot<.92?7.2:12.5;
   const want=forwardYaw(look.x-carPos.x,look.z-carPos.z),delta=Math.atan2(Math.sin(want-carYaw),Math.cos(want-carYaw));
   keys.clear();if(carSpeed<speed*.86)keys.add('KeyW');if(carSpeed>speed*1.12)keys.add('KeyS');
   if(delta>.052)keys.add('KeyA');if(delta<-.052)keys.add('KeyD');
   const before=collisionAudit.contacts;carStep(1/120);if(collisionAudit.contacts>before&&whereContacts.length<20)whereContacts.push({point:carPos.toArray(),layer:roadLayer,step:j});used.add(roadLayer);step=j;closest=n.d;
   if(j%120===119){if(Math.abs(carSpeed)<.15)stuck++;else stuck=0;}
   if(stuck>7)break;
  }
  keys.clear();return {name:raw.name,starts,done,distance:s,length:R.total,closest,step,where:carPos.toArray(),nearest:parking.near(carPos.x,carPos.z),guide,whereContacts,levels:[...used],contacts:collisionAudit.contacts-contacts};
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
 window.qaFundicionGate=()=>{
  const E=parking.sample(parking.total),H=(f,v)=>[E.x+E.dx*f-E.dz*v,E.z+E.dz*f+E.dx*v];
  const attempt=(a,b,v,layer)=>{
   const p=H(a,v),q=H(b,v),y=layer==='parking'?parking.floor(parking.total-.3):heightAt(...p)+curbGrid.rise(...p);
   return navigation(q[0],q[1],layer,y,.69,p)?.layer??null;
  };
  return {
    entryInbound:attempt(.85,-.68,-1.45,'ground'),
    entryWrongLane:attempt(.85,-.68,1.45,'ground'),
    exitOutbound:attempt(-.82,.76,1.45,'parking'),
    exitWrongLane:attempt(-.82,.76,-1.45,'parking'),
    mouth:parking.width(parking.total),
    inner:parking.width(parking.total-10.1)
  };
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
 await p.evaluate(()=>{for(const k of ['enter','traffic'])document.getElementById(k).click();});
 const gate=await p.evaluate(()=>qaFundicionGate());console.log('east parking gate',JSON.stringify(gate));
 A.equal(gate.entryInbound,'parking');A.notEqual(gate.entryWrongLane,'parking');
 A.equal(gate.exitOutbound,'ground');A.notEqual(gate.exitWrongLane,'ground');

 for(const i of [1]){
  const a=await p.evaluate(i=>qaDriveEntrance(i),i);console.log(JSON.stringify(a));
  if(a.done){const foot=await p.evaluate(i=>qaWalkFinal(true),i);console.log('walking',JSON.stringify(foot));A.equal(foot.interior,'bambu');A.equal(foot.god,false);A.deepEqual(foot.levels,['parking','ground']);}
  if(i===1){A.equal(a.guide,true);A.ok(a.done);A.ok(a.levels.includes('parking'));}
 }
 A.deepEqual(errors,[]);A.deepEqual(requests,[]);await b.close();fs.unlinkSync(n);console.log('Runtime and rendering clean.');
})().catch(err=>{console.error(err);process.exit(1)});
