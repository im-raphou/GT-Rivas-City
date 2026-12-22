/*TIRES*/
const car=new T.Group();car.visible=false;scene.add(car);
const installedCars=new Map();
let carModel, chassis, wheels, carModelId;
function loadVehicle(id){
 if(!Object.hasOwn(playerModelSpecs,id))id='hatch';
 if(carModelId===id)return carModel;
 if(carModel)car.remove(carModel.group);
 if(!installedCars.has(id))installedCars.set(id,buildPlayerModel(id));
 carModel=installedCars.get(id);carModelId=id;
 car.add(carModel.group);chassis=carModel.shell;wheels=carModel.wheels;
 vehicleFX.setModel(carModel);renderer.shadowMap.needsUpdate=true;
 return carModel;
}
loadVehicle('hatch');
let drivingCar=false,carSpeed=0,carYaw=0,carTrack=null,tunnelChoice=0;
let roadLayer='ground',velocityX=0,velocityZ=0,slipMps=0,lastSkid=null,skidIndex=0,skidCount=0,firstCarCam=true;
let carAir=null,airCooldown=0,carRollover=null;
const VEHICLE_GRAVITY=9.81;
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
 if(roadLayer==='ground')return espiralRingHeight(x,z)??(heightAt(x,z)+wheelCurbHeight(x,z));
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
const driveViews=[{name:'Baja',behind:4.85,lift:1.88,fov:57,look:7.7},{name:'Amplia',behind:6.9,lift:3.0,fov:68,look:4},{name:'Capó',behind:-1.02,lift:.30,fov:71,look:23}];
let vehicleView=0;
try{const p=Number(localStorage.getItem('rivas.v60.vehicleView'));if(Number.isInteger(p)&&driveViews[p])vehicleView=p;}catch{}
function nextVehicleView(){
 vehicleView=(vehicleView+1)%driveViews.length;firstCarCam=true;
 const l=driveViews[vehicleView].name;$('#carView').textContent='CÁMARA · '+l;announce('Cámara: '+l);
 try{localStorage.setItem('rivas.v60.vehicleView',String(vehicleView));}catch{}
}
function verticalResponse(dt,fx,fz){
 const rx=Math.cos(carYaw),rz=-Math.sin(carYaw),tune=garage.tuning();
 if(carAir){
  chassisPitch=mixR(chassisPitch,clampN(Math.atan2(carAir.vy,Math.max(3,Math.abs(carSpeed)))+(carAir.pose?.pitch??0),-.43,.43),1-Math.exp(-dt*6.2));
  chassisRoll=mixR(chassisRoll,carAir.pose?.roll??0,1-Math.exp(-dt*5));chassis.rotation.set(chassisPitch,0,chassisRoll,'YXZ');
  chassis.position.y*=Math.exp(-dt*8);
  for(const w of wheels){
   const k=w.userData,target=k.base-.14;
   k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;
   k.y=clampN(k.y+k.v*dt,k.base-.24,k.base+.21);
   w.position.set(k.x,k.y,k.z).applyEuler(chassis.rotation).add(chassis.position);
   k.spin-=carSpeed/k.base*dt;k.spinner.rotation.x=k.spin;
   w.rotation.set(chassisPitch,w.rotation.y*Math.exp(-dt*5),chassisRoll,'YXZ');
  }
  return;
 }
 let front=0,rear=0,left=0,right=0,ground=0;
 for(const w of wheels){
  const k=w.userData,wx=carPos.x+rx*k.x-fx*k.z,wz=carPos.z+rz*k.x-fz*k.z;
  const y=clampN(yAtWheel(wx,wz)-carPos.y,-1.13,1.13), target=k.base+y;
  // Damped visual travel; the navigable road still owns the collision surface.
  k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;k.y=clampN(k.y+k.v*dt,k.base-.92,k.base+.92);
  w.position.set(k.x,k.y,k.z);w.rotation.x=w.rotation.z=0;
  if(k.z<0){
   front+=y*.5;
   const d=-physics.steer;
   if(Math.abs(d)<.002)w.rotation.y=d;
   else {const wb=carModel.spec.wheelbase,R=wb/Math.tan(Math.abs(d)),sign=Math.sign(d);w.rotation.y=Math.atan(wb/Math.max(.7,R+sign*k.x))*sign;}
  }else{rear+=y*.5;}
  if(k.x<0)left+=y*.5;else right+=y*.5;
  ground+=y*.25;
  const powered=carModelId==='hatch'?k.z<0:carModelId==='gt'||carModelId==='coupe'?k.z>0:true;
  const spin=powered?(physics.burnout||0)*42:0;
  k.spin-=(carSpeed/k.base+spin)*dt;k.spinner.rotation.x=k.spin;
 }
 chassisPitch=mixR(chassisPitch,clampN(Math.atan2(front-rear,carModel.spec.wheelbase)+physics.fx*.005,-.73,.73),1-Math.exp(-dt*11));
 chassisRoll=mixR(chassisRoll,clampN(Math.atan2(right-left,carModel.spec.width*.89)-physics.fy*.010,-.42,.42),1-Math.exp(-dt*10));
 chassis.rotation.set(chassisPitch,0,chassisRoll,'YXZ');
 chassis.position.y=mixR(chassis.position.y,ground*.38-physics.load*.13+tune.drop,1-Math.exp(-dt*11));
}
const carPos=new T.Vector3(),vehicleNear=new T.Vector3();
const SKID_CAP=640,skidGeo=new T.BufferGeometry();
const skidPos=new T.BufferAttribute(new Float32Array(SKID_CAP*18),3).setUsage(T.DynamicDrawUsage);
const skidTint=new T.BufferAttribute(new Float32Array(SKID_CAP*18),3).setUsage(T.DynamicDrawUsage);
skidGeo.setAttribute('position',skidPos);skidGeo.setAttribute('tread',skidTint);skidGeo.setDrawRange(0,0);
const skidUniforms={clock:{value:0},ink:{value:new T.Color(0x171617)}};
const skidMesh=new T.Mesh(skidGeo,new T.ShaderMaterial({
 uniforms:skidUniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
 vertexShader:'attribute vec3 tread; varying vec3 vTread; void main(){vTread=tread;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float clock;uniform vec3 ink;varying vec3 vTread;
  void main(){float edge=1.-smoothstep(.55,1.,abs(vTread.x));
   float age=1.-smoothstep(12.,38.,clock-vTread.z);
   float ribs=.94+.06*cos(vTread.x*18.);
   float alpha=edge*age*vTread.y*ribs;
   if(alpha<.008)discard;
   gl_FragColor=vec4(ink,alpha);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
}));
skidMesh.name='Huellas · contacto trasero';
skidMesh.onBeforeRender=()=>{skidUniforms.clock.value=performance.now()*.001;};
skidMesh.frustumCulled=false;scene.add(skidMesh);
function clearMotion(){carAir=null;airCooldown=0;carRollover=null;car.rotation.x=car.rotation.z=0;carSpeed=velocityX=velocityZ=slipMps=0;lastSkid=null;physics=RivasTires.init(carYaw);lastCollision=false;
 chassisPitch=chassisRoll=0;chassis.rotation.set(0,0,0);chassis.position.y=0;
 for(const w of wheels){w.userData.y=w.userData.base;w.userData.v=0;w.position.y=w.userData.base;w.rotation.y=0;}
}
// Owned car belongs to the world, independently of the first-person actor.
let carPlaced=false, parkedLayer='ground';
function setDriving(flag){
 if(!flag&&drivingCar){
  parkedLayer=roadLayer;
  car.position.copy(carPos);car.rotation.y=carYaw;
 }
 drivingCar=flag;car.visible=carPlaced;
 document.body.classList.toggle('driving',flag);
 const b=$('#carToggle');b.setAttribute('aria-pressed',String(flag));b.textContent=flag?'SALIR DEL COCHE':carPlaced?'SUBIR AL COCHE':'COCHE';
 if(!flag){carTrack=null;roadLayer='ground';if(cam.fov!==68){cam.fov=68;cam.updateProjectionMatrix();}clearMotion();$('#carInfo').textContent='';}
 else firstCarCam=true;
 renderKey='';renderer.shadowMap.needsUpdate=true;
}
function riding(pos,yaw){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 carPos.set(pos[0],heightAt(pos[0],pos[1]),pos[1]);carYaw=yaw;carPlaced=true;clearMotion();setDriving(true);
}
function surfaceDestination(pos){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 roadLayer='ground';carTrack=null;firstCarCam=true;clearMotion();
 carPos.set(pos[0],heightAt(pos[0],pos[1]),pos[1]);
}
function doorLandings(layer){
 const out=[],c=Math.cos(carYaw),s=Math.sin(carYaw),here=[carPos.x,carPos.z];
 for(const sign of [-1,1])for(const extra of [.59,.83]){
  const side=(carModel.spec.width*.5+extra)*sign;
  const x=here[0]+c*side-s*.28,z=here[1]-s*side-c*.28;
  const nav=navigation(x,z,layer,carPos.y,.32,here);
  if(nav&&nav.layer===layer&&Math.abs(nav.y-carPos.y)<.64)out.push({x,z,y:nav.y});
 }
 return out;
}
function parkedBlocks(x,y,z,layer){
 if(!carPlaced||drivingCar||Math.abs(y-carPos.y)>.80)return false;
 const dx=x-carPos.x,dz=z-carPos.z;
 if(Math.abs(dx)>4||Math.abs(dz)>4)return false;
 const c=Math.cos(carYaw),s=Math.sin(carYaw);
 return Math.abs(dx*c-dz*s)<carModel.spec.width*.47+.23&&Math.abs(dx*s+dz*c)<carModel.spec.length*.455+.23;
}
function leaveCar(){
 if(carAir){announce('Espera a aterrizar.');return;}
 if(carRollover){announce('Coche volcado. Reinicia para volver a conducir.');return;}
 if(Math.hypot(velocityX,velocityZ)>.85||Math.abs(carSpeed)>.85){announce('Detén el coche para bajar.');return;}
 const layer=roadLayer,p=doorLandings(layer)[0];
 if(!p){announce('No hay espacio junto a las puertas.');return;}
 setDriving(false);footJump.reset();
 walkLayer=layer;cam.position.set(p.x,p.y+1.72,p.z);
 yaw=carYaw;pitch=-.04;announce('A pie · el coche se queda aquí');
}
function toggleCar(){
 if(!active||cameraMode||garage.on||RivasInterior.active||commerce.isOpen)return;
 if(drivingCar){leaveCar();return;}
 if(footJump.airborne){announce('Aterriza antes de subir.');return;}
 const level=walkLayer;
 if(carPlaced){
  const from=[cam.position.x,cam.position.z],y=cam.position.y-1.72;
  const reachable=level===parkedLayer&&Math.abs(carPos.y-y)<.75&&doorLandings(parkedLayer).some(p=>{
   if(Math.hypot(p.x-from[0],p.z-from[1])>1.45)return false;
   for(let f=.25;f<=.75;f+=.25){
    const x=mixR(from[0],p.x,f),z=mixR(from[1],p.z,f);
    const floor=navigation(x,z,level,y,.32,from);
    if(!floor||floor.layer!==level||parkedBlocks(x,floor.y,z,level))return false;
   }
   return true;
  });
  if(!reachable){announce('Acércate a una puerta de tu coche.');return;}
  unlock();keys.clear();setMap(false);setAerial(false);
  roadLayer=parkedLayer;setDriving(true);
  announce('Al volante · conserva tu coche y sus mejoras');return;
 }
 if(level!=='ground'||noCarStair(cam.position.x,cam.position.z,1.1)){announce('Ve a la calle para sacar el coche por primera vez.');return;}
 const pos=landing(cam.position.x,cam.position.z,true);if(!pos)return;
 unlock();keys.clear();setMap(false);setAerial(false);
 riding(pos,yaw);announce('W/S acelera o frena · A/D gira · W + Espacio al parar prepara la salida');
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
const collisionAudit={contacts:0,slides:0,escapes:0,separations:0,trafficContacts:0};
function footprintDepth(x,z,dir,nav){
 const u=Math.sin(dir),v=Math.cos(dir);
 let depth=0;
 if(nav.layer==='parking'){
  const east=parkingBase.eastSeam;
  const nearMouth=(x-east.x)**2+(z-east.z)**2<109;
  for(const j of [1.01,-.96])for(const side of [.61,-.61]){
   const X=x-u*j+v*side,Z=z-v*j-u*side;
   // Over the shared apron, use existing road obstacles, not ramp walls
   // which physically end on the mall side of this seam.
   if(nearMouth&&(X-east.x)*east.dx+(Z-east.z)*east.dz>0){
    if(!clear(X,Z)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
    else if(Math.abs(heightAt(X,Z)-nav.y)>.79)depth=Math.max(depth,(Math.abs(heightAt(X,Z)-nav.y)-.79)*2.5);
    continue;
   }
   const n=parking.near(X,Z);
   depth=Math.max(depth,n.d-parking.width(n.s)*.5+.10);
  }
  return depth;
 }
 if(nav.layer==='ground'){
  const H0=heightAt(x,z),front=heightAt(x-u*1.25,z-v*1.25)-H0,back=heightAt(x+u*1.25,z+v*1.25)-H0;
  // A continuous incline rotates the wheelbase. Keep the old step guard for walls;
  // only an approximately planar, steep approach can use the pitch allowance.
  const localPitch=Math.abs(front+back)<.18&&Math.abs(front-back)>.90&&Math.max(Math.abs(front),Math.abs(back))<1.29?(front-back)/2.50:0;
  for(const [j,side] of [[1.14,0],[-1.06,0],[0,.66],[0,-.66],[.94,.56],[.94,-.56],[-.91,.56],[-.91,-.56]]){
   const X=x-u*j+v*side,Z=z-v*j-u*side;
   if(!clear(X,Z,true)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
   else if(Math.abs(heightAt(X,Z)-H0-j*localPitch)>.79)depth+=(Math.abs(heightAt(X,Z)-H0-j*localPitch)-.79)*2.5;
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
function driveContact(oldX,oldY,oldZ,oldYaw,X,Z,heading,vx,vz,throttle,steering,dt,airY=null){
 const layer=roadLayer,at=[oldX,oldZ],base={layer,y:oldY};
 let baseS,baseA;
 const probe=(x,z,dir,recover)=>{
  const nav=navigation(x,z,layer,oldY,.69,at);if(!nav)return null;
  const sd=footprintDepth(x,z,dir,nav),ad=trafficDepth(x,airY===null?nav.y:Math.max(nav.y,airY),z,dir,nav.layer).depth;
  if(sd<.0005&&ad<.0005)return {x,z,dir,nav};
  if(!recover)return null;
  baseS??=footprintDepth(oldX,oldZ,oldYaw,base);
  baseA??=trafficDepth(oldX,carAir?.y??oldY,oldZ,oldYaw,layer);
  const terrainImproves=sd<.0005||(baseS>.0005&&sd<baseS-.0001);
  const trafficImproves=ad<.0005||(baseA.depth>.0005&&ad<baseA.depth-.00002);
  return terrainImproves&&trafficImproves?{x,z,dir,nav,escape:true}:null;
 };
 const move=probe(X,Z,heading,false);if(move)return {...move,vx,vz};
 const target=navigation(X,Z,layer,oldY,.69,at);
 if(target&&layer!=='parking'){
  const contact=trafficDepth(X,airY===null?target.y:Math.max(target.y,airY),Z,heading,target.layer);
  if(contact.depth>=.0005&&footprintDepth(X,Z,heading,target)<.0005){
   baseA=trafficDepth(oldX,carAir?.y??oldY,oldZ,oldYaw,layer);
   const response=RivasAirContact.settle(vx,vz,contact.x,contact.z);
   if(baseA.depth<.0005){
    // Find the contact edge rather than rotating the displacement into a bounce.
    let lo=0,hi=1,safe={x:oldX,z:oldZ,dir:oldYaw,nav:base};
    const delta=Math.atan2(Math.sin(heading-oldYaw),Math.cos(heading-oldYaw));
    for(let i=0;i<7;i++){
     const t=(lo+hi)*.5,p=probe(mixR(oldX,X,t),mixR(oldZ,Z,t),oldYaw+delta*t,false);
     if(p){lo=t;safe=p;}else hi=t;
    }
    collisionAudit.contacts++;collisionAudit.trafficContacts++;
    AmbientTraffic.impact(contact.vehicle,response.impact);
    return {...safe,vx:response.vx,vz:response.vz,traffic:true};
   }
   // An NPC already overlapping can still be escaped via decreasing-depth probes.
   AmbientTraffic.impact(contact.vehicle,response.impact);
  }
 }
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
 if(correction)return {...correction,vx:vx*.94,vz:vz*.94,slide:true};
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
 baseA??=trafficDepth(oldX,carAir?.y??oldY,oldZ,oldYaw,layer);
 if(throttle&&baseA.depth>.0005){
  const k=Math.min(.031,.012+baseA.depth*.022),p=probe(oldX+baseA.x*k,oldZ+baseA.z*k,oldYaw,true);
  if(p){collisionAudit.separations++;return {...p,vx:0,vz:0};}
 }
 if(steering&&Math.abs(ang)>1e-5){
  const p=probe(oldX,oldZ,oldYaw+ang*.45,true);if(p)return {...p,vx:0,vz:0};
 }
 return null;
}
function markTyres(drifting,fx,fz,loose=false){
 if(!drifting||roadLayer!=='ground'||carAir||loose){lastSkid=null;return;}
 const x=carPos.x,z=carPos.z,model=carModelId,now=performance.now()*.001;
 const prior=lastSkid,d=prior?Math.hypot(prior.x-x,prior.z-z):Infinity;
 if(prior?.model===model&&d<.21)return;
 const s=clampN((slipMps-1.45)/5.8,0,1),p=clampN(Math.abs(physics.slipR)/.45,0,1);
 const half=carModel.spec.tire*(.48+s*.28+p*.09),opacity=.32+s*.30+p*.12;
 const contacts=wheels.filter(w=>w.userData.z>0).map(w=>{
  const k=w.userData;return [x-fz*k.x-fx*k.z,z+fx*k.x-fz*k.z];
 });
 lastSkid={x,z,model,now,half,opacity,contacts};
 if(prior?.model!==model||d>1.8||now-prior.now>.18)return;
 const good=([a,b])=>!outsideCut(a,b)&&!parking.isCut(a,b,.12)&&!noCarStair(a,b,.05)&&clear(a,b);
 let written=0;
 contacts.forEach(([bx,bz],j)=>{
  const [ax,az]=prior.contacts[j],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  if(len<.08||len>2)return;
  const ux=-dz/len,uz=dx/len;
  const edge=(x,z,w)=>[x+ux*w,z+uz*w];
  const quad=[edge(ax,az,-prior.half),edge(bx,bz,-half),edge(bx,bz,half),edge(ax,az,prior.half)];
  if(![[ax,az],[bx,bz],...quad].every(good))return;
  const y=quad.map(p=>yAtWheel(...p)+.053);
  if(Math.abs(y[0]-y[1])>.20+len*.85||Math.abs(y[2]-y[3])>.20+len*.85)return;
  const i=(skidIndex++%SKID_CAP)*18;
  for(const [k,q] of [0,1,2,0,2,3].entries()){
   skidPos.array.set([quad[q][0],y[q],quad[q][1]],i+k*3);
   const from=q===0||q===3;
   skidTint.array.set([q<2?-1:1,from?prior.opacity:opacity,from?prior.now:now],i+k*3);
  }
  skidCount=Math.min(SKID_CAP,skidCount+1);written++;
 });
 if(written){skidPos.needsUpdate=skidTint.needsUpdate=true;skidGeo.setDrawRange(0,skidCount*6);}
}
// Estimate chassis support over a short wheelbase, then compare the tangent
// trajectory under gravity against terrain ahead. No lift impulse is added.
function crestRelease(x,z,y,ux,uz,speed){
 if(speed<7)return null;
 const h=d=>heightAt(x+ux*d,z+uz*d);
 const support=d=>(h(d-1.10)+h(d+1.10))*.5;
 const center=support(0),last=support(-1.6),next=support(1.6);
 const past=(center-last)/1.6,ahead=(next-center)/1.6;
 const plane=(h(.8)-h(-.8))/1.6;
 const entry=(last-support(-3.20))/1.6;
 const grade=clampN(past+.45*Math.max(0,entry-past),plane-.075,plane+.18);
 const curvature=(ahead-past)/1.6; // d²h / ds²
 if(Math.abs(y-h(0))>.21||curvature*speed*speed> -VEHICLE_GRAVITY*1.13)return null;
 const vy=clampN(speed*grade,-23,23);
 const ball=d=>{const t=d/speed;return y+vy*t-.5*VEHICLE_GRAVITY*t*t;};
 // Check the real contact plane too: averaged axle heights alone can fire
 // just before the crest while there is still pavement under the car.
 if(ball(.34)-h(.34)<.005||ball(.66)-h(.66)<.014||ball(1.38)-Math.max(h(1.38),support(1.38))<.035
   ||ball(4.1)-support(4.1)<.105)return null;
 // Fixed obstacles, curb changes and protected junctions are not crest ramps.
 for(const d of [-2.3,0,1.55,3.55,5.25]){
  const X=x+ux*d,Z=z+uz*d;
  if(!clear(X,Z)||outsideCut(X,Z)||parking.isCut(X,Z,.25)||noCarStair(X,Z,.69)
     ||espiralRingHeight(X,Z)!==null||curbGrid.rise(X,Z)>.045)return null;
 }
 return {vy,grade,curvature};
}
const roofContactProbe=new T.Vector3();
function placeSettledWreck(){
 const {width:w,roof,length:L,cab,hood,tail}=carModel.spec;
 const ux=Math.cos(carYaw),uz=-Math.sin(carYaw),fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
 const x=carPos.x,z=carPos.z,h=(dx,dz)=>yAtWheel(x+dx,z+dz);
 const pitch=clampN(Math.atan2(h(fx*L*.34,fz*L*.34)-h(-fx*L*.34,-fz*L*.34),L*.68),-.75,.75);
 const bank=clampN(Math.atan2(h(ux*w*.38,uz*w*.38)-h(-ux*w*.38,-uz*w*.38),w*.76),-.9,.9);
 car.rotation.set(pitch,carYaw,carRollover.angle+bank,'YXZ');
 // The overturned collider rests on translated roof/body support points,
 // not just on the terrain directly below the car's centre.
 const points=[[roof,cab[1],cab[2],w*.37],[hood,-L*.48,cab[1],w*.44],[tail,cab[2],L*.48,w*.44]];
 let y=-Infinity;
 for(const [height,a,b,width] of points)for(const p of [-width,width,0])for(const q of [a,b,(a+b)*.5]){
  roofContactProbe.set(p,height,q).applyEuler(car.rotation);
  y=Math.max(y,h(roofContactProbe.x,roofContactProbe.z)-roofContactProbe.y);
 }
 car.position.y=y+.025;
}
function advanceRollover(dt){
 const state=RivasRollover.step(carRollover,dt);
 velocityX*=Math.exp(-dt*(state.settled?14:3.1));velocityZ*=Math.exp(-dt*(state.settled?14:3.1));
 const x=carPos.x+velocityX*dt,z=carPos.z+velocityZ*dt;
 const nav=navigation(x,z,'ground',carPos.y,.69,[carPos.x,carPos.z]);
 if(nav?.layer==='ground'&&footprintDepth(x,z,carYaw,nav)<.0005&&AmbientTraffic.contact(x,nav.y,z,carYaw).depth<.0005)
  carPos.set(x,nav.y,z);
 else {velocityX=velocityZ=0;}
 carSpeed=Math.hypot(velocityX,velocityZ);
 car.rotation.set(0,carYaw,state.angle,'YXZ');
 // Lift around the shell's centre and let the roof come to ground, not through it.
 car.position.copy(carPos);car.position.y+=Math.abs(Math.sin(state.angle))*carModel.spec.width*.49+
   (1-Math.cos(state.angle))*carModel.spec.roof*.46;
 if(state.settled)placeSettledWreck();
 chassis.rotation.set(0,0,0);chassis.position.y=0;
 for(const w of wheels){
  const k=w.userData;w.position.set(k.x,k.base,k.z);w.rotation.set(0,0,0);
 }
 const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
 const x0=carPos.x-fx*6.2,z0=carPos.z-fz*6.2;
 const a=1-Math.exp(-dt*10);
 cam.position.set(mixR(cam.position.x,x0,a),mixR(cam.position.y,Math.max(carPos.y+3.1,heightAt(x0,z0)+1.85),a),mixR(cam.position.z,z0,a));
 cam.lookAt(car.position.x,car.position.y+.55,car.position.z);
 physics.rpm=890;physics.drifting=false;lastSkid=null;
 vehicleFX.tick(dt,{brake:true});
 $('#carInfo').textContent=state.settled?'VOLCADO · R / VOLVER A LA PLAZA':'VOLCANDO';
}
function carStep(dt){
 if(carRollover){advanceRollover(dt);return;}
 const { throttle, steering, hand }=drivingInputs();
 airCooldown=Math.max(0,airCooldown-dt);const wasAir=carAir!==null,previousLayer=roadLayer,oldGround=wasAir?carAir.ground:carPos.y;
 const oldYaw=carYaw,mag=Math.hypot(velocityX,velocityZ),fx0=-Math.sin(carYaw),fz0=-Math.cos(carYaw);
 const surface=roadGrip(carPos.x,carPos.z,roadLayer);lastSurface=surface.name;
 const slope=clampN(-4.3*(yAtWheel(carPos.x+fx0*1.2,carPos.z+fz0*1.2)-yAtWheel(carPos.x-fx0*1.2,carPos.z-fz0*1.2))/2.4,-1.7,1.7);
 const grip=roadLayer.startsWith('tunnel')?surface.g*1.035:surface.g;
 physics.vx=velocityX;physics.vz=velocityZ;
 const tune=garage.tuning(),outside=roadLayer!=='parking';
 const maneuver=!outside||(mag<8&&carPos.x>-75&&carPos.x<165&&carPos.z>-80&&carPos.z<65&&parking.apertures.some(q=>q.some(p=>Math.hypot(p[0]-carPos.x,p[1]-carPos.z)<7)));
 if(!wasAir)RivasTires.step(physics,{throttle,turn:steering,hand,grip:grip*(outside?tune.traction:1),slope,mode:carMode,motor:tune.motor,model:tune.model,brakes:tune.brakes,suspension:tune.suspension,parking:!outside,maneuver,loose:surface.loose===true},dt);
 else {
  carAir.pose??=RivasAirContact.init(carYaw);
  const turn=RivasAirContact.tilt(carAir.pose,steering,throttle,dt);
  physics.vx*=Math.exp(-dt*.035);physics.vz*=Math.exp(-dt*.035);
  physics.yaw=turn;physics.yawRate=carAir.pose.yawRate;
  physics.drifting=false;physics.fx=physics.fy=0;
 }
 carYaw=physics.yaw;velocityX=physics.vx;velocityZ=physics.vz;
 // Keep tight underground bays manageable, without a hidden top-speed cap on streets.
 if(roadLayer==='parking'){const v=Math.hypot(velocityX,velocityZ);if(v>7){velocityX*=7/v;velocityZ*=7/v;}}
 const targetYaw=carYaw,x=carPos.x+velocityX*dt,z=carPos.z+velocityZ*dt;
 const airY=wasAir?carAir.y+carAir.vy*dt-.5*VEHICLE_GRAVITY*dt*dt:null;
 let hit=driveContact(carPos.x,oldGround,carPos.z,oldYaw,x,z,targetYaw,velocityX,velocityZ,wasAir?0:throttle,wasAir?0:steering,dt,airY);
 if(wasAir&&hit?.nav.layer!=='ground')hit=null;
 const moved=!!hit&&!hit.held;
 if(hit){
  carPos.set(hit.x,hit.nav.y,hit.z);roadLayer=hit.nav.layer;carYaw=physics.yaw=hit.dir;
  velocityX=hit.vx;velocityZ=hit.vz;
  if(hit.slide)collisionAudit.slides++;if(hit.escape)collisionAudit.escapes++;
 }else{
  carYaw=physics.yaw=oldYaw;velocityX*=Math.exp(-dt*20);velocityZ*=Math.exp(-dt*20);physics.yawRate*=Math.exp(-dt*6.2);
 }
 if(wasAir){
  const a=carAir,ground=hit?.nav.y??oldGround;
  a.ground=ground;a.time+=dt;
  a.y=airY;a.vy-=VEHICLE_GRAVITY*dt;
  if(a.y<=ground){carAir=null;airCooldown=a.time>.14?.45:.06;carPos.y=ground;}
  else carPos.y=a.y;
 }else if(!airCooldown&&previousLayer==='ground'&&roadLayer==='ground'&&hit&&!hit.held&&!hit.slide&&!hit.escape){
  const v=Math.hypot(velocityX,velocityZ);
  if(v>=7){
   const takeoff=crestRelease(carPos.x,carPos.z,hit.nav.y,velocityX/v,velocityZ/v,v);
   if(takeoff){
    carAir={ground:hit.nav.y,y:hit.nav.y+.010,vy:takeoff.vy,time:0,pose:RivasAirContact.init(carYaw)};carPos.y=carAir.y;
   }
  }
 }
 const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
 if(!carAir&&!wasAir&&hit&&!hit.traffic&&roadLayer==='ground'&&mag>9){
  const rx=Math.cos(carYaw),rz=-Math.sin(carYaw),side=velocityX*rx+velocityZ*rz;
  if(Math.abs(side)>7.1){
   const sx=Math.sign(side)*rx,sz=Math.sign(side)*rz,hl=carModel.spec.width*.49;
   const near=yAtWheel(carPos.x+sx*hl,carPos.z+sz*hl),far=yAtWheel(carPos.x-sx*hl,carPos.z-sz*hl);
   const shoulder=yAtWheel(carPos.x+sx*(hl+.52),carPos.z+sz*(hl+.52));
   const bank=far-near,fall=Math.max(0,far-shoulder);
   let roll=null;
   if(bank>=.46&&fall>=.57){
    const excess=near-shoulder-bank*.52/(2*hl),axle=carModel.spec.wheelbase*.47;
    let axleBank=0;
    for(const o of [-axle,axle]){
     const x=carPos.x+fx*o,z=carPos.z+fz*o;
     axleBank=Math.max(axleBank,yAtWheel(x-sx*hl,z-sz*hl)-yAtWheel(x+sx*hl,z+sz*hl));
    }
    roll=RivasRollover.trigger({sideSpeed:side,fall,bank,excess,axleBank,tall:carModelId==='offroad'?1:0});
   }
   if(roll){carRollover=roll;announce('¡Vuelco! R para reiniciar');advanceRollover(dt);return;}
  }
 }
 lastCollision=!!hit?.traffic||!moved&&mag>.55;
 carSpeed=Math.hypot(velocityX,velocityZ)*Math.sign(velocityX*fx+velocityZ*fz||1);
 slipMps=Math.abs(velocityX*Math.cos(carYaw)-velocityZ*Math.sin(carYaw));
 if(roadLayer.startsWith('tunnel')||roadLayer===puebloLevels.id){
  const r=routeById[roadLayer],p=nearestRoute(r,carPos.x,carPos.z);carTrack={r,s:p.s,offset:p.side};
 }else carTrack=null;
 const drifting=!carAir&&physics.drifting&&slipMps>1.45&&!lastCollision;
 markTyres(drifting,fx,fz,surface.loose===true);
 vehicleFX.tick(dt,{drift:drifting,burnout:physics.burnout>.10,frontDrive:carModelId==='hatch',dust:surface.loose===true,brake:throttle<0&&carSpeed>1.3||hand});
 car.position.copy(carPos);car.rotation.y=carYaw;
 verticalResponse(dt,fx,fz);
 let fovTarget=68;
 const setup=driveViews[vehicleView];
 if(roadLayer==='parking'){
  const n=parking.near(carPos.x,carPos.z),p=parking.sample(n.s), bx=carPos.x-fx*3.35,bz=carPos.z-fz*3.35,b=parking.near(bx,bz);
  const reach=parking.allowed(bx,bz,.12)?1:.48;
  const x=carPos.x-fx*3.35*reach,z=carPos.z-fz*3.35*reach;
  cam.position.set(x,Math.max(carPos.y+1.79,parking.floor(b.s)+1.85),z);
  vehicleNear.set(carPos.x+fx*5.7,carPos.y+1.10,carPos.z+fz*5.7);
 }else if(carTrack){
  const dx=carPos.x-fx*.19,dz=carPos.z-fz*.19;
  cam.position.set(dx,carPos.y+1.88,dz);
  vehicleNear.set(carPos.x+fx*14,carPos.y+1.25,carPos.z+fz*14);
 }else if(vehicleView===2){
  fovTarget=setup.fov+smoothN(Math.abs(carSpeed)/60)*4;
  const x=carPos.x+fx*1.02,z=carPos.z+fz*1.02,y=carPos.y+carModel.spec.hood+.30;
  cam.position.set(x,y,z);
  vehicleNear.set(carPos.x+fx*23,carPos.y+1.34+(carAir?Math.min(1.5,Math.max(-1.5,carAir.vy*.14)):0),carPos.z+fz*23);
 }else{
  const distance=setup.behind+Math.min(1.5,Math.abs(carSpeed)*.027);
  let back=1;
  for(let d=.8;d<distance;d+=.86)if(!clear(carPos.x-fx*d,carPos.z-fz*d)){back=Math.max(.31,(d-.36)/distance);break;}
  const xx=carPos.x-fx*distance*back,zz=carPos.z-fz*distance*back;
  const rearDeck=roadLayer==='bridge'?nearestRoute(overpass,xx,zz):null;
  const req=setup.lift+(rearDeck?.22:0);
  const yy=Math.max(carPos.y+req,heightAt(xx,zz)+1.20,rearDeck?atRoute(overpass,rearDeck.s,rearDeck.side).y+1.50:-Infinity);
  const a=firstCarCam?1:1-Math.exp(-dt*10);
  cam.position.set(mixR(cam.position.x,xx,a),mixR(cam.position.y,yy,a),mixR(cam.position.z,zz,a));
  vehicleNear.set(carPos.x+fx*setup.look,carPos.y+setup.lift*.46,carPos.z+fz*setup.look);
  fovTarget=setup.fov+(roadLayer==='ground'?smoothN(Math.abs(carSpeed)/60)*9:0);
 }
 if(Math.abs(cam.fov-fovTarget)>.025){cam.fov=mixR(cam.fov,fovTarget,1-Math.exp(-dt*5.2));cam.updateProjectionMatrix();}
 firstCarCam=false;cam.lookAt(vehicleNear);
 $('#carInfo').textContent=Math.round(Math.abs(carSpeed)*3.6)+' km/h · '+carModel.spec.name+' · '+tune.motorName.toUpperCase()+' · '+(carSpeed<-.25?'R':'M'+(physics.gear+1))+(carAir?' · EN EL AIRE':physics.burnout>.1?' · QUEMANDO RUEDA':physics.launchGrip>.09?' · SALIDA':roadLayer==='parking'?' · PARKING RIVAS CENTRO':carTrack?' · TÚNEL':roadLayer==='bridge'?' · PASO ELEVADO':drifting?' · DERRAPE':' · '+lastSurface);
}
