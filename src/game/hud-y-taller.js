const positionHud = $('#positionHud');
const localLonScale = 111320 * Math.cos((D.origin[1] * Math.PI) / 180);
function currentCoordinates() {
  const [x, z] = playerXZ(),
    layer = drivingCar ? roadLayer : walkLayer,
    lat = D.origin[1] - z / 111132,
    lon = D.origin[0] + x / localLonScale;
  const y = drivingCar ? carPos.y : cam.position.y - 1.72;
  const level =
    layer === 'mallPatio'
      ? 'PATIO −1'
      : layer === 'parking'
        ? 'PARKING −1'
        : layer.startsWith('tunnel') || layer === puebloLevels.id
          ? 'PASO INFERIOR'
          : layer === 'bridge' ||
              layer.startsWith('metroBridge') ||
              layer.startsWith('outerBridge') ||
              layer === futuraViaduct.id ||
              layer.startsWith('entry17')
            ? 'PUENTE'
            : layer === 'ground'
              ? 'CALLE'
              : 'PASARELA';
  return { x, z, lat, lon, height: H.origin + y, level };
}
let lastHudAt = 0;
function updatePositionHud(now) {
  if (now - lastHudAt < 130) return;
  lastHudAt = now;
  updateRouteHud();
  const p = currentCoordinates();
  const out = p.x < D.oldBounds[0] || p.z < D.oldBounds[1] || p.x > D.oldBounds[2] || p.z > D.oldBounds[3];
  const closest = out
    ? [...urbanPlaces, ...EXPANSION.landmarks].reduce(
        (best, row) => (projected(row[1], [p.x, p.z]) < projected(best[1], [p.x, p.z]) ? row : best),
        urbanPlaces[0]
      )
    : null;
  const clinic = santaMonicaSite?.entrance && projected(santaMonicaSite.entrance, [p.x, p.z]) < 56;
  const nextTitle = clinic
    ? 'Centro de Salud Santa Mónica'
    : closest
      ? String(closest[0]).split(' / ')[0]
      : 'Plaza de la Constitución';
  if (hudTitle.textContent !== nextTitle) hudTitle.textContent = nextTitle;
  positionHud.textContent =
    p.lat.toFixed(5) + ' / ' + p.lon.toFixed(5) + ' · ' + p.height.toFixed(1) + ' m · ' + p.level;
}
/*GARAGE*/
$('#garageHint').addEventListener('click', () => garage.open());
let tick = 0,
  carAccumulator = 0,
  muted = false;
$('#sound').addEventListener('click', () => {
  muted = !muted;
  RivasAudio.setMuted(muted);
  $('#sound').setAttribute('aria-pressed', String(!muted));
  $('#sound').textContent = muted ? 'SONIDO OFF' : 'SONIDO ON';
  if (!muted) void RivasAudio.unlock();
});
