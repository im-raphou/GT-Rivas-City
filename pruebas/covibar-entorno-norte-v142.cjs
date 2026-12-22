const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-covibar137-'));
 const m=!!process.env.QA_MOBILE,n=path.join(tmp,'game.html');
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require("./instrumentar-html.cjs")(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaCovibar=()=>{
  const E=covibarNorthStreet,meshList=Object.values(E.meshes),terrain=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3(),stats={};
  for(const [k,q] of Object.entries(E.samples)){
   let count=0,hit=0,above=0,safe=0,unique=0,lowest=Infinity,highest=-Infinity;const ob=E.meshes[k];
   for(let i=0;i<q.length;i+=Math.max(1,Math.floor(q.length/650))){
    const [x,y,z]=q[i];ray.set(origin.set(x,y+3,z),down);
    const p=ray.intersectObjects(meshList,false),base=ray.intersectObjects(terrain,false)[0];count++;
    if(p[0]?.object===ob&&Math.abs(p[0].point.y-y)<.006)hit++;
    if(new Set(p.map(h=>h.object)).size===1)unique++;
    if(p[0]&&base){const h=p[0].point.y-base.point.y;lowest=Math.min(lowest,h);highest=Math.max(highest,h);if(h>=.025)above++;}
    if(E.safe(x,z,k))safe++;
   }
   stats[k]={count,hit,above,safe,unique,lowest,highest,area:E.stats[k],triangles:q.length};
  }
  let axis=0,eligible=0,covered=0,raised=0,axisFree=0,ordinary=0,missing=[];
  for(const q of covibarNorthStreetData.curbs)for(let i=1;i<q.length;i++){
   const p=q[i-1],r=q[i],L=projected(p,r);if(L<.01)continue;
   for(let s=.35;s<L-.35;s+=.65){
    const x=mixR(p[0],r[0],s/L),z=mixR(p[1],r[1],s/L);axis++;
    if(!E.safe(x,z,'paving'))continue;
    if(!E.features.paving.some(q=>inside(x,z,q[0])&&!q.slice(1).some(r=>inside(x,z,r))))continue;
    eligible++;const y=heightAt(x,z);ray.set(origin.set(x,y+4,z),down);
    if(ray.intersectObject(E.meshes.paving,false).length)covered++;else missing.push([x,z]);
    if(clear(x,z,true))axisFree++;
    if(curbGrid.rise(x,z)>.10)raised++;else ordinary++;
   }
  }
  let roadChecks=0,roadOverlay=0;
  for(const [q,w,k] of D.r)if(/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway)$/.test(k)){
   for(let j=1;j<q.length;j++){
    const a=q[j-1],b=q[j],L=projected(a,b);if(L<.01)continue;
    for(let i=0;i<=Math.ceil(L);i++){
     const x=mixR(a[0],b[0],i/Math.ceil(L)),z=mixR(a[1],b[1],i/Math.ceil(L));
     if(x<E.bounds[0]||x>E.bounds[2]||z<E.bounds[1]||z>E.bounds[3])continue;
     roadChecks++;ray.set(origin.set(x,heightAt(x,z)+3,z),down);if(ray.intersectObjects(meshList,false).length)roadOverlay++;
    }
   }
  }
  const p=new T.Vector3(),quat=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();let rooted=0,safeTrees=0;
  for(const [i,t] of E.trees.entries()){
   E.bark.getMatrixAt(i,matrix);matrix.decompose(p,quat,scale);
   if(Math.hypot(p.x-t.x,p.z-t.z)<.001&&p.y-scale.y*.5<=t.y+.001&&p.y-scale.y*.5>=t.y-.12)rooted++;
   if(E.treeSafe(t.x,t.z))safeTrees++;
  }
  return {skirts:E.skirtSamples.length,curbLength:covibarNorthStreetData.curbs.reduce((s,q)=>s+q.slice(1).reduce((a,p,i)=>a+projected(p,q[i]),0),0),stats,axis,eligible,covered,axisFree,raised,ordinary,missing:missing.slice(0,20),roadChecks,roadOverlay,trees:E.trees.length,rejected:E.rejected.length,rooted,safeTrees,uniqueTrees:new Set(E.trees.map(t=>t.x.toFixed(2)+':'+t.z.toFixed(2))).size};
 };
 window.qaDrive=()=>{
  const R=D.r.find(([q,w,k,name])=>name==='Calle de Rosario Sánchez Mora')[0],dist=[0];
  for(let i=1;i<R.length;i++)dist.push(dist.at(-1)+projected(R[i-1],R[i]));
  const total=dist.at(-1);
  function sample(s){
   s=Math.max(0,Math.min(total,s));let i=1;while(i<R.length-1&&dist[i]<s)i++;
   const a=R[i-1],b=R[i],L=dist[i]-dist[i-1],t=(s-dist[i-1])/L;
   return {x:mixR(a[0],b[0],t),z:mixR(a[1],b[1],t),dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L};
  }
  function near(x,z){
   let best={d:Infinity,s:0};for(let i=1;i<R.length;i++){
    const a=R[i-1],b=R[i],L=dist[i]-dist[i-1],dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const t=Math.max(0,Math.min(L,(x-a[0])*dx+(z-a[1])*dz)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
    if(d<best.d)best={d,s:dist[i-1]+t};
   }return best;
  }
  AmbientTraffic.toggle(false);const start=sample(4.5);riding([start.x,start.z],forwardYaw(start.dx,start.dz));roadLayer='ground';carTrack=null;keys.clear();const begin=collisionAudit.contacts;
  let maxDeviation=0,air=0,vMax=0,done=false,step=0,progress=0;
  for(let i=0;i<9500;i++){
   const n=near(carPos.x,carPos.z);progress=n.s;maxDeviation=Math.max(maxDeviation,n.d);if(n.s>total-4){done=true;break;}
   const lead=sample(n.s+Math.max(3,Math.min(7,3+Math.abs(carSpeed)*.4)));
   const want=forwardYaw(lead.x-carPos.x,lead.z-carPos.z),delta=Math.atan2(Math.sin(want-carYaw),Math.cos(want-carYaw));
   keys.clear();if(carSpeed<7.7)keys.add('KeyW');if(carSpeed>9.2)keys.add('KeyS');
   if(delta>.040)keys.add('KeyA');if(delta<-.040)keys.add('KeyD');
   carStep(1/120);if(carAir)air++;vMax=Math.max(vMax,carSpeed);step=i;
  }
  keys.clear();return {length:total,distance:progress-4.5,done,maxDeviation,contacts:collisionAudit.contacts-begin,air,layer:roadLayer,maxKmh:vMax*3.6,step};
 };
 window.qaCurb=()=>{
  const results=[];
  for(const q of covibarNorthStreetData.curbs){
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i],L=projected(a,b);if(L<2)continue;
    for(let d=1;d<L-1;d+=2.5)for(const side of [-1,1]){
     const p=fundMix(a,b,d/L),dx=(b[1]-a[1])/L*side,dz=(a[0]-b[0])/L*side;
     if(curbGrid.rise(...p)<.12||!clear(...p,true))continue;
     let A=null,dist=0;
     for(let k=2.8;k<=8;k+=.2){
      const x=p[0]-dx*k,z=p[1]-dz*k;
      if(curbGrid.carriageway(x,z)&&clear(x,z,true)&&!isWater(x,z)){A=[x,z];dist=k;break;}
     }
     if(!A||Array.from({length:11},(_,i)=>fundMix(A,p,i/10)).some(v=>!clear(...v,true)))continue;
     riding(A,forwardYaw(dx,dz));roadLayer='ground';carPos.y=heightAt(...A);carSpeed=3.6;velocityX=dx*3.6;velocityZ=dz*3.6;keys.clear();
     let moved=0,rise=0,stops=0,rolled=false;
     for(let j=0;j<320;j++){
      if(carSpeed<4.2)keys.add('KeyW');else keys.delete('KeyW');
      carStep(1/120);moved=(carPos.x-A[0])*dx+(carPos.z-A[1])*dz;
      if(lastCollision)stops++;rise=Math.max(rise,wheelCurbHeight(carPos.x,carPos.z));
      if(carRollover||moved>dist+.05){rolled=!!carRollover;break;}
     }
     keys.clear();
     if(moved>dist-.07&&rise>.12&&!stops&&!rolled){results.push({p,moved,rise,stops,rolled});if(results.length===3)return results;}
    }
   }
  }
  return results;
 };
 window.qaViales=()=>{
  scene.updateMatrixWorld(true);
  const road=scene.children.filter(g=>g.name.startsWith('DRIVABLE ')&&!g.name.endsWith('paint'));
  const ground=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  for(const ob of [...road,...ground])ob.geometry.computeBoundingBox();
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const valid=(m,x,z)=>{const a=m.geometry.boundingBox;return x>=a.min.x-.01&&x<=a.max.x+.01&&z>=a.min.z-.01&&z<=a.max.z+.01;};
  const get=(mesh,x,z)=>ray.intersectObjects(mesh.filter(m=>valid(m,x,z)),false)[0]?.point?.y;
  const report={};
  for(const [q,w,c,name] of D.r){
   if(!['residential','tertiary','secondary','unclassified','primary','service','living_street'].includes(c))continue;
   const tr=report[name||'sin nombre']??={checked:0,buried:0,noRoad:0,noGround:0,clear:0,maxBurial:0,min:Infinity,bad:[]};
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i],L=projected(a,b);
    for(let j=.5;j<L;j+=1.2){
     const x=mixR(a[0],b[0],j/L),z=mixR(a[1],b[1],j/L);
     if(x< -115||x>345||z< -2240||z> -1790)continue;
     // Rings have a separate roundabout mesh. Exclude only the mapped ring.
     if(cityRoundabouts.network.some(r=>projected([r.x,r.z],[x,z])<r.centreline+5))continue;
     for(const edge of [0,(w*.5-.25),-(w*.5-.25)]){
      const X=x+edge*(b[1]-a[1])/L,Z=z-edge*(b[0]-a[0])/L;
      if(X< -115||X>345||Z< -2240||Z> -1790)continue;
      ray.set(origin.set(X,heightAt(X,Z)+15,Z),down);
      const roadY=get(road,X,Z),terrainY=get(ground,X,Z);
      tr.checked++;if(clear(X,Z,true))tr.clear++;
      if(roadY==null){tr.noRoad++;if(tr.bad.length<30)tr.bad.push([X,Z,'no road']);continue;}
      if(terrainY==null){tr.noGround++;continue;}
      const d=roadY-terrainY;tr.min=Math.min(tr.min,d);
      if(d<.003){tr.buried++;tr.maxBurial=Math.max(tr.maxBurial,-d);if(tr.bad.length<30)tr.bad.push([X,Z,d]);}
     }
    }
   }
  }
  for(const k of Object.keys(report))if(!report[k].checked)delete report[k];
  return {report,triangles:urbanRoads.triangles,draped:urbanRoads.drapedTriangles};
 };

 window.qaExtra=async()=>{
  const E=covibarNorthStreet,ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3(),meshes=Object.values(E.meshes);
  const old=urbanPlots.meshes.ground.concat(urbanPlots.meshes.divisions);for(const ob of old)ob.geometry.computeBoundingBox();
  const valid=(m,x,z)=>{const a=m.geometry.boundingBox;return x>=a.min.x-.01&&x<=a.max.x+.01&&z>=a.min.z-.01&&z<=a.max.z+.01;};
  let check=0,conflicts=0;for(const [kind,q] of Object.entries(E.samples))for(let i=0;i<q.length;i+=Math.max(1,Math.floor(q.length/1500))){
   const [x,y,z]=q[i];ray.set(origin.set(x,y+3,z),down);check++;if(ray.intersectObjects(old.filter(m=>valid(m,x,z)),false).length)conflicts++;
  }
  const bytes=new TextEncoder().encode(JSON.stringify(blocks));
  const colliderHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
  const ring=cityRoundabouts.network.find(v=>Math.hypot(v.x-111.181,v.z+2103.032)<3);
  return {check,conflicts,colliderHash,ring:ring?{x:ring.x,z:ring.z,radius:ring.centreline,width:ring.width,points:ring.trace.length}:null};
 };
 window.qaShot=(street)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=111.18,z=-2103.03,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();
  if(street){const p=[x-20,z+22];cam.position.set(p[0],heightAt(...p)+4,p[1]);cam.lookAt(x,y+1,z);}
  else {cam.position.set(x-110,y+155,z+100);cam.lookAt(x,y+3,z);}
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const roads=await p.evaluate(()=>qaViales());if(process.env.QA_BASELINE){console.log(JSON.stringify({roads,errors,network}));return;}
  const t=await p.evaluate(()=>qaCovibar()),drive=await p.evaluate(()=>qaDrive()),curbs=await p.evaluate(()=>qaCurb()),extra=await p.evaluate(()=>qaExtra());
  console.log(JSON.stringify({mobile:m,t,drive,curbs,roads,extra,errors,network}));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaShot(false)),'base64'));
  if(process.env.QA_STREET)fs.writeFileSync(process.env.QA_STREET,Buffer.from(await p.evaluate(()=>qaShot(true)),'base64'));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  for(const v of Object.values(t.stats))assert.ok(v.count===v.hit&&v.above===v.count&&v.safe===v.count&&v.unique===v.count&&v.area>20);
  assert.ok(t.skirts>100&&t.raised>300&&curbs.length===3&&t.eligible>300&&t.covered/t.eligible>.98&&t.axisFree===t.eligible&&t.roadOverlay===0);
  assert.ok(t.trees>=3&&t.rooted===t.trees&&t.safeTrees===t.trees&&t.uniqueTrees===t.trees);
  assert.ok(drive.done&&drive.contacts===0&&drive.maxDeviation<.8&&drive.distance>150);
  for(const v of Object.values(roads.report))assert.ok(v.buried===0&&v.noRoad===0&&v.noGround===0&&v.clear===v.checked);
  assert.ok(extra.conflicts===0&&extra.ring&&extra.colliderHash==='cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab');
 }finally{await b.close();fs.rmSync(tmp,{force:true,recursive:true});}
})().catch(err=>{console.error(err);process.exit(1);});
