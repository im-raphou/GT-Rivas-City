window.qaCrossBake294=async(input)=>{
 const road=scene.children.filter(g=>g.name==='DRIVABLE asphalt'||g.name==='DRIVABLE service');const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const g=surveyGrid(4),bounds=input.map(r=>[r.x-9,r.z-9,r.x+9,r.z+9]);
 for(const m of road){const p=m.geometry.attributes.position,idx=m.geometry.index;for(let i=0;i<(idx?.count??p.count);i+=3){const v=[0,1,2].map(j=>{const k=idx?idx.getX(i+j):i+j;return[p.getX(k),p.getZ(k),p.getY(k)];}),q=v.map(a=>a.slice(0,2)),b=surveyBounds(q);if(!bounds.some(c=>surveyOverlap(b,c)))continue;const d=cross(...q);if(Math.abs(d)<1e-8)continue;g.add(b,{q,d,b,Y:v.map(a=>a[2])});}}
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.d);let p=poly.at(-1),d=cross(a,b,p)*ss;for(const s of poly){const e=cross(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const H=(t,p)=>t.Y[0]+((t.Y[1]-t.Y[0])*cross(t.q[0],p,t.q[2])+(t.Y[2]-t.Y[0])*cross(t.q[0],t.q[1],p))/t.d;
 const support=(x,z)=>{const p=[x,z],Y=[];for(const t of g.at(x,z)){const[a,b,c]=t.q;if([cross(a,b,p),cross(b,c,p),cross(c,a,p)].every(q=>q*Math.sign(t.d)>=-.00002))Y.push(H(t,p));}return Y.length?Math.max(...Y):null;};
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 const records=[],rejected=[];
 for(const r of input){const [u,v]=r.axis,L=r.l[1]-r.l[0],W=r.w[1]-r.w[0],count=r.count,pitch=W/(count-.5),stripe=pitch*.5,points=[],stats=[];let bad='';const P=(l,w)=>[r.x+u*l-v*w,r.z+v*l+u*w];
  for(let k=0;k<count;k++){const a=r.w[0]+pitch*k,b=a+stripe,poly=[P(r.l[0],a),P(r.l[1],a),P(r.l[1],b),P(r.l[0],b)],box=surveyBounds(poly),seen=new Set();let area=0,probes=0;const start=points.length;
   g.each(box,key=>{for(const t of g.byKey(key)){if(seen.has(t)||!surveyOverlap(box,t.b))continue;seen.add(t);const q=clip(poly,t);for(let i=1;i<q.length-1;i++){const C=[q[0],q[i],q[i+1]].map(p=>p.map(Math.fround)),A=cross(...C)*.5;if(Math.abs(A)<.00015)continue;if(A>0)[C[1],C[2]]=[C[2],C[1]];const Y=C.map(p=>H(t,p));let safe=true;for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){const x=C[0][0]*a+C[1][0]*b+C[2][0]*c,z=C[0][1]*a+C[1][1]*b+C[2][1]*c,y=Y[0]*a+Y[1]*b+Y[2]*c,h=support(x,z);if(h===null||Math.abs(h-y)>.004||y<heightAt(x,z)-.014||curbGrid.rise(x,z)||outsideCut(x,z)||!clear(x,z,true)||noCarStair(x,z,0)){safe=false;break;}probes++;}
    if(!safe){bad='surface conflict';continue;}for(let j=0;j<3;j++)points.push(C[j][0],Y[j]+.018,C[j][1]);area+=Math.abs(A);
   }}});
   const expect=L*stripe;if(area<expect*.99||area>expect*1.01)bad='stripe coverage '+(area/expect).toFixed(4);stats.push({k,area,expect,probes,triangles:(points.length-start)/9});
  }
  if(bad){rejected.push({id:r.id,street:r.street,bad,stats});continue;}
  records.push({...r,count,stats,vertices:encode(points),triangleCount:points.length/9,area:stats.reduce((s,x)=>s+x.area,0)});
 }
 return {records,rejected};
};
window.qaCrossOld294=async()=>{
 const hash=async(a)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength)))).map(v=>v.toString(16).padStart(2,'0')).join('');const digest=t=>hash(new TextEncoder().encode(t));const geoms=new Map(),nodes=[];
 scene.updateMatrixWorld(true);
 function gkey(g){if(!geoms.has(g))geoms.set(g,Promise.all(Object.entries(g.attributes).map(async([n,a])=>[n,a.count,a.itemSize,a.normalized,await hash(a.array)])).then(async attrs=>[attrs,g.index?await hash(g.index.array):null,g.groups]));return geoms.get(g);}
 scene.traverse(o=>{if(o.geometry&&!o.name.startsWith('Zebra294 ·'))nodes.push(Promise.all([gkey(o.geometry),o.instanceMatrix?hash(o.instanceMatrix.array):null,o.instanceColor?hash(o.instanceColor.array):null]).then(attrs=>[o.type,o.name,attrs,o.count??null,o.matrixWorld.toArray(),o.visible]));});
 return {meshhash:await digest(JSON.stringify(await Promise.all(nodes))),geometries:geoms.size,objects:scene.children.filter(o=>!o.name.startsWith('Zebra294 ·')).length,colliders:await digest(JSON.stringify(blocks)),relief:await digest(JSON.stringify(RELIEF)),contact:await hash(contactData)};
};
window.qaCrossPhoto294=(r)=>{const x=r.x,z=r.z,y=heightAt(x,z);active=false;drivingCar=false;aerial=false;document.body.classList.add('cinema');lighting(1);cam.fov=52;cam.updateProjectionMatrix();cam.position.set(x+r.axis[0]*15-r.axis[1]*9,y+19,z+r.axis[1]*15+r.axis[0]*9);cam.lookAt(x,y,z);scene.fog.density=.00075;sun.target.position.set(x,y,z);sun.position.set(x-110,y+150,z+55);sun.target.updateMatrixWorld();sun.updateMatrixWorld();sky.position.copy(cam.position);renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];};
window.qaCrossMesh294=()=>{
 if(typeof zebra294==='undefined')throw Error('Missing zebra');const rows=[],errors=[];
 for(const [i,r]of zebra294Data.entries()){
  const m=zebra294.meshes[i],p=m.geometry.attributes.position,f=new Uint8Array(p.array.buffer,p.array.byteOffset,p.array.byteLength);let b='';for(let j=0;j<f.length;j+=65536)b+=String.fromCharCode(...f.subarray(j,j+65536));const same=btoa(b)===r.vertices&&m.parent===scene&&m.name.endsWith(''+r.id),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3(),[u,v]=r.axis,L=r.l[1]-r.l[0],W=r.w[1]-r.w[0],pitch=W/(r.count-.5),stripe=pitch*.5;let probes=0,hit=0,curb=0,curbHit=0;
  for(let k=0;k<r.count;k++)for(const f of [.08,.5,.92])for(const w of [.17,.5,.83]){const l=r.l[0]+L*f,s=r.w[0]+k*pitch+w*stripe,x=r.x+u*l-v*s,z=r.z+v*l+u*s;probes++;ray.set(origin.set(x,heightAt(x,z)+3,z),down);const a=ray.intersectObject(m,false)[0];if(a&&a.point.y>=heightAt(x,z)+.001&&a.point.y<heightAt(x,z)+.22&&!curbGrid.rise(x,z)&&clear(x,z,true))hit++;}
  for(const f of [.05,.25,.5,.75,.95])for(const side of [-1,1]){curb++;const l=r.l[0]+L*f,base=side<0?r.w[0]:r.w[1];let good=false;for(let d=.05;d<1.10;d+=.05){const s=base+side*d,x=r.x+u*l-v*s,z=r.z+v*l+u*s;if(curbGrid.sidewalkBlocked(x,z)&&!curbGrid.carriageway(x,z)&&clear(x,z,true)){good=true;break;}}if(good)curbHit++;}
  rows.push({id:r.id,street:r.street,triangles:p.count/3,same,probes,hit,curb,curbHit});if(!same||hit!==probes||curbHit!==curb)errors.push(r.id);
 }
 return {rows,errors};
};
