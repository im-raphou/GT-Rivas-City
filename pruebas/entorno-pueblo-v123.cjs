const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const n=path.resolve('QA_ACERA_'+process.pid+'.html'),m=!!process.env.QA_MOBILE;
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
  let picture;
  if(photo){
   const x=2342,z=3026,y=heightAt(x,z);
   cam.position.set(x+18,y+28.4,z+13);cam.lookAt(2313, heightAt(2313,2994)+1.2,2994);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   picture=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  }
  const trees=P.trees.map(({x,z,h,r})=>[x,z,h,r]),badTrees=trees.filter(([x,z])=>!P.treeSafe(x,z)).length;
  return {trees:trees.length,badTrees,measure,normals,shots,miss,buried,overlap,min,max,ground,stops,axisGood,landing,land:land?.layer,walkers,picture};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const q=await p.evaluate(photo=>qaAceras(photo),!!process.env.QA_PHOTO),{picture,...t}=q;
  if(picture)fs.writeFileSync(process.env.QA_PHOTO,Buffer.from(picture,'base64'));
  console.log(JSON.stringify({mobile:m,t,errors}));
  assert.ok(t.normals&&t.trees>=10&&t.badTrees===0&&t.measure.estacionamiento>100&&t.measure.verde>50&&t.measure.acceso>20&&t.measure.aceras>40&&t.shots>100&&t.miss===0&&t.buried===0&&t.overlap===0);
  assert.ok(t.axisGood>65&&t.axisGood/t.stops>.89&&t.land==='ground'&&t.walkers===2);assert.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
