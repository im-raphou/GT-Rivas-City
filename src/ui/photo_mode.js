const photo=new T.PerspectiveCamera(54,1,.08,mobileLite?1100:2300);
let cameraMode=false,cameraLens=1,cameraYaw=0,cameraPitch=0,cameraRes=0;
const lenses=[16,24,35,50,85],film=24;
let cameraUp=false,cameraDown=false,cameraTunnel=null;
function refreshPhotoLens(){
 photo.fov=2*Math.atan(film/(2*lenses[cameraLens]))*180/Math.PI;
 photo.updateProjectionMatrix();$('#lens').textContent=lenses[cameraLens]+' mm';renderKey='';
}
function setPhoto(flag){
 if(cameraMode===flag)return;
 if(flag){
  const from=RivasInterior.active?RivasInterior.cam:aerial?fly:cam,f=new T.Vector3();from.getWorldDirection(f);
  photo.position.copy(from.position);cameraYaw=Math.atan2(-f.x,-f.z);cameraPitch=Math.asin(clampN(f.y,-1,1));
  cameraTunnel=roadLayer.startsWith('tunnel')?roadLayer:walkLayer.startsWith('tunnel')?walkLayer:null;
  unlock();setMap(false);keys.clear();setAerial(false);
 }else{
  keys.clear();cameraUp=cameraDown=false;
  if(drivingCar)firstCarCam=true;
 }
 cameraMode=flag;document.body.classList.toggle('photoMode',flag);
 $('#photoBtn').setAttribute('aria-pressed',String(flag));$('#photoControls').hidden=!flag;
 refreshPhotoLens();
}
function photoLook(dx,dy){cameraYaw-=dx*.0023;cameraPitch=clampN(cameraPitch-dy*.0023,-1.47,1.47);}
function photoStep(dt){
 const key=(...codes)=>codes.some(k=>keys.has(k));
 const dz=Number(key('KeyW','ArrowUp'))-Number(key('KeyS','ArrowDown'));
 const dx=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'));
 const dy=Number(cameraUp||key('KeyE'))-Number(cameraDown||key('KeyQ'));
 const norm=Math.hypot(dx,dy,dz);
 if(norm){
  const d=(key('ShiftLeft','ShiftRight')?24:8)*dt/norm,a=cameraYaw;
  const x=clampN(photo.position.x+d*(-Math.sin(a)*dz+Math.cos(a)*dx),left-12,right+12);
  const z=clampN(photo.position.z+d*(-Math.cos(a)*dz-Math.sin(a)*dx),top-12,bottom+12);
  let y=photo.position.y+dy*d;
  if(RivasInterior.active){
   if(!RivasInterior.allowed(x,z)){photo.rotation.set(cameraPitch,cameraYaw,0,'YXZ');return;}
   y=clampN(y,.24,RivasInterior.yMax-.25);
  }else if(cameraTunnel){
   const lane=routeById[cameraTunnel],near=nearestRoute(lane,x,z);
   if(near.dist>lane.width*.5-.25||near.s<lane.start-3||near.s>lane.end+3){photo.rotation.set(cameraPitch,cameraYaw,0,'YXZ');return;}
   const floor=atRoute(lane,near.s,near.side).y,roof=Math.min(floor+4.46,heightAt(x,z)-.35);
   y=clampN(y,floor+.26,Math.max(floor+.30,roof));
  }else y=clampN(y,heightAt(x,z)+.30,heightAt(x,z)+290);
  photo.position.set(x,y,z);
 }
 photo.rotation.set(cameraPitch,cameraYaw,0,'YXZ');
}
function takePhoto(){
 if(!cameraMode)return;
 let resolution=Math.min(renderer.capabilities.maxTextureSize,1920);
 if(cameraRes)resolution=Math.min(renderer.capabilities.maxTextureSize,2560);
 const oldSize=renderer.getSize(new T.Vector2()),oldRatio=renderer.getPixelRatio(), oldAspect=photo.aspect;
 const aspect=Math.max(.65,innerWidth/innerHeight),w=aspect<1?Math.round(resolution*aspect):resolution,h=Math.round(w/aspect);
 const output=document.createElement('canvas');output.width=w;output.height=h;
 const ctx=output.getContext('2d');
 try{
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);photo.aspect=w/h;photo.updateProjectionMatrix();
  sky.position.copy(photo.position);if(!RivasInterior.active&&southLandmarks&&photo.position.distanceToSquared(southLandmarks.waterCenter)<470*470)southLandmarks.renderWater(photo,performance.now());
  renderer.setRenderTarget(null);renderer.render(RivasInterior.active?RivasInterior.root:scene,photo);
  ctx.drawImage(renderer.domElement,0,0,w,h);
  ctx.font=Math.max(14,Math.round(w*.010))+'px system-ui';ctx.textBaseline='middle';
  const credit=RivasInterior.active?'Rivas · interior recreado, distribución aproximada':'© OpenStreetMap contributors · IGN España · D.G. Catastro (datos transformados)';const off=Math.max(9,Math.round(w*.008)),tw=ctx.measureText(credit).width,hh=off*2.35;
  ctx.fillStyle='#18221bce';ctx.fillRect(w-tw-off*3,h-hh-off,tw+off*2,hh);
  ctx.fillStyle='#fff9ea';ctx.fillText(credit,w-tw-off*2,h-off-hh*.48);
 }catch{announce('La captura no se pudo generar');return;}
 finally{renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false);photo.aspect=oldAspect;photo.updateProjectionMatrix();renderKey='';}
 output.toBlob(blob=>{
  if(!blob){announce('La captura no se pudo guardar');return;}
  const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='Rivas_'+lenses[cameraLens]+'mm_'+Date.now()+'.jpg';
  a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);announce('Captura guardada');
 },'image/jpeg',.92);
}
