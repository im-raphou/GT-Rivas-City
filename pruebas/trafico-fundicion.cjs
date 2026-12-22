const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n='FUNDICION-QA-inline.html';
 let src=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 const old='return {toggle,status,update,blocksPoint,contact,impact};';
 A.equal(src.split(old).length,2);
 src=src.replace(old,`return {toggle,status,update,blocksPoint,contact,impact,
  qa:(name)=>{const c=circuits.find(c=>c.name===name);return {c,vs:vehicles.filter(v=>v.c===c),at:s=>position(c,s)}}
 };`);
 src=src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 function distPoint(q,a,b){const x=q[0]-a[0],z=q[1]-a[1],u=b[0]-a[0],v=b[1]-a[1],s=clampN((x*u+z*v)/(u*u+v*v||1),0,1);return Math.hypot(x-s*u,z-s*v);}
 window.auditLoop=()=>{
  const {c,vs,at}=AmbientTraffic.qa('FUNDICIÓN');
  const fails=[];let minGuard=Infinity,minRail=Infinity,covered=0,gradeFailures=0,directionFailures=0;
  const openTracks=metroSurface.paths.flat();
  for(let s=0;s<c.total;s+=.33){
   const q=at(s),h=forwardYaw(q.dx,q.dz),p=[q.x,q.z],from=[q.x-.08*q.dx,q.z-.08*q.dz];
   const nav=navigation(q.x,q.z,'ground',q.y,.69,from);
   const staticDepth=nav?footprintDepth(q.x,q.z,h,nav):Infinity;
   if(!nav||nav.layer!=='ground'||staticDepth>.001){if(fails.length<18)fails.push({s,p,nav,staticDepth});gradeFailures++;}
   if(parking.near(q.x,q.z).d<6.2)covered++;
   for(const r of railAudit.points){minGuard=Math.min(minGuard,Math.hypot(r[0]-q.x,r[1]-q.z));}
   for(const row of openTracks)for(let j=1;j<row.length;j++){minRail=Math.min(minRail,distPoint(p,row[j-1],row[j]));}
   const edge=c.s.findIndex(v=>v>s)-1,a=c.points[edge],b=c.points[edge+1],ux=b[0]-a[0],uz=b[1]-a[1];
   if(q.dx*ux+q.dz*uz<=0)directionFailures++;
  }
  return {count:vs.length,meters:c.total,gradeFailures,covered,directionFailures,minGuard,minRail,fails};
 };
 window.testNpc=()=>{
  const {c,vs,at}=AmbientTraffic.qa('FUNDICIÓN');
  // Standing just off the shared roadway; do not mutate traffic spawn/positions.
  const input=[318.0,63.8],point={x:input[0],y:heightAt(...input),z:input[1]};
  cam.position.set(point.x,point.y+2.7,point.z);const idle={x:point.x+1e4,y:point.y+10,z:point.z+1e4};
  let min=Infinity,who=null;
  for(let i=0;i<650;i++){
   AmbientTraffic.update(.05,cam,idle,{live:true,night:false});
   for(const v of vs){
    const d=Math.hypot(point.x-v.p.x,point.z-v.p.z);
    if(v.body.visible&&v.v>4.5&&d<min){min=d;who=v;}
   }
   if(min<12)break;
  }
  if(!who)return {min,reason:'no moving traffic in focus'};
  const a={...who.p},v0=who.v,heading=forwardYaw(a.dx,a.dz);
  const same=AmbientTraffic.contact(a.x,a.y,a.z,heading).depth;
  const below=AmbientTraffic.contact(a.x,a.y-3.5,a.z,heading).depth;
  const above=AmbientTraffic.contact(a.x,a.y+3.5,a.z,heading).depth;
  const pose=at(who.s+11.5);
  const actor={x:pose.x,y:pose.y,z:pose.z},vMin0=who.v;
  let gap=Infinity,overlap=0;
  for(let i=0;i<90;i++){
   AmbientTraffic.update(.05,cam,actor,{live:true,night:false});
   gap=Math.min(gap,Math.hypot(who.p.x-actor.x,who.p.z-actor.z));
   const h=forwardYaw(pose.dx,pose.dz);
   overlap=Math.max(overlap,AmbientTraffic.contact(actor.x,actor.y,actor.z,h).depth);
  }
  const brake=who.v, after=who.s;
  for(let i=0;i<55;i++)AmbientTraffic.update(.05,cam,idle,{live:true,night:false});
  const resumed=who.v,moved=(who.s-after+c.total)%c.total;
  const p=who.p,from={x:p.x-p.dx*13+p.dz*1.7,y:p.y+3.8,z:p.z-p.dz*13-p.dx*1.7};
  cam.position.set(from.x,from.y,from.z);cam.lookAt(p.x,p.y+1,p.z);
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return {min,v0,same,below,above,brake,resumed,moved,gap,overlap,frame:renderer.domElement.toDataURL('image/jpeg',.90).split(',')[1]};
 };
 window.rivasStatus=`);
 fs.writeFileSync(n,src);
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--single-process']});
 try{
  const p=await b.newPage({viewport:{width:980,height:635}}),errs=[],reqs=[];
  p.on('pageerror',e=>errs.push(String(e)));p.on('request',e=>{if(/^https?:/.test(e.url()))reqs.push(e.url());});
  await p.goto(pathToFileURL(path.resolve(n)).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.locator('#enter').click({timeout:35000});
  const geo=await p.evaluate('auditLoop()');console.log('geometry',JSON.stringify(geo));
  const result=await p.evaluate('testNpc()');const {frame,...out}=result;console.log('traffic',JSON.stringify(out));
  if(frame)fs.writeFileSync('FUNDICION-QA.jpg',Buffer.from(frame,'base64'));
  console.log('browser',JSON.stringify({errs,reqs}));
  A.equal(geo.count,8);A.equal(geo.directionFailures,0);A.equal(geo.gradeFailures,0);A.equal(geo.covered,0);A.ok(geo.minGuard>1.55);A.ok(geo.minRail>6);
  A.ok(out.min<15&&out.v0>4.5);A.ok(out.same>.2);A.equal(out.above,0);A.equal(out.below,0);A.ok(out.brake<out.v0*.6);A.ok(out.gap>3.9);A.ok(out.overlap===0);A.ok(out.resumed>3&&out.moved>6);
  A.deepEqual(errs,[]);A.deepEqual(reqs,[]);console.log('PASS Fundición asphalt, mutual avoidance and height-isolated contact.');
 } finally {await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
