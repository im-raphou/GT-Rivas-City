const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');const {pathToFileURL}=require('url');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rivas-covibar137-'));
 const m=!!process.env.QA_MOBILE,n=path.join(tmp,'game.html');
 const h=fs.readFileSync(process.env.QA_GAME||(m?'Rivas_Sector01_v36_Movil.html':'Rivas_Sector01_v36.html'),'utf8');
 fs.writeFileSync(n,require("./instrumentar-html.cjs")(h,src=>src.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,`
 window.qaViales=()=>{
  scene.updateMatrixWorld(true);
  const road=scene.children.filter(g=>g.name.startsWith('DRIVABLE ')&&!g.name.endsWith('paint'));
  const ground=scene.children.filter(g=>g.name.endsWith(' TERRAIN'));
  for(const ob of [...road,...ground])ob.geometry.computeBoundingBox();
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
  const valid=(m,x,z)=>{const a=m.geometry.boundingBox;return x>=a.min.x-.01&&x<=a.max.x+.01&&z>=a.min.z-.01&&z<=a.max.z+.01;};
  const get=(mesh,x,z)=>ray.intersectObjects(mesh.filter(m=>valid(m,x,z)),false)[0]?.point?.y;
  const report={};
  for(const [q,w,c,name] of D.r){
   if(!['residential','tertiary','secondary','unclassified','primary','service','living_street'].includes(c))continue;
   const tr=report[name||'sin nombre']??={checked:0,buried:0,noRoad:0,noGround:0,clear:0,maxBurial:0,min:Infinity,bad:[],blocked:[]};
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i],L=projected(a,b);
    for(let j=.5;j<L;j+=1.2){
     const x=mixR(a[0],b[0],j/L),z=mixR(a[1],b[1],j/L);
     if(x< -662||x> -481||z< -994||z> -561)continue;
     // Rings have a separate roundabout mesh. Exclude only the mapped ring.
     if(cityRoundabouts.network.some(r=>projected([r.x,r.z],[x,z])<r.centreline+5))continue;
     for(const edge of [0,(w*.5-.25),-(w*.5-.25)]){
      const X=x+edge*(b[1]-a[1])/L,Z=z-edge*(b[0]-a[0])/L;
      if(X< -662||X> -481||Z< -994||Z> -561)continue;
      ray.set(origin.set(X,heightAt(X,Z)+15,Z),down);
      const roadY=get(road,X,Z),terrainY=get(ground,X,Z);
      tr.checked++;if(clear(X,Z,true))tr.clear++;else tr.blocked.push([X,Z,edge]);
      if(roadY==null){tr.noRoad++;if(tr.bad.length<30)tr.bad.push([X,Z,'no road']);continue;}
      if(terrainY==null){tr.noGround++;continue;}
      const d=roadY-terrainY;tr.min=Math.min(tr.min,d);
      if(d<.003){tr.buried++;tr.maxBurial=Math.max(tr.maxBurial,-d);if(tr.bad.length<30)tr.bad.push([X,Z,d]);}
     }
    }
   }
  }
  for(const k of Object.keys(report))if(!report[k].checked)delete report[k];
  return {report,triangles:urbanRoads.triangles,draped:urbanRoads.drapedTriangles};
 };

 window.rivasStatus=`)));
 const opts=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:opts}),p=await b.newPage(m?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}});
 const errors=[],network=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url());});
 try{
  await p.goto(pathToFileURL(n).href,{timeout:130000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});
  const roads=await p.evaluate(()=>qaViales());if(process.env.QA_BASELINE){console.log(JSON.stringify({roads,errors,network}));return;}
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log(JSON.stringify({roads,errors,network}));for(const r of Object.values(roads.report)){assert.equal(r.buried,0);assert.equal(r.noGround,0);assert.equal(r.noRoad,0);assert.equal(r.clear,r.checked-r.blocked.length);}
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exit(1);});
