/*TIRES*/
const car=new T.Group();car.visible=false;scene.add(car);
const installedCars=new Map();let secondaryParked=null;let resetBorrowedVehicle=()=>{};
let carModel, chassis, wheels, carModelId;
function loadVehicle(id){
 if(!Object.hasOwn(playerModelSpecs,id))id='hatch';
 if(carModelId===id)return carModel;
 if(carModel){carModel.doors.forEach((_,i)=>carModel.setDoor(i,0));car.remove(carModel.group);}
 if(!installedCars.has(id)){const m=buildPlayerModel(id);if(m.spec.externalId){m.originalShell404=m.shell.children.filter(x=>x!==m.driver);m.originalWheels404=new Map(m.wheels.map(w=>[w,[...w.userData.spinner.children,...w.children.filter(x=>x!==w.userData.spinner)]]));}installedCars.set(id,m);}

 carModel=installedCars.get(id);carModelId=id;installedCars.delete(id);installedCars.set(id,carModel);
 car.add(carModel.group);chassis=carModel.shell;wheels=carModel.wheels;
 vehicleFX.setModel(carModel);renderer.shadowMap.needsUpdate=true;
 // Keep the active model and a single previous external model in mobile memory.
 const cached=[...installedCars.entries()].filter(([k,m])=>k!==id&&m.spec.externalId&&m!==secondaryParked?.model);const keep=externalVehicles404.variant()==='phone'?1:3;while(cached.length>keep){const [k,m]=cached.shift();externalVehicles404.evict(m);installedCars.delete(k);}
 return carModel;
}
loadVehicle('hatch');
let drivingCar=false,carSpeed=0,carYaw=0,carTrack=null,tunnelChoice=0;
let roadLayer='ground',velocityX=0,velocityZ=0,slipMps=0,lastSkid=null,skidIndex=0,skidCount=0,firstCarCam=true;
let carAir=null,airCooldown=0,carRollover=null;
const VEHICLE_GRAVITY=9.81;
let physics=RivasTires.init(),carMode=0,lastSurface='ASFALTO',chassisPitch=0,chassisRoll=0,lastCollision=false;
let impactPitch=0,impactRoll=0;
let rideTransfer=null,coastCar=null,footInertia=null,transferBlend=null;
const contactMap=document.createElement('canvas');contactMap.width=contactMap.height=512;
const contactContext=contactMap.getContext('2d',{willReadFrequently:true});if(atlasCache698){contactContext.putImageData(new ImageData(atlasCache698.contact,512,512),0,0);}else contactContext.drawImage(atlas,0,0,512,512);
const contactData=contactContext.getImageData(0,0,512,512).data;
if(atlasState381.enabled){texture.image=contactMap;texture.needsUpdate=true;atlasState381.stage='preview';performance.mark('rivas-atlas-preview381');if(mobileEconomy403){atlas.width=atlas.height=1;atlasState381.stage='economy';performance.mark('rivas-atlas-economy403');}}
/* Contact surface lookup uses the same vector roads/material tags used by
 * urbanRoads. Raster remains fallback for unclassified ground. Coefficients
 * are game dry-surface assumptions, not measured local friction. */
