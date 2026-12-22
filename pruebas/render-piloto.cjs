/**
 * Compara coste geométrico y peso offline en la misma cámara, sin pretender
 * medir FPS de un dispositivo físico. Ejecutar contra base y candidata.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium, devices } = require('playwright');

const scenes = process.env.QA_SCENES ? JSON.parse(process.env.QA_SCENES) : [
  ['PI-02 · pasaje', [-211, -113.9, 3.8, -187, -108, 74]],
  ['PI-02 · altura humana', [-211, -113.9, 1.67, -187, -108, 71]],
  ['PI-02 · aérea', [-216, -202, 63, -182, -108, 61]],
];


(async () => {
  const file=path.resolve(process.argv[2]||'Rivas_Sector01_v36_Movil.html');
  const bytes=fs.statSync(file).size;
  const patched=file.replace(/\.html$/,'')+'.qa-'+process.pid+'.html';
  const base=fs.readFileSync(file,'utf8');
  assert.match(base,/window\.rivasStatus\s*=/);
  fs.writeFileSync(patched,base.replace('requestAnimationFrame(frame);','/* render manual */')
    .replace(/window\.rivasStatus\s*=/,`
      window.qaRenderBudget=([x,z,elev,tx,tz,fov])=>{
        lighting(1); scene.fog.density=.00076;
        const eye=heightAt(x,z),g=heightAt(tx,tz);
        cam.fov=fov; cam.updateProjectionMatrix(); cam.position.set(x,eye+elev,z);
        cam.lookAt(tx,g,tz); sky.position.copy(cam.position);
        sun.target.position.set(tx,g,tz); sun.position.set(tx-250,g+320,tz-180);
        sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); renderer.shadowMap.needsUpdate=true;
        renderer.render(scene,cam);
        const {calls,triangles}=renderer.info.render;
        const {programs}=renderer.info;
        return {calls,triangles,programs:programs.length,width:renderer.domElement.width,height:renderer.domElement.height};
      };
      window.rivasStatus=`));
  let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,
      args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process']});
    const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1});
    const failures=[];
    p.on('pageerror',e=>failures.push(String(e)));
    p.on('console',m=>{ if(m.type()==='error') failures.push(m.text()); });
    p.on('request',req=>{ if(/^https?:/.test(req.url())) failures.push(req.url()); });
    await p.goto(pathToFileURL(patched).href,{timeout:85000,waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>typeof qaRenderBudget==='function',undefined,{timeout:85000});
    const measurements={};
    for (const [label,cam] of scenes) {
      const m=await p.evaluate(cam=>qaRenderBudget(cam),cam);
      assert(m.calls>0&&m.triangles>0);
      measurements[label]=m;
    }
    assert.deepEqual(failures,[]);
    const margin=5*1024*1024-bytes;
    console.log(JSON.stringify({name:path.basename(file),bytes,margin,measurements,failures},null,2));
    assert(margin>=0,'HTML móvil supera 5 MiB');
  } finally {if(browser)await browser.close();fs.unlinkSync(patched);}
})().catch(err=>{console.error(err);process.exitCode=1;});
