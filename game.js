(()=>{
'use strict';
const $=s=>document.querySelector(s), touch=matchMedia('(pointer:coarse)').matches;
if(touch)document.body.classList.add('touch');
/*AUDIO*/
/*WAYPOINTS*/
const T=THREE, canvas=$('#view'), ctxMap=$('#map').getContext('2d');
let renderer, performanceMode=touch;
try {renderer=new T.WebGLRenderer({canvas,antialias:!touch,powerPreference:'high-performance'});}
catch(e){$('#help').textContent='Este navegador no permite WebGL. Abre el archivo en Chrome o Edge en el ordenador.';$('#enter').disabled=true;return;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,performanceMode?.86:1.40));
renderer.setClearColor(0xa6c0cb);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.03;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const scene=new T.Scene();scene.fog=new T.FogExp2(0xb6c4cd,.0021);
const cam=new T.PerspectiveCamera(68,1,.1,1800);
const fly=new T.PerspectiveCamera(44,1,1,2100);
const sky=new T.Mesh(new T.SphereGeometry(1600,20,12),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{lightDir:{value:new T.Vector3(-.69,.55,.44).normalize()},nightSky:{value:0},daySky:{value:0}},
 vertexShader:`varying vec3 dv; void main(){dv=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dv; uniform vec3 lightDir; uniform float nightSky,daySky;
 void main(){ vec3 d=normalize(dv); float f=smoothstep(-.02,.72,d.y);
 vec3 c=mix(vec3(.78,.78,.70),vec3(.20,.41,.62),f);
 c=mix(c,mix(vec3(.71,.81,.92),vec3(.11,.35,.64),f),daySky);
 float sun=max(dot(d,lightDir),0.);
 c+=vec3(.37,.23,.09)*pow(sun,18.)+vec3(1.,.72,.38)*pow(sun,500.);
 vec2 p=vec2(atan(d.z,d.x)*200.,asin(d.y)*260.);
 float stars=step(.994,fract(sin(dot(floor(p),vec2(49.7,124.4)))*21451.76))*(1.-smoothstep(.07,.44,length(fract(p)-.5)))*smoothstep(.04,.31,d.y);
 vec3 nightC=mix(vec3(.07,.089,.147),vec3(.009,.025,.079),f)+stars*.36;
 gl_FragColor=vec4(mix(c,nightC,nightSky),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}));scene.add(sky);
const ambient=new T.HemisphereLight(0xffefd7,0x899093,1.6);scene.add(ambient);
const sun=new T.DirectionalLight(0xffdbad,2.4);sun.position.set(-310,265,215);
sun.castShadow=true;sun.shadow.mapSize.set(performanceMode?1024:2048,performanceMode?1024:2048);
Object.assign(sun.shadow.camera,{left:-670,right:670,top:735,bottom:-735,near:1,far:1750});
sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias=.32; sun.shadow.bias=-.00075; scene.add(sun,sun.target);sun.target.position.set(0,0,0);
const mats={};
function mat(c){return mats[c]??=(new T.MeshStandardMaterial({color:c,roughness:.89,side:T.DoubleSide}));}
/*TERRAIN*/
/*FACADES*/
for(const q of outerBridges.colliders)blocks.push({...datumOf(q),q,kind:'bridgePier'});
/*EXPANSION_BUILDINGS*/
/*MIGUEL_RIOS*/
const stageYaw=-39*Math.PI/180,stageQ=[[-7,-15],[-7,15],[7,15],[7,-15]].map(([x,z])=>[miguelRiosSite.stage[0]+Math.cos(stageYaw)*x-Math.sin(stageYaw)*z,miguelRiosSite.stage[1]+Math.sin(stageYaw)*x+Math.cos(stageYaw)*z]);
blocks.push({...datumOf(stageQ),q:stageQ,kind:'venueStage'});
/*CORE_STREET*/
/*CORE_TREES*/
/*INTERCHANGE*/
/*VEHICLE*/
/*AMBIENT*/
const outsideTrees=[...D.t.filter(q=>!coreTrees.isCore(q)),...EXPANSION.t];
const trunks=new T.InstancedMesh(new T.CylinderGeometry(.13,.21,2.2,6),mat(0x695a40),outsideTrees.length);
const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1.9,1),mat(0x57754f),outsideTrees.length);
const tmp=new T.Object3D();
outsideTrees.forEach(([x,z],i)=>{tmp.position.set(x,heightAt(x,z)+1.1,z);tmp.updateMatrix();trunks.setMatrixAt(i,tmp.matrix);tmp.position.y=heightAt(x,z)+3.0;tmp.updateMatrix();leaves.setMatrixAt(i,tmp.matrix);});
trunks.castShadow=true;leaves.castShadow=true;leaves.receiveShadow=true;
outsideTrees.forEach((_,i)=>leaves.setColorAt(i,new T.Color().setHSL(.23+(i%7)*.012,.29,.49+(i%5)*.043)));
scene.add(trunks,leaves);
function prop(points,geometry,color,offset,baseY,orientation=0){
 if(!points.length)return;
 const m=new T.InstancedMesh(geometry,mat(color),points.length);m.castShadow=true;m.receiveShadow=true;
 points.forEach(([x,z],i)=>{
  let min=Infinity,angle=0;
  for(const [q] of nearby)for(let j=1;j<q.length;j++){
   const [a,b]=q[j-1],[u,v]=q[j],dx=u-a,dz=v-b,len=dx*dx+dz*dz;
   if(!len)continue;
   const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/len)),d=(x-a-f*dx)**2+(z-b-f*dz)**2;
   if(d<min){min=d;angle=-Math.atan2(dz,dx);}
  }
  tmp.rotation.set(0,angle+orientation,0);
  tmp.position.set(x+offset[0]*Math.cos(angle)+offset[1]*Math.sin(angle),baseY+heightAt(x,z),z-offset[0]*Math.sin(angle)+offset[1]*Math.cos(angle));
  tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);
 });
 scene.add(m);return m;
}
const nearby=D.r.filter(a=>walk.has(a[2]));
const localBench=new Set(D.coreDetails.benches.map(a=>a[0].join(',')));
const benches=(D.street?.bench||[]).filter(q=>!localBench.has(q.join(','))), lamps=D.street?.lamp||[];
prop(benches,new T.BoxGeometry(1.7,.095,.46),0x926446,[0,0],.48);
prop(benches,new T.BoxGeometry(1.7,.27,.09),0xa47852,[0,.21],.77);
for(const x of [-.57,.57]) prop(benches,new T.BoxGeometry(.09,.6,.35),0x454947,[x,.025],.30);
prop(lamps,new T.CylinderGeometry(.052,.085,5.3,8),0x555d5d,[0,0],2.65);
prop(lamps,new T.BoxGeometry(.14,.10,.65),0x555c60,[0,.255],5.31);
const lampGlass=prop(lamps,new T.BoxGeometry(.26,.08,.28),0xffedce,[0,.53],5.26);
const labels=[...D.poi,...EXPANSION.poi,['A-3 · SALIDA 17 / RIVAS FUTURA',[1078.8,1958.7]],['M-823 · CRISTO DE RIVAS',outerBridges.cristoStart]].map(([name,[x,z]])=>{const el=document.createElement('div');el.className='poi';el.textContent=name;$('#hud').append(el);
return [el,new T.Vector3(x,13+heightAt(x,z),z)];});
function pinLabels(){for(const [el,w] of labels){const dist=cam.position.distanceTo(w);const p=w.clone().project(cam);
el.hidden=dist>185||p.z<0||p.z>1||Math.abs(p.x)>.92||Math.abs(p.y)>.70;
if(!el.hidden){el.style.left=((p.x+1)*innerWidth/2)+'px';el.style.top=((1-p.y)*innerHeight/2)+'px';}}}
function inside(x,z,q){let hit=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[c,d]=q[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;}return hit;}
function nearEdge(x,z,q){for(let i=0;i<q.length;i++){const [a,b]=q[i],[c,d]=q[(i+1)%q.length],dx=c-a,dz=d-b;
 const k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));if((x-a-k*dx)**2+(z-b-k*dz)**2<.24)return true;}return false;}
const cell=58, blockIndex=new Map();
for(const k of blocks){
 for(let x=Math.floor((k.l-.50)/cell);x<=Math.floor((k.r+.50)/cell);x++)
 for(let z=Math.floor((k.t-.50)/cell);z<=Math.floor((k.b+.50)/cell);z++){
  const id=x+':'+z,B=blockIndex.get(id)||[];B.push(k);blockIndex.set(id,B);
 }
}
const waterBoundaries=[D.h2o?.lake,D.eco?.lagoon,D.bella?.water].filter(q=>Array.isArray(q)&&q.length>=3&&q.every(p=>Array.isArray(p)));
const waterBounds=waterBoundaries.map(q=>[q,Math.min(...q.map(p=>p[0])),Math.max(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[1]))]);
function isWater(x,z){
 for(const [q,a,b,c,d] of waterBounds)if(x>=a&&x<=b&&z>=c&&z<=d&&inside(x,z,q))return true;
 return false;
}
function clear(x,z){
 if(x<left||x>right||z<top||z>bottom||isWater(x,z))return false;
 const around=blockIndex.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[];
 for(const k of around){
  if(x<k.l-.49||x>k.r+.49||z<k.t-.49||z>k.b+.49)continue;
  if(inside(x,z,k.q)||nearEdge(x,z,k.q))return false;
 }
 return true;
}
const spawn=D.s.reduce((a,p)=>[a[0]+p[0]/D.s.length,a[1]+p[1]/D.s.length],[0,0]);
if(!clear(...spawn)){outer:for(let r=1;r<40;r++)for(let i=0;i<16;i++){const x=spawn[0]+Math.cos(i*Math.PI/8)*r,z=spawn[1]+Math.sin(i*Math.PI/8)*r;
 if(clear(x,z)&&inside(x,z,D.s)){spawn[0]=x;spawn[1]=z;break outer;}}}
let walkLayer='ground',yaw=2.43,pitch=-.04,active=false,row=performance.now(),drag=null;
const keys=new Set();function reset(){RivasInterior.flush();document.body.classList.remove('indoors');setDriving(false);walkLayer='ground';cam.position.set(spawn[0],heightAt(...spawn)+1.72,spawn[1]);yaw=2.43;pitch=-.04;}
let renderKey='';
/*PHOTO_MODE*/
/*INTERIOR*/
reset();
function fit(){renderKey='';renderer.setSize(innerWidth,innerHeight,false);for(const camera of [cam,fly,photo,RivasInterior.cam]){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}}addEventListener('resize',fit);fit();
function look(dx,dy){if(cameraMode){photoLook(dx,dy);return;}if(RivasInterior.active){RivasInterior.look(dx,dy);return;}yaw-=dx*.0023;pitch=Math.max(-1.25,Math.min(1.25,pitch-dy*.0023));}
$('#enter').addEventListener('click',()=>{active=true;$('#start').hidden=true;void RivasAudio.unlock();});
document.addEventListener('keydown',e=>{if(e.code==='KeyL'&&active&&!touch&&!mapLarge&&!aerial&&!drivingCar){try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyR'&&!cameraMode)reset();});
document.addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
canvas.addEventListener('pointerdown',e=>{if(!active||mapLarge||aerial||(drivingCar&&!cameraMode))return;drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId);});
canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
document.addEventListener('pointermove',e=>{if(!active||mapLarge||aerial||(drivingCar&&!cameraMode))return;if(document.pointerLockElement===canvas){look(e.movementX||0,e.movementY||0);return;}
if(drag?.[0]===e.pointerId){look(e.clientX-drag[1],e.clientY-drag[2]);drag=[e.pointerId,e.clientX,e.clientY];}});
for(const b of document.querySelectorAll('.pad button')){const k=b.dataset.key;
b.addEventListener('pointerdown',e=>{e.preventDefault();if(k==='reset')reset();else keys.add(k);b.setPointerCapture(e.pointerId);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(k));}
const mapEl=$('#map'), mapBox=$('.map');
const size=mapEl.width,originMap={x:(left+right)*.5,z:(top+bottom)*.5,scale:(size-28)/Math.max(right-left,bottom-top)};
let mapView={...originMap};
const X=x=>(x-mapView.x)*mapView.scale+size*.5, Z=z=>(z-mapView.z)*mapView.scale+size*.5;
function playerXZ(){const p=drivingCar?carPos:cam.position;return [p.x,p.z];}
function updateMapView(){
 const [x,z]=playerXZ(),scale=size/290,r=size/scale*.5;
 mapView=mapLarge?{...originMap}:{x:clampN(x,left+r,right-r),z:clampN(z,top+r,bottom-r),scale};
}
const mapBase=document.createElement('canvas'), MAP_HI=3;mapBase.width=mapBase.height=size*MAP_HI;
{
 const g=mapBase.getContext('2d');g.scale(MAP_HI,MAP_HI);
 const trace=(q,close=false)=>{g.beginPath();q.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));if(close)g.closePath();};
 g.fillStyle='#19231e';g.fillRect(0,0,size,size);
 g.fillStyle='#25382a';g.fillRect(X(left),Z(top),X(right)-X(left),Z(bottom)-Z(top));g.beginPath();g.rect(X(left),Z(top),X(right)-X(left),Z(bottom)-Z(top));g.clip();
 g.fillStyle='#4b684a';for(const q of D.p){trace(q,true);g.fill();}
 g.lineJoin='round';g.lineCap='round';
 for(const [q,w,type] of D.r){g.strokeStyle=walk.has(type)?'#6a806e':'#8fa08e';g.lineWidth=Math.max(.31,w*.18);trace(q);g.stroke();}
 g.fillStyle='#b4a58c';for(const [q] of D.b){trace(q,true);g.fill();}
 g.fillStyle='#e2bc7c';trace(D.s,true);g.fill();
}
function mapBasePaint(g){
 const s=mapView.scale/originMap.scale;
 const tx=size*.5+(originMap.x-mapView.x)*mapView.scale-s*size*.5;
 const tz=size*.5+(originMap.z-mapView.z)*mapView.scale-s*size*.5;
 g.drawImage(mapBase,tx,tz,size*s,size*s);
}
const router=RivasWaypoints.create([...D.r,[D.interchange.overA3.q,D.interchange.overA3.width,'secondary']]);
let navMode=false,destination=null,lastNav=null,solution=null;
function refreshMapNote(){
 if(navMode){note.textContent='Pulsa el mapa para marcar una ruta';return;}
 if(destination&&solution){const distance=Math.round(solution.distance/10)*10;note.textContent=(solution.kind==='road'?'Ruta aprox. · ':'Referencia directa · ')+(distance>=1000?(distance/1000).toFixed(1)+' km':distance+' m');return;}
 note.textContent=god?'Pulsa para teletransportarte':'Teletransporte desactivado';
}
function setNav(flag){
 navMode=flag;$('#route').setAttribute('aria-pressed',String(flag));mapBox.dataset.route=String(flag);refreshMapNote();
 if(flag&&!mapLarge)setMap(true);
}
function setGoal(p){
 destination=p;solution=null;lastNav=null;setNav(false);setMap(false);announce('Destino marcado');
}
function clearGoal(){destination=null;solution=null;lastNav=null;setNav(false);refreshMapNote();}
function updateNavigation(){
 if(!destination)return;
 const [x,z]=playerXZ(),mode=drivingCar?'drive':'walk';
 if(Math.hypot(x-destination[0],z-destination[1])<7){clearGoal();announce('Has llegado');return;}
 if(!lastNav||Math.hypot(x-lastNav.x,z-lastNav.z)>15||lastNav.mode!==mode){
  lastNav={x,z,mode};solution=router.route([x,z],destination,{mode});refreshMapNote();
 }
}
function drawRoute(g){
 if(!destination)return;
 const stroke=(pts,color,width,dots)=>{
  if(pts.length<2)return;g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));
  g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dots);g.lineCap='round';g.lineJoin='round';g.stroke();g.setLineDash([]);
 };
 if(solution?.kind==='road'){
  stroke(solution.road,'#172a21cb',9,[]);stroke(solution.road,'#85e2bc',5.2,[]);
  for(const path of solution.connectors)stroke(path,'#e1efd3',3.,[5,7]);
 }else if(solution)stroke(solution.points,'#efca86',3.3,[6,9]);
 const [x,z]=destination;g.fillStyle='#86eac1';g.beginPath();g.arc(X(x),Z(z),7.2,0,Math.PI*2);g.fill();g.strokeStyle='#172822';g.lineWidth=2;g.stroke();
}
let god=true,mapLarge=false,aerial=false,jump=null,noticeTimer=0,mode=0,night=false,showOrtho=false;
const lightModes=[
 {label:'ATARDECER',pos:[-310,265,215],c:0xffdbad,i:2.4,a:1.6,sky:0xffefd7,ground:0x899093,fog:0xb6c4cd,ex:1.03},
 {label:'DÍA',pos:[150,450,-270],c:0xfff0d7,i:2.45,a:1.65,sky:0xd9ecff,ground:0xa69c83,fog:0xb9cbd7,ex:1.04},
 {label:'NOCHE',pos:[-280,335,-160],c:0x7394ff,i:.35,a:.68,sky:0x7696db,ground:0x6a6279,fog:0x202c44,ex:1.12}
];
function lighting(next){
 mode=((next%3)+3)%3;const v=lightModes[mode];night=mode===2;
 controls.night.value=Number(night);metalSculpture.emissiveIntensity=night?.70:.025;
 sky.material.uniforms.lightDir.value.set(...v.pos).normalize();
 sky.material.uniforms.nightSky.value=Number(night);sky.material.uniforms.daySky.value=Number(mode===1);
 sun.position.set(v.pos[0]+sun.target.position.x,v.pos[1]+sun.target.position.y,v.pos[2]+sun.target.position.z);sun.color.setHex(v.c);sun.intensity=v.i;
 ambient.intensity=v.a;ambient.color.setHex(v.sky);ambient.groundColor.setHex(v.ground);
 scene.fog.color.setHex(v.fog);renderer.toneMappingExposure=v.ex;
 if(lampGlass){lampGlass.material.emissive.setHex(night?0xffab59:0x000000);lampGlass.material.emissiveIntensity=night?1.7:0;}
 renderer.shadowMap.needsUpdate=true;$('#lighting').textContent=v.label;
}
function toggleOrtho(){
 if(!orthoReady)return;
 showOrtho=!showOrtho;$('#ortho').setAttribute('aria-pressed',String(showOrtho));
 if(showOrtho&&!mapLarge)setMap(true);
}
function orthoPaint(g){
 const [e0,n0,ex,nx,ez,nz]=H.georef,det=ex*nz-ez*nx;
 const [L,S,R,N]=D.orthoExtent;
 function xy(e,n){const de=e-e0,dn=n-n0;return [X((de*nz-dn*ez)/det),Z((dn*ex-de*nx)/det)];}
 const a=xy(L,N),b=xy(R,N),c=xy(L,S);
 g.save();g.setTransform((b[0]-a[0])/orthoImg.width,(b[1]-a[1])/orthoImg.width,(c[0]-a[0])/orthoImg.height,(c[1]-a[1])/orthoImg.height,a[0],a[1]);
 g.drawImage(orthoImg,0,0);g.restore();
}

const note=$('.mapnote'), msg=$('#notice');
/*CITY_MAP*/
function announce(text){msg.textContent=text;msg.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>msg.hidden=true,2900);}
function setGod(flag){god=flag;mapBox.dataset.god=String(flag);$('#god').setAttribute('aria-pressed',String(flag));refreshMapNote();}
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock?.();drag=null;}
function setMap(flag){if(flag)unlock();if(!flag&&cityMap.active)cityMap.set(false);mapLarge=flag;mapBox.classList.toggle('large',flag);
 const b=$('#expand');b.setAttribute('aria-expanded',String(flag));b.textContent=flag?'×':'⛶';b.setAttribute('aria-label',flag?'Cerrar mapa ampliado':'Ampliar mapa');
}
function setAerial(flag){if(flag)unlock();aerial=flag;document.body.classList.toggle('aerial',flag);$('#aerial').setAttribute('aria-pressed',String(flag));}
function landing(x,z,forCar=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<left||x>right||z<top||z>bottom)return null;
 if(clear(x,z)&&!outsideCut(x,z)&&!mallCourtyard.contains(x,z,.5)&&(!forCar||!noCarStair(x,z,1.0)))return [x,z];
 for(let rad=.75;rad<=55;rad+=.75){
  const n=Math.max(12,Math.ceil(rad*5));for(let i=0;i<n;i++){const t=2*Math.PI*i/n,px=x+Math.cos(t)*rad,pz=z+Math.sin(t)*rad;
   if(clear(px,pz)&&!outsideCut(px,pz)&&!mallCourtyard.contains(px,pz,.5)&&(!forCar||!noCarStair(px,pz,1.0)))return [px,pz];}
 }
 return null;
}
/*COMMERCE_UI*/
mapEl.addEventListener('click',e=>{
 if(!active)return;
 updateMapView();
 const r=mapEl.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width,nz=(e.clientY-r.top)/r.height;
 const cityOverview=cityMap.active;
 if(cityOverview)cityMap.set(false);
 if(!cityOverview&&commerce.tap(nx*size,nz*size,X,Z,Math.max(7,8*size/r.width)))return;
 const [x,z]=cityOverview?cityMap.pick(nx*size,nz*size):[mapView.x+(nx-.5)*size/mapView.scale,mapView.z+(nz-.5)*size/mapView.scale];
 if(x<left||x>right||z<top||z>bottom){announce('Ese punto queda fuera de este sector');return;}
 if(navMode||!god){setGoal([x,z]);return;}
 const point=landing(x,z,drivingCar);
 if(!point){announce('No hay suelo libre cerca de ese punto');return;}
 unlock();keys.clear();setMap(false);setAerial(false);
 if(drivingCar)surfaceDestination(point);walkLayer='ground'; cam.position.set(point[0],heightAt(...point)+1.72,point[1]);jump={at:performance.now(),point};
 const distance=Math.hypot(point[0]-x,point[1]-z);
 announce(distance>.05?'Punto ocupado · aterrizaje en suelo libre':'Teletransporte completado');
});
$('#god').addEventListener('click',()=>setGod(!god));
$('#routeBambu').addEventListener('click',()=>{
 if(!active)return;
 const target=drivingCar?[140.8,-52.7]:[-22.09,-28.96];
 setGoal(target);announce(drivingCar?'Ruta al parking de Rivas Centro · acceso este':'Ruta a la plaza de Bambú · continúa a pie hasta la puerta');
});
$('#route').addEventListener('click',e=>{if(e.shiftKey||(destination&&!navMode)){clearGoal();announce('Ruta borrada');}else setNav(!navMode);});
$('#expand').addEventListener('click',()=>setMap(!mapLarge));
$('#aerial').addEventListener('click',()=>setAerial(!aerial));
let facadeIndex=-1, facility=null, urbanSpot=0;
const urbanPlaces=EXPANSION.poi.slice(0,4),shortDistrict=['LA LUNA','URBANIZACIONES','PUEBLO','MIGUEL RÍOS'];
const urbanJump=$('#urbanJump'),hudTitle=$('.tag strong');
function urbanVisit(i=urbanSpot){
 if(!active||!urbanPlaces[i])return;
 const [name,p]=urbanPlaces[i],q=landing(...p,drivingCar);
 if(!god){setGoal(p);announce('Ruta a '+name);}
 else if(q){
  unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
  walkLayer='ground';facility='urban'+i;
  const near=EXPANSION.r.filter(([r,w,c])=>r[0]&&r.length>1&&w>=4&&projected(r[0],p)<.1).sort((a,b)=>a[2]==='tertiary'?-1:1)[0]?.[0];
  const d=near?directionForJump(near[0],near[1]):0;
  if(drivingCar){surfaceDestination(q);carYaw=d;clearMotion();}
  cam.position.set(q[0],heightAt(...q)+1.72,q[1]);yaw=d;pitch=-.045;
  announce(name);
 }else{announce('No hay suelo libre cerca de ese punto');return;}
 urbanSpot=(i+1)%urbanPlaces.length;urbanJump.textContent='BARRIOS · '+shortDistrict[urbanSpot];
}
function directionForJump(a,b){return forwardYaw(b[0]-a[0],b[1]-a[1]);}
urbanJump.addEventListener('click',()=>urbanVisit());

function faceTour(){
 const names=[['hall','Ayuntamiento'],['culture','Federico García Lorca'],['mall','Rivas Centro'],['bambu','Bambú · B-27'],['mcd','McDonald’s · Calle Industria']];
 facadeIndex=(facadeIndex+1)%names.length;
 const [id,name]=names[facadeIndex],k=featured[id], e=k.e,u=k.u??(e.L*.48),[ex,ez]=localPt(e,u);
 const ideal=id==='hall'?26:id==='mall'?19:id==='bambu'?13:id==='mcd'?24:17;
 let best=null,low=Infinity;
 for(const d of [ideal,ideal-4,ideal+4,ideal-8,ideal+8])for(const shift of [0,-5,5,-10,10,-16,16,-22,22]){
  const q=localPt(e,u+shift,d);if(!clear(...q))continue;
  const [x,z]=q;let score=Math.abs(d-ideal)*.55+Math.abs(shift)*.28;
  if(D.t.some(([t,g])=>(t-x)**2+(g-z)**2<18))score+=22;
  if(id==='mcd'&&D.b.some(([b,_,__,___,kind])=>kind==='canopy'&&inside(x,z,b)))score+=40;
  for(const delta of [-e.L*.25,-e.L*.13,0,e.L*.13,e.L*.25]){
   const [tx,tz]=localPt(e,u+delta,.24);
   for(let j=1;j<=9;j++){
    const f=j/10,px=mixR(x,tx,f),pz=mixR(z,tz,f);
    if(!clear(px,pz)||D.t.some(([t,g])=>(t-px)**2+(g-pz)**2<2.6)){score+=(delta===0?19:7);break;}
   }
  }
  if(score<low){low=score;best=q;}
 }
 const point=id==='hall'?(landing(-5.4,10.5)||best||spawn):id==='culture'?(landing(-5.4,3.8)||best||spawn):(best||landing(...localPt(e,u,ideal))||spawn);
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(point[0],heightAt(...point)+1.72,point[1]);
 yaw=id==='culture'?Math.atan2(point[0]-23.2,point[1]+8.2):id==='hall'?Math.atan2(point[0]-35.2,point[1]-27):Math.atan2(point[0]-ex,point[1]-ez);pitch=id==='culture'?.115:.055;facility=id;announce(name);
}
function visitPiruli(){
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 const pos=landing(-151,87)||spawn, [x,z]=junction.center;
 cam.position.set(pos[0],heightAt(...pos)+1.72,pos[1]);yaw=Math.atan2(pos[0]-x,pos[1]-z);pitch=.25;facility='piruli';announce('La Espiral · Rivas Oeste');
}
function visitMetro(){
 if(!metroExterior)return;
 const q=metroExterior.loc,look=metroExterior.front;
 if(!god){setGoal(q);return;}
 const pos=landing(...q)||q;setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(pos[0],heightAt(...pos)+1.72,pos[1]);yaw=Math.atan2(pos[0]-look[0],pos[1]-look[1]);pitch=.055;facility='metro';
 announce('Metro Rivas-Urbanizaciones · Línea 9');
}
function visitSouth(id){
 if(!southLandmarks)return;
 const isLift=id==='futuraLift',isLake=id==='h2o';
 const q=isLake?southLandmarks.visitH2O:isLift?(southLandmarks.visitFuturaLift||[1851.2,1468.7]):southLandmarks.visitFutura;
 const look=isLake?southLandmarks.h2oLooking:isLift?(southLandmarks.futuraLiftLooking||[1857.2,1466.1]):southLandmarks.futuraLooking;
 if(!god){setGoal(q);return;}
 const p=landing(...q);
 if(!p){announce('No hay suelo libre para la visita');return;}
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],(isLake?heightAt(...p):southLandmarks.walkingY(...p)??heightAt(...p))+1.72,p[1]);yaw=Math.atan2(p[0]-look[0],p[1]-look[1]);pitch=.035;facility=id;
 announce(isLake?'H2O · orilla del lago':isLift?'Rivas Futura · ascensor exterior de Marie Curie':'Rivas Futura · acceso de Concepción Arenal');
}
$('#h2o').addEventListener('click',()=>visitSouth('h2o'));
$('#futura').addEventListener('click',()=>visitSouth('futura'));
$('#futuraLift').addEventListener('click',()=>visitSouth('futuraLift'));
$('#viaductFutura').addEventListener('click',()=>{
 if(!active)return;
 const r=futuraViaduct.r,p=atRoute(r,0,8.48),start=[p.x-p.dx*2.7,p.z-p.dz*2.7];
 if(!god){setGoal(start);return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 riding(start,forwardYaw(p.dx,p.dz));roadLayer='ground';walkLayer='ground';facility='viaductFutura';announce('Viaducto de Aurelio Álvarez · Rivas Futura');
});
function visitCivic(id){
 if(!municipal)return;
 const q=id==='hallBridge'?municipal.bridgeVisit:municipal.mallVisit;
 const look=id==='hallBridge'?hallEnd:[52.2,-105.0];
 if(!god){setGoal(q);return;}
 const p=landing(...q);
 if(!p){announce('Acércate a la calle junto al acceso');return;}
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-look[0],p[1]-look[1]);pitch=.036;facility=id;
 announce(id==='hallBridge'?'Pasarela sur · Ayuntamiento':'Rivas Centro · fachada norte');
}
$('#hallWalk').addEventListener('click',()=>visitCivic('hallBridge'));
$('#northStairs').addEventListener('click',()=>{
 const a=fundLow[2],b=fundHigh[2],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const q=[a[0]-(b[0]-a[0])*2.2/l,a[1]-(b[1]-a[1])*2.2/l];
 if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-b[0],p[1]-b[1]);pitch=.035;facility='fundicion';announce('Fundición · escalinata frente a la rotonda');
});
$('#bellavista').addEventListener('click',()=>{
 if(!bellavistaSite)return;const q=bellavistaSite.visit,l=bellavistaSite.look;
 if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);RivasInterior.flush();walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-l[0],p[1]-l[1]);pitch=.043;facility='bellavista';announce('Parque Bellavista · sendero y mirador');
});
$('#bellaBridge').addEventListener('click',()=>{
 if(!bellaBridge)return;const q=bellaBridge.axis(-.048);
 if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);RivasInterior.flush();walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(-bellaBridge.ux,-bellaBridge.uz);pitch=.035;facility='bellaBridge';announce('Pasarela del parque Bellavista');
});
$('#santaMonica').addEventListener('click',()=>{
 if(!active)return;
 const q=santaMonicaSite?.visit||[1172.4,-572.5],look=santaMonicaSite?.entrance||[1177.9,-570.2];
 if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);RivasInterior.flush();walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-look[0],p[1]-look[1]);pitch=.005;facility='santaMonica';announce('Centro de Salud Santa Mónica · calle Acacias');
});
$('#school').addEventListener('click',()=>{
 if(!schoolSite)return;const q=schoolSite.muralVisit;if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 const l=schoolSite.muralLook;cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-l[0],p[1]-l[1]);pitch=.074;facility='school';announce('CEIP La Escuela · exterior');
});
$('#sports').addEventListener('click',()=>{
 if(!cerroSports)return;const q=cerroSports.entrance;if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-107,p[1]+244);pitch=.035;facility='sports';announce('Polideportivo Cerro del Telégrafo');
});
$('#eco').addEventListener('click',()=>{
 if(!ecoSite)return;
 const q=ecoSite.preview;
 if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]+52,p[1]-111);pitch=.065;facility='eco';announce('Plaza Ecópolis · exterior');
});

$('#piruliWalk').addEventListener('click',()=>{
 const q=pedP(-4.06);if(!god){setGoal(q);return;}const p=landing(...q);
 if(!p)return;
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(-pedDx,-pedDz);pitch=.045;facility='piruliWalk';announce('Pasarela peatonal de la entrada');
});
$('#mallNorth').addEventListener('click',()=>visitCivic('mallNorth'));
$('#metro').addEventListener('click',visitMetro);
$('#facadeTour').addEventListener('click',faceTour);
$('#rcParking').addEventListener('click',()=>{
 if(!active||cameraMode)return;
 const q=parking.sample(0);
 if(!god){setGoal([q.x,q.z]);return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 riding([q.x-q.dx*3.8,q.z-q.dz*3.8],forwardYaw(q.dx,q.dz));roadLayer='ground';walkLayer='ground';facility='rcParking';announce('Parking Rivas Centro · sigue la rampa oeste');
});
$('#westLoop').addEventListener('click',()=>{
 if(!active||cameraMode||!oeste)return;
 const q=oeste.loop,index=1,p=q[index],before=q[index-1],after=q[index+1],dx=after[0]-before[0],dz=after[1]-before[1],l=Math.hypot(dx,dz)||1;
 const start=[p[0]-dz/l*1.52,p[1]+dx/l*1.52];
 if(!god){setGoal(start);return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 riding(start,forwardYaw(dx,dz));roadLayer='ground';walkLayer='ground';facility='westLoop';
 announce('Rivas Oeste · desde el ramal, sigue la curva y cruza el puente');
});
$('#piruli').addEventListener('click',visitPiruli);
$('#lower').addEventListener('click',jumpTunnel);
$('#bridge').addEventListener('click',jumpBridge);
$('#bridgeNorth').addEventListener('click',()=>{
 if(!active)return;
 const r=outerBridges.shape,p=atRoute(r,0,-1.6),start=[p.x-p.dx*3.35,p.z-p.dz*3.35];
 if(!god){setGoal(start);return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 riding(start,forwardYaw(p.dx,p.dz));roadLayer='ground';walkLayer='ground';facility='bridgeNorth';announce('Puente norte · accede por tu carril');
});
$('#carToggle').addEventListener('click',toggleCar);
$('#carMode').addEventListener('click',cycleCarMode);
$('#lighting').addEventListener('click',()=>lighting(mode+1));
const qualityBtn=$('#quality'),more=$('#moreControls');
function describeQuality(){
 qualityBtn.textContent=performanceMode?'FLUIDEZ':'CALIDAD';qualityBtn.dataset.perf=String(performanceMode);
 qualityBtn.setAttribute('aria-pressed',String(!performanceMode));
}
qualityBtn.addEventListener('click',()=>{
 performanceMode=!performanceMode;describeQuality();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,performanceMode?.86:1.40));
 const target=performanceMode?1024:2048;
 sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(target,target);sun.shadow.needsUpdate=true;
 renderer.shadowMap.needsUpdate=true;fit();announce(performanceMode?'Fluidez · resolución y sombras más ligeras':'Calidad · más nitidez y detalle en sombras');
});
describeQuality();
more.addEventListener('click',()=>{
 const on=more.parentNode.classList.toggle('expanded');more.setAttribute('aria-expanded',String(on));more.textContent=on?'MENOS':'MÁS';
});
$('#ortho').addEventListener('click',toggleOrtho);
lighting(0);
let trafficOn=true;
function trafficControl(){
 trafficOn=AmbientTraffic.toggle(!trafficOn);$('#traffic').setAttribute('aria-pressed',String(trafficOn));
 $('#traffic').textContent=trafficOn?'TRÁFICO':'SIN TRÁFICO';renderKey='';
}
$('#photoBtn').addEventListener('click',()=>setPhoto(!cameraMode));
$('#photoClose').addEventListener('click',()=>setPhoto(false));
$('#lens').addEventListener('click',()=>{cameraLens=(cameraLens+1)%lenses.length;refreshPhotoLens();});
$('#capture').addEventListener('click',takePhoto);
$('#photoResolution').addEventListener('click',()=>{cameraRes=1-cameraRes;$('#photoResolution').setAttribute('aria-pressed',String(!!cameraRes));$('#photoResolution').textContent=cameraRes?'QHD':'HD';});
for(const [id,up] of [['heightUp',true],['heightDown',false]]){
 const el=$('#'+id);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);if(up)cameraUp=true;else cameraDown=true;});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{if(up)cameraUp=false;else cameraDown=false;});
}
$('#traffic').addEventListener('click',trafficControl);
$('#portals').addEventListener('click',()=>RivasInterior.visitNext());
$('#mallDoor').addEventListener('click',()=>RivasInterior.visitKind('rivas'));
$('#bambuDoor').addEventListener('click',()=>RivasInterior.visitKind('bambu'));
$('#doorAction').addEventListener('click',()=>{RivasInterior.toggle();document.body.classList.toggle('indoors',RivasInterior.active);});
document.addEventListener('keydown',e=>{
 if(!active||e.repeat||garage.on)return;
 if(e.code==='KeyE'&&garage.near()){e.preventDefault();garage.open();return;}
 if(e.code==='KeyP'){e.preventDefault();setPhoto(!cameraMode);return;}
 if(cameraMode){
  if(e.code==='Escape'){e.preventDefault();setPhoto(false);}
  if(e.code==='Enter'){e.preventDefault();takePhoto();}
  if(e.code==='KeyZ'){cameraLens=(cameraLens+1)%lenses.length;refreshPhotoLens();}
  return;
 }
 if(e.code==='KeyE'||(RivasInterior.active&&e.code==='Escape')){
  if(RivasInterior.toggle(e.code==='Escape')){document.body.classList.toggle('indoors',RivasInterior.active);return;}
 }
 if(RivasInterior.active)return;
 if(e.code==='KeyI')trafficControl();
 if(e.code==='KeyO')RivasInterior.visitNext();
 if(e.code==='KeyG')setGod(!god);
 if(e.code==='KeyM')setMap(!mapLarge);
 if(e.code==='KeyN')setNav(!navMode);
 if(e.code==='Delete'&&destination)clearGoal();
 if(e.code==='KeyV')setAerial(!aerial);
 if(e.code==='KeyT')lighting(mode+1);
 if(e.code==='KeyF')faceTour();
 if(e.code==='KeyK')visitMetro();
 if(e.code==='KeyH')visitCivic('hallBridge');
 if(e.code==='KeyJ')visitSouth('h2o');
 if(e.code==='KeyC')toggleCar();
 if(e.code==='KeyX')cycleCarMode();
 if(e.code==='KeyU')jumpTunnel();
 if(e.code==='KeyB')jumpBridge();
 if(e.code==='Escape'&&mapLarge)setMap(false);
 else if(e.code==='Escape'&&aerial)setAerial(false);
 if(e.code==='KeyR'){facility=null;clearGoal();jump=null;setMap(false);setAerial(false);}
});
function minimap(){
 const g=ctxMap;if(cityMap.active){cityMap.plot(g);return;}updateMapView();updateNavigation();g.fillStyle='#19231e';g.fillRect(0,0,size,size);mapBasePaint(g);
 if(showOrtho&&orthoReady){
  g.save();g.beginPath();g.rect(X(left),Z(top),X(right)-X(left),Z(bottom)-Z(top));g.clip();orthoPaint(g);
  g.fillStyle='#141e1538';g.fillRect(0,0,size,size);g.restore();g.fillStyle='#fff3d4';g.font='800 16px system-ui';g.fillText('PNOA · IGN',10,size-11);
 }
 g.fillStyle='#f8efd9';g.font='800 22px system-ui';g.fillText('N ↑',14,30);
 commerce.paint(g,X,Z,size);garage.marker(g,X,Z);
 drawRoute(g);
 if(mapLarge){
  const loc=[['Plaza de la Constitución',spawn],...D.poi], boxes=[];
  g.font='800 14px system-ui';
  for(const [label,[px,pz]] of loc){
   const x=X(px),z=Z(pz),w=g.measureText(label).width+14;
   let tx=Math.min(size-w-3,Math.max(3,x+12)),ty=z-24;
   for(const [dx,dy] of [[12,-28],[12,10],[-w-12,-28],[-w-12,10],[12,-53],[12,33],[-w-12,-53],[-w-12,33]]){
    const l=Math.max(3,Math.min(size-w-3,x+dx)),t=Math.max(3,Math.min(size-24,z+dy));
    if(!boxes.some(b=>l<b[0]+b[2]+3&&b[0]<l+w+3&&t<b[1]+24&&b[1]<t+24)){tx=l;ty=t;break;}
   }
   boxes.push([tx,ty,w]);
   g.beginPath();g.moveTo(x,z);g.lineTo(Math.max(tx,Math.min(tx+w,x)),ty+10);
   g.lineWidth=1.6;g.strokeStyle='#ffdc8d';g.stroke();g.fillStyle='#ffdc8d';g.beginPath();g.arc(x,z,3.8,0,Math.PI*2);g.fill();
   g.fillStyle='#14201bf2';g.fillRect(tx,ty,w,20);g.fillStyle='#fff0c8';g.fillText(label,tx+7,ty+14);
  }
 }
 const now=performance.now();
 if(jump&&now-jump.at<900){const [x,z]=jump.point,t=(now-jump.at)/900;g.strokeStyle='rgba(255,221,148,'+(1-t)+')';g.lineWidth=4;g.beginPath();g.arc(X(x),Z(z),10+22*t,0,2*Math.PI);g.stroke();}
 const loc=drivingCar?carPos:cam.position,heading=drivingCar?carYaw:yaw;
 const x=X(loc.x),z=Z(loc.z);
 g.strokeStyle='#ffdc8d';g.lineWidth=4.8;g.beginPath();g.moveTo(x,z);g.lineTo(x-Math.sin(heading)*26,z-Math.cos(heading)*26);g.stroke();
 g.fillStyle='#ffdc8d';g.beginPath();g.arc(x,z,10,0,Math.PI*2);g.fill();
}
const positionHud=$('#positionHud');
const localLonScale=111320*Math.cos(D.origin[1]*Math.PI/180);
function currentCoordinates(){
 const [x,z]=playerXZ(), layer=drivingCar?roadLayer:walkLayer,lat=D.origin[1]-z/111132,lon=D.origin[0]+x/localLonScale;
 const y=drivingCar?carPos.y:cam.position.y-1.72;
 const level=layer==='mallPatio'?'PATIO −1':layer==='parking'?'PARKING −1':(layer.startsWith('tunnel')||layer===puebloLevels.id)?'PASO INFERIOR':(layer==='bridge'||(layer.startsWith('metroBridge')||(layer.startsWith('outerBridge')||(layer===futuraViaduct.id||layer.startsWith('entry17')))))?'PUENTE':layer==='ground'?'CALLE':'PASARELA';
 return {x,z,lat,lon,height:H.origin+y,level};
}
let lastHudAt=0;
function updatePositionHud(now){
 if(now-lastHudAt<130)return;lastHudAt=now;
 const p=currentCoordinates();
 const out=p.x<D.oldBounds[0]||p.z<D.oldBounds[1]||p.x>D.oldBounds[2]||p.z>D.oldBounds[3];
 const closest=out?[...urbanPlaces,...EXPANSION.landmarks].reduce((best,row)=>projected(row[1],[p.x,p.z])<projected(best[1],[p.x,p.z])?row:best,urbanPlaces[0]):null;
 const clinic=santaMonicaSite?.entrance&&projected(santaMonicaSite.entrance,[p.x,p.z])<56;
 const nextTitle=clinic?'Centro de Salud Santa Mónica':closest?String(closest[0]).split(' / ')[0]:'Plaza de la Constitución';
 if(hudTitle.textContent!==nextTitle)hudTitle.textContent=nextTitle;
 positionHud.textContent=p.lat.toFixed(5)+' / '+p.lon.toFixed(5)+' · '+p.height.toFixed(1)+' m · '+p.level;
}
/*GARAGE*/
$('#garageHint').addEventListener('click',()=>garage.open());
let tick=0,carAccumulator=0,muted=false;
$('#sound').addEventListener('click',()=>{muted=!muted;RivasAudio.setMuted(muted);$('#sound').setAttribute('aria-pressed',String(!muted));$('#sound').textContent=muted?'SONIDO OFF':'SONIDO ON';if(!muted)void RivasAudio.unlock();});
function frame(now){
 if(active){updatePositionHud(now);garage.ui();}
 const dt=Math.max(0,Math.min(.10,(now-row)/1000));row=now;
 if(active&&!garage.on&&!commerce.isOpen&&!mapLarge&&!aerial&&!cameraMode&&!RivasInterior.active&&drivingCar){
  carAccumulator=Math.min(.10,carAccumulator+dt);
  while(carAccumulator>=1/120){carStep(1/120);carAccumulator-=1/120;}
 }else carAccumulator=0;
 if(active&&!garage.on&&!commerce.isOpen&&!mapLarge&&!aerial&&!cameraMode&&!RivasInterior.active&&!drivingCar){
 const k=(...s)=>s.some(v=>keys.has(v));
 if(k('ArrowLeft'))yaw+=dt*1.7;if(k('ArrowRight'))yaw-=dt*1.7;
 const f=Number(k('KeyW','ArrowUp'))-Number(k('KeyS','ArrowDown'));
 const r=Number(k('KeyD'))-Number(k('KeyA'));
 if(f||r){
  const step=(k('ShiftLeft','ShiftRight')?8.3:4.7)*dt/Math.hypot(f,r);
  const x=cam.position.x+(-f*Math.sin(yaw)+r*Math.cos(yaw))*step;
  const z=cam.position.z+(-f*Math.cos(yaw)-r*Math.sin(yaw))*step;
  const y=cam.position.y-1.72;
  let nav=navigation(x,z,walkLayer,y,.32,[cam.position.x,cam.position.z]);
  if(nav){walkLayer=nav.layer;cam.position.set(x,nav.y+1.72,z);}
  else for(const [xx,zz] of [[x,cam.position.z],[cam.position.x,z]]){
   nav=navigation(xx,zz,walkLayer,y,.32,[cam.position.x,cam.position.z]);if(nav){walkLayer=nav.layer;cam.position.set(xx,nav.y+1.72,zz);break;}
  }
 }

 }
 if(cameraMode)photoStep(dt);else if(RivasInterior.active)RivasInterior.move(dt);
 if(tick%8===0)RivasInterior.updateNear();
 RivasAudio.update({dt,driving:drivingCar&&active&&!mapLarge&&!aerial&&!cameraMode&&!RivasInterior.active,speed:carSpeed,gear:physics.gear,rpm:physics.rpm,throttle:Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),slip:slipMps,insideTunnel:!!carTrack&&atRoute(carTrack.r,carTrack.s).covered||roadLayer===puebloLevels.id&&atRoute(puebloLevels.r,nearestRoute(puebloLevels.r,carPos.x,carPos.z).s).covered,surface:lastSurface,hand:keys.has('Space')});
 if(!drivingCar)cam.rotation.set(pitch,yaw,0,'YXZ');
 if(aerial){const district=typeof facility==='string'&&facility.startsWith('urban')?urbanPlaces[Number(facility.slice(5))]?.[1]:null;const west=(facility==='piruli'||facility==='westLoop'||facility==='piruliWalk'||carTrack||roadLayer==='bridge');if(west){fly.position.set(-490,68,470);fly.lookAt(-221,8,66);}
 else if(facility==='h2o'||(playerXZ()[0]>1500&&playerXZ()[1]>1710)){fly.position.set(1566,152,1767);fly.lookAt(1745,-34,1978);}
 else if(district){const [x,z]=district,y=heightAt(x,z);fly.position.set(x-104,y+107,z+125);fly.lookAt(x,y+3,z);}
 else if(facility==='futura'||facility==='futuraLift'){fly.position.set(1764,110,1349);fly.lookAt(1915,-21,1507);}
 else if(facility==='metro'){fly.position.set(89,210,-1140);fly.lookAt(-29,heightAt(-29,-1300),-1300);}
 else{fly.position.set(145,285,240);fly.lookAt(-12,heightAt(-12,-12),-12);}}
 scene.fog.density=aerial?(night?.0013:.00076):(night?.0023:.0015);
 const insideNow=RivasInterior.active;
 const view=garage.on?garage.camera():cameraMode?photo:insideNow?RivasInterior.cam:aerial?fly:cam;
 const shadowX=Math.round((aerial||cameraMode?view.position.x:playerXZ()[0])/340)*340;
 const shadowZ=Math.round((aerial||cameraMode?view.position.z:playerXZ()[1])/340)*340;
 if(!insideNow&&(shadowX!==sun.target.position.x||shadowZ!==sun.target.position.z)){
  const y=heightAt(shadowX,shadowZ);sun.target.position.set(shadowX,y,shadowZ);
  const v=lightModes[mode].pos;sun.position.set(shadowX+v[0],y+v[1],shadowZ+v[2]);renderer.shadowMap.needsUpdate=true;
 }
 const animateWater=!insideNow&&southLandmarks&&!mapLarge&&view.position.distanceToSquared(southLandmarks.waterCenter)<470*470;
 const actor=drivingCar?carPos:{x:cam.position.x,y:cam.position.y-1.72,z:cam.position.z};
 const trafficMoves=!insideNow&&AmbientTraffic.update(dt,view,actor,{live:active&&!mapLarge&&!cameraMode,night});
 const trainMoves=!insideNow&&metroSurface?.update(active&&!mapLarge?dt:0,view.position);
 const stamp=[RivasInterior.serial,animateWater||trafficMoves||trainMoves?(now/32|0):0,view.position.x,view.position.y,view.position.z,view.rotation.x,view.rotation.y,view.rotation.z,mode,drivingCar,carPos.x,carPos.z,carYaw,chassisPitch,chassisRoll].join('/');
 if(stamp!==renderKey||(!insideNow&&renderer.shadowMap.needsUpdate)){
  renderKey=stamp;
  if(insideNow)renderer.render(RivasInterior.root,view);
  else{sky.position.copy(view.position);if(animateWater)southLandmarks.renderWater(view,now);renderer.render(scene,view);}
 }
 if(tick++%5===0){minimap();pinLabels();}
 requestAnimationFrame(frame);
}
for(const [id,p,U,V,ident] of [
 ['pk19Madrid',[2048.55,2975.90],[1975.22,2899.44],[2078.39,3007.02],'puebloDesdeMadrid'],
 ['pk19Valencia',[2421.08,3335.91],[2530.90,3449.44],[2391.88,3305.69],'puebloDesdeValencia']
]){
 const button=document.querySelector('#'+id);if(!button)continue;
 button.addEventListener('click',()=>{
  if(!active)return;
  const dx=V[0]-U[0],dz=V[1]-U[1],t=clampN(((p[0]-U[0])*dx+(p[1]-U[1])*dz)/(dx*dx+dz*dz),0,1);
  const approach=[U[0]+t*dx,U[1]+t*dz];
  if(!god){setGoal(approach);return;}
  unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
  carTrack=null;riding(approach,forwardYaw(dx,dz));roadLayer='ground';walkLayer='ground';facility=ident;
  announce('A-3 · sigue el desvío de la salida 19 hacia Rivas Este');
 });
}
$('#cristoEntrance').addEventListener('click',()=>{
 if(!active)return;const start=outerBridges.cristoStart;if(!start)return;
 if(!god){setGoal(start);return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 carTrack=null;riding(start,outerBridges.cristoYaw);roadLayer='ground';walkLayer='ground';facility='cristoEntrance';
 announce('M-823 · sigue hacia Paseo de las Provincias');
});
for(const [i,id] of ['pk17Madrid','pk17Valencia'].entries())$('#'+id).addEventListener('click',()=>{
 if(!active)return;const start=entry17.starts[i];if(!start)return;
 if(!god){setGoal(start.point);return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 carTrack=null;riding(start.point,start.yaw);roadLayer='ground';walkLayer='ground';facility=id;announce(start.title+' · toma el desvío de Futura');
});
window.rivasPk19Audit=()=>puebloLevels.audit;
window.rivasStatus=(probe=null)=>({coordinates:currentCoordinates(),roundabouts:cityRoundabouts.count,roads3d:urbanRoads,outerBridge:outerBridges.stats,entry17:entry17.stats,futuraViaduct:{seen:true,id:futuraViaduct.id,length:futuraViaduct.r.end-futuraViaduct.r.start,width:futuraViaduct.r.width},santaMonica:santaMonicaSite,expansion:{buildings:expansionBuildings,terrainTiles:expandedTerrainTiles,extent:D.bounds,miguelRios:miguelRiosSite},espiralIsland:piruliIsland??null,metroSurface:metroSurface?.stat(),mallPatio:mallPatioMesh,urbanSurfaces:{...urbanCover,curbs:curbGrid.lists.length,mapped:curbGrid.explicit,inferred:curbGrid.derived,lowered:curbGrid.lowered},garage:{open:garage.on,near:garage.near(),point:garage.point,setup:garage.setup,tuning:garage.tuning()},municipalityOverview:cityMap.active,collision:{...collisionAudit},terrainTiles,parkingLength:parkingMesh?.length??0,bellavistaTrees:bellavistaSite?.treeCount??0,bellavista:!!bellavistaSite,highwayPaint,rails:{shifted:railAudit.shifted,skipped:railAudit.skipped,kept:railAudit.kept,generated:railAudit.generated},westPlants:oesteDetalles?.plants||0,mcStreet:!!mcStreet,oeste:oeste?.ways||0,piruliLandmark:!!piruliLandmark,commerceCount:commerce.count,gradeTiles,sportGrades:sportGrades.length,cerroSports,pilar:!!pilarBardem,school:!!schoolSite,storefronts:Object.keys(signedStores).length,motorways:D.motorways?.length||0, performanceMode, eco:!!ecoSite,ecoPond:ecoSite?.lagoon.length??0, coreRoads:D.coreRoadSurvey?.roads.length||0,coreStreet,coreTrees:{count:coreTrees.count,estimates:coreTrees.estimates,styles:coreTrees.styles},roofTiers:Object.keys(D.roofTiers||{}).length,coreFloors:Object.values(D.coreFacade).filter(r=>r[0]).length,interior:RivasInterior.name,doorNear:RivasInterior.near,indoorPos:RivasInterior.active?RivasInterior.cam.position.toArray():null,photoMode:cameraMode,focal:lenses[cameraLens],traffic:AmbientTraffic.status(),map:{center:[mapView.x,mapView.z],scale:mapView.scale,size,goal:destination,route:solution?.kind||null,routeMeters:solution?.distance||null},lorca:localLorca,probeWalkable:probe?clear(...probe):null,active,god,mapLarge,aerial,night,ortho:showOrtho,orthoReady,height:heightAt(cam.position.x,cam.position.z),elevation:H.origin+heightAt(cam.position.x,cam.position.z),reliefRange:H.rangeM,pos:cam.position.toArray(),spawn:[...spawn],clearAtSpawn:clear(...spawn),facadeCount:D.b.filter(a=>a[4]&&a[4]!=='canopy').length, facility, driving:drivingCar, carPos:carPos.toArray(), carYaw, slip:slipMps, physics:{mode:carMode,gear:physics.gear+1,motor:garage.tuning().motorName,steer:physics.steer,slipR:physics.slipR,yawRate:physics.yawRate,grip:physics.grip,surface:lastSurface,suspension:wheels.map(w=>w.userData.y-.35)}, roadLayer, walkLayer, speed:carSpeed, tunnel:carTrack?{distance:carTrack.s,covered:atRoute(carTrack.r,carTrack.s).covered}:null, buildingCount:D.b.length,ways:D.r.length,labels:D.poi.length});
requestAnimationFrame(frame);
})();
