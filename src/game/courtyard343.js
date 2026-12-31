/* Exterior visual courtyard trace from IGN orthophotography. No private
   access/interior details or gameplay route. Preserve terrain & collision. */
const courtyard343=(()=>{
 const data=courtyard343Data,all=Object.values(data.features).flat(),box=surveyBounds(all.flat(2)),terr=surveyTerrain(box),label='JoseHierro343 · ',positions={},mesh={},area={},sourceArea={},rejected=[],trees=[];
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ar=q=>Math.abs(q.slice(1,-1).reduce((s,p,i)=>s+cross(q[0],p,q[i+2]),0))/2;
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);let p=poly.at(-1),d=cross(a,b,p)*ss;for(const s of poly){const e=cross(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*cross(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*cross(t.q[0],t.q[1],p))/t.D;
 function rendered(x,z){const p=[x,z],found=terr.query([x,z,x,z]).filter(t=>t.q.every((a,i)=>cross(a,t.q[(i+1)%3],p)*Math.sign(t.D)>=-1e-5));return Math.max(-Infinity,...found.map(t=>H(t,p)));}
 const support=(x,z)=>Math.max(rendered(x,z),heightAt(x,z));
 function safe(x,z){return clear(x,z,true)&&!curbGrid.carriageway(x,z)&&!outsideCut(x,z)&&!noCarStair(x,z,0);}
 const sampleWeights=[[1/3,1/3,1/3],[.58,.22,.20],[.2,.6,.2]];
 const waterRing=data.features.water[0][0],waterBounds=surveyBounds(waterRing),waterSupport=[];
 for(let x=Math.floor(waterBounds[0]);x<=waterBounds[2]+1;x+=.5)for(let z=Math.floor(waterBounds[1]);z<=waterBounds[3]+1;z+=.5)if(inside(x,z,waterRing))waterSupport.push(support(x,z));
 waterSupport.push(...waterRing.map(p=>support(...p)));
 const waterMin=Math.min(...waterSupport),waterMax=Math.max(...waterSupport),waterLevel=waterMax+.045,waterSpan=waterMax-waterMin;
 const waterAllowed=waterSupport.length>=8&&Number.isFinite(waterLevel)&&waterSpan<=.42;
 for(const [kind,polygons]of Object.entries(data.features)){
  positions[kind]=[];area[kind]=0;sourceArea[kind]=0;
  for(const rings of polygons){
   sourceArea[kind]+=ar(rings[0])-rings.slice(1).reduce((s,q)=>s+ar(q),0);
   if(kind==='water'&&!waterAllowed)continue;
   const coord=rings.flat(),I=T.ShapeUtils.triangulateShape(rings[0].map(p=>new T.Vector2(...p)),rings.slice(1).map(q=>q.map(p=>new T.Vector2(...p))));
   const offset=kind==='deck'?.055:.035;
   function emit(p,t,depth=0){if(ar(p)<.000005)return;
    const max=Math.max(...p.map((a,i)=>projected(a,p[(i+1)%3])));if(max>2&&depth<8){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}
    p=p.map(q=>q.map(Math.fround));const A=ar(p);if(A<.000005)return;if(cross(...p)>0)[p[1],p[2]]=[p[2],p[1]];
    const yy=p.map(q=>kind==='water'?waterLevel:Math.max(H(t,q),heightAt(...q))+offset);
    let fail=null,delta=0;
    for(const w of sampleWeights){const x=p.reduce((a,q,i)=>a+q[0]*w[i],0),z=p.reduce((a,q,i)=>a+q[1]*w[i],0),y=yy.reduce((a,q,i)=>a+q*w[i],0),actual=Math.max(H(t,[x,z]),heightAt(x,z));
     if(!safe(x,z)){fail={x,z,why:'building/road/other obstruction'};break;}
     if(kind==='water'){if(y<actual+.01){fail={x,z,why:'water terrain protrudes'};break;}}else delta=Math.max(delta,Math.abs(y-actual-offset));
    }
    if(fail){if(rejected.length<30)rejected.push({kind,...fail});return;}
    if(delta>.018){if(depth<11){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}if(rejected.length<30)rejected.push({kind,why:'height interpolation',delta});return;}
    for(let i=0;i<3;i++)positions[kind].push(p[i][0],yy[i],p[i][1]);area[kind]+=A;
   }
   for(const ids of I){const P=ids.map(i=>coord[i]);for(const t of terr.query(surveyBounds(P))){const C=clip(P,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)emit([C[0],C[i],C[i+1]],t);}}
  }
  if(positions[kind].length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions[kind],3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:{green:0x657947,deck:0xc9c5b7,water:0x389da9}[kind],roughness:kind==='water'?.22:.94,metalness:kind==='water'?.10:0,side:T.DoubleSide}));m.name=label+kind;m.receiveShadow=true;scene.add(m);mesh[kind]=m;
  }
 }
 // Small visible pool edge rendered only where base plane was safe.
 if(waterAllowed&&mesh.water){const rim=[],q=waterRing;
 for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],n=Math.max(1,Math.ceil(projected(a,b)/.8));for(let j=0;j<n;j++){const A=mix(a,b,j/n),B=mix(a,b,(j+1)/n),ya=support(...A)+.035,yb=support(...B)+.035;for(const p of [[A[0],ya,A[1]],[B[0],yb,B[1]],[B[0],waterLevel,B[1]],[A[0],ya,A[1]],[B[0],waterLevel,B[1]],[A[0],waterLevel,A[1]]])rim.push(...p);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(rim,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xcad3ca,roughness:.7,side:T.DoubleSide}));m.name=label+'pool edge';m.receiveShadow=true;scene.add(m);mesh.rim=m;}
 const old=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...vegetacion326Data&&Object.values(vegetacion326Data).flat()];
 for(const [x,z,r] of data.trees){const probes=[[x,z],...Array.from({length:8},(_,i)=>[x+r*.7*Math.cos(i*Math.PI/4),z+r*.7*Math.sin(i*Math.PI/4)])];
  if(!probes.every(p=>safe(...p))||old.some(p=>Math.hypot(x-p[0],z-p[1])<2.4)||trees.some(t=>Math.hypot(x-t.x,z-t.z)<.65*(r+t.r)))continue;
  const y=support(x,z),h=r*1.65+1;if(!Number.isFinite(y))continue;trees.push({x,z,r,y,h});
 }
 if(trees.length){const obj=new T.Object3D(),trunk=new T.InstancedMesh(new T.CylinderGeometry(.70,1,1,7),new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),trees.length),foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.95}),trees.length*5),colors=[0x4b6940,0x405b36,0x506845,0x59784a,0x47653b].map(c=>new T.Color(c));
 function place(m,i,x,y,z,w,h,d,yaw,c){obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(c)m.setColorAt(i,c);}
 trees.forEach(({x,z,r,y,h},i)=>{place(trunk,i,x,y+h*.34-.04,z,.13+r*.035,h*.68+.10,.13+r*.035,0);place(foliage,i*5,x,y+h*.72,z,r*.73,h*.28,r*.69,i,colors[i%5]);for(let j=0;j<4;j++){const yaw=j*Math.PI/2+i*.73;place(foliage,i*5+j+1,x+Math.sin(yaw)*r*.35,y+h*.66,z+Math.cos(yaw)*r*.35,r*.61,h*.23,r*.62,yaw,colors[(i+j+1)%5]);}});
 for(const [m,name]of [[trunk,'trunks'],[foliage,'foliage']]){m.name=label+name;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);mesh[name]=m;}}
 return globalThis.__RIVAS_QA===true?{data,mesh,area,sourceArea,rejected,trees,rendered,support,safe,waterAllowed,waterSpan,waterLevel}:null;
})();
