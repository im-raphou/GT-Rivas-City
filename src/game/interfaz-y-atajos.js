$('#carToggle').addEventListener('click', toggleCar);
$('#carMode').addEventListener('click', cycleCarMode);
$('#lighting').addEventListener('click', () => lighting(mode + 1));
const qualityBtn = $('#quality'),
  more = $('#moreControls');
function describeQuality() {
  qualityBtn.textContent = performanceMode ? 'FLUIDEZ' : 'CALIDAD';
  qualityBtn.dataset.perf = String(performanceMode);
  qualityBtn.setAttribute('aria-pressed', String(!performanceMode));
}
// Keep boot and phone streaming inexpensive. Apply remembered graphic settings
// only after the first playable frame, and default a capable desktop to quality.
const qualityKey638='rivas.quality.v638.'+(mobileEconomy403?'light':touch?'phone':'desktop');
let qualityApplied638=false,qualityReason638='boot';
function qualityDecision638(remembered,isTouch,economy,hardware,cores){
 if(remembered==='fluid')return {perf:true,reason:'remembered'};
 if(remembered==='quality')return {perf:false,reason:'remembered'};
 if(!isTouch&&!economy&&hardware&&cores>=6)return {perf:false,reason:'desktop-hardware'};
 return {perf:true,reason:isTouch||economy?'mobile-default':'conservative'};
}
function setQuality638(perf,remember,notify){
 performanceMode=!!perf;describeQuality();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobileEconomy403?(performanceMode?.55:.75):(performanceMode?(mobileLite?.65:.86):1.4)));
 const target=performanceMode?1024:2048;
 if(mobileLite)renderer.shadowMap.enabled=!mobileEconomy403&&!performanceMode;
 if(mobileStream){mobileBuildingStream355.setShadows(renderer.shadowMap.enabled);const local=renderer.shadowMap.enabled;Object.assign(sun.shadow.camera,{left:local?-245:-670,right:local?245:670,top:local?270:735,bottom:local?-270:-735});sun.shadow.camera.updateProjectionMatrix();}
 sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(target,target);sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;fit();
 if(remember)try{localStorage.setItem(qualityKey638,performanceMode?'fluid':'quality');}catch{}
 if(notify)announce(performanceMode?'Fluidez · resolución y sombras más ligeras':'Calidad · más nitidez y detalle en sombras');
}
function applyPreferredQuality638(){
 if(qualityApplied638)return;qualityApplied638=true;let remembered=null,hardware=false;
 try{remembered=localStorage.getItem(qualityKey638);}catch{}
 if(!touch&&!mobileEconomy403&&!remembered){
  try{const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),name=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||''):'';
   hardware=!!name&&!/swiftshader|llvmpipe|softpipe|software|basic render|warp/i.test(name);
  }catch{}
 }
 const pref=!mobileLite&&!remembered?{perf:performanceMode,reason:'native-default'}:qualityDecision638(remembered,touch,mobileEconomy403,hardware,Number(navigator.hardwareConcurrency)||0);
 qualityReason638=pref.reason;if(pref.perf!==performanceMode)setQuality638(pref.perf,false,false);
}
qualityBtn.addEventListener('click',()=>{qualityApplied638=true;qualityReason638='manual';setQuality638(!performanceMode,true,true);});
window.rivasQualityStatus=()=>({performanceMode,applied:qualityApplied638,reason:qualityReason638,ratio:renderer.getPixelRatio(),shadows:renderer.shadowMap.enabled,shadowSize:sun.shadow.mapSize.x,edition:mobileEconomy403?'light':touch?'phone':'desktop'});
describeQuality();
more.addEventListener('click', () => {
  const on = more.parentNode.classList.toggle('expanded');
  more.setAttribute('aria-expanded', String(on));
  more.textContent = on ? 'MENOS' : 'MÁS';
});
$('#ortho').addEventListener('click', toggleOrtho);
lighting(0);
let trafficOn = true;
function trafficControl() {
  trafficOn = AmbientTraffic.toggle(!trafficOn);
  $('#traffic').setAttribute('aria-pressed', String(trafficOn));
  $('#traffic').textContent = trafficOn ? 'TRÁFICO' : 'SIN TRÁFICO';
  renderKey = '';
}
$('#photoBtn').addEventListener('click', () => setPhoto(!cameraMode));
$('#photoClose').addEventListener('click', () => setPhoto(false));
$('#lens').addEventListener('click', () => {
  cameraLens = (cameraLens + 1) % lenses.length;
  refreshPhotoLens();
});
$('#capture').addEventListener('click', takePhoto);
$('#photoResolution').addEventListener('click', () => {
  cameraRes = 1 - cameraRes;
  $('#photoResolution').setAttribute('aria-pressed', String(!!cameraRes));
  $('#photoResolution').textContent = cameraRes ? 'QHD' : 'HD';
});
for (const [id, up] of [
  ['heightUp', true],
  ['heightDown', false],
]) {
  const el = $('#' + id);
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    if (up) cameraUp = true;
    else cameraDown = true;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(type, () => {
      if (up) cameraUp = false;
      else cameraDown = false;
    });
}
$('#traffic').addEventListener('click', trafficControl);
$('#portals').addEventListener('click', () => RivasInterior.visitNext());
$('#mallDoor').addEventListener('click', () => RivasInterior.visitKind('rivas'));
$('#bambuDoor').addEventListener('click', () => RivasInterior.visitKind('bambu'));
$('#doorAction').addEventListener('click', () => {
  RivasInterior.toggle();
  document.body.classList.toggle('indoors', RivasInterior.active);
});
$('#carView').textContent='CÁMARA · '+(carModel?.spec?.bike&&vehicleView===2?'Casco':driveViews[vehicleView].name);
$('#carView').addEventListener('click',()=>{if(drivingCar&&!garage.on)nextVehicleView();});
$('#carUtility').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleUtility();});
$('#carBeacon').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleBeacon();});
$('#carLights').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleLights();});
$('#carDoorRearLeft').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleDoor(2);});
$('#carDoorRearRight').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleDoor(3);});
$('#carDoor').addEventListener('click',e=>{if(drivingCar&&!garage.on)vehicleFX.toggleDoor(e.shiftKey?1:0);});
document.addEventListener('keydown', (e) => {
  if (!active || e.repeat || garage.on || rideTransfer) return;
  if (e.code === 'KeyE' && garage.near()) {
    e.preventDefault();
    garage.open();
    return;
  }
  if (e.code === 'KeyP') {
    e.preventDefault();
    setPhoto(!cameraMode);
    return;
  }
  if (cameraMode) {
    if (e.code === 'Escape') {
      e.preventDefault();
      setPhoto(false);
    }
    if (e.code === 'Enter') {
      e.preventDefault();
      takePhoto();
    }
    if (e.code === 'KeyZ') {
      cameraLens = (cameraLens + 1) % lenses.length;
      refreshPhotoLens();
    }
    return;
  }
  if (e.code === 'KeyE' || (RivasInterior.active && e.code === 'Escape')) {
    if (RivasInterior.toggle(e.code === 'Escape')) {
      document.body.classList.toggle('indoors', RivasInterior.active);
      return;
    }
  }
  if (RivasInterior.active) return;
  if(!mapLarge&&!aerial&&e.code==='KeyQ'&&!e.repeat){e.preventDefault();if(drivingCar)nextVehicleView();else $('#footView').click();return;}
  if (drivingCar && !mapLarge && !aerial && ['KeyY','KeyZ','KeyL'].includes(e.code)) {
    e.preventDefault();
    if(e.code==='KeyY')vehicleFX.toggleLights(); else if(e.code==='KeyL')vehicleFX.toggleBeacon(); else vehicleFX.toggleDoor((e.altKey?2:0)+(e.shiftKey?1:0));
    return;
  }
  if (e.code === 'KeyI') trafficControl();
  if (e.code === 'KeyO') RivasInterior.visitNext();
  if (e.code === 'KeyG') setGod(!god);
  if (e.code === 'KeyM') setMap(!mapLarge);
  if (e.code === 'KeyN') setNav(!navMode);
  if (e.code === 'Delete' && destination) clearGoal();
  if (e.code === 'KeyV') setAerial(!aerial);
  if (e.code === 'KeyT') lighting(mode + 1);
  if (e.code === 'KeyF') faceTour();
  if (e.code === 'KeyK') visitMetro();
  if (e.code === 'KeyH') visitCivic('hallBridge');
  if (e.code === 'KeyJ') visitSouth('h2o');
  if (e.code === 'KeyC' && !e.repeat) toggleCar();
  if (e.code === 'KeyX') cycleCarMode();
  if (e.code === 'KeyU') jumpTunnel();
  if (e.code === 'KeyB') jumpBridge();
  if (e.code === 'Escape' && mapLarge) setMap(false);
  else if (e.code === 'Escape' && aerial) setAerial(false);
  if (e.code === 'KeyR') {
    facility = null;
    clearGoal();
    jump = null;
    setMap(false);
    setAerial(false);
  }
});
