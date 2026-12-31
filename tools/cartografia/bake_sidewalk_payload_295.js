window.qaSidewalkBake295=async(input)=>{
 const road=scene.children.filter(g=>['DRIVABLE asphalt','DRIVABLE service','DRIVABLE pavers','DRIVABLE concrete','DRIVABLE gravel'].includes(g.name));const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const g=surveyGrid(4),bg=surveyGrid(32);for(const r of input){const b=surveyBounds(r.ring);bg.add([b[0]-1,b[1]-1,b[2]+1,b[3]+1],[b[0]-1,b[1]-1,b[2]+1,b[3]+1]);}const intersects=b=>{let ok=false;bg.eachCell(b,(x,z)=>{if(!ok)ok=bg.atCell(x,z).some(c=>surveyOverlap(b,c));});return ok;};
 for(const m of road){const p=m.geometry.attributes.position,idx=m.geometry.index;for(let i=0;i<(idx?.count??p.count);i+=3){const q=[0,1,2].map(j=>{const k=idx?idx.getX(i+j):i+j;return[p.getX(k),p.getZ(k)];}),b=surveyBounds(q);if(!intersects(b))continue;const d=X(...q);if(Math.abs(d)<1e-8)continue;g.add(b,{q,d});}}
 function at(x,z){const p=[x,z],paved=g.at(x,z).some(t=>{const[a,b,c]=t.q;return[X(a,b,p),X(b,c,p),X(c,a,p)].every(q=>q*Math.sign(t.d)>=-.00002);});return !paved&&!curbGrid.sidewalkBlocked(x,z)&&!curbGrid.carriageway(x,z)&&!plotContains288(x,z)&&urbanPlots.mask(x,z)&&clear(x,z)&&!outsideCut(x,z)&&!noCarStair(x,z,0);}
 const H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.D;
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);let p=poly.at(-1),d=X(a,b,p)*ss;for(const s of poly){const e=X(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 const rise=(x,z)=>curbGrid.heightNearCrossing(x,z);
 const records=[],rejected=[];
 for(const r of input){const ring=r.ring,B=surveyBounds(ring),terrain=surveyTerrain(B),tri=Array.from({length:Math.floor(ring.length/2)-1},(_,j)=>[[j,j+1,ring.length-2-j],[j,ring.length-2-j,ring.length-1-j]]).flat(),top=[],wall=[];let area=0,probes=0,wallProbes=0,bad=null,maxDiff=0,maxRiseError=0,minRise=1,maxRise=0,maxBaseError=0;
  const reject=(why,point)=>{if(!bad)bad={why,point};};
  function ground(p){const a=terrain.query([p[0],p[1],p[0],p[1]]),hits=[];for(const t of a){const [A,B,C]=t.q;if([X(A,B,p),X(B,C,p),X(C,A,p)].every(q=>q*Math.sign(t.D)>=-.000002))hits.push(H(t,p));}if(!hits.length)return null;return Math.max(...hits);}
  function lay(C,t,depth=0){const area0=Math.abs(X(...C))*.5;if(area0<.00015)return;
   // Subdivision keeps elevation of the visible curb and collision profile close.
   const maxSide=Math.max(projected(C[0],C[1]),projected(C[1],C[2]),projected(C[2],C[0]));if(maxSide>2.3&&depth<6){const [a,b,c]=C,p=mix(a,b,.5),q=mix(b,c,.5),w=mix(c,a,.5);for(const v of [[a,p,w],[p,b,q],[w,q,c],[p,q,w]])lay(v,t,depth+1);return;}
   C=C.map(p=>p.map(Math.fround));const A=X(...C)*.5;if(Math.abs(A)<.00015)return;if(A>0)[C[1],C[2]]=[C[2],C[1]];
   const Y=C.map(p=>H(t,p)),R=C.map(p=>rise(...p));
   for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){const x=C[0][0]*a+C[1][0]*b+C[2][0]*c,z=C[0][1]*a+C[1][1]*b+C[2][1]*c,y=Y[0]*a+Y[1]*b+Y[2]*c,rr=R[0]*a+R[1]*b+R[2]*c,actual=rise(x,z),base=ground([x,z]);
    if(!at(x,z)){reject('surface conflict',[x,z]);return;}if(base===null||Math.abs(base-y)>.006){reject('terrain overlap or gap',[x,z]);return;}
    maxDiff=Math.max(maxDiff,Math.abs(y-heightAt(x,z)));maxRiseError=Math.max(maxRiseError,Math.abs(rr-actual));minRise=Math.min(minRise,actual);maxRise=Math.max(maxRise,actual);
    if(Math.abs(y-heightAt(x,z))>.075||Math.abs(rr-actual)>.025){reject('physical and rendered surface mismatch',[x,z]);return;}probes++;
   }
   for(let j=0;j<3;j++)top.push(C[j][0],Y[j]+R[j]+.010,C[j][1]);area+=Math.abs(A);
  }
  for(const idx of tri){const q=idx.map(i=>ring[i]);for(const t of terrain.query(surveyBounds(q))){const C=clip(q,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)lay([C[0],C[i],C[i+1]],t);}}
  if(area<r.area*.99||area>r.area*1.01)reject('terrain coverage '+(area/r.area).toFixed(4),null);
  for(let i=0;i<ring.length;i++){const A=ring[i],B=ring[(i+1)%ring.length],L=projected(A,B),N=Math.ceil(L/.75);for(let j=0;j<N;j++){const a=mix(A,B,j/N),b=mix(A,B,(j+1)/N),m=mix(a,b,.5);if(![a,b,m].every(p=>at(...p))){reject('curb boundary conflict',m);continue;}const y=ground(a),z=ground(b),w=ground(m);if([y,z,w].some(v=>v===null)){reject('curb ground missing',m);continue;}maxBaseError=Math.max(maxBaseError,Math.abs((y+z)*.5-w));if(Math.abs((y+z)*.5-w)>.03){reject('curb drape error',m);continue;}const ya=rise(...a),yb=rise(...b);wall.push(a[0],y+.003,a[1],b[0],z+.003,b[1],b[0],z+yb+.010,b[1],a[0],y+.003,a[1],b[0],z+yb+.010,b[1],a[0],y+ya+.010,a[1]);wallProbes++;}}
  if(bad){rejected.push({id:r.id,i:r.i,street:r.street,bad,area,expected:r.area,probes,wallProbes,maxDiff,maxRiseError,maxBaseError});continue;}
  records.push({...r,top:encode(top),wall:encode(wall),topTriangles:top.length/9,wallTriangles:wall.length/9,areaRendered:area,probes,wallProbes,maxDiff,maxRiseError,minRise,maxRise,maxBaseError});
 }
 return {records,rejected};
};
window.qaSidewalkOld295=async()=>{
 const hash=async(a)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength)))).map(v=>v.toString(16).padStart(2,'0')).join('');const digest=t=>hash(new TextEncoder().encode(t));const geoms=new Map(),nodes=[];
 scene.updateMatrixWorld(true);
 function gkey(g){if(!geoms.has(g))geoms.set(g,Promise.all(Object.entries(g.attributes).map(async([n,a])=>[n,a.count,a.itemSize,a.normalized,await hash(a.array)])).then(async attrs=>[attrs,g.index?await hash(g.index.array):null,g.groups]));return geoms.get(g);}
 scene.traverse(o=>{if(o.geometry&&!o.name.startsWith('Sidewalk295 ·'))nodes.push(Promise.all([gkey(o.geometry),o.instanceMatrix?hash(o.instanceMatrix.array):null,o.instanceColor?hash(o.instanceColor.array):null]).then(attrs=>[o.type,o.name,attrs,o.count??null,o.matrixWorld.toArray(),o.visible]));});
 return {meshhash:await digest(JSON.stringify(await Promise.all(nodes))),geometries:geoms.size,objects:scene.children.filter(o=>!o.name.startsWith('Sidewalk295 ·')).length,colliders:await digest(JSON.stringify(blocks)),relief:await digest(JSON.stringify(RELIEF)),contact:await hash(contactData)};
};
window.qaSidewalkPhoto295=(r)=>{const a=r.q[0],b=r.q.at(-1),m=r.q[Math.floor(r.q.length/2)],x=m[0],z=m[1],y=heightAt(x,z),L=projected(a,b),u=(b[0]-a[0])/(L||1),v=(b[1]-a[1])/(L||1),d=Math.max(16,Math.min(50,r.length*.52));active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x+u*d*.48-v*d,y+d*1.14,z+v*d*.48+u*d);cam.lookAt(x,y,z);scene.fog.density=.00075;sun.target.position.set(x,y,z);sun.position.set(x-110,y+150,z+55);sun.target.updateMatrixWorld();sun.updateMatrixWorld();sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];};
window.qaSidewalkRebake295=async(input)=>{
 if(typeof sidewalk295==='undefined')throw Error('Missing sidewalk295');const saved={rise:curbGrid.rise,sidewalkBlocked:curbGrid.sidewalkBlocked,surfaceBlocked:curbGrid.surfaceBlocked};Object.assign(curbGrid,sidewalk295.original);try{return await window.qaSidewalkBake295(input);}finally{Object.assign(curbGrid,saved);}
};
window.qaSidewalkMesh295=()=>{
 const results=[],errors=[];const bytes=m=>{const p=m.geometry.attributes.position,f=new Uint8Array(p.array.buffer,p.array.byteOffset,p.array.byteLength);let b='';for(let j=0;j<f.length;j+=65536)b+=String.fromCharCode(...f.subarray(j,j+65536));return btoa(b);};
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 for(const [i,r]of sidewalk295Data.entries()){
  const m=sidewalk295.meshes[i],same=bytes(m.top)===r.top&&bytes(m.wall)===r.wall&&m.top.parent===scene&&m.wall.parent===scene;let rays=0,hits=0,physics=0,ground=0,outside=0,outsideGood=0,maxDelta=0,maxHeight=0,minHeight=1;
  for(let j=1;j<r.q.length;j++){const a=r.q[j-1],b=r.q[j],L=projected(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;for(const f of [.25,.5,.75]){
   const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
   for(const w of [-r.width*.32,0,r.width*.32]){const X=x-v*w,Z=z+u*w;if(!sidewalk295.contains(X,Z))continue;rays++;ray.set(origin.set(X,heightAt(X,Z)+3,Z),down);const p=ray.intersectObject(m.top,false)[0];const rise=curbGrid.rise(X,Z);if(p){const delta=Math.abs(p.point.y-heightAt(X,Z)-rise);maxDelta=Math.max(maxDelta,delta);if(delta<=.086)hits++;}
    maxHeight=Math.max(maxHeight,rise);minHeight=Math.min(minHeight,rise);
    if(sidewalk295.original.rise(X,Z)===0&&Math.abs(rise-curbGrid.heightNearCrossing(X,Z))<1e-8&&Math.abs(wheelCurbHeight(X,Z)-rise)<1e-8&&curbGrid.sidewalkBlocked(X,Z)&&!curbGrid.carriageway(X,Z)&&clear(X,Z))physics++;
    if(navigation(X,Z,'ground',heightAt(X,Z)+rise,.29)?.layer==='ground')ground++;
   }
   for(const w of [-r.width*.5-.25,r.width*.5+.25]){const X=x-v*w,Z=z+u*w;if(sidewalk295.contains(X,Z))continue;outside++;if(curbsSame(X,Z))outsideGood++;}
  }}
  function curbsSame(x,z){return curbGrid.rise(x,z)===sidewalk295.original.rise(x,z)&&curbGrid.sidewalkBlocked(x,z)===sidewalk295.original.sidewalkBlocked(x,z)&&curbGrid.surfaceBlocked(x,z)===sidewalk295.original.surfaceBlocked(x,z);}
  results.push({i:r.i,id:r.id,street:r.street,same,rays,hits,physics,ground,outside,outsideGood,maxDelta,maxHeight,minHeight,topTriangles:m.top.geometry.attributes.position.count/3,wallTriangles:m.wall.geometry.attributes.position.count/3});if(!same||hits!==rays||physics!==rays||ground!==rays||outside!==outsideGood)errors.push(r.i);
 }
 return {results,errors};
};
window.qaSidewalkMount295=()=>{
 const passes=[],attempts=[];AmbientTraffic.toggle(false);
 for(const r of sidewalk295Data){for(let j=1;j<r.q.length;j+=Math.max(1,Math.floor(r.q.length/14))){const a=r.q[j-1],b=r.q[j],L=projected(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,p=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(curbGrid.rise(...p)<.12)continue;
  for(const sign of [-1,1]){const dx=-v*sign,dz=u*sign;for(const d of [3.4,4.0,4.6,5.2]){const A=[p[0]-dx*d,p[1]-dz*d];if(!curbGrid.carriageway(...A)||!clear(...A,true))continue;let safe=true;for(let s=0;s<=d;s+=.35){const X=A[0]+dx*s,Z=A[1]+dz*s;for(const w of [-.85,0,.85])if(!clear(X-dz*w,Z+dx*w,true))safe=false;}if(!safe)continue;
   riding(A,forwardYaw(dx,dz));roadLayer='ground';carPos.y=heightAt(...A);carSpeed=3.6;velocityX=dx*3.6;velocityZ=dz*3.6;keys.clear();let moved=0,rise=0,stops=0,rolled=false;
   for(let k=0;k<260;k++){keys.add('KeyW');if(carSpeed>4.1)keys.delete('KeyW');carStep(1/120);moved=(carPos.x-A[0])*dx+(carPos.z-A[1])*dz;if(lastCollision)stops++;if(sidewalk295.contains(carPos.x,carPos.z))rise=Math.max(rise,wheelCurbHeight(carPos.x,carPos.z));if(carRollover||moved>d+.12){rolled=!!carRollover;break;}}
   keys.clear();const result={i:r.i,moved,rise,stops,rolled,d,layer:roadLayer};attempts.push(result);if(moved>d-.05&&rise>.12&&!stops&&!rolled&&roadLayer==='ground'){passes.push(result);break;}
  }if(passes.some(v=>v.i===r.i))break;}if(passes.some(v=>v.i===r.i))break;}
  if(passes.length>=3)break;
 }
 return {passes,attempts};
};
