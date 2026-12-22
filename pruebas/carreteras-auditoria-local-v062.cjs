const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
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
  const exactFuturaLane=row.clase==='secondary'&&row.via==='Avenida de Aurelio Álvarez'&&futuraViaduct.omit(axis);
  const deck=exactFuturaLane?futuraViaduct.r:decks[0]?.r;
  if(deck)actualLayer=deck.id;
  for(let s=from;s<to+1e-5;s+=.35){
   const x=a[0]+dx*s,z=a[1]+dz*s;
   const seed=deck?atRoute(deck,nearestRoute(deck,x,z).s).y:heightAt(x,z);
   const nav=navigation(x,z,prev?.layer||actualLayer,prev?.y??seed,.69,prev?.pos||[x,z]);steps++;
   if(!nav||footprintDepth(x,z,forwardYaw(dx,dz),nav)>.02){blocked++;prev=null;continue;}
   if(prev){const g=Math.abs(nav.y-prev.y)/.35*100;maxGrade=Math.max(g,maxGrade);if(g>=18)beyond++;}
   prev={y:nav.y,layer:nav.layer,pos:[x,z]};
  }
  return {...row,sampledMeters:+(to-from).toFixed(2),steps,blocked,actualLayer,deckCandidateAlignment:decks[0]?+decks[0].cos.toFixed(3):null,maxGrade:+maxGrade.toFixed(2),beyond,verdict:blocked?'punto con bloqueo local':beyond?'pendiente elevada reproducible':'no reproducida en navegación local'};
 });
 window.qaDriveEntry=()=>{document.querySelector('#enterDrive').click();return {driving:drivingCar,layer:roadLayer,facility,current:carModelId,startHidden:document.querySelector('#start').hidden};};
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaDrivingRoadAudit==='function',undefined,{timeout:85000});
  const list=JSON.parse(fs.readFileSync('pruebas/RED-v058.json')).alertas_dem_top;
  const result=await p.evaluate(rows=>qaDrivingRoadAudit(rows),list);
  const entry=await p.evaluate(()=>qaDriveEntry());
  if(!entry.driving||!entry.startHidden||entry.facility!=='rcParking')throw Error('Conducir no inicia frente al aparcamiento');
  console.log(JSON.stringify({entry,samples:result}));
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
