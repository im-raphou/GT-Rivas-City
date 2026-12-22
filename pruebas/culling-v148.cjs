const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-culling148-')),'game.html'),mobile=!!process.env.QA_MOBILE;
 const h=fs.readFileSync(process.env.QA_GAME||(mobile?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require('./instrumentar-html.cjs')(h,src=>{
  if(src.includes('for(const [color,arr] of extras){')&&!src.includes("m.name='FACADE DETAIL '")){
   let at=src.indexOf('for(const [color,arr] of extras){'),end=src.indexOf('m.castShadow=true;m.receiveShadow=true;scene.add(m);',at);
   assert(end>at);src=src.slice(0,end)+"m.name='FACADE DETAIL '+color+' all';"+src.slice(end);
  }
  return src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaProof=async()=>{
  const textHash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(v=>v.toString(16).padStart(2,'0')).join('');
  const attrHash=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.array))).map(v=>v.toString(16).padStart(2,'0')).join('');
  const list={},other=[],stats={},geos=new Map(),tmp=new T.Matrix4();scene.updateMatrixWorld(true);
  for(const [color,arr] of extras)stats[color]={source:arr.length,batches:[],minX:Math.min(...arr.map(r=>r[0])),maxX:Math.max(...arr.map(r=>r[0])),minZ:Math.min(...arr.map(r=>r[2])),maxZ:Math.max(...arr.map(r=>r[2]))};
  function shape(g){if(!geos.has(g))geos.set(g,Promise.all(Object.entries(g.attributes).map(async ([name,a])=>[name,a.count,a.itemSize,await attrHash(a)])).then(async a=>[a,g.index?await attrHash(g.index):null,g.groups]));return geos.get(g);}
  scene.traverse(o=>{
   if(!o.geometry)return;
   if(o.name.startsWith('FACADE DETAIL ')){
    const [, ,color,key]=o.name.split(' '),s=stats[color];if(!s)throw Error(o.name);
    o.boundingSphere||o.computeBoundingSphere();
    const a=o.instanceMatrix.array, rows=list[color]??=[];let err=0;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,tmp);rows.push(Array.from(a.subarray(i*16,i*16+16)).join(','));
     // Verify all eight actual transformed corners fit the culling sphere.
     for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
      const v=new T.Vector3(x,y,z).applyMatrix4(tmp);
      err=Math.max(err,v.distanceTo(o.boundingSphere.center)-o.boundingSphere.radius);
     }
    }
    s.batches.push({key,count:o.count,radius:o.boundingSphere.radius,error:err,cast:o.castShadow,receive:o.receiveShadow,color:o.material.color.getHex(),side:o.material.side,shape:o.geometry.type,frustum:o.frustumCulled});
   }else other.push(Promise.all([shape(o.geometry),o.instanceMatrix?attrHash(o.instanceMatrix):null,o.instanceColor?attrHash(o.instanceColor):null]).then(attrs=>[o.type,o.name,attrs,o.count??null,o.visible,o.castShadow,o.receiveShadow,o.matrixWorld.elements]));
  });
  const matrixHashes={};for(const [color,rows] of Object.entries(list)){rows.sort();matrixHashes[color]=await textHash(rows.join('|'));if(rows.length!==stats[color].source)throw Error('Missing instances '+color);}
  return {stats,matrixHashes,others:await textHash(JSON.stringify(await Promise.all(other))),colliders:await textHash(JSON.stringify(blocks)),atlas:await attrHash({array:atlas.getContext('2d').getImageData(0,0,atlas.width,atlas.height).data}),contact:await attrHash({array:contactData})};
 };
 window.qaRender=(key)=>{
  scene.updateMatrixWorld(true);active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);
  const views={plaza:[-10,-24],partija:[1501.0228,-1832.3944],levante:[2490,1945],aire:[-40,15],lateral:[80,-80]};
  const [x,z]=views[key],y=heightAt(x,z);
  cam.fov=55;cam.updateProjectionMatrix();
  if(key==='aire'){cam.position.set(x-100,y+250,z+95);cam.lookAt(x,y+2,z-9);}
  else if(key==='lateral'){cam.position.set(x+4,y+2.6,z-8);cam.lookAt(x-12,y+4,z+5);}
  else{cam.position.set(x-9,y+7,z+12);cam.lookAt(x,y+2,z-9);}
  sun.target.position.set(x,y,z);sun.position.set(x-135,y+150,z+65);
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true;
  const counts={main:{calls:0,triangles:0,details:0,detailCalls:0},shadow:{calls:0,triangles:0,details:0,detailCalls:0}},entries=[];
  function record(pass,o,g,m,group){
   if(!o.isMesh||!g)return;
   const max=g.index?.count??g.attributes.position?.count??0,start=Math.max(g.drawRange.start,group?.start??0),end=Math.min(max,g.drawRange.start+g.drawRange.count,group?(group.start+group.count):Infinity),tris=Math.max(0,end-start)/3*(o.isInstancedMesh?o.count:1);
   counts[pass].calls++;counts[pass].triangles+=tris;
   if(o.name.startsWith('FACADE DETAIL ')){counts[pass].details+=tris;counts[pass].detailCalls++;}
  }
  scene.traverse(o=>{if(!o.isMesh)return;const main=o.onBeforeRender,shadow=o.onBeforeShadow;entries.push([o,main,shadow]);
   o.onBeforeRender=function(r,sc,c,g,m,group){main?.call(this,r,sc,c,g,m,group);record('main',this,g,m,group);};
   o.onBeforeShadow=function(r,obj,c,sc,g,m,group){shadow?.call(this,r,obj,c,sc,g,m,group);record('shadow',this,g,m,group);};
  });
  renderer.render(scene,cam);const full={...renderer.info.render};
  for(const [o,main,shadow] of entries){o.onBeforeRender=main;o.onBeforeShadow=shadow;}
  // Take the image from the very same render with its shadow pass.
  return {counts:{full,...counts},image:renderer.domElement.toDataURL('image/png').split(',')[1]};
 };
 window.rivasStatus= `);
 }));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:opts}),p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
 try {
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const proof=await p.evaluate(()=>qaProof()),counts={}; 
  for(const s of Object.values(proof.stats))for(const b of s.batches){assert(b.error<.01);assert(b.cast&&b.receive&&b.frustum);}
  for(const key of ['plaza','partija','levante','aire','lateral']){
   const r=await p.evaluate(k=>qaRender(k),key);counts[key]=r.counts;
   if(process.env.QA_PHOTO)fs.writeFileSync(process.env.QA_PHOTO+key+'.png',Buffer.from(r.image,'base64'));
   console.error(key,JSON.stringify(r.counts));
  }
  console.log(JSON.stringify({mobile,proof,counts,errors,network}));assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 }finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
