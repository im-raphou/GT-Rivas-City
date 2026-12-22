const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_SALTOS_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 // Deterministic isolated geometry only in QA. Calls the actual step and navigation functions.
 const ramp='let qaGrade=0.7002075382097097;const qx=2000,qz=-1550;const bareHeight=';
 const s=source.replaceAll('requestAnimationFrame(frame);','/* manual QA */')
 .replace('const heightAt=(x,z)=>zigurat',''+ramp+'(x,z)=>zigurat')
 ;
 const target='terrainBreak(x,z)+sportGrade(x,z));';
 assert(s.includes(target)&&s.includes(ramp));
 fs.writeFileSync(n,s.replace(target,target+`
 const heightAt=(x,z)=>x>qx-42&&x<qx+290&&Math.abs(z-qz)<14?26+qaGrade*clampN(x-qx,-29,0):bareHeight(x,z);
 `).replace(/window\.rivasStatus\s*=/,`
 window.qaAir=()=>{
  const results=[],dt=1/120;
  for(const [grade,kmh] of [[35,72],[35,200],[5,72],[35,27]]){
   qaGrade=Math.tan(grade*Math.PI/180);
   const p=[qx-12,qz];riding(p,-Math.PI/2);clearMotion();roadLayer='ground';
   carPos.y=heightAt(...p);carSpeed=velocityX=kmh/3.6;velocityZ=0;keys.clear();
   let peak=0,start=null,count=0,land=null,maxDx=0,layer=new Set();
   for(let j=0;j<620;j++){const old=carPos.x;carStep(dt);maxDx=Math.max(maxDx,Math.abs(carPos.x-old));layer.add(roadLayer);
    if(carAir){if(start===null)start=carPos.x-qx;count++;peak=Math.max(peak,carPos.y-carAir.ground);}
    else if(count){land=carPos.x-qx;break;}
    if(carPos.x>qx+268)break;
   }
   results.push({grade,kmh,peak,start,airSec:count*dt,land,maxDx,layer:[...layer]});
  }
  setDriving(false);footJump.reset();keys.clear();qaGrade=Math.tan(35*Math.PI/180);
  walkLayer='ground';yaw=-Math.PI*.5;const xx=qx-1.7;cam.position.set(xx,heightAt(xx,qz)+1.72,qz);
  keys.add('KeyW');keys.add('Space');keys.add('ShiftLeft');
  let footPeak=0,footFrames=0,landed=false,second=0,top=0;
  for(let i=0;i<320;i++){
    stepFoot(dt);
    if(footJump.airborne){footFrames++;if(landed)second++;footPeak=Math.max(footPeak,cam.position.y-1.72-heightAt(cam.position.x,cam.position.z));}
    else if(footFrames)landed=true;
    top=Math.max(top,cam.position.x-qx);
  }
  keys.clear();
  return {results,foot:{footPeak,footFrames,landed,second,top}};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:980,height:635}});
 const errors=[];p.on('pageerror', e=>errors.push(String(e)));
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaAir==='function',undefined,{timeout:85000});
  const result=await p.evaluate(()=>qaAir());console.log(JSON.stringify(result));
  assert.deepEqual(errors,[]);
  for(const x of result.results.slice(0,2))assert(x.peak>1.0&&x.airSec>.8&&x.land>x.start&&x.layer.join(',')==='ground'&&x.maxDx<.52);
  assert(result.results[2].airSec===0&&result.results[3].airSec===0);
  assert(result.foot.footPeak>.35&&result.foot.landed&&result.foot.second===0&&result.foot.top>2);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
