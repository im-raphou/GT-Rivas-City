const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_RELIEVE_'+Date.now()+'_'+Math.random().toString(36).slice(3)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 function sideAt(x,z,sx,sz,width){
  const hl=width*.49;
  const near=yAtWheel(x+sx*hl,z+sz*hl),far=yAtWheel(x-sx*hl,z-sz*hl),shoulder=yAtWheel(x+sx*(hl+.52),z+sz*(hl+.52));
  return {fall:far-shoulder,bank:far-near,excess:near-shoulder-(far-near)*.52/(2*hl)};
 }
 window.qaSurveyTraction=()=>{
  const supported=new Set(['service','residential','unclassified','tertiary','secondary','track','footway']);
  const chosen={core:[],outer:[]};let tested=0,threshold=0,linear=0;
  roadLayer='ground';
  for(let id=0;id<D.r.length;id++){
   const [q,w,k]=D.r[id];if(!supported.has(k))continue;
   for(let i=1;i<q.length;i++){
    const [a,b]=[q[i-1],q[i]],L=projected(a,b);
    if(L<4)continue;
    const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    for(let d=2;d<L-1;d+=4.5){
     const x=a[0]+dx*d,z=a[1]+dz*d;
     for(const side of [-1,1]){
      const nx=-dz*side,nz=dx*side;
      for(const off of [w*.5+.30,w*.5+1.30,w*.5+2.80,w*.5+4.30]){
       const X=x+nx*off,Z=z+nz*off;
       if(X<left+6||X>right-6||Z<top+6||Z>bottom-6)continue;
       tested++;
       const support=sideAt(X,Z,nx,nz,1.99),{fall,bank,excess}=support;
       if(fall<.57||bank<.46)continue;
       threshold++;
       if(excess<.12){linear++;continue;}
       if(!clear(X,Z,true)||!clear(X+nx*1.35,Z+nz*1.35,true)||!clear(X-nx*1.2,Z-nz*1.2,true)
        ||noCarStair(X,Z,.25)||outsideCut(X,Z)||curbGrid.rise(X,Z)>.16)continue;
       const reg=X>=H.x0&&X<=H.x0+tw&&Z>=H.z0&&Z<=H.z0+th?'core':'outer';
       const score=fall*.50+excess*1.80;
       const collection=chosen[reg];
       if(collection.some(v=>Math.hypot(X-v.x,Z-v.z)<11))continue;
       const row={x:X,z:Z,dx,dz,nx,nz,side,off,id,width:w,k,score,...support};
       collection.push(row);collection.sort((a,b)=>b.score-a.score);if(collection.length>38)collection.pop();
      }
     }
    }
   }
  }
  return {tested,threshold,linear,rows:[...chosen.core,...chosen.outer]};
 };
 function sampleShot(){
  const p=carPos;cam.position.set(p.x+8,p.y+4,p.z+7);cam.lookAt(p.x,p.y+.5,p.z);
  cam.fov=52;cam.updateProjectionMatrix();sky.position.copy(cam.position);lighting(1);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 }
 function drive(row,delta,speed,start,dist,pic=false){
  const dt=1/120,V=speed/3.6,{dx,dz,nx,nz,x,z,off}=row;
  const ux=dx*start,uz=dz*start;
  const ax=x-ux*dist-nx*(off+delta),az=z-uz*dist-nz*(off+delta);
  const heading=forwardYaw(ux,uz),nav=navigation(ax,az,'ground',heightAt(ax,az),.69,[ax-ux*.16,az-uz*.16]);
  if(nav?.layer!=='ground'||footprintDepth(ax,az,heading,nav)>0||!clear(ax,az))return null;
  roadLayer='ground';
  riding([ax,az],heading);carPos.y=nav.y;velocityX=ux*V;velocityZ=uz*V;carSpeed=V;
  keys.clear();keys.add('KeyW');keys.add('Space');keys.add(start*-row.side>0?'KeyA':'KeyD');
  let first=null,roof=null,contacts=0,peakSide=0;
  for(let n=0;n<265;n++){
   const sideSpeed=velocityX*Math.cos(carYaw)-velocityZ*Math.sin(carYaw);
   peakSide=Math.max(peakSide,Math.abs(sideSpeed));
   carStep(dt);
   if(lastCollision)contacts++;
   if(carRollover){
    first??={x:carPos.x,z:carPos.z,t:n*dt,v:carSpeed,sideSpeed,contacts};
    if(carRollover.settled){roof={x:carPos.x,z:carPos.z,angle:carRollover.angle,banked:car.rotation.z,contactHeight:car.position.y-carPos.y};break;}
   }
   if(Math.hypot(carPos.x-x,carPos.z-z)>65)break;
  }
  keys.clear();
  return {first,roof,contacts,peakSide,start:[ax,az],heading,speed,dist,delta,direction:start,photo:pic&&roof?sampleShot():null};
 }
 window.qaRolloverFromMap=(preferred=[])=>{
  AmbientTraffic.toggle(false);loadVehicle('offroad');carMode=1;
  const s=preferred.length?{rows:preferred}:qaSurveyTraction(),found=[];let replays=0,maxSide=0;
  for(const row of s.rows)for(const dist of [5,9,13]){
   if(found.length>=6)break;
   for(const direction of [1,-1])for(const speed of [38,52,66,80]){
    const a=drive(row,-.90,speed,direction,dist);
    if(a){replays++;maxSide=Math.max(maxSide,a.peakSide);}
    if(a?.first&&a.roof){
     found.push({row,params:{dir:direction,speed,dist},...a});
     break;
    }
   }
  }
  const clean=found.find(r=>r.first.contacts<3)||found[0];
  const cleanLow=clean?drive(clean.row,-.90,20,clean.direction,clean.dist):null;
  const photo=clean?drive(clean.row,-.90,clean.speed,clean.direction,clean.dist,true).photo:null;
  return {s,replays,found,cleanLow,maxSide,photo};
 };
 window.qaRolloverThreshold=()=>{
   let cases=0,invalid=0;
   for(const tall of [0,1])for(const sideSpeed of [8.2,12,16,24])for(const bank of [.152,.205,.48,.62,.75]){
    cases++;
    if(RivasRollover.trigger({sideSpeed,bank,fall:bank*1.25,excess:0,axleBank:bank,tall}))invalid++;
   }
   const reverseRise=RivasRollover.trigger({sideSpeed:20,bank:-.70,fall:.90,excess:.3,axleBank:.7,tall:1});
   return {cases,invalid,reverseRise};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enterDrive').click({timeout:100000});
  const candidates=process.env.QA_ROWS?JSON.parse(fs.readFileSync(process.env.QA_ROWS)):undefined;
  const out=await p.evaluate(rows=>qaRolloverFromMap(rows),candidates);
  if(out.photo&&process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(out.photo,'base64'));
  delete out.photo;console.log(JSON.stringify({out,errors}));
  assert.deepEqual(errors,[]);
  const physicalUnit=await p.evaluate(()=>qaRolloverThreshold());
  assert.equal(physicalUnit.invalid,0);assert.equal(physicalUnit.reverseRise,null);
  console.log(JSON.stringify({physicalUnit}));
  if(process.env.QA_REQUIRE){
   assert.ok(out.found.length>0&&out.found.some(it=>it.roof&&it.first.contacts<3&&Math.abs(it.roof.angle)>3.13&&it.roof.contactHeight>.6));
   assert.ok(out.cleanLow&&!out.cleanLow.first);
  }
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
