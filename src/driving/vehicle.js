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
let carAir=null,airCooldown=0;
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
  chassisPitch=mixR(chassisPitch,clampN(Math.atan2(carAir.vy,Math.max(3,Math.abs(carSpeed))),-.42,.42),1-Math.exp(-dt*6.2));
  chassisRoll*=Math.exp(-dt*5);chassis.rotation.set(chassisPitch,0,chassisRoll,'YXZ');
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
  k.spin-=carSpeed/k.base*dt;k.spinner.rotation.x=k.spin;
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
function clearMotion(){carAir=null;airCooldown=0;carSpeed=velocityX=velocityZ=slipMps=0;lastSkid=null;physics=RivasTires.init(carYaw);lastCollision=false;
 chassisPitch=chassisRoll=0;chassis.rotation.set(0,0,0);chassis.position.y=0;
 for(const w of wheels){w.userData.y=w.userData.base;w.userData.v=0;w.position.y=w.userData.base;w.rotation.y=0;}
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
 if(carAir){announce('Espera a aterrizar.');return;}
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
 if(level.startsWith('hall')||level.startsWith(puebloMetroSite.id)||level==='piruliWalk'||level==='bellaWalk'){announce('La pasarela es peatonal');return;}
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
   if(!clear(X,Z)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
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
function carStep(dt){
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
 else {physics.vx*=Math.exp(-dt*.035);physics.vz*=Math.exp(-dt*.035);physics.yawRate=0;physics.drifting=false;physics.fx=physics.fy=0;}
 carYaw=physics.yaw;velocityX=physics.vx;velocityZ=physics.vz;
 // Keep tight underground bays manageable, without a hidden top-speed cap on streets.
 if(roadLayer==='parking'){const v=Math.hypot(velocityX,velocityZ);if(v>7){velocityX*=7/v;velocityZ*=7/v;}}
 const targetYaw=carYaw,x=carPos.x+velocityX*dt,z=carPos.z+velocityZ*dt;
 let hit=driveContact(carPos.x,oldGround,carPos.z,oldYaw,x,z,targetYaw,velocityX,velocityZ,wasAir?0:throttle,wasAir?0:steering,dt);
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
  a.y+=a.vy*dt-.5*VEHICLE_GRAVITY*dt*dt;a.vy-=VEHICLE_GRAVITY*dt;
  if(a.y<=ground){carAir=null;airCooldown=a.time>.14?.45:.06;carPos.y=ground;}
  else carPos.y=a.y;
 }else if(!airCooldown&&previousLayer==='ground'&&roadLayer==='ground'&&hit&&!hit.held&&!hit.slide&&!hit.escape){
  const v=Math.hypot(velocityX,velocityZ);
  if(v>=7){
   const takeoff=crestRelease(carPos.x,carPos.z,hit.nav.y,velocityX/v,velocityZ/v,v);
   if(takeoff){
    carAir={ground:hit.nav.y,y:hit.nav.y+.010,vy:takeoff.vy,time:0};carPos.y=carAir.y;
   }
  }
 }
 const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
 lastCollision=!moved&&mag>.55;
 carSpeed=Math.hypot(velocityX,velocityZ)*Math.sign(velocityX*fx+velocityZ*fz||1);
 slipMps=Math.abs(velocityX*Math.cos(carYaw)-velocityZ*Math.sin(carYaw));
 if(roadLayer.startsWith('tunnel')||roadLayer===puebloLevels.id){
  const r=routeById[roadLayer],p=nearestRoute(r,carPos.x,carPos.z);carTrack={r,s:p.s,offset:p.side};
 }else carTrack=null;
 const drifting=!carAir&&physics.drifting&&slipMps>1.45&&!lastCollision;
 markTyres(drifting,fx,fz,surface.loose===true);
 vehicleFX.tick(dt,{drift:drifting,dust:surface.loose===true,brake:throttle<0&&carSpeed>1.3||hand});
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
 $('#carInfo').textContent=Math.round(Math.abs(carSpeed)*3.6)+' km/h · '+carModel.spec.name+' · '+tune.motorName.toUpperCase()+' · '+(carSpeed<-.25?'R':'M'+(physics.gear+1))+(carAir?' · EN EL AIRE':roadLayer==='parking'?' · PARKING RIVAS CENTRO':carTrack?' · TÚNEL':roadLayer==='bridge'?' · PASO ELEVADO':drifting?' · DERRAPE':' · '+lastSurface);
}
