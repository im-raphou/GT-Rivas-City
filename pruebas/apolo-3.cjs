const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_APOLO_'+Date.now()+'.html');
 const file=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,file.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaApolo=()=>{
  const a=apoloResidential,q=a.footprint,block=blocks.find(b=>b.kind==='apoloResidential');
  const probes=[.12,.33,.60,.83].map(s=>[4,6,8,10,12].some(d=>{
   const p=localPt(a.view,a.view.L*s,d);return navigation(p[0],p[1],'ground',heightAt(...p),.32)?.layer==='ground';
  }));
  active=true;setGod(false);const previous=cam.position.toArray();
  const apoloRoute=visitFacade('apolo3')===true&&!!destination&&cam.position.toArray().every((n,i)=>n===previous[i]);
  setGod(true);const venusVisit=visitFacade('venus3')===true&&facility==='venus3'&&clear(cam.position.x,cam.position.z);
  const apoloVisit=visitFacade('apolo3')===true&&facility==='apolo3'&&clear(cam.position.x,cam.position.z);
  return {collider:block.q===q,tops:a.tops.length,inside:a.tops.every(r=>r.every(([x,z])=>fundInside(x,z,q))),windowLayout:a.modelOpenings,probes,apoloRoute,venusVisit,apoloVisit};
 };
 window.qaApoloView=()=>{
  const e=apoloResidential.view, u=e.L*.51;
  const [x,z]=localPt(e,u,7.0), [tx,tz]=localPt(e,u);
  lighting(1);document.body.classList.add('cinema');cam.fov=66;cam.updateProjectionMatrix();
  cam.position.set(x,heightAt(x,z)+3.6,z);cam.lookAt(tx,heightAt(tx,tz)+4.9,tz);
  sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:opts}),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaApolo==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaApolo());console.log(JSON.stringify({v,errors}));
  A.ok(v.collider&&v.tops===2&&v.inside&&v.probes.every(Boolean));
  A.ok(v.apoloRoute&&v.venusVisit&&v.apoloVisit);
  if(process.env.APOLO_JPG)fs.writeFileSync(process.env.APOLO_JPG,Buffer.from(await p.evaluate(()=>qaApoloView()),'base64'));
  A.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
