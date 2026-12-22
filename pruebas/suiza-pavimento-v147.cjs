const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-casa-grande-'));
 const n=path.join(tmp,'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,require('./instrumentar-html.cjs')(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaAceras=(photo)=>{
  const P=puebloPaving,{meshes,measure,kept,axes,excluded,roadMask,railMask}=P;
  scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  let shots=0,miss=0,buried=0,overlap=0,ground=0,stops=0,axisGood=0;
  let min=999,max=-999;
  const normals=meshes.every(m=>{const n=m.geometry.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<=0)return false;return true;});
  const terrain=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  for(const k of kept)if(excluded(k.x,k.z)||roadMask(k.x,k.z)||railMask(k.x,k.z))overlap++;
  for(let i=0;i<kept.length;i+=Math.max(1,Math.floor(kept.length/300))){
   const {x,y,z}=kept[i];ray.set(origin.set(x,y+3,z),down);const p=ray.intersectObjects(meshes,false)[0],base=ray.intersectObjects(terrain,false)[0];shots++;
   if(!p)miss++;
   if(p&&base){const h=p.point.y-base.point.y;min=Math.min(min,h);max=Math.max(max,h);if(h<.039)buried++;}
   if(navigation(x,z,'ground',heightAt(x,z),.29)?.layer==='ground')ground++;
  }
  for(const {a,b,len} of axes)for(let k=1;k+1<len;k+=.57){
   const x=mixR(a[0],b[0],k/len),z=mixR(a[1],b[1],k/len);
   if(excluded(x,z))continue;
   ray.set(origin.set(x,heightAt(x,z)+3,z),down);
   const p=ray.intersectObjects(meshes,false)[0];stops++;if(p)axisGood++;
  }
  document.querySelector('#metroPueblo').click();
  const landing=cam.position.toArray(),land=navigation(landing[0],landing[2],'ground',landing[1]-1.72,.30);
  const view={x:2332,y:heightAt(2332,3018)+2,z:3018};
  districtWalkers.tick(.033,view,{x:9999,y:9999,z:9999});
  const walkers=districtWalkers.inspect().filter(v=>v.name==='Rivas Pueblo'&&v.shown).length;
  const turf=meshes.find(m=>m.name.endsWith('cesped')),lines=meshes.find(m=>m.name.endsWith('lineas'));
  let open=0,rays=0,painted=0,lineRays=0,fieldHeight=[];
  for(const [k,{play:q}] of P.fields.entries()){
   const h=[];
   for(let i=1;i<20;i++)for(let j=1;j<12;j++){
    const u=i/20,v=j/12,l=q.map(x=>x);
    const [x,z]=[0,1].map(n=>mixR(mixR(l[0][n],l[1][n],u),mixR(l[3][n],l[2][n],u),v));
    const e=heightAt(x,z);h.push(e);
    ray.set(origin.set(x,e+10,z),down);const p=ray.intersectObject(turf)[0];rays++;
    if(p&&!excluded(x,z))open++;
   }
   fieldHeight[k]=Math.max(...h)-Math.min(...h);
  }
  for(const k of kept.filter(k=>k.name==='lineas').filter((_,i)=>i%5===0)){
   ray.set(origin.set(k.x,k.y+.7,k.z),down);
   const p=ray.intersectObjects([turf,lines],false)[0];lineRays++;
   if(p?.object===lines)painted++;
  }
  const goals={count:P.goals.length,feet:0,rear:0,correct:0,safe:0,bars:P.bars.count,net:P.nets.geometry.attributes.position.count/2,sides:new Set()};
  for(const g of P.goals){
   const {base,mouth,tail,field,end,mid}=g;
   goals.sides.add(field+':'+end);
   for(const [x,y,z] of base){
    ray.set(origin.set(x,y+3,z),down);const p=ray.intersectObject(turf)[0];
    if(p&&Math.abs(p.point.y-y)<.003)goals.feet++;
    if(clear(x,z,true)&&!roadMask(x,z)&&!railMask(x,z))goals.safe++;
   }
   for(const [x,y,z] of tail){
    ray.set(origin.set(x,y+3,z),down);const p=ray.intersectObject(turf)[0];
    if(p&&Math.abs(p.point.y-y+.025)<.003)goals.rear++;
   }
   const expected=Math.max(...base.map(p=>p[1]))+2.44;
   if(Math.abs(Math.hypot(base[0][0]-base[1][0],base[0][2]-base[1][2])-7.32)<.001&&
      mouth.every(p=>Math.abs(p[1]-expected)<.001)&&expected-mouth[0][1]===0)goals.correct++;
  }
  goals.sides=[...goals.sides];
  const S=P.stand,stand={supports:S.supportRows.length,rays:0,correct:0,noPitch:0,min:Infinity};
  for(let i=1;i<20;i++)for(let j=1;j<10;j++){
   const [x,z]=S.roofAt(i/20,j/10),y=heightAt(x,z);
   ray.set(origin.set(x,S.roofHeight+1.5,z),down);
   const p=ray.intersectObject(S.cover,false)[0];
   stand.rays++;
   if(p&&Math.abs(p.point.y-(S.roofHeight+(.42*(1-Math.abs(2*j/10-1)))))<.02)stand.correct++;
   if(!P.fields.some(f=>inside(x,z,f.play))&&!roadMask(x,z)&&!railMask(x,z))stand.noPitch++;
   if(p)stand.min=Math.min(stand.min,p.point.y-y);
  }
  stand.supportsSafe=S.supportRows.filter(({x,z,h})=>clear(x,z)&&!roadMask(x,z)&&!railMask(x,z)&&h>2.5&&!P.fields.some(f=>inside(x,z,f.turf))).length;
  const surface=meshes.find(m=>m.name.endsWith('gradaPavimento'));
  const detail={rays:0,correct:0,clearance:0,ground:0,tiers:P.terraceQA.length,tiersGood:0};
  for(const k of kept.filter(k=>k.name==='gradaPavimento')){
   ray.set(origin.set(k.x,k.y+.7,k.z),down);const p=ray.intersectObject(surface,false)[0];
   detail.rays++;if(p&&Math.abs(p.point.y-k.y)<.003)detail.correct++;
   if(P.offPitches(k.x,k.z)&&!excluded(k.x,k.z))detail.clearance++;
   if(navigation(k.x,k.z,'ground',heightAt(k.x,k.z),.29)?.layer==='ground')detail.ground++;
  }
  for(const k of P.terraceQA){
   const [x,z]=k.mid,expected=k.top.reduce((a,b)=>a+b[1]*.25,0);
   ray.set(origin.set(x,expected+2,z),down);const p=ray.intersectObject(P.terrace,false)[0];
   if(p&&Math.abs(p.point.y-expected)<.09&&P.offPitches(x,z)&&!excluded(x,z)&&ray.intersectObject(surface,false).length)detail.tiersGood++;
  }
  const sports={total:P.sportTrees.length,safe:0,base:0,unique:0,canopies:P.canopy.count};
  const seen=new Set(),matrix=new T.Matrix4(),point=new T.Vector3(),quat=new T.Quaternion(),scale=new T.Vector3();
  for(const [i,t] of P.trees.entries()){
   if(!t.sport)continue;
   if(P.securedSportTree(t.x,t.z))sports.safe++;
   P.bark.getMatrixAt(i,matrix);matrix.decompose(point,quat,scale);
   if(Math.hypot(point.x-t.x,point.z-t.z)<.001&&point.y-scale.y*.5<=t.y+.001&&point.y-scale.y*.5>=t.y-.12)sports.base++;
   seen.add(t.x.toFixed(2)+':'+t.z.toFixed(2));
  }
  sports.unique=seen.size;
  const E=expansionBuildings,roofMeshes=scene.children.filter(m=>m.name==='Expansion · roofs');
  for(const m of roofMeshes)m.geometry.computeBoundingBox();
  const house={count:E.puebloMass.length,replaced:E.puebloReplaced.size,levels:{},roof:0,samples:0,colliders:0,blocked:0,original:0,road:0,roadOverlap:0,roadClosed:0,minRise:Infinity,shared:0,exposed:0,errors:[]};
  const colliders=new Map();for(const b of blocks)colliders.set(b.q,(colliders.get(b.q)||0)+1);
  const old=EXPANSION.b.filter(r=>E.puebloReplaced.has(r[3]));
  for(const r of old)house.original+=colliders.get(r[0])||0;
  for(const {q,floors,roofY,base,family,index,shared,exposed} of E.puebloMass){
   house.shared+=shared;house.exposed+=exposed;
   house.levels[floors]=(house.levels[floors]||0)+1;
   house.colliders+=+(colliders.get(q)===1);
   house.minRise=Math.min(house.minRise,roofY-base);
   const v=q.map(p=>new T.Vector2(...p));
   for(const t of T.ShapeUtils.triangulateShape(v,[]))for(const w of [[1/3,1/3,1/3],[.58,.22,.20],[.16,.65,.19],[.18,.18,.64]]){
    const p=[0,1].map(n=>t.reduce((a,j,i)=>a+q[j][n]*w[i],0));
    const [x,z]=p;
    const set=roofMeshes.filter(ob=>{const b=ob.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;});
    ray.set(origin.set(x,roofY+20,z),down);
    const h=ray.intersectObjects(set,false)[0]?.point?.y;
    house.samples++;
    if(Number.isFinite(h)&&Math.abs(h-roofY)<.006)house.roof++;else house.errors.push({family,index,p,roofY,h,area:Math.abs(t.reduce((sum,j,i)=>{const a=q[j],b=q[t[(i+1)%3]];return sum+a[0]*b[1]-a[1]*b[0];},0))*.5,t:t.map(i=>q[i])});
    if(!clear(x,z,true))house.blocked++;
   }
  }
  for(const [q,w,type,name] of EXPANSION.r){
   if(!['Calle de Suiza','Calle de Noruega','Avenida de Francia','Calle de Bélgica'].includes(name)&&type!=='cycleway')continue;
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i],L=projected(a,b);if(L<.01)continue;
    for(let j=0;j<=Math.ceil(L);j++){
     const x=mixR(a[0],b[0],j/Math.ceil(L)),z=mixR(a[1],b[1],j/Math.ceil(L));
     if(x<2440||x>2575||z<2810||z>2990)continue;
     for(const edge of [0,(w*.5-.25),-(w*.5-.25)]){
      const X=x+edge*(b[1]-a[1])/L,Z=z-edge*(b[0]-a[0])/L;
      house.road++;
      const bad=E.puebloMass.some(m=>inside(X,Z,m.q)||nearEdge(X,Z,m.q));
      if(bad)house.roadOverlap++;
      if(edge===0&&!clear(X,Z,true))house.roadClosed++;
     }
    }
   }
  }
  const plots=urbanPlots;
  const region=(x,z)=>x>2385&&x<2595&&z>2800&&z<3005;
  const newMask=surveyFootprints(E.puebloMass.map(m=>m.q));
  const pm={ground:0,groundVisible:0,groundM2:0,wall:0,wallVisible:0,internal:0,outer:0,buildingConflicts:0,roadConflicts:0,roadCenters:0,roadIntrusions:0,below:0,errors:[]};
  const gs=plots.meshes.ground.filter(m=>m.geometry.boundingBox.max.z>2800);
  const ws=plots.meshes.divisions.filter(m=>m.geometry.boundingBox.max.z>2800);
  function rayAt(x,y,z,ms){ray.set(origin.set(x,y+3,z),down);return ray.intersectObjects(ms,false)[0];}
  for(const [x,y,z,area] of plots.samples.ground){
   if(!region(x,z))continue;
   pm.ground++;pm.groundM2+=area;
   const hit=rayAt(x,y,z,gs);
   if(hit&&Math.abs(hit.point.y-y)<.018)pm.groundVisible++;
   else if(pm.errors.length<10)pm.errors.push(['ground',x,z,y,hit?.point.y]);
   if(newMask(x,z))pm.buildingConflicts++;
   if(curbGrid.carriageway(x,z))pm.roadConflicts++;
   const floorHit=rayAt(x,y,z,terrain);
   if(floorHit&&floorHit.point.y>y-.020)pm.below++;
  }
  for(const [x,y,z,shared] of plots.samples.divisions){
   if(!region(x,z))continue;
   pm.wall++;if(shared)pm.internal++;else pm.outer++;
   const hit=rayAt(x,y,z,ws);
   if(hit&&Math.abs(hit.point.y-y)<.021)pm.wallVisible++;
   else if(pm.errors.length<10)pm.errors.push(['wall',x,z,y,hit?.point.y]);
   if(newMask(x,z))pm.buildingConflicts++;
   if(curbGrid.carriageway(x,z))pm.roadConflicts++;
  }
  for(const [q,w,type] of EXPANSION.r){
   if(!/^(residential|tertiary|secondary|primary|footway|cycleway|path|service|living_street)$/.test(type))continue;
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i],L=projected(a,b);
    for(let j=.35;j<L;j+=.65){
     const x=mixR(a[0],b[0],j/L),z=mixR(a[1],b[1],j/L);
     if(!region(x,z))continue;
     pm.roadCenters++;
     if(rayAt(x,heightAt(x,z),z,[...gs,...ws]))pm.roadIntrusions++;
    }
   }
  }
  const su=suizaFinish;
  const asphalt=scene.children.filter(m=>m.name==='DRIVABLE asphalt');
  for(const m of asphalt)m.geometry.computeBoundingBox();
  const walkQA={trees:su.estimates.length,treeSafe:su.estimates.filter(p=>su.treeSafe(p.x,p.z)).length,treeBase:0,joint:0,jointOK:0,areas:su.stats,samples:{},wrongRoad:0,seam:0,seamMin:Infinity,wrongProperty:0,walkPoints:0,walkVisible:0,walkHeight:0,walkClear:0,walkLength:0,northPoints:0,northVisible:0,northClear:0,curbSections:su.curb.length,heightDifference:{min:Infinity,max:-Infinity},bad:[]};
  for(let i=0;i<su.estimates.length;i++){
   const t=su.estimates[i],matrix=new T.Matrix4(),p=new T.Vector3(),rot=new T.Quaternion(),sc=new T.Vector3();
   su.bark.getMatrixAt(i,matrix);matrix.decompose(p,rot,sc);
   if(Math.hypot(p.x-t.x,p.z-t.z)<.001&&p.y-sc.y*.5<=t.y+.0001&&p.y-sc.y*.5>=t.y-.12)walkQA.treeBase++;
  }
  for(const [k,v] of Object.entries(su.samples)){
   let hits=0,above=0;
   for(const [x,y,z,area] of v){
    if(su.road(x,z)){if(k==='arcen'&&su.allowedSeam(x,z)){walkQA.seam++;walkQA.seamMin=Math.min(walkQA.seamMin,su.nearestRoad([x,z]).d);}else walkQA.wrongRoad++;}
    if(su.gardenMask(x,z)||su.built(x,z))walkQA.wrongProperty++;
    if(rayAt(x,y,z,[su.meshes[k]])?.point.y>=y-.008)hits++;
    else if(walkQA.bad.length<10)walkQA.bad.push([k,x,z,y]);
    const g=rayAt(x,y,z,terrain);
    if(g&&g.point.y<y-.022)above++;
   }
   walkQA.samples[k]={total:v.length,hits,above};
  }
  for(const [k,Q] of [['walk',su.walk],['north',su.north]])for(let i=1;i<Q.length;i++){
   const a=Q[i-1],b=Q[i],len=projected(a,b);
   for(let j=.35;j<len;j+=.55){
    const x=mixR(a[0],b[0],j/len),z=mixR(a[1],b[1],j/len),h=heightAt(x,z);
    if(k==='walk'){
     const n=su.nearestRoad([x,z]);
     for(const d of [2.91,2.96,3.01]){
      const X=n.x+n.dz*d,Z=n.z-n.dx*d;walkQA.joint++;
      const g=rayAt(X,heightAt(X,Z),Z,terrain),p=rayAt(X,heightAt(X,Z),Z,[su.meshes.arcen,...asphalt.filter(o=>{const b=o.geometry.boundingBox;return X>=b.min.x&&X<=b.max.x&&Z>=b.min.z&&Z<=b.max.z;})]);
      if(p&&g&&p.point.y>=g.point.y+.020)walkQA.jointOK++;
     }
     walkQA.walkPoints++;
     const m=rayAt(x,h,z,[su.meshes.acera]),rise=curbGrid.rise(x,z);
     if(m)walkQA.walkVisible++;
     if(rise>.10&&wheelCurbHeight(x,z)>.10)walkQA.walkHeight++;
     if(clear(x,z,true)&&navigation(x,z,'ground',h+rise,.29)?.layer==='ground')walkQA.walkClear++;
     if(m){walkQA.walkLength+=.55;const dif=m.point.y-(h+rise);walkQA.heightDifference.min=Math.min(walkQA.heightDifference.min,dif);walkQA.heightDifference.max=Math.max(walkQA.heightDifference.max,dif);}
    }else{
     if(!su.safe(x,z)||curbGrid.rise(x,z))continue;
     walkQA.northPoints++;if(rayAt(x,h,z,[su.meshes.senda]))walkQA.northVisible++;
     if(clear(x,z))walkQA.northClear++;
    }
   }
  }
  let picture;
  if(photo){
     const [sx,sz]=S.roofAt(.5,.5), sy=heightAt(sx,sz);const cx=2494,cz=2906,cy=heightAt(cx,cz);cam.position.set(cx-62,cy+51,cz+34);cam.lookAt(cx+7,cy+2,cz);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   picture=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  }
  if(photo&&photo>1){
   const sx=2478,sz=2890, sy=heightAt(sx,sz);
   cam.position.set(sx-15,sy+4.0,sz+13.0);cam.lookAt(sx+12,sy+3,sz-10);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   var closeup=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  }
  const trees=P.trees.map(({x,z,h,r})=>[x,z,h,r]),badTrees=trees.filter(([x,z])=>!P.treeSafe(x,z)).length;
  return {walkQA,pm,house,closeup,sports,detail,stand,goals,open,rays,lineRays,painted,fieldHeight,size:P.pitchSize,trees:trees.length,badTrees,measure,normals,shots,miss,buried,overlap,min,max,ground,stops,axisGood,landing,land:land?.layer,walkers,picture};
 };
 window.rivasStatus=`)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const q=await p.evaluate(photo=>qaAceras(photo),process.env.QA_CLOSEUP?2:+!!process.env.QA_PHOTO),{picture,closeup,...t}=q;
  if(closeup)fs.writeFileSync(process.env.QA_CLOSEUP,Buffer.from(closeup,'base64'));
  if(picture)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(picture,'base64'));
  console.log(JSON.stringify({mobile:m,t,errors}));
  assert.ok(t.walkQA.trees>=2&&t.walkQA.trees===t.walkQA.treeSafe&&t.walkQA.treeBase===t.walkQA.trees);
  assert.ok(t.walkQA.areas.acera>140&&t.walkQA.areas.arcen>80&&t.walkQA.areas.senda>45&&t.walkQA.wrongRoad===0&&t.walkQA.seam>30&&t.walkQA.seamMin>=2.825&&t.walkQA.wrongProperty===0&&Object.values(t.walkQA.samples).every(s=>s.total===s.hits&&s.total===s.above)&&t.walkQA.joint>550&&t.walkQA.joint===t.walkQA.jointOK&&t.walkQA.walkPoints>180&&t.walkQA.walkPoints===t.walkQA.walkVisible&&t.walkQA.walkHeight===t.walkQA.walkPoints&&t.walkQA.walkClear===t.walkQA.walkPoints&&t.walkQA.northPoints>30&&t.walkQA.northVisible===t.walkQA.northPoints&&t.walkQA.northClear===t.walkQA.northPoints);
  assert.ok(t.pm.ground>300&&t.pm.groundVisible===t.pm.ground&&t.pm.wall>100&&t.pm.wallVisible===t.pm.wall&&t.pm.internal>20&&t.pm.outer>20&&t.pm.buildingConflicts===0&&t.pm.roadConflicts===0&&t.pm.roadCenters>500&&t.pm.roadIntrusions===0&&t.pm.below===0);
  assert.ok(t.house.count===74&&t.house.replaced===18&&t.house.original===0&&t.house.colliders===74&&t.house.samples>500&&t.house.roof===t.house.samples&&t.house.blocked===t.house.samples&&t.house.road>300&&t.house.roadOverlap===0&&t.house.roadClosed===0&&t.house.shared>60&&t.house.exposed>100);
  assert.ok(t.sports.total>=8&&t.sports.total===t.sports.safe&&t.sports.total===t.sports.base&&t.sports.total===t.sports.unique&&t.sports.canopies===5*(19+t.sports.total));
  assert.ok(t.measure.gradaPavimento>400&&t.detail.rays>50&&t.detail.rays===t.detail.correct&&t.detail.clearance===t.detail.rays&&t.detail.ground/t.detail.rays>.95&&t.detail.tiers>=15&&t.detail.tiers===t.detail.tiersGood);
  assert.deepEqual(t.goals.sides,['0:0','0:1','1:0','1:1']);
  assert.ok(t.goals.count===4&&t.goals.feet===8&&t.goals.rear===8&&t.goals.safe===8&&t.goals.correct===4&&t.goals.bars===44&&t.goals.net>300);
  assert.ok(t.stand.supports>=12&&t.stand.supportsSafe===t.stand.supports&&t.stand.rays===t.stand.correct&&t.stand.rays===t.stand.noPitch&&t.stand.min>2.8);
  assert.ok(t.open===t.rays&&t.painted===t.lineRays&&t.lineRays>80);
  assert.ok(t.size.length===2&&t.size.every(f=>f.W>95&&f.W<110&&f.H>55&&f.H<70)&&t.measure.cesped>11000&&t.measure.lineas>90);
  assert.ok(t.normals&&t.trees>=10&&t.badTrees===0&&t.measure.estacionamiento>100&&t.measure.verde>50&&t.measure.acceso>20&&t.measure.aceras>40&&t.shots>100&&t.miss===0&&t.buried===0&&t.overlap===0);
  assert.ok(t.axisGood>65&&t.axisGood/t.stops>.89&&t.land==='ground'&&t.walkers===2);assert.deepEqual(errors,[]);
 }finally{await b.close();fs.rmSync(tmp,{force:true,recursive:true});}
})().catch(err=>{console.error(err);process.exit(1);});
