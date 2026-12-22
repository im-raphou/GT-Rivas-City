const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-pueblo-viales-'));
 const n=path.join(tmp,'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,h.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaViales=()=>{
  const R=[[2450.60,2859.85],[2472.61,2909.64],[2499.79,2973.58]],dist=[0];
  for(let i=1;i<R.length;i++)dist.push(dist.at(-1)+projected(R[i-1],R[i]));
  const total=dist.at(-1);
  function sample(s){
   s=Math.max(0,Math.min(total,s));
   let i=1;while(i<R.length-1&&dist[i]<s)i++;
   const a=R[i-1],b=R[i],L=dist[i]-dist[i-1],t=(s-dist[i-1])/L;
   return {x:mixR(a[0],b[0],t),z:mixR(a[1],b[1],t),dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L};
  }
  function near(x,z){
   let best={d:Infinity,s:0};
   for(let i=1;i<R.length;i++){
    const a=R[i-1],b=R[i],L=dist[i]-dist[i-1],dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const t=Math.max(0,Math.min(L,(x-a[0])*dx+(z-a[1])*dz)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
    if(d<best.d)best={d,s:dist[i-1]+t};
   }
   return best;
  }
  AmbientTraffic.toggle(false);const start=sample(4.5);
  riding([start.x,start.z],forwardYaw(start.dx,start.dz));roadLayer='ground';carTrack=null;keys.clear();
  const begin=collisionAudit.contacts;
  let maxDeviation=0,air=0,vMax=0,done=false,step=0,progress=0;
  for(let i=0;i<4000;i++){
   const n=near(carPos.x,carPos.z);progress=n.s;maxDeviation=Math.max(maxDeviation,n.d);
   if(n.s>total-4){done=true;break;}
   const lead=sample(n.s+Math.max(3,Math.min(7,3+Math.abs(carSpeed)*.4)));
   const want=forwardYaw(lead.x-carPos.x,lead.z-carPos.z),delta=Math.atan2(Math.sin(want-carYaw),Math.cos(want-carYaw));
   keys.clear();if(carSpeed<7.7)keys.add('KeyW');if(carSpeed>9.2)keys.add('KeyS');
   if(delta>.040)keys.add('KeyA');if(delta<-.040)keys.add('KeyD');
   carStep(1/120);if(carAir)air++;vMax=Math.max(vMax,carSpeed);step=i;
  }
  keys.clear();
  const street={length:total,distance:progress-4.5,done,maxDeviation,contacts:collisionAudit.contacts-begin,air,layer:roadLayer,maxKmh:vMax*3.6,step};
  const W=suizaSurvey.walk,passes=[];
  for(let i=1;i<W.length;i++){
   const a=W[i-1],b=W[i],L=projected(a,b),dx=(b[1]-a[1])/L,dz=(a[0]-b[0])/L;
   for(let s=5;s<L-5;s+=5){
    const p=fundMix(a,b,s/L),A=[p[0]-dx*3.4,p[1]-dz*3.4];
    if(!curbGrid.carriageway(...A)||curbGrid.rise(...p)<.12||!clear(...A,true)||!clear(...p,true))continue;
    riding(A,forwardYaw(dx,dz));roadLayer='ground';carPos.y=heightAt(...A);carSpeed=3.6;velocityX=dx*3.6;velocityZ=dz*3.6;keys.clear();
    let moved=0,rise=0,stops=0,rolled=false;
    for(let k=0;k<190;k++){
     keys.add('KeyW');if(carSpeed>4.1)keys.delete('KeyW');
     carStep(1/120);moved=(carPos.x-A[0])*dx+(carPos.z-A[1])*dz;
     if(lastCollision)stops++;rise=Math.max(rise,wheelCurbHeight(carPos.x,carPos.z));
     if(carRollover||moved>3.45){rolled=!!carRollover;break;}
    }
    keys.clear();
    if(moved>3.42&&rise>.12&&!stops&&!rolled){passes.push({p,moved,rise,stops,rolled});if(passes.length>=3)break;}
   }
   if(passes.length>=3)break;
  }
  return {street,passes};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const t=await p.evaluate(()=>qaViales());console.log(JSON.stringify({mobile:m,t,errors}));
  assert.deepEqual(errors,[]);
  assert.ok(t.street.done&&t.street.distance>100&&t.street.maxDeviation<.8&&t.street.contacts===0&&t.street.layer==='ground'&&t.passes.length>=2);
 }finally{await b.close();fs.rmSync(tmp,{force:true,recursive:true});}
})().catch(err=>{console.error(err);process.exit(1);});
