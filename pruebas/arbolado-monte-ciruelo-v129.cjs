const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rivas-ciruelo-')), file=path.join(dir,'game.html'),mobile=process.env.QA_MOBILE==='1';
 const source=fs.readFileSync(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(file,source.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaCiruelo=(capture)=>{
  const {mesh,samples,area,ok}=cirueloWalk,{near,visit,face:e}=cirueloFront, [x,z]=near;
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const terrain=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  let tests=0,miss=0,buried=0,overlap=0,min=Infinity,max=-Infinity,nav=0;
  for(let i=0;i<samples.length;i+=Math.max(1,Math.floor(samples.length/350))){
   const [x,z]=samples[i];ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const p=ray.intersectObject(mesh,false)[0],b=ray.intersectObjects(terrain,false)[0];tests++;
   if(!p||!b)miss++;
   if(p&&b){const h=p.point.y-b.point.y;min=Math.min(min,h);max=Math.max(max,h);if(h<.010)buried++;}
   if(!ok(x,z))overlap++;
   if(navigation(x,z,'ground',heightAt(x,z),.29)?.layer==='ground')nav++;
  }
  const jump=cam.position.toArray(),arrival=Math.hypot(jump[0]-visit[0],jump[2]-visit[1]);
  const fac=facilo();
  function facilo(){
   const p=localPt(e,4.30,1.3);
   return !clear(...localPt(e,4.30,-1.7))&&clear(...p)&&clear(...visit);
  }
  const P=cirueloParking, stats=P.areas.map(area=>({area,rays:0,miss:0,low:0,overlap:0,nav:0}));
  for(let i=0;i<P.samples.length;i+=Math.max(1,Math.floor(P.samples.length/900))){
   const {x,z,zone}=P.samples[i],s=stats[zone];
   ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const p=ray.intersectObject(P.mesh,false)[0],b=ray.intersectObjects(terrain,false)[0];
   s.rays++;
   if(!p||!b)s.miss++;
   else if(p.point.y-b.point.y<.010)s.low++;
   if(!P.ok(x,z))s.overlap++;
   if(navigation(x,z,'ground',heightAt(x,z),.29)?.layer==='ground')s.nav++;
  }
  let axis=0,axisConflicts=0,allowedAxis=0;
  const serviceMeshes=scene.children.filter(g=>g.name==='DRIVABLE service');
  for(const id of [372,373,409,1357,1358,1442,1527]){
   const [q]=D.r[id];
   for(let j=1;j<q.length;j++){
    const [a,b]=q.slice(j-1,j+1),n=Math.ceil(projected(a,b)/.32);
    for(let i=0;i<=n;i++){
     const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;
     ray.set(origin.set(x,heightAt(x,z)+3,z),down);axis++;
     if(ray.intersectObject(P.mesh,false)[0]){
      if((id===373||id===1527)&&fundInside(x,z,P.rings[0]))allowedAxis++;else axisConflicts++;
     }
    }
   }
  }
  const terminals=[D.r[373][0].at(-1),D.r[1527][0].at(-1)];
  const seam=Array.from({length:35},(_,i)=>{
   const [x,z]=fundMix(...terminals,i/34);
   ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const p=ray.intersectObject(P.mesh,false)[0],r=ray.intersectObjects(serviceMeshes,false)[0];
   return !!p&&(!r||p.point.y>r.point.y+.012)&&clear(x,z,true)&&!wheelCurbHeight(x,z);
  }).filter(Boolean).length;
  const roof=cirueloRoofAudit;
  const roofMeshes=scene.children.filter(g=>g.material===roofsMaterial);
  const height=(x,z)=>{ray.set(origin.set(x,roof.y+5,z),down);return ray.intersectObjects(roofMeshes,false)[0]?.point.y;};
  let detail=0,base=0,err=0,baseMissing=0;
  for(const p of roof.parts){
   const want=roof.y+(p.kind==='patio'?.035:p.rise);
   for(const q of [p.mid,...p.ring.map(v=>fundMix(p.mid,v,.39))]){
    const h=height(...q);if(h!==undefined)detail++;
    if(h===undefined||Math.abs(h-want)>.004)err++;
   }
  }
  const span=surveyBounds(roof.q);
  for(let x=span[0];x<span[2];x+=1.36)for(let z=span[1];z<span[3];z+=1.36){
   if(!inside(x,z,roof.q)||nearEdge(x,z,roof.q)||roof.parts.some(p=>inside(x,z,p.ring)))continue;
   const h=height(x,z);base++;
   if(h===undefined||Math.abs(h-roof.y)>.004)baseMissing++;
  }
  const roofStats={n:roof.parts.length,skipped:roof.skipped,kinds:roof.parts.reduce((n,p)=>(n[p.kind]=(n[p.kind]||0)+1,n),{}),detail,err,base,baseMissing};
  const orchard=coreTrees.monteCiruelo;
  const treeRays={accepted:orchard.accepted.length,rejected:orchard.rejected.length,existing:orchard.existing,ground:0,rendered:0,safe:0,feet:0};
  const timber=scene.children.filter(g=>g.isInstancedMesh&&g.geometry.type==='CylinderGeometry');
  const matrix=new T.Matrix4(),at=new T.Vector3(),sc=new T.Vector3(),rot=new T.Quaternion();
  for(const [x,z,r] of orchard.accepted){
   ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const p=ray.intersectObjects(terrain,false)[0];
   if(p&&Math.abs(p.point.y-heightAt(x,z))<.2)treeRays.ground++;
   if(orchard.safe(x,z)&&clear(x,z)&&navigation(x,z,'ground',heightAt(x,z),.25)?.layer==='ground')treeRays.safe++;
   let count=0;
   for(const g of timber)for(let i=0;i<g.count;i++){
    g.getMatrixAt(i,matrix);at.setFromMatrixPosition(matrix);
    if(Math.hypot(at.x-x,at.z-z)>.002||at.y<heightAt(x,z)+.5)continue;
    count++;matrix.decompose(at,rot,sc);
    if(Math.abs(at.y-sc.y*.51-heightAt(x,z))<.015)treeRays.feet++;
   }
   if(count===1)treeRays.rendered++;
  }
  let picture;
  if(capture){
   const goal=P.img(500,652), pos=P.img(535,1000);
   cam.position.set(pos[0],heightAt(...pos)+65,pos[1]);
   cam.lookAt(goal[0],heightAt(...goal),goal[1]);sky.position.copy(cam.position);
   renderer.render(scene,cam);
   picture=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
  }
  return {tests,miss,buried,overlap,min,max,nav,area,stats,axis,axisConflicts,allowedAxis,seam,roofStats,treeRays,arrival,fac,visit,picture};
 };
 window.rivasStatus =`));
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
  await p.goto(pathToFileURL(file).href,{timeout:130000,waitUntil:'domcontentloaded'});
  await p.locator('#enter').click({timeout:110000});
  if(mobile){
   await p.locator('.mobile-menu-toggle').tap();
   await p.locator('#mobileMenu summary').getByText('Explorar',{exact:true}).tap();
   await p.locator('#commerce').tap();
  }else{
   if(!(await p.locator('#commerce').isVisible()))await p.locator('#moreControls').click();
   await p.locator('#commerce').click();
  }
  await p.locator('.directory input').fill('mosaico');
  assert.equal(await p.locator('.directory ul button').count(),1);
  if(mobile)await p.locator('.directory ul button').tap();else await p.locator('.directory ul button').click();
  assert.ok(!(await p.locator('.directory').isVisible()));
  const {picture,...q}=await p.evaluate(capture=>qaCiruelo(capture),!!process.env.QA_PHOTO);
  if(picture)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(picture,'base64'));
  console.log(JSON.stringify({mobile,q,errors}));
  assert.ok(q.area>120&&q.tests>150&&q.miss===0&&q.buried===0&&q.overlap===0&&q.arrival<.11&&q.fac);
  assert.ok(q.nav>q.tests*.9);
  assert.ok(q.axis>200 && q.axisConflicts===0 && q.allowedAxis>90 && q.seam===35);
  assert.ok(q.stats[0].area>180 && q.stats[1].area>50);
  for(const s of q.stats)assert.ok(s.rays>50 && s.miss===0 && s.low===0 && s.overlap===0 && s.nav>s.rays*.93);
  assert.ok(q.roofStats.n>=10 && q.roofStats.kinds.terracota>=7 && q.roofStats.kinds.patio===3);
  assert.ok(q.roofStats.detail>=50 && q.roofStats.err===0 && q.roofStats.base>350 && q.roofStats.baseMissing===0);
  assert.ok(q.treeRays.accepted>=12);
  for(const k of ['ground','rendered','safe','feet'])assert.equal(q.treeRays[k],q.treeRays.accepted,k);
  assert.deepEqual(errors,[]);
 }finally{if(b)await b.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
