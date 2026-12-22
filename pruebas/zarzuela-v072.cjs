const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaNaranjo=()=>{
  scene.updateMatrixWorld(true);
  const terrain=scene.children.filter(o=>o.name==='CORE TERRAIN'||o.name==='EXPANDED TERRAIN').map(o=>{o.geometry.computeBoundingBox();return o;});
  const ray=new T.Raycaster(), dir=new T.Vector3(0,-1,0),at=new T.Vector3();
  const pavements=zarzuelaGround.stats.map(({name,area,length,centres,walk})=>{
   let hit=0,foot=0,blocked=0,overlap=0,buried=0;
   const sample=centres.filter((p,i)=>i%Math.max(1,Math.ceil(centres.length/110))===0);
   for(const [x,z] of sample){
    overlap+=+!zarzuelaGround.allowed([x,z]);ray.set(at.set(x,heightAt(x,z)+3,z),dir);
    const paving=ray.intersectObject(zarzuelaGround.mesh,false)[0];
    const tiles=terrain.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;});
    const ground=ray.intersectObjects(tiles,false)[0];hit+=+!!paving;
    buried+=+(!!paving&&!!ground&&ground.distance<paving.distance);
   }
   for(const [a,b] of walk){
    const y=heightAt(...a),[x,z]=fundMix(a,b,.5);
    if(navigation(x,z,'ground',y,.32,a))foot++;else blocked++;
   }
   return {name,area,length,tested:sample.length,hit,overlap,buried,foot,blocked};
  });
  const gardens=zarzuelaGround.gardenStats.map(({name,area,centres,mesh})=>{
   const samples=centres.filter((p,i)=>i%Math.max(1,Math.ceil(centres.length/80))===0);
   let hit=0,buried=0,overlap=0;
   for(const [x,z] of samples){
    overlap+=+!zarzuelaGround.gardenAllowed([x,z]);ray.set(at.set(x,heightAt(x,z)+3,z),dir);
    const surface=ray.intersectObject(mesh,false)[0];
    const tiles=terrain.filter(o=>{const b=o.geometry.boundingBox;return x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z;});
    const ground=ray.intersectObjects(tiles,false)[0];hit+=+!!surface;
    buried+=+(!!surface&&!!ground&&ground.distance<surface.distance);
   }
   return {name,area,samples:samples.length,hit,buried,overlap};
  });
  const houses=[...zarzuelaHouses.ids].map(([id,{which,levels,rise,visible,shared,triangles,upperTriangles}])=>({id,which,levels,rise,visible,shared,triangles,upperTriangles}));
  return {pavements,gardens,houses,trees:zarzuelaGround.trees.length,treesEast:zarzuelaGround.treesEast.length};
 };
 window.qaAerialShot=([x,z,elev,tx,tz,field])=>{
  active=false;drivingCar=false;aerial=true;document.body.classList.add('cinema');lighting(1);scene.fog.density=.00076;
  const base=heightAt(x,z),g=heightAt(tx,tz);
  cam.fov=field;cam.updateProjectionMatrix();cam.position.set(x,base+elev,z);cam.lookAt(tx,g,tz);
  sun.target.position.set(tx,g,tz);sun.position.set(tx-250,g+320,tz-180);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...require('playwright').devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e))||console.error(e));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaAerialShot==='function',undefined,{timeout:85000});
  const result=await p.evaluate(()=>qaNaranjo());
  console.log(JSON.stringify(result));
  if(result.houses.length!==35||result.houses.filter(h=>h.upperTriangles>0).length!==14||result.houses.some(h=>!h.triangles||!h.visible||!h.shared)||result.trees<12||result.treesEast<8||result.pavements.length!==13||result.gardens.length!==6||result.gardens.some(g=>!g.area||g.hit!==g.samples||g.buried||g.overlap)||result.pavements.some(r=>r.area<=0||r.hit!==r.tested||r.overlap||r.buried||r.blocked))throw Error('Zarzuela did not pass the runtime checks');
  const views=process.env.QA_VIEWS?JSON.parse(process.env.QA_VIEWS):[
   ['Zarzuela072_Aerea.jpg',[630,-990,116,573,-1146,58]],
   ['Zarzuela072_Paseo.jpg',[587,-1137,10,555,-1110,58]]
 ];
 for(const [name,view] of views){
   const image=await p.evaluate(v=>qaAerialShot(v),view);
   fs.writeFileSync('../'+name,Buffer.from(image,'base64'));
  }
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
