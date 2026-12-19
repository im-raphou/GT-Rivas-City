/*TIRES*/
const car=new T.Group(),chassis=new T.Group();car.visible=false;car.add(chassis);
const lacquer=new T.MeshStandardMaterial({color:0xb23732,roughness:.27,metalness:.43}),
 trim=mat(0x282c30),glassCar=new T.MeshStandardMaterial({color:0x345060,roughness:.18,metalness:.45}),
 rubber=mat(0x222525),rim=mat(0xafb7ba), redLight=new T.MeshStandardMaterial({color:0xb72020,emissive:0x71201b});
const whiteLight=new T.MeshStandardMaterial({color:0xffe6bc,emissive:0xe9b86c,emissiveIntensity:.35});
function carBox(w,h,d,x,y,z,material){const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;chassis.add(m);return m;}
// Chamfered early-2000s hatchback silhouette, staying within the collision hull.
const bodyProfile=[
 [-2.04,.69,.32,.71],[-1.88,.84,.30,.87],[-1.37,.88,.29,.94],[-.65,.88,.29,.98],
 [.37,.87,.29,.94],[1.26,.87,.29,.91],[1.79,.83,.31,.83],[2.015,.73,.35,.72]
];
const panels=[],pR=(row,i)=>{const [z,w,b,t]=row;return [
 [-w*.83,b,z],[-w,b+.145,z],[-w,t-.115,z],[-w*.83,t,z],
 [w*.83,t,z],[w,t-.115,z],[w,b+.145,z],[w*.83,b,z]
 ][i];},tri=(a,b,c)=>panels.push(...a,...b,...c);
