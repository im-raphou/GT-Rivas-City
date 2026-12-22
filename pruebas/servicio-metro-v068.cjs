const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_METRO_'+process.pid+'.html');
 const src=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8').replace('requestAnimationFrame(frame);','/* QA fixed frames */');
 fs.writeFileSync(n,src.replace(/window\.rivasStatus\s*=/,`
 window.qaService=()=>{
  const stations=[
   ['Urbanizaciones',-29,-1300],
   ['Futura (boca norte)',1915,1507],
   ['Pueblo',2288.10,2997.07],
  ];
  const zones=stations.map(([name,x,z])=>({name,arcs:[0,1].map(i=>metroSurface.sampleAt(i,x,z).arcM),passes:[[],[]]}));
  const stop=[0,0], old=[null,null];
  for(let n=0;n<8600;n++){
   metroSurface.update(.075);
   const t=metroSurface.stat().trains;
   t.forEach((f,i)=>{
    if(f.dwellSeconds>0)stop[i]++;
    for(const z of zones){
     const u=z.arcs[i];
     if(old[i]!==null&&Math.abs(old[i]-f.arcM)<2&&f.visible>0&&((old[i]<u&&f.arcM>=u)||(old[i]>u&&f.arcM<=u)))z.passes[i].push(n*.075);
    }
    old[i]=f.arcM;
   });
  }
  return {zones,stop};
 };
 window.qaPuebloOnScreen=()=>{
  const p=puebloMetroSite.platformPoint(0,-12,.7),b=puebloMetroSite.platformPoint(0,20,.4),y=metroSurface.sampleAt(0,...p).y;
  let frames=0;
  while(!metroSurface.stat().trains[0].dwellSeconds&&frames++<9000)metroSurface.update(.075);
  if(!metroSurface.stat().trains[0].dwellSeconds)throw Error('No train stopped');
  cam.position.set(p[0],y+2.72,p[1]);cam.lookAt(b[0],y+2.72,b[1]);
  sky.position.copy(cam.position);renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/jpeg',.90).split(',')[1];
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage({viewport:{width:1120,height:690}});
 const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const train=()=>p.evaluate(()=>rivasStatus().metroSurface.trains.map(x=>x.arcM));
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.locator('#enter').click({timeout:65000});
  if(!await p.locator('#metroPueblo').isVisible())await p.locator('#moreControls').click();
  await p.locator('#metroPueblo').click();
  const a=await train();
  await p.evaluate(()=>{for(let i=0;i<32;i++)frame(performance.now()+i*16.667);}); A.ok((await train()).some((x,i)=>Math.abs(x-a[i])>1));
  const result=await p.evaluate(()=>qaService());
  if(process.env.QA_IMAGE){const out=await p.evaluate(()=>qaPuebloOnScreen());fs.writeFileSync(process.env.QA_IMAGE,Buffer.from(out,'base64'));}
  A.equal(errors.length,0);A.ok(result.stop.every(n=>n>100));
  A.ok(result.zones.filter(x=>x.name!=='Futura (boca norte)').every(z=>z.passes.every(x=>x.length>0)));
  console.log(JSON.stringify(result,null,2));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
