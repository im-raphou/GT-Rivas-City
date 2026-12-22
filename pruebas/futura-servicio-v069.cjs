const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_FUTURA_'+process.pid+'.html');
 const file=process.env.QA_GAME||'Rivas_Sector01_v36.html';
 const src=fs.readFileSync(file,'utf8').replace('requestAnimationFrame(frame);','/* manual QA */');
 fs.writeFileSync(n,src.replace(/window\.rivasStatus\s*=/,`
 window.qaRails=()=>{
  const ends=metroSurface.data.map((d,i)=>[d.openNorth[0],d.openNorth.at(-1),d.openSouth[0],d.openSouth.at(-1)].map(p=>metroSurface.sampleAt(i,...p).arcM));
  const tests=[['Urbanizaciones',0,.12],['Oeste',0,.5],['Futura → Urba',0,.94],['Futura → Pueblo',1,.065],['Este',1,.5],['Pueblo',1,.88]].map(([name,s,f])=>({name,arcs:ends.map(r=>mixR(r[s*2],r[s*2+1],f)),hits:[]}));
  const diffs=prev=>metroSurface.stat().trains.map((x,i)=>x.arcM-prev[i]);
  const start=metroSurface.stat().trains.map(x=>x.arcM);let clock=row;
  for(let i=0;i<5;i++)frame(clock+=75);
  const increments=diffs(start);
  const m=mapLarge;mapLarge=true;const pre=metroSurface.stat().trains.map(x=>x.arcM);frame(clock+75);mapLarge=m;
  const paused=diffs(pre).every(x=>x===0);
  let stop=0,invalid=0,wrapped=0,hidden=0,runSpeeds=0,last=null;const dt=.075;
  for(let j=0;j<12500;j++){
   metroSurface.update(dt);
   const curr=metroSurface.stat().trains;
   curr.forEach((v,i)=>{
    const old=last?.[i];
    const dir=v.direction||(i%2===0?1:-1),t=i%2;
    if(v.dwellSeconds>0){stop++; if(v.speedMS>.03||Math.abs(v.arcM-v.stopArcM)>.004||v.visible!==3)invalid++;}
    runSpeeds=Math.max(runSpeeds,v.speedMS);
    if(v.arcM>ends[t][1]+50&&v.arcM<ends[t][2]-50&&v.visible===0)hidden++;
    if(old&&Math.abs(v.arcM-old.arcM)>5){wrapped++;if(v.visible||old.visible)invalid++;}
    if(!old||Math.abs(v.arcM-old.arcM)>5||v.visible!==3)return;
    for(const z of tests){
     const u=z.arcs[t];
     if((old.arcM<u&&v.arcM>=u)||(old.arcM>u&&v.arcM<=u))z.hits.push({at:j*dt,dir});
    }
   });
   last=curr;
  }
  return {increments,paused,stop,invalid,wrapped,hidden,runSpeeds,ends,trains:last.length,
   tests:tests.map(z=>({...z,first:z.hits[0]?.at||0,maxGap:Math.max(0,...z.hits.slice(1).map((v,i)=>v.at-z.hits[i].at)),
     byDirection:[1,-1].map(dir=>{const hits=z.hits.filter(v=>v.dir===dir);return {count:hits.length,maxGap:Math.max(0,...hits.slice(1).map((v,i)=>v.at-hits[i].at))};})}))};
 };
 window.qaRailImage=(side)=>{
  const i=side==='norte'?1:0, d=metroSurface.data[i],q=side==='norte'?d.openNorth.at(-3):d.openSouth[2],
   rail=metroSurface.sampleAt(i,...q);
  for(let j=0;j<3000;j++){
   const k=metroSurface.stat().trains.some((v,n)=>n%2===i&&v.visible===3&&Math.abs(v.arcM-rail.arcM)<14);
   if(k){
    const y=rail.y+23;
    cam.position.set(rail.x+rail.nx*27-rail.dx*16,y,rail.z+rail.nz*27-rail.dz*16);
    cam.lookAt(rail.x,rail.y+1,rail.z);lighting(1);sky.position.copy(cam.position);renderer.render(scene,cam);
    return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
   }
   metroSurface.update(.075);
  }
  return null;
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(process.env.QA_MOBILE?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1100,height:690}});
 const errors=[];const network=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 try {
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.locator('#enter').click({timeout:65000});
  if(!process.env.QA_MOBILE){if(!await p.locator('#futura').isVisible())await p.locator('#moreControls').click();await p.locator('#futura').click();}
  const out=await p.evaluate(()=>qaRails());
  console.log(JSON.stringify(out,null,2));
  A.equal(errors.length,0);A.equal(network.length,0);A.ok(out.increments.some(x=>Math.abs(x)>1));A.ok(out.paused);
  A.ok(out.stop>60&&out.wrapped>0&&out.hidden>0); A.equal(out.invalid,0);
  if(!process.env.QA_BASELINE){A.equal(out.trains,6);A.ok(out.tests.every(z=>z.byDirection.every(x=>x.count>=7&&x.maxGap<105)));A.ok(out.tests.every(z=>z.maxGap<105));}
  if(process.env.QA_IMAGES)for(const side of ['norte','sur']){
   const jpg=await p.evaluate(side=>qaRailImage(side),side);if(jpg)fs.writeFileSync('../Futura069_'+side+'.jpg',Buffer.from(jpg,'base64'));
  }
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
