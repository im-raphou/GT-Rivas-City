const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.resolve('QA_REGENTA_'+Date.now()+'.html');
 const file=fs.readFileSync(process.env.QA_GAME||'Rivas_Sector01_v36.html','utf8');
 fs.writeFileSync(n,file.replace('requestAnimationFrame(frame);','/* manual QA render */').replace(/window\.rivasStatus\s*=/,`
 window.qaRegenta=()=>{
 const family=expansionBuildings.regentaFamily;
 const checks=family.accepted.map(({id})=>{
  const [q,h]=EXPANSION.b.find(row=>row[3]===id);
  return {id,height:h,base:datumOf(q).cy,colliders:blocks.filter(b=>b.q===q).length};
 });
 lighting(1); cam.position.set(-585,heightAt(-585,-722)+28,-722);cam.lookAt(-648,heightAt(-648,-746),-746);
 renderer.render(scene,cam);
 const west=expansionBuildings.westRegentaFamily;
  const ids=['101623432',...west.accepted.map(x=>x.id)];
  const mapped=ids.map(id=>{
    const [q,h]=EXPANSION.b.find(row=>row[3]===id);
    return {id,height:h,corners:q.length,base:datumOf(q).cy,colliders:blocks.filter(b=>b.q===q).length};
  });
  return {family,checks,west,mapped};
 };
 window.rivasStatus=`));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:opts}),p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:85000,waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof qaRegenta==='function',undefined,{timeout:85000});
  const v=await p.evaluate(()=>qaRegenta()); console.log(JSON.stringify({v,errors}));
  A.deepEqual(v.family.accepted.map(x=>x.id).sort(),['594718511','594718512','594718514']);
  A.deepEqual(v.family.excluded.map(x=>x.id).sort(),['594718513','594718515']);
  A.ok(v.checks.every(c=>c.height===12.9&&c.colliders===1));
  A.equal(new Set(v.checks.map(x=>x.base)).size,3);
  A.deepEqual(v.west.accepted.map(x=>x.id).sort(),['594718519','594718521']);
  A.deepEqual(v.west.excluded.map(x=>x.id).sort(),['594718516','594718518','594718520']);
  A.ok(v.mapped.every(x=>x.colliders===1));
  A.ok(v.mapped.slice(1).every(x=>x.corners===7&&x.height===12.9));
  A.notEqual(v.mapped[1].base,v.mapped[2].base);
  A.deepEqual(errors,[]);
 }finally{await b.close();fs.unlinkSync(n);}
})().catch(err=>{console.error(err);process.exit(1);});
