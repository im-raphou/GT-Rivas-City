const fs=require('node:fs'),path=require('node:path');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaDrivingRoadAudit=(input)=>input.map(row=>{
  const [x0,z0]=row.x_z;const [axis,w]=row.dataset==='expansion'?EXPANSION.r[row.row]:D.r[row.row];
  let selected=null,dMin=Infinity;
  for(let i=1;i<axis.length;i++){
    const [a,b]=[axis[i-1],axis[i]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const f=clampN(((x0-a[0])*dx+(z0-a[1])*dz)/(l*l||1),0,1),x=a[0]+f*dx,z=a[1]+f*dz,d=Math.hypot(x0-x,z0-z);
    if(l>2&&d<dMin){selected={a,b,dx:dx/l,dz:dz/l,l,f};dMin=d;}
  }
  if(!selected)return {...row,verdict:'sin eje candidato'};
  if(dMin>1.5)return {...row,verdict:'índice o eje distinto',mismatch:dMin};
  const {a,dx,dz,l,f}=selected,from=Math.max(0,l*f-13),to=Math.min(l,l*f+13);
  let prev=null,blocked=0,steps=0,maxGrade=0,beyond=0;
  let actualLayer='ground';
  // A modeled bridge crossing an OSM line at right angles is not its deck.
  // Align headings and require explicit ID agreement when both sides have IDs.
  const decks=Object.values(routeById).map(r=>{
   const hit=nearestRoute(r,x0,z0),p=planAt(r,hit.s);
   return {r,hit,cos:Math.abs(p.dx*dx+p.dz*dz)};
  }).filter(({r,hit,cos})=>hit.dist<1.6&&cos>=.9&&(!row.osm||!r.osm||r.osm===row.osm))
    .sort((a,b)=>a.hit.dist-b.hit.dist);
  const explicitlyModeled=typeof futuraViaduct!=='undefined'&&futuraViaduct.omit(axis)&&row.clase==='secondary'&&row.via==='Avenida de Aurelio Álvarez';
  const deck=explicitlyModeled?futuraViaduct.r:decks[0]?.r;
  if(deck)actualLayer=deck.id;
  for(let s=from;s<to+1e-5;s+=.35){
   const x=a[0]+dx*s,z=a[1]+dz*s;
   const seed=deck?atRoute(deck,nearestRoute(deck,x,z).s).y:heightAt(x,z);
   const nav=navigation(x,z,prev?.layer||actualLayer,prev?.y??seed,.69,prev?.pos||[x,z]);steps++;
   if(!nav||footprintDepth(x,z,forwardYaw(dx,dz),nav)>.02){blocked++;prev=null;continue;}
   if(prev){const g=Math.abs(nav.y-prev.y)/.35*100;maxGrade=Math.max(g,maxGrade);if(g>=18)beyond++;}
   prev={y:nav.y,layer:nav.layer,pos:[x,z]};
  }
  return {...row,sampledMeters:+(to-from).toFixed(2),steps,blocked,actualLayer,deckCandidateAlignment:decks[0]?+decks[0].cos.toFixed(3):null,maxGrade:+maxGrade.toFixed(2),beyond,explicitlyModeled,verdict:blocked?'punto con bloqueo local':beyond?'pendiente elevada reproducible':'no reproducida en navegación local'};
 });
 window.qaApproaches=()=>{
  const deck=futuraViaduct, r=deck.r, ground='ground';
  return [1,-1].map(side=>{
   const offset=side===1?8.48:-8.48;
   const first=side===1?-6:r.total+6,last=side===1?r.total+6:-6;
   const pieces=Math.ceil(Math.abs(last-first)/.35), samples=[];
   const p=atRoute(r,0,offset);
   let prev=null, blocked=0, contacts=0, maxGrade=0, deckMax=0;
   for(let i=0;i<=pieces;i++){
    const d=first+(last-first)*i/pieces;
    const x=p.x+p.dx*d,z=p.z+p.dz*d;
    const nav=navigation(x,z,prev?.layer||ground,prev?.y??heightAt(x,z),.69,prev?.pos||[x,z]);
    if(!nav){blocked++; continue;}
    if(footprintDepth(x,z,forwardYaw(p.dx*side,p.dz*side),nav)>.02)contacts++;
    if(prev){
      const grade=Math.abs(nav.y-prev.y)/Math.hypot(x-prev.pos[0],z-prev.pos[1])*100;
      maxGrade=Math.max(grade,maxGrade);
      if(nav.layer===r.id&&prev.layer===r.id)deckMax=Math.max(grade,deckMax);
      if(prev.layer!==nav.layer)samples.push({d,y:nav.y,layer:nav.layer,grade,jump:Math.abs(nav.y-prev.y)});
    }
    prev={...nav,pos:[x,z]};
   }
   return {side,points:pieces+1,blocked,contacts,maxGrade,deckMax,transitions:samples};
  });
 };
 window.qaCross=(direction)=>{
  const d=futuraViaduct.r, off=direction>0?8.48:-8.48;
  const edge=atRoute(d,direction>0?0:d.total,off),distance=()=>((carPos.x-edge.x)*edge.dx+(carPos.z-edge.z)*edge.dz)*direction;
  document.querySelector('#viaductFutura').click();
  const usedButton=facility==='viaductFutura'&&drivingCar;
  if(direction<0){
   riding([edge.x+edge.dx*3,edge.z+edge.dz*3],forwardYaw(-edge.dx,-edge.dz));
   roadLayer='ground';carTrack=null;
  }
  AmbientTraffic.toggle(false);
  const started=distance(),layers=[roadLayer],contacts0=collisionAudit.contacts;
  let maxSpeed=0,maxYStep=0,maxAir=0,steps=0,prior=carPos.y;
  for(let n=0;n<2800&&distance()<d.total+4.0;n++){
   keys.clear();if(carSpeed<10.5)keys.add('KeyW');if(carSpeed>12)keys.add('KeyS');
   carStep(1/120);steps++;
   const ds=carPos.y-prior;prior=carPos.y;
   maxYStep=Math.max(maxYStep,Math.abs(ds));maxSpeed=Math.max(maxSpeed,Math.abs(carSpeed)*3.6);
   if(carAir)maxAir=Math.max(maxAir,carAir.time);
   if(layers.at(-1)!==roadLayer)layers.push(roadLayer);
  }
  keys.clear();
  return {usedButton,started,ended:distance(),goal:d.total+4,layers,contacts:collisionAudit.contacts-contacts0,maxSpeed,maxYStep,maxAir,steps};
 };
 window.qaBridgeShot=()=>{
  active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const x=1881,z=1580,y=heightAt(x,z)+26,tx=1942,tz=1562;
  scene.fog.density=.00075;cam.fov=55;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(tx,heightAt(tx,tz)+5,tz);
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.qaDriveEntry=()=>{document.querySelector('#enterDrive').click();return {driving:drivingCar,layer:roadLayer,facility,current:carModelId,startHidden:document.querySelector('#start').hidden};};
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaDrivingRoadAudit==='function',undefined,{timeout:85000});
  const list=JSON.parse(fs.readFileSync('pruebas/RED-v058.json')).alertas_dem_top.filter(x=>x.row===3102||x.row===3104);
  const result=await p.evaluate(rows=>qaDrivingRoadAudit(rows),list);
  const entry=await p.evaluate(()=>qaDriveEntry());
  if(!entry.driving||!entry.startHidden||entry.facility!=='rcParking')throw Error('Conducir no inicia frente al aparcamiento');
  const approaches=await p.evaluate(()=>qaApproaches());
  const driving=await p.evaluate(()=>[qaCross(1),qaCross(-1)]);
  console.log(JSON.stringify({entry,samples:result,approaches,driving}));
  if(driving.some(r=>!r.usedButton||r.contacts||r.ended<r.goal||r.layers.join(',')!=='ground,metroBridgeFutura,ground'||r.maxYStep>.06))throw Error('Vehicle replay failed');
  if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(await p.evaluate(()=>qaBridgeShot()),'base64'));
  if(result.some(r=>r.actualLayer!=='metroBridgeFutura'||r.blocked||r.maxGrade>8))throw Error('Incorrect bridge layer or grade');
  if(approaches.some(r=>r.blocked||r.contacts||r.transitions.length!==2||r.transitions[0].layer!=='metroBridgeFutura'||r.transitions[1].layer!=='ground'||r.transitions.some(t=>t.jump>.055)))throw Error('Discontinuous approach');
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
