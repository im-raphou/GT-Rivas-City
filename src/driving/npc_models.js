/* Fictional low-poly civilian fleet. Geometry and materials shared by family;
   none of the much heavier player cars are instantiated for traffic. */
const npcModel=(()=>{
 const profiles=[
  {id:'compact',label:'Compacto',L:3.88,W:1.75,H:1.45,r:.286,deck:.84,hood:-.112,back:.458,roof:[-.055,.34],cab:.88,pace:1.02,accel:1.82,brake:4.65,gap:1.26},
  {id:'sedan',label:'Berlina',L:4.67,W:1.86,H:1.47,r:.316,deck:.86,hood:-.181,back:.33,roof:[-.095,.18],cab:.86,pace:1.00,accel:1.62,brake:4.82,gap:1.42},
  {id:'suv',label:'SUV',L:4.51,W:1.89,H:1.75,r:.349,deck:.99,hood:-.133,back:.475,roof:[-.059,.395],cab:.92,pace:.95,accel:1.46,brake:4.16,gap:1.57},
  {id:'van',label:'Furgoneta',L:4.84,W:1.93,H:2.04,r:.335,deck:1.035,hood:-.285,back:.486,roof:[-.18,.446],cab:.97,pace:.87,accel:1.13,brake:3.94,gap:1.84},
  {id:'coupe',label:'Coupé',L:4.27,W:1.83,H:1.27,r:.306,deck:.745,hood:-.182,back:.385,roof:[-.085,.105],cab:.85,pace:1.055,accel:2.03,brake:5.06,gap:1.31}
 ];
 // Real-car LOD fleet is optional and lazy: never download vehicle art on initial map load.
 const npcManifest=globalThis.__RIVAS_VEHICLE_ASSETS__?.npc,playerCatalog=globalThis.__RIVAS_VEHICLE_ASSETS__||{};
 const npcFamilies={"compact":["c3","leon","micra","golfmk2","renaultclio","minicooper","civic16","peugeot206","peugeot208","a2","mercedesa45","renault5","fiat500classic","skodafelicia","fiatpunto","abarth500","fiatuno70","kiaceed","hyundaii30fd","golfmk1","mazda3","suzukiswift","opelkadette"],"sedan":["prius","model3","lada2107","charger","octavia","mercedes190e","passat90","passatb2","a4avant","mercedessclass","volvo850btcc","audirs6pippin","citroends19","teslamodelsoriol","hondaaccord08","mercedesw124","mercedess55","mazda6sam"],"suv":["crv","jeep","x5","patrol21","etron","patrol","rangeroverclassic","daciaduster","rangerraptor","audiq7","hyundaitucson","suzukijimny2019","minicountryman","subaruforester","kiasportage","mitsubishipajero"],"van":["sprinter","vwt2","odyssey","bmwgt","vwt221","shvan92","lct07","fiatducato","sprinterpassenger","renaultscenic","popcamper"],"coupe":["auditt","mustang","m4","mercedesc","m3e36","supra","m2f87","peugeot308cc","nissan370z","mazdarx8","m3e46","audittconvertible","maseratigt","miataclassic","bmwm3e92","porsche930","gtr35"]};
 let npcReadyAt=null,npcInstalled=0,npcTriangles=0,npcActive=0,npcPeak=0,npcBytes=0;const actualCars=new Set(),npcAssets=new Map(),npcState=new Map(),npcQueue=[],npcErrors={},npcRequests=[];
 const sha409=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).map(n=>n.toString(16).padStart(2,'0')).join('');
 function npcVariant(){return mobileLite&&(touch||mobileEconomy403||/iPhone|Android|iPad/i.test(navigator.userAgent))?'phone':'hero'}
 function bytes64(s){const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b.buffer}
 function npcGeometry(p){
  const pp=new Int16Array(bytes64(p.p)),nn=new Int8Array(bytes64(p.n)),idx=new Uint16Array(bytes64(p.i));if(pp.length!==nn.length||pp.length%3||idx.length%3||!idx.length||pp.length>90000||idx.some(i=>i>=pp.length/3))throw Error('Geometría NPC inválida');
  const pos=new Float32Array(pp.length),nor=new Float32Array(nn.length);for(let i=0;i<pp.length;i++){pos[i]=pp[i]*.001;nor[i]=nn[i]/127;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setIndex(new T.BufferAttribute(idx,1));geo.computeBoundingSphere();return geo;
 }
 function drainNpc(){
  const limit=npcVariant()==='phone'?1:2;
  while(npcActive<limit&&npcQueue.length){const family=npcQueue.shift(),r=npcManifest?.packs?.[family]?.[npcVariant()];if(!r||!/^assets\/vehicles\/npc-family-(compact|sedan|suv|van|coupe)-(hero|phone)-[a-f0-9]{12}\.bin$/.test(r.file)||!r.file.includes('npc-family-'+family+'-')||r.bytes>(npcVariant()==='phone'?250000:340000)||r.raw>(npcVariant()==='phone'?500000:680000)||r.ids?.length!==npcFamilies[family]?.length||r.ids.some((id,i)=>id!==npcFamilies[family][i])){npcErrors[family]='manifest';npcState.set(family,'failed');continue;}
   npcActive++;npcPeak=Math.max(npcPeak,npcActive);npcState.set(family,'loading');npcRequests.push({family,bytes:r.bytes,at:performance.now()});
   void (async()=>{const res=await fetch(new URL(r.file,document.baseURI),{credentials:'same-origin'});if(!res.ok)throw Error('Tráfico HTTP '+res.status);const packed=await res.arrayBuffer();if(packed.byteLength!==r.bytes||await sha409(packed)!==r.sha)throw Error('Integridad NPC');const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(raw.byteLength!==r.raw||await sha409(raw)!==r.rawSha)throw Error('Integridad NPC descomprimido');const data=JSON.parse(new TextDecoder().decode(raw));if(data.schema!=='NPC1'||data.cars.length!==r.ids.length)throw Error('Catálogo NPC');const map=new Map();for(const car of data.cars){if(!r.ids.includes(car.id)||car.triangles<100||car.triangles>6000||map.has(car.id)||npcAssets.has(car.id))throw Error('Modelo NPC incompatible');const parts=car.parts.map(p=>({group:p.g,mat:p.m,geo:npcGeometry(p)}));if(parts.reduce((a,p)=>a+p.geo.index.count/3,0)!==car.triangles)throw Error('Triángulos NPC');map.set(car.id,{...car,parts});}for(const [id,value] of map)npcAssets.set(id,value);npcBytes+=r.bytes;npcState.set(family,'ready');})().catch(e=>{npcErrors[family]=String(e);npcState.set(family,'failed');console.warn('Familia de tráfico no disponible; se conserva el tráfico original.')}).finally(()=>{npcActive--;drainNpc();});
  }
 }
 function prepareNpc(group){
  if(npcManifest?.schema!=='NPC2'||!group.visible||window.rivasBootStatus?.().phase!=='ready')return;
  npcReadyAt??=performance.now();if(performance.now()-npcReadyAt<1800)return;
  const family=group.userData.npc?.id;if(!npcFamilies[family]||npcState.has(family))return;npcState.set(family,'queued');npcQueue.push(family);drainNpc();
 }
 function evictNpc(group){const u=group.userData;if(!u.npcReal)return;group.remove(u.npcActual);for(const o of u.npcOriginal)if(o.parent!==group)group.add(o);u.tail=u.npcTail;u.npcReal=false;u.npcActual=null;u.npcSpin=null;actualCars.delete(group);npcInstalled--;npcTriangles-=u.npcTriangles;}
 function installNpc(group){
  const u=group.userData;if(u.npcReal||!npcAssets)return;const cap=npcVariant()==='phone'?48:104;if(actualCars.size>=cap){const oldest=[...actualCars].filter(g=>!g.visible).sort((a,b)=>a.userData.npcLastSeen-b.userData.npcLastSeen)[0];if(!oldest)return;evictNpc(oldest);}const data=npcAssets.get(u.npcAssetId);if(!data)return;
  const tail=[],spin={};for(const k of Object.keys(data.wheels)){const w=new T.Group();w.name='NPC rueda '+k;w.position.fromArray(data.wheels[k]);spin[k]=w;}
  const actual=new T.Group();actual.name='Modelo NPC '+data.id;const mat={paint:materials.get(u.npcColor),glass,trim,metal:realMetal,head:lampFront,tail:lampBack};
  for(const p of data.parts){const o=new T.Mesh(p.geo,mat[p.mat]||trim);o.receiveShadow=true;if(p.group.startsWith('wheel_'))spin[p.group.slice(6)]?.add(o);else actual.add(o);if(p.mat==='tail')tail.push(o);}
  for(const w of Object.values(spin))actual.add(w);
  // Exact visual scale against existing collision hull: preserve old dimensions for routes.
  const profile=u.npc,rig=data.rig;actual.scale.set(profile.W/rig.width,profile.H/rig.roof,profile.L/rig.length);
  for(const o of u.npcOriginal){if(o===u.npcShadow)continue;if(!tail.length&&o===u.tail)continue;group.remove(o);}
  group.add(actual);u.npcActual=actual;u.tail=tail.length?tail:[u.tail];u.npcSpin=Object.values(spin);u.npcReal=true;u.npcRealId=data.id;u.npcTriangles=data.triangles;npcInstalled++;npcTriangles+=data.triangles;actualCars.add(group);
 }
 const dimensions471=new Map();
 const colors=[0x287a82,0xb7b8b0,0x293d35,0x385c81,0xa34b35,0x772d3b,0xb9a386,0x515158];
 const materials=new Map(),templates=new Map();
 const glass=new T.MeshStandardMaterial({color:0x344c55,roughness:.36,metalness:.22,side:T.DoubleSide});
 const trim=new T.MeshStandardMaterial({color:0x252a29,roughness:.69,side:T.DoubleSide});
 const realMetal=new T.MeshStandardMaterial({color:0x9ca5aa,roughness:.27,metalness:.63,side:T.DoubleSide});
 const lampFront=new T.MeshStandardMaterial({color:0xe9ebe4,emissive:0xffe6c6,emissiveIntensity:0});
 const lampBack=new T.MeshStandardMaterial({color:0x873235,emissive:0xc5372b,emissiveIntensity:0});
 const lampStop=new T.MeshStandardMaterial({color:0xff6a46,emissive:0xff442a,emissiveIntensity:1.05});
 const plate=new T.MeshStandardMaterial({color:0xd9d3bb,roughness:.76});
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const g=canvas.getContext('2d'),shadow=g.createRadialGradient(24,24,1,24,24,23);
 shadow.addColorStop(0,'rgba(22,25,24,.35)');shadow.addColorStop(.6,'rgba(23,25,24,.17)');shadow.addColorStop(1,'rgba(22,25,24,0)');
 g.fillStyle=shadow;g.fillRect(0,0,48,48);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const bodyGeometry=(f)=>{
  const {L,W,H,deck}=f,v=[];
  const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
  function slice(z,bottom,top,width){
   const x=width*W/2,j=z*L;
   return [[-x*.87,bottom,j],[-x,bottom+.14,j],[-x,top-.10,j],[-x*.8,top,j],
     [x*.8,top,j],[x,top-.10,j],[x,bottom+.14,j],[x*.87,bottom,j]];
  }
  const rings=[
   slice(-.50,f.r+.06,deck-.145,.79),slice(-.430,f.r-.08,deck-.028,.96),
   slice(f.hood,f.r-.11,deck,1),slice(.23,f.r-.11,deck+.005,1),
   slice(.455,f.r-.06,deck-.009,.97),slice(.50,f.r+.045,deck-.076,.85)
  ];
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
   const k=(j+1)%8;quad(v,rings[i-1][j],rings[i][j],rings[i][k],rings[i-1][k]);
  }
  const a=rings[0],b=rings.at(-1);
  for(let i=1;i<7;i++){v.push(...a[0],...a[i+1],...a[i],...b[0],...b[i],...b[i+1]);}
  const xb=W*f.cab*.5,xt=xb*(f.id==='van'?.94:.82),F=f.hood*L,R=f.back*L,
   A=f.roof[0]*L,B=f.roof[1]*L,y=H-.055;
  const [a0,b0,c0,d0]=[[-xb,deck-.009,F],[xb,deck-.009,F],[xb,deck-.009,R],[-xb,deck-.009,R]],
   [a1,b1,c1,d1]=[[-xt,y,A],[xt,y,A],[xt,y,B],[-xt,y,B]];
  // A sculpted roof with a slight crown, and glass on the cabin's four faces.
  const up=(p)=>[p[0],p[1]+.045,p[2]],gt=[];
  quad(v,a1,b1,c1,d1);quad(v,up(d1),up(c1),up(b1),up(a1));
  for(let i=0,ring=[a1,b1,c1,d1];i<4;i++){const p=ring[i],q=ring[(i+1)%4];quad(v,p,q,up(q),up(p));}
  quad(gt,a0,a1,b1,b0);quad(gt,d0,c0,c1,d1);
  quad(gt,a0,d0,d1,a1);quad(gt,b0,b1,c1,c0);
  // Van's closed cargo sides and tail are painted, leaving only its front cabin glazed.
  if(f.id==='van'){
   gt.length=0;quad(gt,a0,a1,b1,b0);
   const p=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
   const mid0=p(a0,d0,.25),mid1=p(a1,d1,.20),mid2=p(b0,c0,.25),mid3=p(b1,c1,.20);
   quad(gt,a0,mid0,mid1,a1);quad(gt,b0,b1,mid3,mid2);
   quad(v,d0,c0,c1,d1);quad(v,mid0,d0,d1,mid1);quad(v,mid2,mid3,c1,c0);
  }
  const geo=(p)=>{const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(p,3));a.computeVertexNormals();return a;};
  return [geo(v),geo(gt)];
 };
 function twin(W,H,D,X,Y,Z){
  const one=new T.BoxGeometry(W,H,D).toNonIndexed(),p=one.attributes.position,n=one.attributes.normal,v=[],norm=[];
  for(const x of [-X,X])for(let i=0;i<p.count;i++){
   v.push(p.getX(i)+x,p.getY(i)+Y,p.getZ(i)+Z);norm.push(n.getX(i),n.getY(i),n.getZ(i));
  }
  one.dispose();const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3));return geom;
 }
 function template(f){
  if(templates.has(f.id))return templates.get(f.id);
  const [body,windows]=bodyGeometry(f),bumper=new T.BoxGeometry(f.W*.86,.115,f.L*.974);
  bumper.translate(0,f.r+.026,0);
  const faces=[
   body,windows,bumper,twin(.263,.104,.038,f.W*.36,f.deck-.18,-f.L*.499),
   twin(f.id==='van'?.158:.313,f.id==='van'?.235:.110,.037,f.W*.355,f.deck-.15,f.L*.501),
   new T.BoxGeometry(.37,.105,.024).translate(0,f.deck-.32,f.L*.504),
   new T.CylinderGeometry(f.r,f.r,.164,10).rotateZ(Math.PI/2),
   new T.PlaneGeometry(f.W*1.50,f.L*1.19).rotateX(-Math.PI/2)
  ];
  templates.set(f.id,faces);return faces;
 }
 function describe812(seed){
  const family=profiles[(seed+(Math.floor(seed/7)%3))%profiles.length],options=npcFamilies[family.id]||[],assetId=options[Math.floor(seed/5)%options.length],asset=playerCatalog[assetId],rig=asset?.rig,modelSpec=asset?.playerSpec;
  const bound=(a,base,min,max)=>Number.isFinite(a)?Math.max(base*min,Math.min(base*max,a)):base;
  const f={...family,L:bound(rig?.length,family.L,.73,1.24),W:bound(rig?.width,family.W,.77,1.20),H:bound(rig?.roof,family.H,.70,1.27),r:bound(rig?.wheels?.FL?.radius,family.r,.72,1.30)};
  const mass=bound(modelSpec?.mass,{compact:1200,sedan:1550,suv:1800,van:1950,coupe:1450}[family.id],.65,1.5),baseMass={compact:1200,sedan:1550,suv:1800,van:1950,coupe:1450}[family.id],variation=Math.max(.86,Math.min(1.11,Math.sqrt(baseMass/mass)));
  f.mass=mass;f.accel*=variation;f.brake*=Math.max(.92,Math.min(1.09,variation));f.gap*=Math.max(.86,Math.min(1.19,f.L/family.L));f.assetId=assetId;
  const c=colors[(seed*5+Math.floor(seed/5))%colors.length];return {family,f,c};
 }
 function create(seed){
  const family=profiles[(seed+(Math.floor(seed/7)%3))%profiles.length],options=npcFamilies[family.id]||[],assetId=options[Math.floor(seed/5)%options.length],asset=playerCatalog[assetId],rig=asset?.rig,modelSpec=asset?.playerSpec;
  const bound=(a,base,min,max)=>Number.isFinite(a)?Math.max(base*min,Math.min(base*max,a)):base;
  const f={...family,L:bound(rig?.length,family.L,.73,1.24),W:bound(rig?.width,family.W,.77,1.20),H:bound(rig?.roof,family.H,.70,1.27),r:bound(rig?.wheels?.FL?.radius,family.r,.72,1.30)};
  const mass=bound(modelSpec?.mass,{compact:1200,sedan:1550,suv:1800,van:1950,coupe:1450}[family.id],.65,1.5),baseMass={compact:1200,sedan:1550,suv:1800,van:1950,coupe:1450}[family.id],variation=Math.max(.86,Math.min(1.11,Math.sqrt(baseMass/mass)));
  f.mass=mass;f.accel*=variation;f.brake*=Math.max(.92,Math.min(1.09,variation));f.gap*=Math.max(.86,Math.min(1.19,f.L/family.L));f.assetId=assetId;
  const geo=template(family),group=new T.Group(),sx=f.W/family.W,sy=f.H/family.H,sz=f.L/family.L;
  const c=colors[(seed*5+Math.floor(seed/5))%colors.length];
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.23,side:T.DoubleSide}));
  function mesh(i,m,x=0,y=0,z=0){
   const o=new T.Mesh(geo[i],m);o.position.set(x*sx,y*sy,z*sz);o.scale.set(sx,sy,sz);o.receiveShadow=i<6;group.add(o);return o;
  }
  mesh(0,materials.get(c));mesh(1,glass);mesh(2,trim);mesh(3,lampFront);const rear=mesh(4,lampBack);mesh(5,plate);
  for(const x of [-family.W*.448,family.W*.448])for(const z of [-family.L*.316,family.L*.305])mesh(6,trim,x,family.r,z);
  mesh(7,shadowMat,0,.026);
  group.visible=false;group.name='Tráfico · '+f.label;scene.add(group);
  dimensions471.set(assetId,{id:assetId,family:f.id,L:f.L,W:f.W,H:f.H,r:f.r,accel:f.accel,gap:f.gap});group.userData.npc=f;group.userData.tail=rear;group.userData.npcTail=rear;group.userData.npcColor=c;group.userData.npcAssetId=assetId;group.userData.npcOriginal=[...group.children];group.userData.npcShadow=group.children[group.children.length-1];
  return group;
 }
 function lights(night){lampFront.emissiveIntensity=night?.73:0;lampBack.emissiveIntensity=night?.53:0;}
 function braking(group,on,speed=0,dt=0){prepareNpc(group);installNpc(group);const u=group.userData;u.npcLastSeen=performance.now();for(const tail of Array.isArray(u.tail)?u.tail:[u.tail])tail.material=on?lampStop:lampBack;if(u.npcSpin&&dt>0)for(const w of u.npcSpin)w.rotation.x-=speed*dt/Math.max(.15,u.npc.r);}
 // The route simulation can use the identical deterministic dimensions
 // without creating a scene object or requesting a visual asset.
 function release812(group){if(!group)return;evictNpc(group);group.visible=false;scene.remove(group);}
 return {create,spec812:seed=>describe812(seed).f,release812,lights,braking,profiles,get realStatus(){return {enabled:!!npcManifest,variant:npcManifest?npcVariant():null,loaded:npcAssets.size,expected:npcManifest?.ids?.length||0,loading:npcActive>0||npcQueue.length>0,error:Object.keys(npcErrors).length?JSON.stringify(npcErrors):null,groups:Object.fromEntries(npcState),networkBytes:npcBytes,requests:npcRequests.slice(),maxConcurrent:npcPeak,installed:npcInstalled,visible:[...actualCars].filter(g=>g.visible).length,visibleIds:[...new Set([...actualCars].filter(g=>g.visible).map(g=>g.userData.npcRealId))].sort(),triangles:npcTriangles,dimensions:[...dimensions471.values()]}}};
})();
