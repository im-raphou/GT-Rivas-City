const spawn = D.s.reduce((a, p) => [a[0] + p[0] / D.s.length, a[1] + p[1] / D.s.length], [0, 0]);
if (!clear(...spawn)) {
  outer: for (let r = 1; r < 40; r++)
    for (let i = 0; i < 16; i++) {
      const x = spawn[0] + Math.cos((i * Math.PI) / 8) * r,
        z = spawn[1] + Math.sin((i * Math.PI) / 8) * r;
      if (clear(x, z) && inside(x, z, D.s)) {
        spawn[0] = x;
        spawn[1] = z;
        break outer;
      }
    }
}
let walkLayer = 'ground',
  yaw = 2.43,
  pitch = -0.04,
  active = false,
  row = performance.now(),
  drag = null;
const keys = new Set();
function reset() {clearSecondary();resetBorrowedVehicle();
  RivasInterior.flush();
  document.body.classList.remove('indoors');
  carPlaced=false;
  setDriving(false);
  walkLayer = 'ground';
  cam.position.set(spawn[0], heightAt(...spawn) + 1.72, spawn[1]);
  yaw = 2.43;
  pitch = -0.04;
}
let renderKey = '';
/*PHOTO_MODE*/
/*INTERIOR*/
reset();
function fit() {
  renderKey = '';
  renderer.setSize(innerWidth, innerHeight, false);
  for (const camera of [cam, fly, photo, walkerView.view, RivasInterior.cam,transferCamera]) {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
}
addEventListener('resize', fit);
fit();
function look(dx, dy) {if(rideTransfer)return;
  if (cameraMode) {
    photoLook(dx, dy);
    return;
  }
  if (RivasInterior.active) {
    RivasInterior.look(dx, dy);
    return;
  }
  yaw -= dx * 0.0023;
  pitch = Math.max(-1.25, Math.min(1.25, pitch - dy * 0.0023));
}
$('#enter').addEventListener('click', () => {
  if(mobileLite&&typeof bootPhase364==='function')bootPhase364('first','Preparando primer fotograma');
  active = true;
  $('#start').hidden = true;
  void RivasAudio.unlock();
});
$('#enterDrive').addEventListener('click',()=>{
  $('#enter').click();
  $('#rcParking').click();
});
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyL' && active && !touch && !mapLarge && !aerial && !drivingCar) {
    try {
      canvas.requestPointerLock?.()?.catch(() => {});
    } catch {}
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'KeyR' && !cameraMode) reset();
});
document.addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
canvas.addEventListener('pointerdown', (e) => {
  if (!active || mapLarge || aerial || (drivingCar && !cameraMode)) return;
  drag = [e.pointerId, e.clientX, e.clientY];
  canvas.setPointerCapture?.(e.pointerId);
});
canvas.addEventListener('pointerup', () => (drag = null));
canvas.addEventListener('pointercancel', () => (drag = null));
document.addEventListener('pointermove', (e) => {
  if (!active || mapLarge || aerial || (drivingCar && !cameraMode)) return;
  if (document.pointerLockElement === canvas) {
    look(e.movementX || 0, e.movementY || 0);
    return;
  }
  if (drag?.[0] === e.pointerId) {
    look(e.clientX - drag[1], e.clientY - drag[2]);
    drag = [e.pointerId, e.clientX, e.clientY];
  }
});
for (const b of document.querySelectorAll('.pad button')) {
  const k = b.dataset.key;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (k === 'reset') reset();
    else keys.add(k);
    b.setPointerCapture(e.pointerId);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    b.addEventListener(event, () => keys.delete(k));
}
