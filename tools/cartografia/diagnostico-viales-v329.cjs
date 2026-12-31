const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const n=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'rivas-viales329-')),'game.html'),h=fs.readFileSync(process.env.QA_GAME,'utf8'),source=JSON.parse(fs.readFileSync(process.env.QA_POINTS)),mobile=!!process.env.QA_MOBILE;
 const payload=`window.qaRoad329=(source)=>{
  scene.updateMatrixWorld(true);const [lo,top,hi,bottom]=source.region,grid=surveyGrid(8),meshes=[],tri=[];
  const vec=new T.Vector3(),v3=(v,i,m)=>vec.fromBufferAttribute(v,i).applyMatrix4(m.matrixWorld).toArray();
  scene.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.visible||!m.geometry?.attributes?.position)return;
   const g=m.geometry,v=g.attributes.position,j=g.index,total=j?.count??v.count;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(m.matrixWorld);if(b.max.x<lo||b.min.x>hi||b.max.z<top||b.min.z>bottom)return;
   const nm=m.name||'(unnamed)',kind=nm.endsWith(' TERRAIN')?'terrain':nm.startsWith('DRIVABLE ')&&!nm.endsWith('paint')?'road':'other';meshes.push({name:nm,kind,mat:m.material?.color?.getHexString()||''});
   for(let i=0;i<total;i+=3){const p=[j?j.getX(i):i,j?j.getX(i+1):i+1,j?j.getX(i+2):i+2].map(k=>v3(v,k,m)),B=[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[2])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[2]))];if(B[2]<lo||B[0]>hi||B[3]<top||B[1]>bottom)continue;
    const [a,c,d]=p,ux=c[0]-a[0],uz=c[2]-a[2],vx=d[0]-a[0],vz=d[2]-a[2],det=ux*vz-uz*vx;if(Math.abs(det)<1e-8)continue;
    const id=tri.length;tri.push({a,ux,uz,vx,vz,det,y1:c[1]-a[1],y2:d[1]-a[1],B,mesh:meshes.length-1});grid.add(B,id);
   }
  });
  const result=[];for(const p of source.points){let road=-Infinity,terrain=-Infinity,highest=-Infinity,topMesh=null,other=-Infinity,otherMesh=null;const ground=heightAt(p.x,p.z);for(const id of grid.at(p.x,p.z)){
   const t=tri[id],{a,ux,uz,vx,vz,det,B}=t;if(p.x<B[0]-1e-6||p.x>B[2]+1e-6||p.z<B[1]-1e-6||p.z>B[3]+1e-6)continue;
   const x=p.x-a[0],z=p.z-a[2],u=(x*vz-vx*z)/det,v=(ux*z-x*uz)/det;if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue;const y=a[1]+t.y1*u+t.y2*v,info=meshes[t.mesh];
   if(info.kind==='road')road=Math.max(road,y);else if(info.kind==='terrain')terrain=Math.max(terrain,y);else if(Math.abs(y-ground)<.7&&y>other){other=y;otherMesh=info;}
   if(Math.abs(y-ground)<.7&&y>highest){highest=y;topMesh=info;}
  }result.push({...p,road:Number.isFinite(road)?road:null,terrain:Number.isFinite(terrain)?terrain:null,other:Number.isFinite(other)?other:null,otherMesh,topMesh,ground});}
  return {triangles:tri.length,meshes,result};
 };`;
 fs.writeFileSync(n,require('./instrumentar-html.cjs')(h,s=>s.replaceAll('requestAnimationFrame(frame);','/* manual QA */').replace(/window\.rivasStatus\s*=/,payload+'\nwindow.rivasStatus=')));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process','--js-flags=--max-old-space-size=4096']});const p=await b.newPage(mobile?{...devices['iPhone 13'],viewport:{width:844,height:390},screen:{width:844,height:390}}:{viewport:{width:1280,height:840}}),errors=[],network=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try{await p.goto(pathToFileURL(n).href,{timeout:150000,waitUntil:'domcontentloaded'});await p.locator('#enter').click({timeout:110000});const q=await p.evaluate(source=>qaRoad329(source),source);assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log(JSON.stringify({mobile,q,errors,network}));}finally{await b.close();fs.rmSync(path.dirname(n),{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});