const RivasVectorGrip515=(()=>{
 const DRIVE=new Set(['motorway','motorway_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','service','unclassified','living_street']);
 const PAVED=Object.freeze({g:1.04,name:'ASFALTO'}),PAVER=Object.freeze({g:.89,name:'ADOQUÍN'}),CONCRETE=Object.freeze({g:.98,name:'HORMIGÓN'}),GRAVEL=Object.freeze({g:.68,name:'GRAVA',loose:true});
 const MATERIALS=[PAVED,PAVER,CONCRETE,GRAVEL];
 const SURFACE=(c,s)=>['gravel','unpaved','compacted','ground','dirt'].includes(s)?3:s==='paving_stones'||c==='living_street'?1:s==='concrete'?2:0;
 function make(rows,core,expansion,expTags,corridors=[],exclude=()=>false){
  const cell=32,grid=new Map(),edges=new Map(),seen=new Set(),typed=[0,0,0,0],key=(a,b)=>a*65536+b+32768;
  const point=p=>p[0].toFixed(2)+':'+p[1].toFixed(2),edge=(a,b)=>{const u=point(a),v=point(b);return u<v?u+'|'+v:v+'|'+u;};
  for(const [q,w,c,one,n,s] of core||[])if(DRIVE.has(c))for(let i=1;i<q.length;i++)edges.set(edge(q[i-1],q[i]),[w,s]);
  const tags=new Map(expansion.map((r,i)=>[r,expTags[i]]));
  let segments=0,refs=0;
  function insert(a,b,w,kind,motor=false){const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz;if(L<.01||!(w>.1))return;
   const r=[a[0],a[1],dx,dz,1/L,w*w,kind,motor];segments++;typed[kind]++;
   for(let ix=Math.floor((Math.min(a[0],b[0])-w)/cell);ix<=Math.floor((Math.max(a[0],b[0])+w)/cell);ix++)for(let iz=Math.floor((Math.min(a[1],b[1])-w)/cell);iz<=Math.floor((Math.max(a[1],b[1])+w)/cell);iz++){
    const k=key(ix,iz),v=grid.get(k);if(v)v.push(r);else grid.set(k,[r]);refs++;
   }
  }
  for(const row of rows){const [q,w,c]=row,tag=tags.get(row);if(!DRIVE.has(c)||q.length<2||c.startsWith('motorway')&&!tag||exclude(row,tag))continue;
   for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],k=edge(a,b);if(seen.has(k)||Math.hypot(b[0]-a[0],b[1]-a[1])<.10)continue;seen.add(k);const detail=edges.get(k),width=detail?.[0]||w,s=detail?.[1]||tag?.[4];insert(a,b,Math.max(.15,width*.5-.10),SURFACE(c,s));}
  }
  // Dedicated motorway/ramp geometry supersedes general road centerlines.
  for(const c of corridors)if(c.type==='motor'||c.type==='ramp')insert(c.a,c.b,Math.max(.15,c.half-.20),0,true);
  function at(x,z){let best=-1,min=Infinity;const ix=Math.floor(x/cell),iz=Math.floor(z/cell);
   for(const r of grid.get(key(ix,iz))||[]){const [a,b,dx,dz,inv,w2,kind,motor]=r,t0=((x-a)*dx+(z-b)*dz)*inv;
    // Motorway lookup retains the old finite strip (no rounded end extending
    // onto adjacent ground); ordinary roads have rounded join coverage.
    if(motor&&(t0<-.31*Math.sqrt(inv)||t0>1+.31*Math.sqrt(inv)))continue;
    const t=motor?t0:Math.max(0,Math.min(1,t0)),u=x-a-dx*t,v=z-b-dz*t,d=u*u+v*v;if(d>=w2)continue;
    if(motor)return PAVED;
    const score=d/w2;if(score<min){min=score;best=kind;}
   }
   return best<0?null:MATERIALS[best];
  }
  return {at,stats:{segments,refs,cells:grid.size,bySurface:typed}};
 }
 return {make,materialFor:(c,s)=>MATERIALS[SURFACE(c,s)]};
})();
let vectorGrip515=null;
function roadGrip(x,z,layer){
 if(layer==='parking')return {name:'PARKING',g:.89};
 if(layer!=='ground')return {g:.98,name:(layer==='bridge'||(layer.startsWith('metroBridge')||(layer.startsWith('outerBridge')||(layer===futuraViaduct.id||layer.startsWith('entry17')))))?'PUENTE':'TÚNEL'};
 const parkingMouth=x>-75&&x<165&&z>-80&&z<65&&parking.apertures.some(q=>q.some(p=>Math.hypot(p[0]-x,p[1]-z)<7));
if(!parkingMouth){
 vectorGrip515??=RivasVectorGrip515.make(D.r,D.coreRoadSurvey?.roads,EXPANSION.r,EXPANSION.rTags,corridorRows,(row,tag)=>{const q=row[0];return !!(tag&&(outerBridges.omit(q,tag[0])||tag[0]==='30111327'))||gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q);});
 const mapped=vectorGrip515.at(x,z);if(mapped)return mapped;
 // Sidewalk geometry is an explicit surface, never sampled as grass.
 if(curbGrid.sidewalkBlocked(x,z)&&!curbGrid.carriageway(x,z))return {g:.89,name:'PAVIMENTO'};
}
const u=clampN(Math.floor((x-H.x0)/tw*512),0,511), v=clampN(Math.floor((z-H.z0)/th*512),0,511),i=(v*512+u)*4;
 const r=contactData[i],b=contactData[i+2],g=contactData[i+1];
 if((b>=r-4&&r<135)||nearCorridors(x,z,-.20).some(([C])=>C.type==='motor'))return {g:1.04,name:'ASFALTO'};
 if(g>r+6)return {g:.56,name:'HIERBA',loose:true};
 return {g:.89,name:'PAVIMENTO'};
}
function yAtWheel(x,z){
 if(roadLayer==='ground')return espiralRingHeight(x,z)??(contactGround744(x,z)+wheelCurbHeight(x,z));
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
 const l=carModel?.spec?.bike&&vehicleView===2?'Casco':driveViews[vehicleView].name;$('#carView').textContent='CÁMARA · '+l;announce('Cámara: '+l);
 try{localStorage.setItem('rivas.v60.vehicleView',String(vehicleView));}catch{}
}
function verticalResponse(dt,fx,fz){
 impactPitch*=Math.exp(-dt*7);impactRoll*=Math.exp(-dt*7.5);
 if(carModel.driver){carModel.driver.visible=drivingCar&&!garage.on&&carModel.externalState==='ready';carModel.driver.userData.arms.rotation.z=clampN(physics.steer*.7,-.20,.20);}
 if(carModel.spec.bike){const tune=garage.tuning(),front=wheels[0],back=wheels[1],g=carModel.group;let yF=0,yR=0;
  if(carAir){g.rotation.z=mixR(g.rotation.z,carAir.pose?.roll??0,1-Math.exp(-dt*5));chassis.rotation.x=mixR(chassis.rotation.x,clampN(Math.atan2(carAir.vy,Math.max(3,Math.abs(carSpeed))),-.55,.55),1-Math.exp(-dt*5));}
  else {for(const w of wheels){const k=w.userData,y=clampN(yAtWheel(carPos.x-fx*k.z,carPos.z-fz*k.z)-carPos.y,-.8,.8),target=k.base+y;k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;k.y=clampN(k.y+k.v*dt,k.base-.45,k.base+.45);w.position.y=k.y;if(k.z<0)yF=y;else yR=y;}
   const lean=Math.abs(carSpeed)<.5?0:clampN(-Math.atan2(physics.fy??0,9.81),-.78,.78)*clampN(Math.abs(carSpeed)/3,0,1);g.rotation.z=mixR(g.rotation.z,lean,1-Math.exp(-dt*8));chassis.rotation.x=mixR(chassis.rotation.x,clampN(Math.atan2(yF-yR,carModel.spec.wheelbase)+physics.fx*.004,-.55,.55),1-Math.exp(-dt*12));chassis.position.y=mixR(chassis.position.y,(yF+yR)*.18+tune.drop,1-Math.exp(-dt*11));}
  for(const w of wheels){const k=w.userData;w.rotation.y=k.z<0?-physics.steer:0;k.spin-=carSpeed/k.base*dt;k.spinner.rotation.x=k.spin;}
  if(carModel.rider){carModel.rider.visible=drivingCar&&!garage.on;carModel.rider.position.copy(chassis.position);carModel.rider.quaternion.copy(chassis.quaternion);}return;
 }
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
   w.rotation.set(chassisPitch,w.rotation.y*Math.exp(-dt*5),chassisRoll+(k.camber||0),'YXZ');
  }
  return;
 }
 let front=0,rear=0,left=0,right=0,ground=0;
 const multi=!!carModel.spec.multiAxle&&wheels.length!==4,three=multi&&!!carModel.spec.threeWheel,drum=!!carModel.spec.drumVehicle,support=[],drumSupport=[],frontCount=multi?wheels.filter(w=>w.userData.steerAxle).length:2,rearCount=multi?wheels.length-frontCount:2,leftCount=multi?wheels.filter(w=>w.userData.x<0).length:2,rightCount=multi?wheels.length-leftCount:2;
 for(const w of wheels){
  const k=w.userData,wx=carPos.x+rx*k.x-fx*k.z,wz=carPos.z+rz*k.x-fz*k.z;
  let y=clampN(yAtWheel(wx,wz)-carPos.y,-1.13,1.13);if(drum){const half=carModel.spec.tire*.45,l=clampN(yAtWheel(wx-rx*half,wz-rz*half)-carPos.y,-1.13,1.13),r=clampN(yAtWheel(wx+rx*half,wz+rz*half)-carPos.y,-1.13,1.13);drumSupport.push([l,r]);y=(l+r)*.5;}const target=k.base+y;if(three)support.push([k.x,k.z,y]);
  // Damped visual travel; the navigable road still owns the collision surface.
  k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;k.y=clampN(k.y+k.v*dt,k.base-.92,k.base+.92);
  w.position.set(k.x,k.y,k.z);w.rotation.x=0;w.rotation.z=k.camber||0;
  const frontAxis=multi?k.steerAxle:k.z<0,steers=carModel.spec.rearSteer?k.z>0:frontAxis;if(frontAxis)front+=y/frontCount;else rear+=y/rearCount;
  if(steers){
   const d=-physics.steer*(carModel.spec.rearSteer?-1:1);
   if(Math.abs(d)<.002)w.rotation.y=multi?d*k.steerLever/carModel.spec.wheelbase:d;
   else {const wb=carModel.spec.wheelbase,R=wb/Math.tan(Math.abs(d)),sign=Math.sign(d),lever=multi?k.steerLever:wb;w.rotation.y=Math.atan(lever/Math.max(.7,R+sign*k.x))*sign;}
  }else{if(multi||carModel.spec.rearSteer)w.rotation.y=0;}
  if(k.x<0)left+=y/leftCount;else right+=y/rightCount;
  ground+=y/(multi?wheels.length:4);
  const drivetrain=carModel.spec.drivetrain||(carModelId==='hatch'?'fwd':carModelId==='gt'||carModelId==='coupe'||carModelId==='m4'?'rwd':'awd');const powered=multi&&typeof k.powered==='boolean'?k.powered:drivetrain==='fwd'?(multi?steers:k.z<0):drivetrain==='rwd'?(multi?!steers:k.z>0):true;
  const spin=powered?(physics.burnout||0)*42:0;
  k.spin-=(carSpeed/k.base+spin)*dt;k.spinner.rotation.x=k.spin;
 }
 if(drum&&drumSupport.length===2){left=(drumSupport[0][0]+drumSupport[1][0])*.5;right=(drumSupport[0][1]+drumSupport[1][1])*.5;}let pitchGround=Math.atan2(front-rear,carModel.spec.wheelbase),rollGround=Math.atan2(right-left,drum?carModel.spec.tire*.9:carModel.spec.width*.89);
 // The three physical contacts define a support plane, including an asymmetric sidecar.
 if(three&&support.length===3){const mx=support.reduce((a,p)=>a+p[0]/3,0),mz=support.reduce((a,p)=>a+p[1]/3,0),my=support.reduce((a,p)=>a+p[2]/3,0);let xx=0,zz=0,xz=0,xy=0,zy=0;for(const [x,z,y] of support){const X=x-mx,Z=z-mz,Y=y-my;xx+=X*X;zz+=Z*Z;xz+=X*Z;xy+=X*Y;zy+=Z*Y;}const det=xx*zz-xz*xz;if(det>1e-6){const sx=(xy*zz-zy*xz)/det,sz=(zy*xx-xy*xz)/det;pitchGround=Math.atan(-sz);rollGround=Math.atan(sx);ground=clampN(my-sx*mx-sz*mz,-1.13,1.13);}}
 chassisPitch=mixR(chassisPitch,clampN(pitchGround+physics.fx*.005+impactPitch,-.73,.73),1-Math.exp(-dt*11));
 chassisRoll=mixR(chassisRoll,clampN(rollGround-physics.fy*.010+impactRoll,-.42,.42),1-Math.exp(-dt*10));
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
function clearMotion(){cancelRideTransfer();carAir=null;airCooldown=0;carRollover=null;car.rotation.x=car.rotation.z=0;carSpeed=velocityX=velocityZ=slipMps=0;lastSkid=null;physics=RivasTires.init(carYaw);lastCollision=false;
 chassisPitch=chassisRoll=impactPitch=impactRoll=0;if(carModel?.spec?.bike)carModel.group.rotation.set(0,0,0);chassis.rotation.set(0,0,0);chassis.position.y=0;
 for(const w of wheels){w.userData.y=w.userData.base;w.userData.v=0;w.position.y=w.userData.base;w.rotation.y=0;}
}
// Owned car belongs to the world, independently of the first-person actor.
let carPlaced=false, parkedLayer='ground';
function setDriving(flag){if(rideTransfer)cancelRideTransfer();
 if(!flag&&drivingCar){
  parkedLayer=roadLayer;
  car.position.copy(carPos);car.rotation.y=carYaw;
 }
 drivingCar=flag;car.visible=carPlaced;if(carModel.rider)carModel.rider.visible=flag;if(carModel.driver)carModel.driver.visible=flag&&carModel.externalState==='ready';
 document.body.classList.toggle('driving',flag);
 const b=$('#carToggle');b.setAttribute('aria-pressed',String(flag));b.textContent=carModel.spec.bike?(flag?'BAJAR DE LA MOTO':carPlaced?'SUBIR A LA MOTO':'MOTO'):(flag?'SALIR DEL COCHE':carPlaced?'SUBIR AL COCHE':'COCHE');
 if(!flag){carTrack=null;roadLayer='ground';if(cam.fov!==68){cam.fov=68;cam.updateProjectionMatrix();}clearMotion();$('#carInfo').textContent='';}
 else firstCarCam=true;
 renderKey='';renderer.shadowMap.needsUpdate=true;
}
function riding(pos,yaw){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 carPos.set(pos[0],contactGround744(pos[0],pos[1]),pos[1]);carYaw=yaw;carPlaced=true;clearMotion();setDriving(true);
 // Quick travel buttons can close the map before changing carPos. Refresh
 // any visible minimap now so it cannot retain the previous marker through
 // a long foreground render frame. Normal RAF updates remain unchanged.
 if(active&&typeof minimap==='function'&&mapEl.getClientRects().length>0)minimap();

}
function surfaceDestination(pos){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 roadLayer='ground';carTrack=null;firstCarCam=true;clearMotion();
 carPos.set(pos[0],contactGround744(pos[0],pos[1]),pos[1]);
}
function doorLandings(layer){
 const out=[],c=Math.cos(carYaw),s=Math.sin(carYaw),here=[carPos.x,carPos.z];
 for(const sign of [-1,1])for(const extra of [.59,.83]){
  const side=(carModel.spec.width*.5+extra)*sign;
  const x=here[0]+c*side-s*.28,z=here[1]-s*side-c*.28;
  const nav=navigation(x,z,layer,carPos.y,.32,here);
  if(nav&&nav.layer===layer&&Math.abs(nav.y-carPos.y)<.64)out.push({x,z,y:nav.y,sign,door:sign<0?0:1});
 }
 return out;
}
function parkedBlocks(x,y,z,layer){if(secondaryBlocks(x,y,z,layer))return true;
 if(!carPlaced||drivingCar||Math.abs(y-carPos.y)>.80)return false;
 const dx=x-carPos.x,dz=z-carPos.z;
 const reach=carModel.spec.heavy?Math.max(4,carModel.spec.length*.6):4;if(Math.abs(dx)>reach||Math.abs(dz)>reach)return false;
 const c=Math.cos(carYaw),s=Math.sin(carYaw);
 return Math.abs(dx*c-dz*s)<carModel.spec.width*.47+.23&&Math.abs(dx*s+dz*c)<carModel.spec.length*.455+.23;
}
function cancelRideTransfer(){
if(rideTransfer){vehicleFX.transferDoor(rideTransfer.door,0);rideTransfer=null;}
coastCar=null;footInertia=null;transferBlend=null;
}
const transferCamera=new T.PerspectiveCamera(67,1,.1,mobileLite?750:1800);
let transferSerial=0,lastTransfer=null;
const trVec=new T.Vector3(),trLook=new T.Vector3(),trQuat=new T.Quaternion(),trLookCam=new T.PerspectiveCamera();
const trSmooth=x=>{x=clampN(x,0,1);return x*x*(3-2*x);};
const trYaw=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
function seatPose(side){
const rightX=Math.cos(carYaw),rightZ=-Math.sin(carYaw),forwardX=-Math.sin(carYaw),forwardZ=-Math.cos(carYaw),spec=carModel.spec;
const rig=spec.externalId?globalThis.__RIVAS_VEHICLE_ASSETS__?.[spec.externalId]?.rig:null;
const y=Number.isFinite(rig?.seat)?rig.seat:spec.bike?.76:clampN(spec.roof*.43,.48,1.35);
const lateral=spec.bike?0:clampN(spec.width*.23,.26,.57)*side;
const longitudinal=spec.bike?-.08:clampN(spec.wheelbase*.12,.15,.4);
return {x:carPos.x+rightX*lateral+forwardX*longitudinal,y:carPos.y+y-.58,z:carPos.z+rightZ*lateral+forwardZ*longitudinal};
}
function beginCoast(){
const speed=Math.hypot(velocityX,velocityZ);
return speed>.85?{vx:velocityX,vz:velocityZ,yaw:carYaw,layer:roadLayer,age:0,speed}:null;
}
function advanceCoast(dt){
const s=coastCar;if(!s)return;
for(let left=Math.min(dt,.25);left>1e-6&&s.speed>.17;){
const h=Math.min(left,1/60);left-=h;
const old=s.speed,slow=Math.max(0,old-(.85+.055*old+.00085*old*old)*h),ratio=old?slow/old:0;
const vx=s.vx*ratio,vz=s.vz*ratio,x=carPos.x+(s.vx+vx)*.5*h,z=carPos.z+(s.vz+vz)*.5*h,here=[carPos.x,carPos.z];
const nav=navigation(x,z,s.layer,carPos.y,.69,here);
if(!nav||footprintDepth(x,z,s.yaw,nav)>.0005||trafficDepth(x,nav.y,z,s.yaw,nav.layer).depth>.0005){s.vx=s.vz=s.speed=0;break;}
carPos.set(x,nav.y,z);s.layer=nav.layer;s.vx=vx;s.vz=vz;s.speed=slow;s.age+=h;
for(const w of wheels){const k=w.userData;k.spin-=slow/(k.base||.34)*h;k.spinner.rotation.x=k.spin;w.rotation.y*=Math.exp(-h*4);}
}
car.position.copy(carPos);car.rotation.y=s.yaw;parkedLayer=s.layer;
if(drivingCar){roadLayer=s.layer;carSpeed=s.speed*Math.sign(s.vx*-Math.sin(s.yaw)+s.vz*-Math.cos(s.yaw)||1);velocityX=s.vx;velocityZ=s.vz;}
if(s.speed<=.17&&!rideTransfer)coastCar=null;
}
function stepFootInertia(dt){
const s=footInertia;if(!s)return;
const step=Math.min(dt,.1),here=[cam.position.x,cam.position.z],basis=cam.position.y-1.72;
const nx=here[0]+s.vx*step,nz=here[1]+s.vz*step;
let moved=false;
for(const [x,z] of [[nx,nz],[nx,here[1]],[here[0],nz]]){
const n=navigation(x,z,walkLayer,basis,.32,here);
if(n&&n.layer===walkLayer&&!parkedBlocks(x,n.y,z,n.layer)){cam.position.set(x,n.y+1.72,z);moved=true;break;}
}
s.vx*=Math.exp(-step*5.2);s.vz*=Math.exp(-step*5.2);s.left-=step;
if(!moved||s.left<=0||Math.hypot(s.vx,s.vz)<.5)footInertia=null;
}
function startRideTransfer(kind,p,from=null){
if(rideTransfer||!p)return false;
const moving=kind==='exit'&&Math.hypot(velocityX,velocityZ)>.85;
const origin=(!drivingCar&&walkerView.enabled)?walkerView.view:cam;
const seat=seatPose(p.sign),actor=kind==='enter'?{x:from.x,y:from.y,z:from.z}:seat;
rideTransfer={kind,moving,serial:++transferSerial,t:0,duration:moving?.72:kind==='enter'?1.32:1.15,side:p.sign,door:p.door,layer:kind==='enter'?parkedLayer:roadLayer,p,from:from??seat,actor,seated:kind==='exit'?1:0,crouch:0,walk:0,heading:kind==='enter'?yaw:carYaw,origin:origin.position.clone(),originQ:origin.quaternion.clone(),originFov:origin.fov,doorOpen:0};
if(moving)coastCar=beginCoast();
else {coastCar=null;velocityX=velocityZ=carSpeed=0;physics.vx=physics.vz=0;}
transferBlend=null;keys.clear();unlock();setMap(false);setAerial(false);
if(carModel.driver)carModel.driver.visible=false;if(carModel.rider)carModel.rider.visible=false;
announce(kind==='enter'?'Subiendo al vehículo…':moving?'Saliendo del vehículo en movimiento…':'Bajando del vehículo…');return true;
}
function finishRideTransfer(s){
const pose={...s.actor},cameraStart=transferCamera.position.clone(),cameraQ=transferCamera.quaternion.clone(),cameraFov=transferCamera.fov,keep=s.moving?coastCar:null;
const release=keep?{vx:keep.vx*.72,vz:keep.vz*.72,left:.68}:null;
vehicleFX.transferDoor(s.door,0);rideTransfer=null;keys.clear();
if(s.kind==='enter'){roadLayer=parkedLayer;setDriving(true);announce('Al volante · conserva tu coche y sus mejoras');}
else{const layer=s.layer;setDriving(false);coastCar=keep;footJump.reset();walkLayer=layer;cam.position.set(pose.x,pose.y+1.72,pose.z);yaw=carYaw;pitch=-.04;footInertia=release;announce(s.moving?'Ya estás fuera · el coche sigue por inercia':'A pie · el coche se queda aquí');}
transferBlend={t:0,duration:.28,start:cameraStart,q:cameraQ,fov:cameraFov};lastTransfer={kind:s.kind,moving:s.moving,serial:s.serial,completed:true,actor:[pose.x,pose.y,pose.z],car:[carPos.x,carPos.y,carPos.z],layer:s.layer};
}
function tickRideTransfer(dt){
const s=rideTransfer;if(!s)return;
keys.clear();if(s.moving){advanceCoast(dt);s.layer=coastCar?.layer??s.layer;const p=doorLandings(s.layer).find(v=>v.sign===s.side);
if(!p){const keep=coastCar;vehicleFX.transferDoor(s.door,0);rideTransfer=null;coastCar=null;if(keep){velocityX=keep.vx;velocityZ=keep.vz;carSpeed=keep.speed;roadLayer=keep.layer;physics.vx=velocityX;physics.vz=velocityZ;}else velocityX=velocityZ=carSpeed=0;firstCarCam=true;announce('No hay espacio libre junto a la puerta.');return;}s.p=p;}
s.t=Math.min(s.duration,s.t+Math.min(.18,dt));
const t=s.t/s.duration,p=s.p,seat=seatPose(s.side);let a,b,u;
if(s.kind==='enter'){
if(t<.27){a=s.from;b=p;u=trSmooth(t/.27);s.seated=0;s.walk=Math.sin(t*23)*.75;s.heading=trYaw(yaw,carYaw-s.side*Math.PI*.5,u);}
else{a=p;b=seat;u=trSmooth((t-.36)/.44);s.seated=u;s.walk=Math.sin(u*Math.PI)*.50;s.heading=trYaw(carYaw-s.side*Math.PI*.5,carYaw,u);}
s.doorOpen=trSmooth((t-.23)/.17)*(1-trSmooth((t-.80)/.20));
}else{
a=seat;b=p;u=trSmooth((t-.18)/.59);s.seated=1-u;s.walk=Math.sin(u*Math.PI)*.65;s.heading=trYaw(carYaw,carYaw+s.side*Math.PI*.5,Math.min(1,u*2));
s.doorOpen=trSmooth(t/.19)*(1-trSmooth((t-.76)/.24));
}
s.actor={x:mixR(a.x,b.x,u),y:mixR(a.y,b.y,u)+(s.moving?Math.sin(u*Math.PI)*.26:0),z:mixR(a.z,b.z,u)};
s.crouch=Math.sin(u*Math.PI)*.28;
vehicleFX.tick(dt);if(!vehicleFX.transferDoor(s.door,s.doorOpen))s.doorOpen=0;
if(carModel.driver)carModel.driver.visible=false;if(carModel.rider)carModel.rider.visible=false;
if(s.t>=s.duration){s.actor=s.kind==='exit'?{x:p.x,y:p.y,z:p.z}:seat;finishRideTransfer(s);}
}
function resolveRideView(dt,normal){
const s=rideTransfer;
if(s){
walkerView.transferPose(s.actor.x,s.actor.y,s.actor.z,s.heading,s.seated,s.crouch,s.walk,s.moving,s.side);
const ax=s.actor.x,az=s.actor.z,ay=s.actor.y,rx=Math.cos(carYaw)*s.side,rz=-Math.sin(carYaw)*s.side,fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
const home=[carPos.x,carPos.z],base=s.p.y;let x=s.p.x,z=s.p.z;
for(let d=.3;d<=2.6;d+=.3){const qx=s.p.x+rx*d-fx*d*.45,qz=s.p.z+rz*d-fz*d*.45;
const nav=navigation(qx,qz,s.layer,base,.27,[s.p.x,s.p.z]);if(!nav||nav.layer!==s.layer)break;x=qx;z=qz;}
trVec.set(x,base+(s.layer==='parking'?1.91:2.25),z);trLook.set(ax,ay+.96,az);
trLookCam.position.copy(trVec);trLookCam.lookAt(trLook);trQuat.copy(trLookCam.quaternion);
const u=trSmooth(s.t/.28);transferCamera.position.copy(s.origin).lerp(trVec,u);transferCamera.quaternion.copy(s.originQ).slerp(trQuat,u);const f=mixR(s.originFov,67,u);if(Math.abs(transferCamera.fov-f)>.01){transferCamera.fov=f;transferCamera.updateProjectionMatrix();}return transferCamera;
}
if(transferBlend){const b=transferBlend;b.t+=dt;const u=trSmooth(b.t/b.duration);transferCamera.position.copy(b.start).lerp(normal.position,u);transferCamera.quaternion.copy(b.q).slerp(normal.quaternion,u);const f=mixR(b.fov,normal.fov,u);if(Math.abs(transferCamera.fov-f)>.01){transferCamera.fov=f;transferCamera.updateProjectionMatrix();}if(b.t>=b.duration){transferBlend=null;return normal;}return transferCamera;}
return normal;
}
document.addEventListener('click',e=>{if(rideTransfer&&e.target?.closest?.('#hud,#mobileMenu,.viewbar')){e.preventDefault();e.stopImmediatePropagation();}},true);
window.rivasRideStatus=()=>({active:!!rideTransfer,kind:rideTransfer?.kind??null,moving:rideTransfer?.moving??false,progress:rideTransfer?rideTransfer.t/rideTransfer.duration:0,door:rideTransfer?.doorOpen??0,actor:rideTransfer?[rideTransfer.actor.x,rideTransfer.actor.y,rideTransfer.actor.z]:null,serial:transferSerial,last:lastTransfer,coast:coastCar?{speed:coastCar.speed,layer:coastCar.layer}:null,footMomentum:!!footInertia});
function leaveCar(){
if(rideTransfer)return;
if(carAir){announce('Espera a aterrizar.');return;}
if(carRollover){announce('Coche volcado. Reinicia para volver a conducir.');return;}
if(vehicleFX.utilityLocked){announce('Recoge el equipo antes de salir.');return;}
const layer=roadLayer,p=doorLandings(layer)[0];
if(!p){announce(carModel.spec.bike?'No hay espacio junto a la moto.':'No hay espacio junto a las puertas.');return;}
startRideTransfer('exit',p);
}
function clearSecondary(){const q=secondaryParked;if(!q)return;scene.remove(q.root);for(const m of q.materials)m.dispose?.();secondaryParked=null;}
function preserveParked(){
if(!carPlaced)return null;const original=carModel,root=original.group.clone(true),materials=new Map();
root.traverse(o=>{if(!o.isMesh)return;const clone=m=>{if(!materials.has(m))materials.set(m,m.clone());return materials.get(m);};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);});
root.position.copy(carPos);root.rotation.set(0,carYaw,0);root.visible=true;scene.add(root);
return {root,materials:[...materials.values()],model:original,preset:garage.vehiclePreset(),x:carPos.x,y:carPos.y,z:carPos.z,yaw:carYaw,layer:parkedLayer,spec:original.spec};
}
function installSecondary(q){clearSecondary();secondaryParked=q;}
function secondaryDepth(x,z,dir,nav){
const b=secondaryParked;if(!b||b.layer!==nav.layer||Math.abs(b.y-nav.y)>1.25||Math.hypot(x-b.x,z-b.z)>9)return 0;
const a=carModel.spec,d=[x-b.x,z-b.z],u=[-Math.sin(dir),-Math.cos(dir)],v=[-u[1],u[0]],f=[-Math.sin(b.yaw),-Math.cos(b.yaw)],r=[-f[1],f[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
let depth=99;for(const ax of [u,v,f,r]){depth=Math.min(depth,a.length*.423*Math.abs(dot(u,ax))+a.width*.43*Math.abs(dot(v,ax))+b.spec.length*.455*Math.abs(dot(f,ax))+b.spec.width*.47*Math.abs(dot(r,ax))-Math.abs(dot(d,ax)));if(depth<=0)return 0;}return depth;
}
function secondaryBlocks(x,y,z,layer){
const b=secondaryParked;if(!b||b.layer!==layer||Math.abs(b.y-y)>.8)return false;const dx=x-b.x,dz=z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);return Math.abs(dx*c-dz*s)<b.spec.width*.47+.23&&Math.abs(dx*s+dz*c)<b.spec.length*.455+.23;
}
function reachableDoor(doors,from,y,layer){return doors.filter(p=>Math.hypot(p.x-from[0],p.z-from[1])<=1.45&&[.25,.5,.75].every(f=>{const x=mixR(from[0],p.x,f),z=mixR(from[1],p.z,f),n=navigation(x,z,layer,y,.32,from);return n&&n.layer===layer&&!parkedBlocks(x,n.y,z,layer);})).sort((a,b)=>Math.hypot(a.x-from[0],a.z-from[1])-Math.hypot(b.x-from[0],b.z-from[1]))[0];}
function storedDoor(from,y,layer){
const b=secondaryParked;if(!b||b.layer!==layer||Math.abs(b.y-y)>.75)return null;const rx=Math.cos(b.yaw),rz=-Math.sin(b.yaw),out=[];
for(const sign of [-1,1]){const x=b.x+rx*sign*(b.spec.width*.5+.59)-Math.sin(b.yaw)*.28,z=b.z+rz*sign*(b.spec.width*.5+.59)-Math.cos(b.yaw)*.28,n=navigation(x,z,layer,y,.32,from);if(n&&n.layer===layer&&Math.hypot(x-from[0],z-from[1])<1.45)out.push({x,z,y:n.y,sign,door:sign<0?0:1});}
return out.sort((a,b)=>Math.hypot(a.x-from[0],a.z-from[1])-Math.hypot(b.x-from[0],b.z-from[1]))[0]??null;
}
function useOtherVehicle(target,from,y,layer){
if(coastCar&&coastCar.speed>.85)return false;
const before=garage.vehiclePreset(),old=preserveParked(),previous=secondaryParked;secondaryParked=old;
if(target.stored){const b=previous;garage.restorePreset(b.preset);carPos.set(b.x,b.y,b.z);carYaw=b.yaw;parkedLayer=b.layer;}
else{garage.useTraffic(target.id,target.color);carPos.set(...target.position);carYaw=target.yaw;parkedLayer='ground';}
carPlaced=true;clearMotion();setDriving(false);car.position.copy(carPos);car.rotation.y=carYaw;roadLayer='ground';
const p=reachableDoor(doorLandings(parkedLayer),from,y,parkedLayer);
if(!p||(!target.stored&&!AmbientTraffic.claim(target))){
secondaryParked=previous;
if(old){garage.restorePreset(old.preset);carPos.set(old.x,old.y,old.z);carYaw=old.yaw;parkedLayer=old.layer;scene.remove(old.root);for(const m of old.materials)m.dispose?.();car.position.copy(carPos);car.rotation.y=carYaw;}else{garage.restorePreset(before);carPlaced=false;car.visible=false;}
announce('No hay espacio libre junto al vehículo.');return false;
}
if(previous){scene.remove(previous.root);for(const m of previous.materials)m.dispose?.();}
startRideTransfer('enter',p,{x:from[0],y,z:from[1]});return true;
}
let nextTrafficHint=0;
function updateTrafficHint(now){
if(drivingCar||rideTransfer||!active||mapLarge||aerial||RivasInterior.active||garage.on||now<nextTrafficHint)return;nextTrafficHint=now+320;
const from=[cam.position.x,cam.position.z],y=cam.position.y-1.72,own=carPlaced&&walkLayer===parkedLayer&&Math.abs(carPos.y-y)<.75&&reachableDoor(doorLandings(parkedLayer),from,y,walkLayer);
const npc=!own&&!storedDoor(from,y,walkLayer)&&AmbientTraffic.takeCandidate(from[0],y,from[1],walkLayer),b=$('#carToggle');const label=own?'SUBIR AL COCHE':npc?'TOMAR '+playerModelSpecs[npc.id].name.toUpperCase():carPlaced||secondaryParked?'SUBIR AL COCHE':'COCHE';if(b.textContent!==label)b.textContent=label;
}
window.rivasTrafficRideStatus=()=>({model:carModelId,parked:secondaryParked?{model:secondaryParked.preset.selected,position:[secondaryParked.x,secondaryParked.y,secondaryParked.z],layer:secondaryParked.layer}:null,borrowed:garage.vehiclePreset().borrowed?.id??null});
function toggleCar(){
if(!active||cameraMode||garage.on||RivasInterior.active||commerce.isOpen||rideTransfer)return;
if(drivingCar){leaveCar();return;}
if(footJump.airborne||footInertia){announce('Espera a recuperar el equilibrio antes de subir.');return;}
const level=walkLayer,from=[cam.position.x,cam.position.z],y=cam.position.y-1.72;
if(carPlaced&&level===parkedLayer&&Math.abs(carPos.y-y)<.75&&(!coastCar||coastCar.speed<=.85)){
const own=reachableDoor(doorLandings(parkedLayer),from,y,level);
if(own){startRideTransfer('enter',own,{x:from[0],y,z:from[1]});return;}
}
if(storedDoor(from,y,level)){useOtherVehicle({stored:true},from,y,level);return;}
const npc=AmbientTraffic.takeCandidate(from[0],y,from[1],level);
if(npc){if(!useOtherVehicle(npc,from,y,level))announce('Espera a que se detenga el coche.');return;}
if(carPlaced||secondaryParked){announce('Acércate a una puerta de un vehículo detenido.');return;}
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
 const L=carModel.spec.heavy?Math.max(1,carModel.spec.length*.43/1.14):1,W=carModel.spec.heavy?Math.max(1,carModel.spec.width*.44/.66):1;
 let depth=secondaryDepth(x,z,dir,nav);
 if(nav.layer==='parking'){
  if(carModel.spec.oversize)return 100;
  const east=parkingBase.eastSeam;
  const nearMouth=(x-east.x)**2+(z-east.z)**2<109;
  for(const j of [1.01,-.96])for(const side of [.61,-.61]){
   const X=x-u*j*L+v*side*W,Z=z-v*j*L-u*side*W;
   // Over the shared apron, use existing road obstacles, not ramp walls
   // which physically end on the mall side of this seam.
   if(nearMouth&&(X-east.x)*east.dx+(Z-east.z)*east.dz>0){
   if(!clear(X,Z,true)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
   else if(Math.abs(heightAt(X,Z)-nav.y)>.79)depth=Math.max(depth,(Math.abs(heightAt(X,Z)-nav.y)-.79)*2.5);
    continue;
   }
   const apron=parking.branchApron(X,Z);
   if(apron&&apron.c>=0){
   if(!clear(X,Z,true)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
   else if(Math.abs(apron.y-nav.y)>.79)depth=Math.max(depth,(Math.abs(apron.y-nav.y)-.79)*2.5);
   continue;
   }
   const n=parking.near(X,Z);
   depth=Math.max(depth,n.d-parking.width(n.s)*.5+.10);
  }
  return depth;
 }
 if(nav.layer==='ground'){
  const mouth=parking.branchApron(x,z);
  const sampleGround=(X,Z)=>mouth?parking.branchApron(X,Z)?.y??contactGround744(X,Z):contactGround744(X,Z);
  const span=carModel.spec.heavy?Math.max(1.25,carModel.spec.wheelbase*.5):1.25,H0=sampleGround(x,z),front=sampleGround(x-u*span,z-v*span)-H0,back=sampleGround(x+u*span,z+v*span)-H0;
  // A continuous incline rotates the wheelbase. Keep the old step guard for walls;
  // only an approximately planar, steep approach can use the pitch allowance.
  const localPitch=Math.abs(front+back)<.18&&Math.abs(front-back)>.90&&Math.max(Math.abs(front),Math.abs(back))<1.29?(front-back)/(2*span):0;
  for(const [j,side] of [[1.14,0],[-1.06,0],[0,.66],[0,-.66],[.94,.56],[.94,-.56],[-.91,.56],[-.91,-.56]]){
   const X=x-u*j*L+v*side*W,Z=z-v*j*L-u*side*W;
   if(!clear(X,Z,true)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
   else if(Math.abs(sampleGround(X,Z)-H0-j*L*localPitch)>.79)depth+=(Math.abs(sampleGround(X,Z)-H0-j*L*localPitch)-.79)*2.5;
  }
  return depth;
 }
 const r=routeById[nav.layer],c=r.width*.5-.33;
 for(const j of [1.01,-.96])for(const side of [.61,-.61]){
  const h=nearestRoute(r,x-u*j*L+v*side*W,z-v*j*L-u*side*W);
  if(h.s>1.8&&h.s<r.total-1.8){
  const px=x-u*j*L+v*side*W,pz=z-v*j*L-u*side*W;
  if(nav.layer==='bridge'&&westBridgeBranch(px,pz,0)&&Math.abs(westBridgeBranchGrade(px,pz)-nav.y)<.8)continue;
  depth=Math.max(depth,h.dist-c);
  }
 }
 return depth;
}
function trafficDepth(x,y,z,dir,layer){if(layer==='parking')return {depth:0,x:0,z:0};
const spec=carModel.spec;return AmbientTraffic.contact(x,y,z,dir,Math.max(.60,spec.length*(spec.bike?.40:.423)),Math.max(.27,spec.width*.43));}
function driveContact(oldX,oldY,oldZ,oldYaw,X,Z,heading,vx,vz,throttle,steering,dt,airY=null){
 const layer=roadLayer,at=[oldX,oldZ],base={layer,y:oldY};
 let baseS,baseA;
 const probe=(x,z,dir,recover)=>{
  const nav=navigation(x,z,layer,oldY,.69,at);if(!nav||carModel.spec.oversize&&nav.layer==='parking')return null;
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
   const npc=contact.vehicle;
   const response=RivasTrafficImpact.solve(vx,vz,contact.x,contact.z,npc.p.dx,npc.p.dz,npc.v,RivasTrafficImpact.massOf(carModel.spec),RivasTrafficImpact.massOf(npc.spec));
   if(baseA.depth<.0005){
    // Find the contact edge rather than rotating the displacement into a bounce.
    let lo=0,hi=1,safe={x:oldX,z:oldZ,dir:oldYaw,nav:base};
    const delta=Math.atan2(Math.sin(heading-oldYaw),Math.cos(heading-oldYaw));
    for(let i=0;i<7;i++){
     const t=(lo+hi)*.5,p=probe(mixR(oldX,X,t),mixR(oldZ,Z,t),oldYaw+delta*t,false);
     if(p){lo=t;safe=p;}else hi=t;
    }
    collisionAudit.contacts++;collisionAudit.trafficContacts++;
    
    const pm=RivasTrafficImpact.massOf(carModel.spec),nm=RivasTrafficImpact.massOf(npc.spec);
    const angular=RivasTrafficImpact.spin(vx,vz,contact.x,contact.z,npc.v,pm,nm,response,X,Z,heading,npc.p.x,npc.p.z,carModel.spec.length,carModel.spec.width,physics.yawRate);
    AmbientTraffic.impact(npc,response);
    return {...safe,vx:response.vx,vz:response.vz,traffic:true,impact:{speed:response.impact,angular,delta:[response.vx-vx,response.vz-vz]}};
    }
    AmbientTraffic.impact(npc,response);
    vx=response.vx;vz=response.vz;
  }
 }
 // Keep the low-speed turning behaviour of the parking manoeuvres. For braking/reverse
 // use the contact solver below, including reduced overlap as a valid way out.
 const dx=X-oldX,dz=Z-oldZ,d=Math.hypot(dx,dz),ang=Math.atan2(Math.sin(heading-oldYaw),Math.cos(heading-oldYaw));
 if(d<1e-6&&Math.abs(ang)<1e-5&&!throttle){
 baseA??=trafficDepth(oldX,carAir?.y??oldY,oldZ,oldYaw,layer);if(baseA.depth<.0005)return null;
 }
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
 if(baseA.depth>.0005){
 const k=Math.min(.042,.010+baseA.depth*.028);
 // Bounded position-only unstick, even with no accelerator. Never change
 // floor layer or introduce static/terrain overlap. Try slight tangents if
 // a neighbouring wall prevents a direct normal correction.
 for(const a of [0,.45,-.45,.85,-.85]){
 const c=Math.cos(a),q=Math.sin(a),x=oldX+(baseA.x*c-baseA.z*q)*k,z=oldZ+(baseA.z*c+baseA.x*q)*k;
 const p=probe(x,z,oldYaw,true);
 if(p&&p.nav.layer===layer&&footprintDepth(x,z,oldYaw,p.nav)<.0005){
 collisionAudit.separations++;return {...p,vx:0,vz:0,traffic:true,escape:true};
 }
 }
 }
 if(steering&&Math.abs(ang)>1e-5){
 const p=probe(oldX,oldZ,oldYaw+ang*.45,true);if(p)return {...p,vx:0,vz:0};
 }
 if(layer==='parking')return {x:oldX,z:oldZ,dir:oldYaw,nav:base,vx:0,vz:0,held:true};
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
 const h=d=>contactGround744(x+ux*d,z+uz*d);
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
 const heavyCam=!!carModel.spec.oversize||carModel.spec.length>5.5,reach=heavyCam?Math.max(6.2,carModel.spec.length*.5+3.2):6.2,lift=heavyCam?Math.max(3.1,carModel.spec.roof+1.2):3.1;
 const x0=carPos.x-fx*reach,z0=carPos.z-fz*reach;
 const a=1-Math.exp(-dt*10);
 cam.position.set(mixR(cam.position.x,x0,a),mixR(cam.position.y,Math.max(carPos.y+lift,heightAt(x0,z0)+1.85),a),mixR(cam.position.z,z0,a));
 cam.lookAt(car.position.x,car.position.y+.55,car.position.z);
 physics.rpm=890;physics.drifting=false;lastSkid=null;
 vehicleFX.tick(dt,{brake:true});
 $('#carInfo').textContent=state.settled?'VOLCADO · R / VOLVER A LA PLAZA':'VOLCANDO';
}
function carStep(dt){
 if(carRollover){advanceRollover(dt);return;}
 let { throttle, steering, hand }=drivingInputs();if(vehicleFX.utilityLocked){throttle=0;steering=0;hand=true;}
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
  if(hit.impact&&!wasAir&&!carAir&&!carModel.spec.bike&&roadLayer==='ground'){
   physics.yawRate=hit.impact.angular.rate;
   const [ix,iz]=hit.impact.delta,cf=-Math.sin(oldYaw),cz=-Math.cos(oldYaw),cr=Math.cos(oldYaw),cw=-Math.sin(oldYaw);
   impactPitch=clampN(impactPitch+(ix*cf+iz*cz)*.014,-.20,.20);
   impactRoll=clampN(impactRoll-(ix*cr+iz*cw)*.018,-.22,.22);
  }
  if(hit.impact&&hit.impact.speed>.7)RivasAudio.impact?.(hit.impact.speed,carModel.spec.heavy===true);
 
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
 if(!carModel.spec.bike&&!carAir&&!wasAir&&hit&&!hit.traffic&&roadLayer==='ground'&&mag>9){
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
 const bikeCam=!!carModel.spec.bike,setup=bikeCam&&vehicleView===0?{behind:3.85,lift:1.75,fov:55,look:2.55}:bikeCam&&vehicleView===1?{behind:5.25,lift:2.42,fov:64,look:2.1}:driveViews[vehicleView],heavyCam=!!carModel.spec.oversize||carModel.spec.length>5.5,halfLength=carModel.spec.length*.5,roof=carModel.spec.roof;
 if(roadLayer==='parking'){
  const n=parking.near(carPos.x,carPos.z),p=parking.sample(n.s), bx=carPos.x-fx*3.35,bz=carPos.z-fz*3.35,b=parking.near(bx,bz);
  const reach=parking.allowed(bx,bz,.12)?1:.48;
  const x=carPos.x-fx*3.35*reach,z=carPos.z-fz*3.35*reach;
  cam.position.set(x,Math.max(carPos.y+1.79,parking.floor(b.s)+1.85),z);
  vehicleNear.set(carPos.x+fx*5.7,carPos.y+1.10,carPos.z+fz*5.7);
 }else if(carTrack){
  const advance=heavyCam?halfLength+.18:-.19,dx=carPos.x+fx*advance,dz=carPos.z+fz*advance;
  cam.position.set(dx,carPos.y+(heavyCam?Math.max(1.88,Math.min(roof*.53,2.7)):1.88),dz);
  vehicleNear.set(carPos.x+fx*14,carPos.y+1.25,carPos.z+fz*14);
 }else if(vehicleView===2){
  fovTarget=setup.fov+smoothN(Math.abs(carSpeed)/60)*4;
  const advance=bikeCam?.38:heavyCam?halfLength+.18:1.02,x=carPos.x+fx*advance,z=carPos.z+fz*advance,y=carPos.y+(bikeCam?(globalThis.__RIVAS_VEHICLE_ASSETS__?.[carModel.spec.externalId]?.rig?.seat||.78)+.65:carModel.spec.hood+.30);
  cam.position.set(x,y,z);
  vehicleNear.set(carPos.x+fx*23,(bikeCam?y-.06:carPos.y+1.34)+(carAir?Math.min(1.5,Math.max(-1.5,carAir.vy*.14)):0),carPos.z+fz*23);
 }else{
  const extra=heavyCam?Math.max(0,halfLength-2.2)*1.45:0,backBase=heavyCam?Math.max(setup.behind+extra,halfLength+4.4+roof*.6+(vehicleView===1?2:0)):setup.behind,distance=backBase+Math.min(1.5,Math.abs(carSpeed)*.027);
  let back=1;
  for(let d=.8;d<distance;d+=.86)if(!clear(carPos.x-fx*d,carPos.z-fz*d)){back=Math.max(.31,(d-.36)/distance);break;}
  const xx=carPos.x-fx*distance*back,zz=carPos.z-fz*distance*back;
  const rearDeck=roadLayer==='bridge'?nearestRoute(overpass,xx,zz):null;
  const req=setup.lift+(rearDeck?.22:0)+(heavyCam?Math.max(0,roof-1.6)*1.05+Math.max(0,carModel.spec.length-4.5)*.11:0),nearTruck=heavyCam&&distance*back<halfLength+.75;
  const yy=Math.max(carPos.y+req,heightAt(xx,zz)+1.20,rearDeck?atRoute(overpass,rearDeck.s,rearDeck.side).y+1.50:-Infinity,nearTruck?carPos.y+roof+1.35:-Infinity);
  const a=firstCarCam?1:1-Math.exp(-dt*10);
  cam.position.set(mixR(cam.position.x,xx,a),mixR(cam.position.y,yy,a),mixR(cam.position.z,zz,a));
  const look=heavyCam?Math.max(.35,setup.look-carModel.spec.length*.70):setup.look;vehicleNear.set(carPos.x+fx*look,carPos.y+(heavyCam?roof*.50:bikeCam?Math.max(.83,roof*.78):setup.lift*.46),carPos.z+fz*look);
  fovTarget=(heavyCam?Math.max(62,setup.fov):setup.fov)+(roadLayer==='ground'?smoothN(Math.abs(carSpeed)/60)*9:0);
 }
 if(Math.abs(cam.fov-fovTarget)>.025){cam.fov=mixR(cam.fov,fovTarget,1-Math.exp(-dt*5.2));cam.updateProjectionMatrix();}
 firstCarCam=false;cam.lookAt(vehicleNear);
 $('#carInfo').textContent=Math.round(Math.abs(carSpeed)*3.6)+' km/h · '+carModel.spec.name+' · '+tune.motorName.toUpperCase()+' · '+(carSpeed<-.25?'R':((physics.transmission==='single'||physics.transmission==='cvt')||physics.transmission==='work')?'D':'M'+(physics.gear+1))+(carAir?' · EN EL AIRE':physics.burnout>.1?' · QUEMANDO RUEDA':physics.launchGrip>.09?' · SALIDA':roadLayer==='parking'?' · PARKING RIVAS CENTRO':carTrack?' · TÚNEL':roadLayer==='bridge'?' · PASO ELEVADO':drifting?' · DERRAPE':' · '+lastSurface);
}
