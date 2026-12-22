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
qualityBtn.addEventListener('click', () => {
  performanceMode = !performanceMode;
  describeQuality();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, performanceMode ? 0.86 : 1.4));
  const target = performanceMode ? 1024 : 2048;
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  sun.shadow.mapSize.set(target, target);
  sun.shadow.needsUpdate = true;
  renderer.shadowMap.needsUpdate = true;
  fit();
  announce(
    performanceMode
      ? 'Fluidez · resolución y sombras más ligeras'
      : 'Calidad · más nitidez y detalle en sombras'
  );
});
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
$('#carView').textContent='CÁMARA · '+driveViews[vehicleView].name;
$('#carView').addEventListener('click',()=>{if(drivingCar&&!garage.on)nextVehicleView();});
$('#carLights').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleLights();});
$('#carDoor').addEventListener('click',e=>{if(drivingCar&&!garage.on)vehicleFX.toggleDoor(e.shiftKey?1:0);});
document.addEventListener('keydown', (e) => {
  if (!active || e.repeat || garage.on) return;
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
  if (drivingCar && !mapLarge && !aerial && ['KeyY','KeyZ'].includes(e.code)) {
    e.preventDefault();
    if(e.code==='KeyY')vehicleFX.toggleLights(); else vehicleFX.toggleDoor(e.shiftKey?1:0);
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
