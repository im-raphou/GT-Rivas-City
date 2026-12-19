const note = $('.mapnote'),
  msg = $('#notice');
/*CITY_MAP*/
function announce(text) {
  msg.textContent = text;
  msg.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (msg.hidden = true), 2900);
}
function setGod(flag) {
  god = flag;
  mapBox.dataset.god = String(flag);
  $('#god').setAttribute('aria-pressed', String(flag));
  refreshMapNote();
}
function unlock() {
  if (document.pointerLockElement === canvas) document.exitPointerLock?.();
  drag = null;
}
function setMap(flag) {
  if (flag) unlock();
  if (!flag && cityMap.active) cityMap.set(false);
  mapLarge = flag;
  mapBox.classList.toggle('large', flag);
  const b = $('#expand');
  b.setAttribute('aria-expanded', String(flag));
  b.textContent = flag ? '×' : '⛶';
  b.setAttribute('aria-label', flag ? 'Cerrar mapa ampliado' : 'Ampliar mapa');
}
function setAerial(flag) {
  if (flag) unlock();
  aerial = flag;
  document.body.classList.toggle('aerial', flag);
  $('#aerial').setAttribute('aria-pressed', String(flag));
}
function landing(x, z, forCar = false) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < left || x > right || z < top || z > bottom)
    return null;
  if (
    clear(x, z) &&
    !outsideCut(x, z) &&
    !mallCourtyard.contains(x, z, 0.5) &&
    (!forCar || !noCarStair(x, z, 1.0))
  )
    return [x, z];
  for (let rad = 0.75; rad <= 55; rad += 0.75) {
    const n = Math.max(12, Math.ceil(rad * 5));
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n,
        px = x + Math.cos(t) * rad,
        pz = z + Math.sin(t) * rad;
      if (
        clear(px, pz) &&
        !outsideCut(px, pz) &&
        !mallCourtyard.contains(px, pz, 0.5) &&
        (!forCar || !noCarStair(px, pz, 1.0))
      )
        return [px, pz];
    }
  }
  return null;
}
/*COMMERCE_UI*/
mapEl.addEventListener('click', (e) => {
  if (!active) return;
  updateMapView();
  const r = mapEl.getBoundingClientRect(),
    nx = (e.clientX - r.left) / r.width,
    nz = (e.clientY - r.top) / r.height;
  const cityOverview = cityMap.active;
  if (cityOverview) cityMap.set(false);
  if (!cityOverview && commerce.tap(nx * size, nz * size, X, Z, Math.max(7, (8 * size) / r.width))) return;
  const [x, z] = cityOverview
    ? cityMap.pick(nx * size, nz * size)
    : [mapView.x + ((nx - 0.5) * size) / mapView.scale, mapView.z + ((nz - 0.5) * size) / mapView.scale];
  if (x < left || x > right || z < top || z > bottom) {
    announce('Ese punto queda fuera de este sector');
    return;
  }
  if (navMode || !god) {
    setGoal([x, z]);
    return;
  }
  const point = landing(x, z, drivingCar);
  if (!point) {
    announce('No hay suelo libre cerca de ese punto');
    return;
  }
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  if (drivingCar) surfaceDestination(point);
  walkLayer = 'ground';
  cam.position.set(point[0], heightAt(...point) + 1.72, point[1]);
  jump = { at: performance.now(), point };
  const distance = Math.hypot(point[0] - x, point[1] - z);
  announce(distance > 0.05 ? 'Punto ocupado · aterrizaje en suelo libre' : 'Teletransporte completado');
});
$('#god').addEventListener('click', () => setGod(!god));
$('#routeBambu').addEventListener('click', () => {
  if (!active) return;
  const target = drivingCar ? [140.8, -52.7] : [-22.09, -28.96];
  setGoal(target);
  announce(
    drivingCar
      ? 'Ruta al parking de Rivas Centro · acceso este'
      : 'Ruta a la plaza de Bambú · continúa a pie hasta la puerta'
  );
});
$('#route').addEventListener('click', (e) => {
  if (e.shiftKey || (destination && !navMode)) {
    clearGoal();
    announce('Ruta borrada');
  } else setNav(!navMode);
});
$('#expand').addEventListener('click', () => setMap(!mapLarge));
$('#aerial').addEventListener('click', () => setAerial(!aerial));
