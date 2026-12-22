const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-casa-grande-'));
 const n=path.join(tmp,'game.html'),m=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,h.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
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
  let picture;
  if(photo){
   const x=2349,z=2909,y=heightAt(x,z);
   cam.position.set(x-82,y+110,z+88);cam.lookAt(2355,heightAt(2355,2875),2875);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   picture=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  }
  const trees=P.trees.map(({x,z,h,r})=>[x,z,h,r]),badTrees=trees.filter(([x,z])=>!P.treeSafe(x,z)).length;
  return {stand,goals,open,rays,lineRays,painted,fieldHeight,size:P.pitchSize,trees:trees.length,badTrees,measure,normals,shots,miss,buried,overlap,min,max,ground,stops,axisGood,landing,land:land?.layer,walkers,picture};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const q=await p.evaluate(photo=>qaAceras(photo),!!process.env.QA_PHOTO),{picture,...t}=q;
  if(picture)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(picture,'base64'));
  console.log(JSON.stringify({mobile:m,t,errors}));
  assert.deepEqual(t.goals.sides,['0:0','0:1','1:0','1:1']);
  assert.ok(t.goals.count===4&&t.goals.feet===8&&t.goals.rear===8&&t.goals.safe===8&&t.goals.correct===4&&t.goals.bars===44&&t.goals.net>300);
  assert.ok(t.stand.supports>=12&&t.stand.supportsSafe===t.stand.supports&&t.stand.rays===t.stand.correct&&t.stand.rays===t.stand.noPitch&&t.stand.min>2.8);
  assert.ok(t.open===t.rays&&t.painted===t.lineRays&&t.lineRays>80);
  assert.ok(t.size.length===2&&t.size.every(f=>f.W>95&&f.W<110&&f.H>55&&f.H<70)&&t.measure.cesped>11000&&t.measure.lineas>90);
  assert.ok(t.normals&&t.trees>=10&&t.badTrees===0&&t.measure.estacionamiento>100&&t.measure.verde>50&&t.measure.acceso>20&&t.measure.aceras>40&&t.shots>100&&t.miss===0&&t.buried===0&&t.overlap===0);
  assert.ok(t.axisGood>65&&t.axisGood/t.stops>.89&&t.land==='ground'&&t.walkers===2);assert.deepEqual(errors,[]);
 }finally{await b.close();fs.rmSync(tmp,{force:true,recursive:true});}
})().catch(err=>{console.error(err);process.exit(1);});
