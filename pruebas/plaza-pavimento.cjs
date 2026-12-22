const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_PLAZA_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaPlaza=()=>{
  const mesh=scene.getObjectByName('Plaza Constitución · losas oeste'),v=mesh?.geometry.getAttribute('position');
  let road=0,openings=0,maxDelta=0;
  if(v)for(let i=0;i<v.count;i+=3){
   const a=[v.getX(i),v.getZ(i)],b=[v.getX(i+1),v.getZ(i+1)],c=[v.getX(i+2),v.getZ(i+2)];
   for(let j=0;j<=4;j++)for(let k=0;k<=4-j;k++){
    const u=j/4,w=k/4,x=a[0]+u*(b[0]-a[0])+w*(c[0]-a[0]),z=a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]);
    if(curbGrid.carriageway(x,z))road++;
    if(parking.isCut(x,z,.05)||mallCourtyard.contains(x,z,.05))openings++;
   }
   for(let j=0;j<3;j++)maxDelta=Math.max(maxDelta,Math.abs(v.getY(i+j)-heightAt(v.getX(i+j),v.getZ(i+j))));
  }
  const route=guidedBambu.foot,levels=new Set(['parking']),result=[];
  let pos=route[0],{s}=parking.near(...pos),y=parking.floor(s),l='parking',blocked=0,metres=0;
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],len=projected(a,b),steps=Math.ceil(len/.08);
   for(let k=1;k<=steps;k++){
    const u=k/steps,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],n=navigation(q[0],q[1],l,y,.32,pos);
    if(!n){blocked++;continue;}
    metres+=Math.hypot(q[0]-pos[0],q[1]-pos[1]);pos=q;y=n.y;l=n.layer;levels.add(l);
   }
   result.push([pos,l]);
  }
  active=true;cam.position.set(pos[0],y+1.72,pos[1]);walkLayer=l;
  RivasInterior.updateNear();const near=RivasInterior.near;
  if(near==='bambu')document.getElementById('doorAction').click();
  const lanes=coreStreet.plazaPaving.pedestrianLanes, walkers=lanes.map((_,i)=>scene.getObjectByName('Peatón de plaza '+(i+1)));
  const startX=walkers.map(w=>w.position.x);
  let walkerBreaches=0;
  for(let i=0;i<280;i++){
   coreStreet.plazaPaving.tickPedestrians(.1,{x:-20,z:-25});
   walkers.forEach((w,k)=>{
    const a=lanes[k],p=w.position;
    if(p.x<a.x-.001||p.x>a.x+a.len+.001||Math.abs(p.z-a.z)>.001||curbGrid.carriageway(p.x,p.z)||parking.isCut(p.x,p.z,.34))walkerBreaches++;
   });
  }
  const moved=walkers.filter((w,i)=>Math.abs(w.position.x-startX[i])>.15).length;
  const rampa=scene.getObjectByName('Pavimento de la rampa de Servicios').geometry.getAttribute('position');
  let rampError=0;
  for(let i=0;i<rampa.count;i++)rampError=Math.max(rampError,Math.abs(rampa.getY(i)-heightAt(rampa.getX(i),rampa.getZ(i))-.037));
  const furniture=coreStreet.plazaPaving.furniture;
  const furnitureColliders=blocks.filter(b=>b.kind==='plazaFurniture');
  return {paving:coreStreet.plazaPaving,road,openings,maxDelta,blocked,metres,levels:[...levels],end:pos,near,inside:RivasInterior.name,
   walkerBreaches,moved,mappedFurniture:coreStreet.mappedFurniture, itemsOnRoad:coreStreet.mappedFurniture.filter(p=>curbGrid.carriageway(p.x,p.z)).length, rampError,pabloWalk:coreStreet.pabloWalk,annexArt:aytoRefinement?.facadeArt,alcaldia:municipal?.alcaldiaArt,mappedPlazaTrees:D.coreDetails.treeInfo.filter(([[x,z]])=>x>-52&&x<4&&z>-39&&z<3).length,furnitureAnchored:furniture.every(v=> furnitureColliders.some(b=>fundInside(v.x,v.z,b.q))&& !curbGrid.carriageway(v.x,v.z) && !parking.isCut(v.x,v.z,.34))};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaPlaza==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaPlaza());console.log(JSON.stringify(v));
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
  A.ok(v.paving.areaM2>400);
  A.deepEqual(v.paving.furniture.map(f=>f.kind).sort(),['bench','bike','bin','bin']);
  A.equal(v.furnitureAnchored,true);
  A.ok(v.paving.pedestrianLanes.length>=2);
  A.ok(v.moved>=2);
  A.equal(v.walkerBreaches,0);
  A.ok(v.mappedPlazaTrees>=12);
  A.ok(v.mappedFurniture.length>=3);
  A.equal(v.itemsOnRoad,0);
  A.ok(v.rampError<.003);
  A.ok(v.pabloWalk.length===2 && v.pabloWalk.every(w=>w.panels>2));
  A.ok(v.annexArt?.panelTiles>=100 && v.annexArt?.referenceBands>=2 && v.annexArt?.ventSlots>=10);
  A.deepEqual([v.alcaldia?.clockFaces,v.alcaldia?.flags],[2,3]);
  A.equal(v.road,0);A.equal(v.openings,0);A.ok(v.maxDelta<.04);
  A.equal(v.blocked,0);A.deepEqual(v.levels,['parking','ground']);A.equal(v.inside,'bambu');
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
