const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-complejos143-')),'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require("./instrumentar-html.cjs")(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaNorthBlocks=()=>JSON.stringify(blocks);
 window.qaGround=()=>{
  const E=partijaGround,meshList=Object.values(E.meshes),old=[...Object.values(covibarNorthStreet.meshes),...Object.values(covibarComplexGround.meshes),...Object.values(covibarEntorno.meshes)],terrain=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3(),stats={},roofs=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of roofs)m.geometry.computeBoundingBox();
  for(const [k,q] of Object.entries(E.samples)){
   let count=0,hit=0,above=0,safe=0,unique=0,oldOverlap=0,roofOverlap=0;
   for(let i=0;i<q.length;i+=Math.max(1,Math.floor(q.length/650))){
    const [x,y,z]=q[i];ray.set(origin.set(x,y+3,z),down);
    const p=ray.intersectObjects(meshList,false),base=ray.intersectObjects(terrain,false)[0];count++;
    if(p[0]?.object===E.meshes[k]&&Math.abs(p[0].point.y-y)<.006)hit++;
    if(new Set(p.map(h=>h.object)).size===1)unique++;
    if(p[0]&&base&&p[0].point.y-base.point.y>=.025)above++;
    if(E.safe(x,z,k)&&clear(x,z,true))safe++;
    if(ray.intersectObjects(old,false).length)oldOverlap++;
    ray.set(origin.set(x,y+45,z),down);
    if(ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false).length)roofOverlap++;
   }
   stats[k]={count,hit,above,safe,unique,oldOverlap,roofOverlap,area:E.stats[k],triangles:q.length};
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
  const inF=(x,z,r)=>inside(x,z,r[0])&&!r.slice(1).some(q=>inside(x,z,q));
  const pools=[];
  const p=new T.Vector3(),quat=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();let rooted=0;
  for(const [i,t] of E.trees.entries()){ E.bark.getMatrixAt(i,matrix);matrix.decompose(p,quat,scale); if(Math.hypot(p.x-t.x,p.z-t.z)<.001&&p.y-scale.y*.5<=t.y+.001&&p.y-scale.y*.5>=t.y-.12)rooted++; }
  return {stats,roadChecks,roadOverlay,pools,rooted,trees:E.trees.length,rejected:E.rejected.length,safeTrees:E.trees.filter(t=>E.treeSafe(t.x,t.z)).length};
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
     if(x<1325||x>1635||z< -2005||z> -1740)continue;
     // Rings have a separate roundabout mesh. Exclude only the mapped ring.
     if(cityRoundabouts.network.some(r=>projected([r.x,r.z],[x,z])<r.centreline+5))continue;
     for(const edge of [0,(w*.5-.25),-(w*.5-.25)]){
      const X=x+edge*(b[1]-a[1])/L,Z=z-edge*(b[0]-a[0])/L;
      if(X<1325||X>1635||Z< -2005||Z> -1740)continue;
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

 window.qaTones=()=>{
  scene.updateMatrixWorld(true);
  const roofs=scene.children.filter(m=>m.name==='Expansion · roofs'),ray=new T.Raycaster(),expect=new T.Color(0xb1a58f);
  for(const ob of roofs)ob.geometry.computeBoundingBox();
  let total=0,correct=0,miss=0,below=0,hidden=0,fit=0;const issues=[];
  for(const r of expansionBuildings.partijaTones){
   fit+=+r.fit;
   const triangles=T.ShapeUtils.triangulateShape(r.q.map(p=>new T.Vector2(...p)),[]);
   for(const t of triangles){for(const weights of [[.33,.33,.34],[.5,.25,.25]]){
    const x=t.reduce((a,i,j)=>a+r.q[i][0]*weights[j],0),z=t.reduce((a,i,j)=>a+r.q[i][1]*weights[j],0);total++;
    ray.set(new T.Vector3(x,r.y+35,z),new T.Vector3(0,-1,0));
    const hits=ray.intersectObjects(roofs.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;}),false);
    const h=hits.find(x=>Math.abs(x.point.y-r.y)<.007);
    if(!h){miss++;issues.push([r.id,x,z,r.y,'miss']);continue;}
    if(hits[0].point.y-r.y>.08){hidden++;issues.push([r.id,x,z,r.y,'hidden']);}
    if(heightAt(x,z)>r.y-.2)below++;
    const c=h.object.geometry.attributes.color,i=h.face.a;
    if(Math.abs(c.getX(i)-expect.r)+Math.abs(c.getY(i)-expect.g)+Math.abs(c.getZ(i)-expect.b)<1e-5)correct++;
    else issues.push([r.id,x,z,r.y,'color']);
   }}
  }
  return {count:expansionBuildings.partijaTones.length,total,correct,miss,hidden,below,fit,issues:issues.slice(0,30)};
 };
 window.qaDrive=()=>{
  const R=D.r.find(([q,w,k,name])=>name==='Calle de Cazorla')[0],dist=[0];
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
 window.qaVisit=()=>({target:partijaMapPoint,here:playerXZ(),active,god,clear:clear(...partijaMapPoint,true),road:curbGrid.carriageway(...partijaMapPoint)});
 window.qaShot=(east)=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const [L,Tt,R,B]=partijaGround.bounds,x=east?L+(R-L)*.69:L+(R-L)*.29,z=east?Tt+(B-Tt)*.36:Tt+(B-Tt)*.67,y=heightAt(x,z);scene.fog.density=.00075;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x-110,y+155,z+100);cam.lookAt(x,y+3,z);
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const raw=await p.evaluate(()=>qaNorthBlocks()),colliderHash=crypto.createHash('sha256').update(raw).digest('hex');
  if(process.env.QA_BASELINE){console.log(JSON.stringify({colliderHash,errors,network}));return;}
  const g=await p.evaluate(()=>qaGround());
  const open=async()=>{if(m){await p.getByRole('button',{name:'☰ Menú',exact:true}).tap();await p.getByRole('button',{name:'Mapa',exact:true}).tap();}else await p.keyboard.press('m');};
  await open();const initial=await p.evaluate(()=>qaVisit());
  if(!initial.god)await p.locator('#god').click();
  if(m)await p.locator('#partijaJump').tap();else await p.locator('#partijaJump').click();
  const visit=await p.evaluate(()=>qaVisit());assert.ok(visit.active&&visit.god&&visit.clear&&visit.road&&Math.hypot(visit.here[0]-visit.target[0],visit.here[1]-visit.target[1])<.05);
  if(m)assert.equal(await p.locator('#mobileMenu').isVisible(),false);
  const drive=await p.evaluate(()=>qaDrive()),tones=await p.evaluate(()=>qaTones()),roads=await p.evaluate(()=>qaViales());console.log(JSON.stringify({mobile:m,g,visit,drive,tones,roads,colliderHash,errors,network}));
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaShot(false)),'base64'));
  if(process.env.QA_EAST)fs.writeFileSync(process.env.QA_EAST,Buffer.from(await p.evaluate(()=>qaShot(true)),'base64'));
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  
  assert.equal(g.roadOverlay,0); assert.ok(g.roadChecks>100&&g.trees>=45&&g.rooted===g.trees);
  for(const v of Object.values(g.stats)){assert.equal(v.count,v.hit);assert.equal(v.count,v.above);assert.equal(v.count,v.safe);assert.equal(v.count,v.unique);assert.equal(v.oldOverlap,0);assert.equal(v.roofOverlap,0);}
  for(const r of Object.values(roads.report)){assert.equal(r.buried,0);assert.equal(r.noGround,0);assert.equal(r.noRoad,0);assert.equal(r.clear,r.checked);} assert.equal(g.trees,g.safeTrees);assert.ok(tones.count===21&&tones.total===tones.correct&&!tones.miss&&!tones.hidden&&!tones.below&&!tones.fit);assert.ok(drive.done&&drive.contacts===0&&drive.maxDeviation<.8&&drive.distance>80);
  if(process.env.QA_COMPARE)assert.equal(colliderHash,JSON.parse(fs.readFileSync(process.env.QA_COMPARE,'utf8')).colliderHash);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
