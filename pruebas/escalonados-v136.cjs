const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||(process.env.QA_MOBILE?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 const newIds=JSON.stringify(fs.readFileSync('inventario/Ajustes_escalonados_136.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(';')[0]));
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`


 window.qaJuan=()=>{
  scene.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  const c=expansionBuildings,sets=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of sets)m.geometry.computeBoundingBox();
  const rays=new T.Raycaster(), colliders=new Map();
  for(const b of blocks){colliders.set(b.q,(colliders.get(b.q)||0)+1);}
  let verified=0, below=0, hidden=0, missing=0, wrongCollider=0, tested=0,lostLevels=0;
  let minCoverage=1,newCount=0,newRays=0,newVerified=0;const oldMiss=[];let colorRays=0,colorMatch=0;
  const covibarSand136=new Set(["1338086653","1338241248","1338241249","1338241252","1338241253","1338241256","1338241257","1338241260","1338241261","1338241265","1338241266","1338241269","1338241270","1338241273","1338241276","1338241277","1338241280","1338241293","1338241296","1338241297","1338241300","1338241301","1338241304","1338241305","1338241308","1338855539","1338855540","1338855543","1338855544","1338855547","1338855548","1338855551","1338855552","1338855555","1338855556","1339266170","1339266173","1339266174","1339266177","1339266178","1339266181","1339266182","1339266183","1339266186","1339266189","1339266190","1342197782","1342197783","1342197786","1342197787","1342197789","1342197790","1342197796","1342197799","1342197800","1342197802","1342197812","1342197815","1342197816","1342197818","1342197821","1342197822"]);
  const covibarSlate136=new Set(['1469009556','1469009558','1469009565']);
  const newIds=new Set(${newIds});
  const area=(q)=>Math.abs(q.reduce((sum,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return sum+(x-q[0][0])*(v-q[0][1])-(z-q[0][1])*(u-q[0][0]);},0))*.5;
  for(const entry of c.stepped){
   if(newIds.has(entry.id))newCount++;
   wrongCollider+=+(colliders.get(entry.q)!==1);lostLevels+=+(new Set(entry.spans.map(o=>o.floors)).size!==2);
   minCoverage=Math.min(minCoverage,entry.spans.reduce((a,b)=>a+area(b.p),0)/area(entry.q));
   for(const v of entry.spans){
    const q=v.p,qs=q.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(qs,[]);
    if(!tri.length){missing++;continue;}
    for(const pick of tri){
     if(area(pick.map(i=>q[i]))<.015)continue;
     const x=pick.reduce((s,j)=>s+q[j][0],0)/3,z=pick.reduce((s,j)=>s+q[j][1],0)/3;
     tested++;if(newIds.has(entry.id))newRays++;rays.set(new T.Vector3(x,v.roofY+26,z),new T.Vector3(0,-1,0));
     const hits=rays.intersectObjects(sets.filter(zm=>{const b=zm.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false);
     const target=hits.find(h=>Math.abs(h.point.y-v.roofY)<.006);
     if(target){
      verified++;if(newIds.has(entry.id))newVerified++;
      if((covibarSand136.has(entry.id)||covibarSlate136.has(entry.id))){
        const a=target.object.geometry.attributes.color,idx=target.face.a,seed=Number(entry.id)%10007||1;
        const expected=new T.Color(covibarSand136.has(entry.id)?(v.floors===1?0xb7af9c:0xbdb6a6):(v.floors===1?0x666d72:0x545e68)).multiplyScalar(.96+(seed%13)*.005);
        colorRays++;if(Math.abs(a.getX(idx)-expected.r)+Math.abs(a.getY(idx)-expected.g)+Math.abs(a.getZ(idx)-expected.b)<.00001)colorMatch++;
      }if(hits[0].point.y-v.roofY>.30)hidden++;
      if(heightAt(x,z)>v.roofY-.15)below++;
     }else {missing++;if(!newIds.has(entry.id))oldMiss.push({id:entry.id,x,z,y:v.roofY});}
    }
   }
  }
  let nearby=0,nearbyRays=0,nearbyVerified=0;
  for(const [q,height,kind,id,profile,floors] of EXPANSION.b){
   if(!covibarSand136.has(id)||newIds.has(id))continue;
   nearby++;
   const Y=datumOf(q).cy+Math.max(2.5,height),expected=new T.Color(0xbdb6a6);
   for(const t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[])){
    if(area(t.map(i=>q[i]))<.015)continue;
    const [x,z]=[0,1].map(n=>t.reduce((s,j)=>s+q[j][n],0)/3);
    rays.set(new T.Vector3(x,Y+12,z),new T.Vector3(0,-1,0));
    const hit=rays.intersectObjects(sets.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false)[0];
    nearbyRays++;
    if(hit&&Math.abs(hit.point.y-Y)<.006){const a=hit.object.geometry.attributes.color,k=hit.face.a;if(Math.abs(a.getX(k)-expected.r)+Math.abs(a.getY(k)-expected.g)+Math.abs(a.getZ(k)-expected.b)<.00001)nearbyVerified++;}
   }
  }
  return {nearby,nearbyRays,nearbyVerified,colorRays,colorMatch,oldMiss,newCount,newRays,newVerified,newExpected:newIds.size,expected:Object.keys(lowTierFit).length,buildings:c.stepped.length,tested,verified,below,hidden,missing,wrongCollider,lostLevels,minCoverage};

 };
 window.qaJuanShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const selected=expansionBuildings.stepped.filter(v=>new Set(${newIds}).has(v.id)); const seed=selected.map(v=>({v,center:v.q.reduce((a,p)=>[a[0]+p[0]/v.q.length,a[1]+p[1]/v.q.length],[0,0])}));
  seed.sort((a,b)=>seed.filter(c=>Math.hypot(c.center[0]-b.center[0],c.center[1]-b.center[1])<120).length-seed.filter(c=>Math.hypot(c.center[0]-a.center[0],c.center[1]-a.center[1])<120).length);
  const [x,z]=seed[0].center,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-50,y+62,z+32);cam.lookAt(x,y+2,z+2);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;

  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];const network=[];p.on('pageerror', e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaJuan==='function',undefined,{timeout:85000});
  const out=process.env.QA_BASELINE?null:await p.evaluate(()=>qaJuan());console.log(JSON.stringify(out));
  if(out&&(out.expected!==out.buildings||out.below||out.hidden||out.wrongCollider||out.lostLevels||out.minCoverage<.9998))throw Error('Stepped footprints failed');
  if(out&&!process.env.QA_OLDER&&(out.newCount!==out.newExpected||out.newVerified!==out.newRays||out.newCount===0||out.oldMiss.length!==out.missing||out.colorRays<100||out.colorMatch!==out.colorRays||out.nearby!==40||out.nearbyVerified!==out.nearbyRays))throw Error('New stepped footprints failed');
  if(out&&process.env.QA_COMPARE){
    const baseline=JSON.parse(fs.readFileSync(process.env.QA_COMPARE,'utf8').trim().split('\n')[0]);
    if(JSON.stringify(out.oldMiss)!==JSON.stringify(baseline.oldMiss)||out.tested-out.newRays!==baseline.tested||out.verified-out.newVerified!==baseline.verified)throw Error('Existing stepped outlines regressed');
  }
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaJuanShot()),'base64'));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
