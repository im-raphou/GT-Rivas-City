const {chromium}=require('playwright'),fs=require('fs'),A=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n='QA_ENTRANCES_'+process.pid+'.html';
 const pk19=JSON.parse(fs.readFileSync('pruebas/tested_paths.json','utf8')),p17path='pruebas/pk17_paths.json';
 const pk17=fs.existsSync(p17path)?JSON.parse(fs.readFileSync(p17path,'utf8')):[];const cristo=JSON.parse(fs.readFileSync('pruebas/cristo_path.json','utf8'));
 fs.writeFileSync(n,fs.readFileSync(process.env.HTML||'Rivas_Sector01_v36.html','utf8').replaceAll('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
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
  const raw=follows[i],R=plan(raw.q),panel=[['pk19Madrid',1],['pk19Valencia',1],[null,0],[null,0],['pk17Madrid',1],['pk17Valencia',1],[null,0],[null,0],['cristoEntrance',1]][i]||[null,0];
  if(panel[0])document.getElementById(panel[0]).click();
  else riding(R.q[0],forwardYaw(R.sample(.1).dx,R.sample(.1).dz));
  roadLayer='ground';carTrack=null;keys.clear();
  let s=pathNear(R,playerXZ(),0,1,R.total).s??0,cur=s;const starts=[...playerXZ()];
  const used=new Set(['ground']);let done=false,step=0,stuck=0,closest=0,contacts=collisionAudit.contacts;
  for(let j=0;j<32000;j++){
   const n=pathNear(R,[carPos.x,carPos.z],cur),nS=n.s??cur;cur=nS;s=Math.max(cur,s);
   if(cur>R.total-3.1&&n.d<4){done=true;break;}
   const lead=Math.max(2.4,Math.min(7.5,2.1+Math.abs(carSpeed)*.48)),look=R.sample(cur+lead),ahead=R.sample(cur+lead+5.0),now=R.sample(cur);
   const dot=now.dx*ahead.dx+now.dz*ahead.dz,speed=dot<.76?4.7:dot<.92?7.2:11.2;
   const want=forwardYaw(look.x-carPos.x,look.z-carPos.z),delta=Math.atan2(Math.sin(want-carYaw),Math.cos(want-carYaw));
   keys.clear();if(carSpeed<speed*.86)keys.add('KeyW');if(carSpeed>speed*1.12)keys.add('KeyS');
   if(delta>.052)keys.add('KeyA');if(delta<-.052)keys.add('KeyD');
   carStep(1/120);used.add(roadLayer);step=j;closest=n.d;
   if(j%120===119){if(Math.abs(carSpeed)<.15)stuck++;else stuck=0;}
   if(stuck>7)break;
  }
  keys.clear();return {name:raw.name,starts,done,distance:s,length:R.total,closest,step,where:carPos.toArray(),levels:[...used],contacts:collisionAudit.contacts-contacts};
 };
 window.qaGrades36=()=>{
 const R=plan(follows[8].q),S=pathNear(R,outerBridges.cristoStart,0,1,R.total).s;
 const stat=(l,r,v)=>{
  let max=0,above=0,prev;
  for(let s=l;s<r;s+=1){
   const b=R.sample(s),y=heightAt(b.x-b.dz*v,b.z+b.dx*v);
   if(prev!==undefined){const g=Math.abs(y-prev);max=Math.max(max,g);above+=g>.14;}
   prev=y;
  }
  return {maxPct:Math.round(max*1000)/10,metersAbove14:above};
 };
 return {spawnToCity:[0,-1.55,1.55].map(v=>stat(S,R.total-23,v)),start:S};
 };
 window.qaPic35=(i)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const defs=[[[2513.7,-2882.2,2.4],[2472,-2860,1]],[[2392,-2909,3.8],[2315,-2868,1]]],[[x,z,dy],[m,k,dh]]=defs[i];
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
 const state=await p.evaluate(()=>{for(const k of ['enter','traffic'])document.getElementById(k).click();return qaInfo35();});
 console.log('starts-and-models',JSON.stringify(state));A.equal(state.stats.length,2);
 console.log('profile',JSON.stringify(await p.evaluate(()=>qaGrades36())));
 if(!process.env.GRADES_ONLY)A.ok((await p.evaluate(()=>qaGrades36())).spawnToCity.every(x=>x.maxPct<13));
 if(!process.env.GRADES_ONLY)for(let i=0;i<pk19.length+pk17.length+cristo.length;i++){const a=await p.evaluate(i=>qaDriveEntrance(i),i);console.log(JSON.stringify(a));A.ok(a.done,'No completó: '+a.name);}
 if(process.env.PREVIEW==='1')for(const i of [0,1]){const jpg=await p.evaluate(z=>qaPic35(z),i);fs.writeFileSync('Rivas_v36_Cristo_'+i+'.jpg',Buffer.from(jpg,'base64'));}
 A.deepEqual(errors,[]);A.deepEqual(requests,[]);await b.close();fs.unlinkSync(n);console.log('Runtime and rendering clean.');
})().catch(err=>{console.error(err);process.exit(1)});