for(let s=1;s<bodyProfile.length;s++)for(let i=0;i<8;i++){
 const j=(i+1)%8,a=pR(bodyProfile[s-1],i),b=pR(bodyProfile[s],i),c=pR(bodyProfile[s],j),d=pR(bodyProfile[s-1],j);
 tri(a,b,c);tri(a,c,d);
}
for(const [q,front] of [[bodyProfile[0],true],[bodyProfile.at(-1),false]])for(let i=1;i<7;i++){
 const a=pR(q,0),b=pR(q,i),c=pR(q,i+1);front?tri(a,c,b):tri(a,b,c);
}
const shellGeo=new T.BufferGeometry();shellGeo.setAttribute('position',new T.Float32BufferAttribute(panels,3));shellGeo.computeVertexNormals();
lacquer.side=T.DoubleSide;const skin=new T.Mesh(shellGeo,lacquer);skin.castShadow=true;skin.receiveShadow=true;chassis.add(skin);
carBox(1.72,.10,.12,0,.37,-1.98,trim);carBox(1.70,.12,.13,0,.43,1.97,trim);
carBox(.94,.15,.027,0,.595,-2.047,trim);carBox(.82,.025,.031,0,.642,-2.061,mat(0xb9c2c1));
for(const side of [-.86,.86]){
 carBox(.028,.057,1.68,side,.60,.23,trim);
 carBox(.035,.035,.18,side,.83,.28,mat(0x899190));
 carBox(.06,.099,.23,side,.96,-.66,trim);
}
const cabinTop=[[-.62,1.44,-.45],[.62,1.44,-.45],[.65,1.44,.88],[-.65,1.44,.88]];
const cabinBottom=[[-.80,.88,-1.08],[.80,.88,-1.08],[.81,.86,1.52],[-.81,.86,1.52]];
const cc=(a,b,c,d,material)=>{
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();
 const m=new T.Mesh(g,material);m.material.side=T.DoubleSide;m.castShadow=true;chassis.add(m);
};
for(let i=0;i<4;i++){const j=(i+1)%4;cc(cabinBottom[i],cabinTop[i],cabinTop[j],cabinBottom[j],glassCar);}
cc(...cabinTop,lacquer);
for(const x of [-.65,.65]){
 carBox(.36,.123,.064,x*.78,.664,-2.049,whiteLight);carBox(.30,.112,.058,x*.85,.682,2.01,redLight);
 carBox(.23,.024,.062,x*.85,.651,2.012,mat(0xeee0bf));carBox(.22,.105,.23,x/.76,.99,-.66,lacquer);
}
carBox(.44,.108,.028,0,.557,2.035,mat(0xdedbc9));
const wheels=[];for(const x of [-.85,.85])for(const z of [-1.25,1.23]){
 const w=new T.Group();w.position.set(x,.35,z);const tyre=new T.Mesh(new T.CylinderGeometry(.34,.34,.23,18),rubber),hub=new T.Mesh(new T.CylinderGeometry(.186,.186,.244,12),rim);
 const spinner=new T.Group();w.add(spinner);
 for(let k=0;k<6;k++){const a=k*Math.PI/3,bar=new T.Mesh(new T.BoxGeometry(.036,.16,.036),rim);bar.rotation.x=a;bar.position.set(Math.sign(x)*.127,.10*Math.cos(a),.10*Math.sin(a));spinner.add(bar);}w.userData={x,z,spinner,y:.35,v:0,spin:0};
 for(const m of [tyre,hub]){m.rotation.z=Math.PI/2;m.castShadow=true;spinner.add(m);}
 car.add(w);wheels.push(w);
}
scene.add(car);
let drivingCar=false,carSpeed=0,carYaw=0,carTrack=null,tunnelChoice=0;
let roadLayer='ground',velocityX=0,velocityZ=0,slipMps=0,lastSkid=null,skidIndex=0,skidCount=0,firstCarCam=true;
let physics=RivasTires.init(),carMode=0,lastSurface='ASFALTO',chassisPitch=0,chassisRoll=0,lastCollision=false;
const contactMap=document.createElement('canvas');contactMap.width=contactMap.height=512;
const contactContext=contactMap.getContext('2d',{willReadFrequently:true});contactContext.drawImage(atlas,0,0,512,512);
const contactData=contactContext.getImageData(0,0,512,512).data;
function roadGrip(x,z,layer){
 if(layer==='parking')return {name:'PARKING',g:.89};
 if(layer!=='ground')return {g:.98,name:(layer==='bridge'||(layer.startsWith('metroBridge')||(layer.startsWith('outerBridge')||(layer===futuraViaduct.id||layer.startsWith('entry17')))))?'PUENTE':'TÚNEL'};
 const u=clampN(Math.floor((x-H.x0)/tw*512),0,511), v=clampN(Math.floor((z-H.z0)/th*512),0,511),i=(v*512+u)*4;
 const r=contactData[i],b=contactData[i+2],g=contactData[i+1];
 if((b>=r-4&&r<135)||nearCorridors(x,z,-.20).some(([C])=>C.type==='motor'))return {g:1.04,name:'ASFALTO'};
 if(g>r+6)return {g:.56,name:'HIERBA',loose:true};
 return {g:.89,name:'PAVIMENTO'};
}
function yAtWheel(x,z){
 if(roadLayer==='ground')return espiralRingHeight(x,z)??(heightAt(x,z)+curbGrid.rise(x,z));
 if(roadLayer==='parking')return parking.floor(parking.near(x,z).s);
 const r=routeById[roadLayer],hit=nearestRoute(r,x,z);
 return atRoute(r,hit.s,clampN(hit.side,-r.width*.55,r.width*.55)).y;
}
function cycleCarMode(){
 carMode=1-carMode;
 const mode=RivasTires.presets[carMode].label,b=$('#carMode');
 b.setAttribute('aria-pressed',String(!!carMode));b.textContent=mode;
 if(active)announce('Ajuste '+mode);
}
function verticalResponse(dt,fx,fz){
 const rx=Math.cos(carYaw),rz=-Math.sin(carYaw),tune=garage.tuning();
 let front=0,rear=0,left=0,right=0,ground=0;
 for(const w of wheels){
  const k=w.userData,wx=carPos.x+rx*k.x-fx*k.z,wz=carPos.z+rz*k.x-fz*k.z;
  const y=clampN(yAtWheel(wx,wz)-carPos.y,-.32,.32), target=.35+y;
  // Damped visual travel; the navigable road still owns the collision surface.
  k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;k.y=clampN(k.y+k.v*dt,.05,.67);
  w.position.y=k.y;
  if(k.z<0){
   front+=y*.5;
   const d=-physics.steer;
   if(Math.abs(d)<.002)w.rotation.y=d;
   else {const R=2.40/Math.tan(Math.abs(d)),sign=Math.sign(d);w.rotation.y=Math.atan(2.40/Math.max(.7,R+sign*k.x))*sign;}
  }else{rear+=y*.5;}
  if(k.x<0)left+=y*.5;else right+=y*.5;
  ground+=y*.25;
  k.spin-=carSpeed/.34*dt;k.spinner.rotation.x=k.spin;
 }
 chassisPitch=mixR(chassisPitch,clampN((front-rear)/2.46+physics.fx*.005,-.19,.19),1-Math.exp(-dt*11));
 chassisRoll=mixR(chassisRoll,clampN((right-left)/1.70-physics.fy*.010,-.16,.16),1-Math.exp(-dt*10));
 chassis.rotation.set(chassisPitch,0,chassisRoll,'YXZ');
 chassis.position.y=mixR(chassis.position.y,ground*.38-physics.load*.13+tune.drop,1-Math.exp(-dt*11));
}
const carPos=new T.Vector3(),vehicleNear=new T.Vector3();
const skidData=new Float32Array(260*6), skidGeo=new T.BufferGeometry();
const skidPos=new T.BufferAttribute(skidData,3).setUsage(T.DynamicDrawUsage);
skidGeo.setAttribute('position',skidPos);skidGeo.setDrawRange(0,0);
const skidMesh=new T.LineSegments(skidGeo,new T.LineBasicMaterial({color:0x201e1d,transparent:true,opacity:.45,depthWrite:false}));
skidMesh.frustumCulled=false;scene.add(skidMesh);
function clearMotion(){carSpeed=velocityX=velocityZ=slipMps=0;lastSkid=null;physics=RivasTires.init(carYaw);lastCollision=false;
 chassisPitch=chassisRoll=0;chassis.rotation.set(0,0,0);chassis.position.y=0;
 for(const w of wheels){w.userData.y=.35;w.userData.v=0;w.position.y=.35;w.rotation.y=0;}
}
function setDriving(flag){
 drivingCar=flag;car.visible=flag;
 document.body.classList.toggle('driving',flag);
 const b=$('#carToggle');b.setAttribute('aria-pressed',String(flag));b.textContent=flag?'SALIR DEL COCHE':'COCHE';
 if(!flag){carTrack=null;roadLayer='ground';if(cam.fov!==68){cam.fov=68;cam.updateProjectionMatrix();}clearMotion();$('#carInfo').textContent='';}
 else firstCarCam=true;
}
function riding(pos,yaw){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 carPos.set(pos[0],heightAt(pos[0],pos[1]),pos[1]);carYaw=yaw;clearMotion();setDriving(true);
}
function surfaceDestination(pos){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 roadLayer='ground';carTrack=null;firstCarCam=true;clearMotion();
 carPos.set(pos[0],heightAt(pos[0],pos[1]),pos[1]);
}
function leaveCar(){
 const here=carPos.clone(),layer=roadLayer;
 setDriving(false);
 if(layer!=='ground'){
  walkLayer=layer;cam.position.set(here.x,here.y+1.72,here.z);
 }else{
  const side=[here.x+Math.cos(carYaw)*1.6,here.z-Math.sin(carYaw)*1.6];
  const pos=landing(...side)||landing(here.x,here.z)||spawn;
  walkLayer='ground';cam.position.set(pos[0],heightAt(...pos)+1.72,pos[1]);
 }
 yaw=carYaw;pitch=-.04;announce('A pie');
}
function toggleCar(){
 if(!active)return;
 if(drivingCar){leaveCar();return;}
 unlock();keys.clear();setMap(false);setAerial(false);
 const level=walkLayer;
 if(level.startsWith('hall')||level==='piruliWalk'||level==='bellaWalk'){announce('La pasarela es peatonal');return;}
 if(level!=='ground'){
  riding([cam.position.x,cam.position.z],yaw);roadLayer=level;
  if(level==='parking'){carPos.y=parking.floor(parking.near(carPos.x,carPos.z).s);return;}
  const r=routeById[level],n=nearestRoute(r,carPos.x,carPos.z);carPos.y=atRoute(r,n.s,n.side).y;
  return;
 }
 if(noCarStair(cam.position.x,cam.position.z,1.1)){announce('La escalinata es peatonal');return;}
 const pos=landing(cam.position.x,cam.position.z,true);if(!pos)return;
 riding(pos,yaw);announce('W/S acelera o frena · A/D gira · Espacio derrapa');
}
function enterApproach(r,s,label){
 unlock();keys.clear();setMap(false);setAerial(false);
 const p=atRoute(r,s);riding([p.x,p.z],forwardYaw(p.dx,p.dz));
 roadLayer=r.id;carPos.y=p.y;carTrack=r.bridge?null:{r,s,offset:0};
 walkLayer='ground';announce(label);
}
function jumpTunnel(){
 if(!active)return;
 tunnelChoice=(tunnelChoice+1)%tunnelRoutes.length;const r=tunnelRoutes[tunnelChoice];
 enterApproach(r,Math.min(r.start-2.2,r.approach0+3.2),'Rampa del paso inferior · dirección libre');
}
function jumpBridge(){
 if(!active)return;
 enterApproach(overpass,overpass.start-6,'Paso elevado de la A-3 · dirección libre');
}
const collisionAudit={contacts:0,slides:0,escapes:0,separations:0};
function footprintDepth(x,z,dir,nav){
 const u=Math.sin(dir),v=Math.cos(dir);
 let depth=0;
 if(nav.layer==='parking'){
  for(const j of [1.01,-.96])for(const side of [.61,-.61]){
   const n=parking.near(x-u*j+v*side,z-v*j-u*side);
   depth=Math.max(depth,n.d-parking.width(n.s)*.5+.10);
  }
  return depth;
 }
 if(nav.layer==='ground'){
  const H0=heightAt(x,z);
  for(const [j,side] of [[1.14,0],[-1.06,0],[0,.66],[0,-.66],[.94,.56],[.94,-.56],[-.91,.56],[-.91,-.56]]){
   const X=x-u*j+v*side,Z=z-v*j-u*side;
   if(!clear(X,Z)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
   else if(Math.abs(heightAt(X,Z)-H0)>.79)depth+=(Math.abs(heightAt(X,Z)-H0)-.79)*2.5;
  }
  return depth;
 }
 const r=routeById[nav.layer],c=r.width*.5-.33;
 for(const j of [1.01,-.96])for(const side of [.61,-.61]){
  const h=nearestRoute(r,x-u*j+v*side,z-v*j-u*side);
  if(h.s>1.8&&h.s<r.total-1.8)depth=Math.max(depth,h.dist-c);
 }
 return depth;
}
function trafficDepth(x,y,z,dir,layer){return layer==='parking'?{depth:0,x:0,z:0}:AmbientTraffic.contact(x,y,z,dir);}
function driveContact(oldX,oldY,oldZ,oldYaw,X,Z,heading,vx,vz,throttle,steering,dt){
 const layer=roadLayer,at=[oldX,oldZ],base={layer,y:oldY};
 let baseS,baseA;
 const probe=(x,z,dir,recover)=>{
  const nav=navigation(x,z,layer,oldY,.69,at);if(!nav)return null;
  const sd=footprintDepth(x,z,dir,nav),ad=trafficDepth(x,nav.y,z,dir,nav.layer).depth;
  if(sd<.0005&&ad<.0005)return {x,z,dir,nav};
  if(!recover)return null;
  baseS??=footprintDepth(oldX,oldZ,oldYaw,base);
  baseA??=trafficDepth(oldX,oldY,oldZ,oldYaw,layer);
  const terrainImproves=sd<.0005||(baseS>.0005&&sd<baseS-.0001);
  const trafficImproves=ad<.0005||(baseA.depth>.0005&&ad<baseA.depth-.00002);
  return terrainImproves&&trafficImproves?{x,z,dir,nav,escape:true}:null;
 };
 const move=probe(X,Z,heading,false);if(move)return {...move,vx,vz};
 // Keep the low-speed turning behaviour of the parking manoeuvres. For braking/reverse
 // use the contact solver below, including reduced overlap as a valid way out.
 if(layer==='parking'&&throttle>=0){
  collisionAudit.contacts++;
  return {x:oldX,z:oldZ,dir:heading,nav:base,vx:vx*Math.exp(-dt*19),vz:vz*Math.exp(-dt*19),held:true};
 }
 const dx=X-oldX,dz=Z-oldZ,d=Math.hypot(dx,dz),ang=Math.atan2(Math.sin(heading-oldYaw),Math.cos(heading-oldYaw));
 if(d<1e-6&&Math.abs(ang)<1e-5&&!throttle)return null;
 collisionAudit.contacts++;
 // Keep steering where it fits, but don't commit a heading that puts a corner in the obstacle.
 const correction=probe(X,Z,oldYaw,true)||probe(X,Z,oldYaw+ang*.35,true);
 if(correction)return {...correction,vx:vx*.87,vz:vz*.87,slide:true};
 const moves=[];
 if(d>.00001){
  // Tangents around a corner, then conservative axial slide. Never add movement through a solid collider.
  for(const a of [.31,-.31,.63,-.63,.98,-.98,1.31,-1.31]){
   const k=Math.cos(a),q=Math.sin(a);
   moves.push([(dx*k-dz*q)*k,(dz*k+dx*q)*k]);
  }
  moves.push([dx,0],[0,dz],[dx*.45,dz*.45]);
 }
 if(layer!=='ground'&&layer!=='parking'){
  const r=routeById[layer],hit=nearestRoute(r,oldX,oldZ),p=atRoute(r,hit.s,hit.side),k=(dx*p.dx+dz*p.dz)*.74;
  moves.unshift([k*p.dx,k*p.dz]);
 }
 for(const [u,v] of moves){
  if(Math.hypot(u,v)<.000003)continue;
  const p=probe(oldX+u,oldZ+v,heading,true)||probe(oldX+u,oldZ+v,oldYaw,true);
  if(p)return {...p,vx:u/dt*.82,vz:v/dt*.82,slide:true};
 }
 baseA??=trafficDepth(oldX,oldY,oldZ,oldYaw,layer);
 if(throttle&&baseA.depth>.0005){
  const k=Math.min(.031,.012+baseA.depth*.022),p=probe(oldX+baseA.x*k,oldZ+baseA.z*k,oldYaw,true);
  if(p){collisionAudit.separations++;return {...p,vx:0,vz:0};}
 }
 if(steering&&Math.abs(ang)>1e-5){
  const p=probe(oldX,oldZ,oldYaw+ang*.45,true);if(p)return {...p,vx:0,vz:0};
 }
 return null;
}
function markTyres(drifting,fx,fz){
 if(!drifting||roadLayer!=='ground'){lastSkid=null;return;}
 const x=carPos.x-fx*1.20,z=carPos.z-fz*1.20;
 if(lastSkid&&Math.hypot(lastSkid[0]-x,lastSkid[1]-z)<.33)return;
 if(lastSkid){
  for(const s of [-.61,.61]){
   const ax=lastSkid[0]-lastSkid[3]*s,az=lastSkid[1]+lastSkid[2]*s,bx=x-fz*s,bz=z+fx*s;
   const i=(skidIndex%260)*6;skidData.set([ax,heightAt(ax,az)+.031,az,bx,heightAt(bx,bz)+.031,bz],i);skidIndex++;skidCount=Math.min(260,skidCount+1);
  }
  skidPos.needsUpdate=true;skidGeo.setDrawRange(0,skidCount*2);
 }
 lastSkid=[x,z,fx,fz];
}
function carStep(dt){
 const key=(...s)=>s.some(k=>keys.has(k));
 const throttle=Number(key('KeyW','ArrowUp'))-Number(key('KeyS','ArrowDown'));
 const steering=Number(key('KeyA','ArrowLeft'))-Number(key('KeyD','ArrowRight')),hand=key('Space');
 const oldYaw=carYaw,mag=Math.hypot(velocityX,velocityZ),fx0=-Math.sin(carYaw),fz0=-Math.cos(carYaw);
 const surface=roadGrip(carPos.x,carPos.z,roadLayer);lastSurface=surface.name;
 const slope=clampN(-4.3*(yAtWheel(carPos.x+fx0*1.2,carPos.z+fz0*1.2)-yAtWheel(carPos.x-fx0*1.2,carPos.z-fz0*1.2))/2.4,-1.7,1.7);
 const grip=roadLayer.startsWith('tunnel')?surface.g*1.035:surface.g;
 physics.vx=velocityX;physics.vz=velocityZ;
 const tune=garage.tuning(),outside=roadLayer!=='parking';
 const maneuver=!outside||(mag<8&&carPos.x>-75&&carPos.x<165&&carPos.z>-80&&carPos.z<65&&parking.apertures.some(q=>q.some(p=>Math.hypot(p[0]-carPos.x,p[1]-carPos.z)<7)));
 RivasTires.step(physics,{throttle,turn:steering,hand,grip:grip*(outside?tune.traction:1),slope,mode:carMode,motor:tune.motor,parking:!outside,maneuver,loose:surface.loose===true},dt);
 carYaw=physics.yaw;velocityX=physics.vx;velocityZ=physics.vz;
 // Keep tight underground bays manageable, without a hidden top-speed cap on streets.
 if(roadLayer==='parking'){const v=Math.hypot(velocityX,velocityZ);if(v>7){velocityX*=7/v;velocityZ*=7/v;}}
 const targetYaw=carYaw,x=carPos.x+velocityX*dt,z=carPos.z+velocityZ*dt;
 const hit=driveContact(carPos.x,carPos.y,carPos.z,oldYaw,x,z,targetYaw,velocityX,velocityZ,throttle,steering,dt);
 const moved=!!hit&&!hit.held;
 if(hit){
  carPos.set(hit.x,hit.nav.y,hit.z);roadLayer=hit.nav.layer;carYaw=physics.yaw=hit.dir;
  velocityX=hit.vx;velocityZ=hit.vz;
  if(hit.slide)collisionAudit.slides++;if(hit.escape)collisionAudit.escapes++;
 }else{
  carYaw=physics.yaw=oldYaw;velocityX*=Math.exp(-dt*20);velocityZ*=Math.exp(-dt*20);physics.yawRate*=Math.exp(-dt*6.2);
 }
 const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
 lastCollision=!moved&&mag>.55;
 carSpeed=Math.hypot(velocityX,velocityZ)*Math.sign(velocityX*fx+velocityZ*fz||1);
 slipMps=Math.abs(velocityX*Math.cos(carYaw)-velocityZ*Math.sin(carYaw));
 if(roadLayer.startsWith('tunnel')||roadLayer===puebloLevels.id){
  const r=routeById[roadLayer],p=nearestRoute(r,carPos.x,carPos.z);carTrack={r,s:p.s,offset:p.side};
 }else carTrack=null;
 const drifting=physics.drifting&&slipMps>1.45&&!lastCollision;
 markTyres(drifting,fx,fz);
 car.position.copy(carPos);car.rotation.y=carYaw;
 verticalResponse(dt,fx,fz);
 if(roadLayer==='parking'){
  const n=parking.near(carPos.x,carPos.z),p=parking.sample(n.s), bx=carPos.x-fx*3.35,bz=carPos.z-fz*3.35,b=parking.near(bx,bz);
  const reach=parking.allowed(bx,bz,.12)?1:.48;
  const x=carPos.x-fx*3.35*reach,z=carPos.z-fz*3.35*reach;
  cam.position.set(x,Math.max(carPos.y+1.79,parking.floor(b.s)+1.85),z);
  vehicleNear.set(carPos.x+fx*5.7,carPos.y+1.10,carPos.z+fz*5.7);
 }else if(carTrack){
  // Against the actual tunnel road, not the MDT/roundabout surface.
  const dx=carPos.x-fx*.19,dz=carPos.z-fz*.19;
  cam.position.set(dx,carPos.y+1.88,dz);
  vehicleNear.set(carPos.x+fx*14,carPos.y+1.25,carPos.z+fz*14);
 }else{
  const distance=6.9+Math.min(1.38,Math.abs(carSpeed)*.027),x=carPos.x-fx*distance,z=carPos.z-fz*distance;
  const back=clear(x,z)?1:.40,xx=carPos.x-fx*distance*back,zz=carPos.z-fz*distance*back;
  const rearDeck=roadLayer==='bridge'?nearestRoute(overpass,xx,zz):null;
  const yy=Math.max(carPos.y+(rearDeck?3.35:3.0),heightAt(xx,zz)+1.4,rearDeck?atRoute(overpass,rearDeck.s,rearDeck.side).y+3.05:-Infinity);
  const a=firstCarCam?1:1-Math.exp(-dt*10);
  cam.position.set(mixR(cam.position.x,xx,a),mixR(cam.position.y,yy,a),mixR(cam.position.z,zz,a));
  vehicleNear.set(carPos.x+fx*4,carPos.y+1.05,carPos.z+fz*4);
 }
 const fovTarget=68+(roadLayer==='ground'?smoothN(Math.abs(carSpeed)/60)*8:0);
 if(Math.abs(cam.fov-fovTarget)>.025){cam.fov=mixR(cam.fov,fovTarget,1-Math.exp(-dt*5.2));cam.updateProjectionMatrix();}
 firstCarCam=false;cam.lookAt(vehicleNear);
 $('#carInfo').textContent=Math.round(Math.abs(carSpeed)*3.6)+' km/h · '+tune.motorName.toUpperCase()+' · '+(carSpeed<-.25?'R':'M'+(physics.gear+1))+(roadLayer==='parking'?' · PARKING RIVAS CENTRO':carTrack?' · TÚNEL':roadLayer==='bridge'?' · PASO ELEVADO':drifting?' · DERRAPE':' · '+lastSurface);
}
