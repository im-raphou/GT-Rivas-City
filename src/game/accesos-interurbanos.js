for (const [id, p, U, V, ident] of [
  ['pk19Madrid', [2048.55, 2975.9], [1975.22, 2899.44], [2078.39, 3007.02], 'puebloDesdeMadrid'],
  ['pk19Valencia', [2421.08, 3335.91], [2530.9, 3449.44], [2391.88, 3305.69], 'puebloDesdeValencia'],
]) {
  const button = document.querySelector('#' + id);
  if (!button) continue;
  button.addEventListener('click', () => {
    if (!active) return;
    const dx = V[0] - U[0],
      dz = V[1] - U[1],
      t = clampN(((p[0] - U[0]) * dx + (p[1] - U[1]) * dz) / (dx * dx + dz * dz), 0, 1);
    const approach = [U[0] + t * dx, U[1] + t * dz];
    if (!god) {
      setGoal(approach);
      return;
    }
    unlock();
    keys.clear();
    RivasInterior.flush();
    setAerial(false);
    setMap(false);
    carTrack = null;
    riding(approach, forwardYaw(dx, dz));
    roadLayer = 'ground';
    walkLayer = 'ground';
    facility = ident;
    announce('A-3 · sigue el desvío de la salida 19 hacia Rivas Este');
  });
}
$('#cristoEntrance').addEventListener('click', () => {
  if (!active) return;
  const start = outerBridges.cristoStart;
  if (!start) return;
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  carTrack = null;
  riding(start, outerBridges.cristoYaw);
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'cristoEntrance';
  announce('M-823 · sigue hacia Paseo de las Provincias');
});
for (const [i, id] of ['pk17Madrid', 'pk17Valencia'].entries())
  $('#' + id).addEventListener('click', () => {
    if (!active) return;
    const start = entry17.starts[i];
    if (!start) return;
    if (!god) {
      setGoal(start.point);
      return;
    }
    unlock();
    keys.clear();
    RivasInterior.flush();
    setAerial(false);
    setMap(false);
    carTrack = null;
    riding(start.point, start.yaw);
    roadLayer = 'ground';
    walkLayer = 'ground';
    facility = id;
    announce(start.title + ' · toma el desvío de Futura');
  });
