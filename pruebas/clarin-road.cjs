const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_CLARIN_ROAD_'+Date.now()+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaRegenta=()=>{
   scene.updateMatrixWorld(true);
   const from=[-466,-697], radius=45;
   const ray=new T.Raycaster();
   const target=scene.children.filter(m=>m.isMesh&&((m.name.startsWith('DRIVABLE')&&m.name!=='DRIVABLE paint')||['CORE TERRAIN','EXPANDED TERRAIN'].includes(m.name)));
   const tri=target.filter(m=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;return b.min.x<from[0]+radius&&b.max.x>from[0]-radius&&b.min.z<from[1]+radius&&b.max.z>from[1]-radius;});
   const info=[];
   for(let ii=0;ii<D.r.length;ii++){
     const [q,w,c]=D.r[ii],tag=EXPANSION.rTags[EXPANSION.r.indexOf(D.r[ii])];const localId=tag?.[0]||(D.r[ii][3]==='Avenida de Covibar'&&q[0][0]===-378.26?'covibar-core':null);
     if(!['28332062','90884409','941920944','covibar-core'].includes(localId))continue;
     let centerFree=0, centerBlocked=0,samples=0, buried=0, noStrip=0, minDelta=Infinity, maxDelta=-Infinity,minGround=Infinity,maxGround=-Infinity;
     const examples=[];
     for(let k=1;k<q.length;k++){
       const a=q[k-1],b=q[k], len=projected(a,b);
       for(let s=.5;s<len;s+=1)for(const off of [-.30,0,.30]){
         const x=a[0]+s*(b[0]-a[0])/len-off*w*(b[1]-a[1])/len,z=a[1]+s*(b[1]-a[1])/len+off*w*(b[0]-a[0])/len;if(Math.hypot(x-from[0],z-from[1])>radius)continue;
         ray.ray.origin.set(x,150,z);ray.ray.direction.set(0,-1,0);const hit=ray.intersectObjects(tri,false);
         const road=hit.find(h=>h.object.name.startsWith('DRIVABLE')), ground=hit.find(h=>!h.object.name.startsWith('DRIVABLE'));
         const round=(y)=>Math.round(y*1000)/1000;
         if(ground){const g=ground.point.y-heightAt(x,z);minGround=Math.min(g,minGround);maxGround=Math.max(g,maxGround);}
         samples++;
         if(!off){
           const nav=navigation(x,z,'ground',heightAt(x,z),.69,[x,z]);
           const face=forwardYaw((b[0]-a[0])/len,(b[1]-a[1])/len);
           if(nav?.layer==='ground'&&footprintDepth(x,z,face,nav)<.0005)centerFree++;else centerBlocked++;
         }
         if(!road){noStrip++;continue;}
         if(ground){const d=road.point.y-ground.point.y;minDelta=Math.min(d,minDelta);maxDelta=Math.max(d,maxDelta);if(d<=0){buried++;if(examples.length<3)examples.push([x,z,d].map(round));}}
       }
     }
     if(samples)info.push({ii,tag:localId,c,w,q,centerFree,centerBlocked,samples,buried,noStrip,minDelta,maxDelta,minGround,maxGround,examples});
   }
   const lanes=scene.children.filter(m=>m.name==='junkal-median-asphalt'||m.name==='CORE TERRAIN');
   let visible=0,minClearance=Infinity;
   const junk=(typeof junkalCycleway==="undefined"?{samples:[],metres:0,maxRubber:0}:junkalCycleway);
   for(const [x,z] of junk.samples){
     ray.ray.origin.set(x,150,z);
     const hit=ray.intersectObjects(lanes,false);
     if(hit[0]?.object.name==='junkal-median-asphalt')visible++;
     const pavement=hit.find(h=>h.object.name==='junkal-median-asphalt'),ground=hit.find(h=>h.object.name==='CORE TERRAIN');
     if(pavement&&ground)minClearance=Math.min(minClearance,pavement.point.y-ground.point.y);
   }
   return {core:expHeight.core,info,roadDraped:urbanRoads.drapedTriangles,junkal:{metres:junk.metres,samples:junk.samples.length,visible,minClearance,dividers:junk.maxRubber}};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  if(errors.length)throw Error(errors.join('\n'));
  const r=await p.evaluate(()=>qaRegenta()); console.log(JSON.stringify(r,null,2));
  if(process.env.CHECK){const fixed=r.info.filter(row=>process.env.CHECK.split(',').includes(row.tag));assert.equal(fixed.length,process.env.CHECK.split(',').length);assert(fixed.every(row=>row.buried===0&&row.noStrip===0&&row.minDelta>.02));assert(r.junkal.metres>134&&r.junkal.samples===230&&r.junkal.visible===230);}
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
