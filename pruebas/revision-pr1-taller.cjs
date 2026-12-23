const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'pr1-taller-')),'game.html');
 let src=fs.readFileSync('Rivas_Sector01_v36.html','utf8');
 // Isolated UI test fixture: position the car in the existing valid workshop bay.
 src=src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaWorkshop=()=>{riding([garage.point.x,garage.point.z],0);roadLayer='parking';carPos.y=garage.point.y;clearMotion();return {near:garage.near(),speed:carSpeed};};
 window.rivasStatus=`);
 fs.writeFileSync(n,src);const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
 try{
  const p=await b.newPage({viewport:{width:1024,height:768}});const errors=[],network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:130000});assert.equal((await p.evaluate(()=>qaWorkshop())).near,true);
  await p.keyboard.press('Escape');await p.getByRole('tab',{name:'Coche y cámara',exact:true}).click();
  await p.locator('#garage').click();assert.equal(await p.locator('#garagePanel').isVisible(),true);assert.equal(await p.locator('#deskMenu').isVisible(),false);
  await p.keyboard.press('Escape');assert.equal(await p.locator('#garagePanel').isVisible(),false);assert.equal(await p.locator('#deskMenu').isVisible(),false);
  await p.keyboard.press('Escape');assert.equal(await p.locator('#deskMenu').isVisible(),true);
  await p.keyboard.press('Escape');await p.keyboard.press('KeyP');assert.equal((await p.evaluate(()=>rivasStatus())).photoMode,true);
  await p.keyboard.press('Escape');assert.equal((await p.evaluate(()=>rivasStatus())).photoMode,false);assert.equal(await p.locator('#deskMenu').isVisible(),false);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log(JSON.stringify({workshop:'opened via desk menu, escaped without reopening menu',photo:'escape priority passes',errors,network}));
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
