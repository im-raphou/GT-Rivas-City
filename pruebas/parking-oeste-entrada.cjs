const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_AEREAS_'+Date.now()+'_'+Math.random().toString(36).slice(2)+'.html');
 const source=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaWest=()=>{
   const q=parking.sample(0);
   let last=[q.x-q.dx*.65,q.z-q.dz*.65], layer='ground', y=heightAt(...last),events=[],fail=[],jump=0,blocking=0;
   for(let j=-5;j<=165;j++){
    const s=j*.1, p=s<0?{x:q.x+q.dx*s,z:q.z+q.dz*s,dx:q.dx,dz:q.dz}:parking.sample(s);
    const nav=navigation(p.x,p.z,layer,y,.69,last);
    if(!nav){fail.push(s);continue;}
    if(nav.layer!==layer)events.push({s,layer:nav.layer});
    jump=Math.max(jump,Math.abs(nav.y-y));
    if(footprintDepth(p.x,p.z,forwardYaw(p.dx,p.dz),nav)>.03)blocking++;
    layer=nav.layer;y=nav.y;last=[p.x,p.z];
   }
   return {samples:171,events,fail,blocking,jump,final:layer};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage({viewport:{width:1440,height:940}});
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaWest==='function',undefined,{timeout:85000});
  const result=await p.evaluate(()=>qaWest());
  console.log(JSON.stringify(result));
  if(result.fail.length||result.blocking||result.final!=='parking'||result.events.length!==1||result.jump>.35)throw Error('West approach is interrupted');
  if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
