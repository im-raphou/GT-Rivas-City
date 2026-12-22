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
  let picture;
  if(capture){
   const goal=localPt(e,4.30,0);
   cam.position.set(visit[0],heightAt(...visit)+1.85,visit[1]);
   cam.lookAt(goal[0],heightAt(...near)+1.7,goal[1]);sky.position.copy(cam.position);
   renderer.render(scene,cam);
   picture=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
  }
  return {tests,miss,buried,overlap,min,max,nav,area,arrival,fac,visit,picture};
 };
 window.rivasStatus =`));
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
  const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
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
  assert.deepEqual(errors,[]);
 }finally{if(b)await b.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
