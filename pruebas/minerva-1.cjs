const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_MINERVA_1_'+Date.now()+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaMinerva=()=>{
  const q=D.b.find(b=>b[3]==='669085034')?.[0],block=blocks.find(b=>b.kind==='minerva1');
  const shells=[],heights=[];
  scene.traverse(m=>{if(m.name.startsWith('Minerva 1 · '))shells.push(m.name);if(m.name==='Minerva 1 · remate escalonado')heights.push(m.geometry.getAttribute('position').getY(0));});
  const total=q.reduce((n,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return n+x*b-z*a;},0),dir=Math.sign(total)||1;
  const [a,b]=[q[2],q[3]],length=projected(a,b),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
  const allInside=scene.children.filter(m=>m.name==='Minerva 1 · cubierta plana'||m.name==='Minerva 1 · remate escalonado').every(m=>{
   const p=m.geometry.getAttribute('position');
   for(let i=0;i<p.count;i++)if(!inside(p.getX(i),p.getZ(i),q))return false;
   return true;
  });
  const walk=[];
  for(const t of [.20,.45,.68,.83]){
   const x=a[0]+dx*length*t+dz*dir*10,z=a[1]+dz*length*t-dx*dir*10;
   walk.push(navigation(x,z,'ground',heightAt(x,z),.32,[x+dx*.13,z+dz*.13])?.layer??null);
  }
  return {shells,heights,allInside,sameCollider:block.q===q,walk,documented:minervaResidence.photoVisible};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];const network=[];p.on('pageerror', e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))network.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaMinerva==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaMinerva());console.log(JSON.stringify(v));
  A.equal(v.sameCollider,true);A.equal(v.allInside,true);A.equal(v.heights.length,2);
  A.ok(v.walk.every(v=>v==='ground'));A.deepEqual(v.documented,{nearUpperOpenings:2,farClearUpperOpenings:3,farPartialUpperOpenings:1,knownDoorCount:1});
  A.deepEqual(errors,[]);A.deepEqual(network,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
