const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_ISLA_'+process.pid+'.html');
 const source=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,source.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaIsland=()=>{
  scene.updateMatrixWorld(true);
  const ramp=scene.getObjectByName('Rivas Centro · rampas');
  const top=scene.getObjectByName('Fundición · coronación del bordillo');
  const bed=scene.getObjectByName('Fundición · tierra de la isla');
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
  const get=(x,z,m)=>{
   ray.set(new T.Vector3(x,heightAt(x,z)+3,z),down);
   const v=ray.intersectObject(m,false)[0];return v?v.point.y-heightAt(x,z):null;
  };
  const C=fundicionIsland.center,[R,S]=fundicionIsland.radius;
  const checks=Array.from({length:56},(_,i)=>{
   const a=(i+.5)*Math.PI*2/56,c=Math.cos(a),s=Math.sin(a);
   const at=f=>[C[0]+c*R*f,C[1]+s*S*f];
   return {curb:get(...at(.99),top),road:get(...at(1.05),top),rampOverSoil:get(...at(.75),ramp)};
  });
  const point=parkingBase.sample(parkingBase.total-8.5);
  const E=parking.sample(parking.total),H=(f,v)=>[E.x+E.dx*f-E.dz*v,E.z+E.dz*f+E.dx*v];
  const attempt=(a,b,v,layer)=>{
   const p=H(a,v),q=H(b,v),y=layer==='parking'?parking.floor(parking.total-.3):heightAt(...p)+curbGrid.rise(...p);
   return navigation(q[0],q[1],layer,y,.69,p)?.layer??null;
  };
  const sharedStreet=[-5,0,5].map(a=>get(...H(a,0),ramp));
  const gate={entry:attempt(.85,-.68,-1.45,'ground'),entryCounterflow:attempt(.85,-.68,1.45,'ground'),exit:attempt(-.82,.76,1.45,'parking'),exitCounterflow:attempt(-.82,.76,-1.45,'parking')};
  return {checks,gate,sharedStreet,mouth:parking.width(parking.total),soil:get(...C,bed),ramp:get(point.x,point.z,ramp)};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage();
 const errors=[];const bad=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',req=>{if(req.url().startsWith('http'))bad.push(req.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaIsland==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaIsland());
  A.ok(v.mouth>=6.2&&v.mouth<=6.45);
  A.equal(v.gate.entry,'parking');A.notEqual(v.gate.entryCounterflow,'parking');
  A.equal(v.gate.exit,'ground');A.notEqual(v.gate.exitCounterflow,'ground');
  A.ok(v.sharedStreet.every(x=>x===null));
  A.ok(v.soil>.08&&v.soil<.14);A.notEqual(v.ramp,null);
  for(const row of v.checks){A.ok(row.curb>.075&&row.curb<.165,JSON.stringify(row));A.equal(row.road,null);A.equal(row.rampOverSoil,null);}
  A.deepEqual(errors,[]);A.deepEqual(bad,[]);
  console.log(JSON.stringify({gate:v.gate,width:v.mouth,curbSamples:v.checks.length,curbRange:[Math.min(...v.checks.map(q=>q.curb)),Math.max(...v.checks.map(q=>q.curb))],bedAtCenter:v.soil,curbOverRoad:0,rampOverSoil:0,errors,bad}));
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1)});
