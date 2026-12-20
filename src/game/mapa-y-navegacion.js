const mapEl = $('#map'),
  mapBox = $('.map');
const size = mapEl.width,
  originMap = {
    x: (left + right) * 0.5,
    z: (top + bottom) * 0.5,
    scale: (size - 28) / Math.max(right - left, bottom - top),
  };
let mapView = { ...originMap };
const X = (x) => (x - mapView.x) * mapView.scale + size * 0.5,
  Z = (z) => (z - mapView.z) * mapView.scale + size * 0.5;
function playerXZ() {
  const p = drivingCar ? carPos : cam.position;
  return [p.x, p.z];
}
function updateMapView() {
  const [x, z] = playerXZ(),
    scale = size / 290,
    r = (size / scale) * 0.5;
  mapView = mapLarge
    ? { ...originMap }
    : { x: clampN(x, left + r, right - r), z: clampN(z, top + r, bottom - r), scale };
}
const mapBase = document.createElement('canvas'),
  MAP_HI = 3;
mapBase.width = mapBase.height = size * MAP_HI;
{
  const g = mapBase.getContext('2d');
  g.scale(MAP_HI, MAP_HI);
  const trace = (q, close = false) => {
    g.beginPath();
    q.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    if (close) g.closePath();
  };
  g.fillStyle = '#19231e';
  g.fillRect(0, 0, size, size);
  g.fillStyle = '#25382a';
  g.fillRect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
  g.beginPath();
  g.rect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
  g.clip();
  g.fillStyle = '#4b684a';
  for (const q of D.p) {
    trace(q, true);
    g.fill();
  }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const [q, w, type] of D.r) {
    g.strokeStyle = walk.has(type) ? '#6a806e' : '#8fa08e';
    g.lineWidth = Math.max(0.31, w * 0.18);
    trace(q);
    g.stroke();
  }
  g.fillStyle = '#b4a58c';
  for (const [q] of D.b) {
    trace(q, true);
    g.fill();
  }
  g.fillStyle = '#e2bc7c';
  trace(D.s, true);
  g.fill();
}
function mapBasePaint(g) {
  const s = mapView.scale / originMap.scale;
  const tx = size * 0.5 + (originMap.x - mapView.x) * mapView.scale - s * size * 0.5;
  const tz = size * 0.5 + (originMap.z - mapView.z) * mapView.scale - s * size * 0.5;
  g.drawImage(mapBase, tx, tz, size * s, size * s);
}
const router = RivasWaypoints.create([
  ...D.r,
  [D.interchange.overA3.q, D.interchange.overA3.width, 'secondary'],
]);
let navMode = false,
  destination = null,
  lastNav = null,
  solution = null;
const routeHud=$('#routeHud'),routeArrow=$('#routeArrow'),routeText=$('#routeText');
function clearRouteHud(){routeHud.hidden=true;}
function updateRouteHud(){
  if(!active||!destination||!solution||cityMap.active||commerce.isOpen||cameraMode||garage.on||
     aerial||mapLarge||RivasInterior.active||document.body.classList.contains('metro-riding')){
    clearRouteHud();return;
  }
  const pos=playerXZ(),points=solution.followRoad||solution.points;
  let next=destination;
  // Skip nearby points, but never aim far past an intersection.
  const gap=drivingCar?18:7;
  for(const p of points){
    if(Math.hypot(p[0]-pos[0],p[1]-pos[1])>=gap){next=p;break;}
  }
  const course=Math.atan2(next[0]-pos[0],pos[1]-next[1]);
  const relative=course+(drivingCar?carYaw:yaw);
  routeArrow.style.transform='rotate('+relative+'rad)';
  const km=solution.distance/1000;
  const length=km>=1?km.toFixed(1).replace('.',',')+' km':Math.round(solution.distance/5)*5+' m';
  const prefix=solution.hudLabel||(solution.kind==='road'?'Ruta aprox.':'En línea recta');
  const label=prefix+' · '+length;
  if(routeText.textContent!==label)routeText.textContent=label;
  routeHud.hidden=false;
}
function refreshMapNote() {
  if (navMode) {
    note.textContent = 'Pulsa el mapa para marcar una ruta';
    return;
  }
  if (destination && solution) {
    const distance = Math.round(solution.distance / 10) * 10;
    note.textContent =
      (solution.kind === 'road' ? 'Ruta aprox. · ' : 'Referencia directa · ') +
      (distance >= 1000 ? (distance / 1000).toFixed(1) + ' km' : distance + ' m');
    return;
  }
  note.textContent = god ? 'Pulsa para teletransportarte' : 'Teletransporte desactivado';
}
function setNav(flag) {
  navMode = flag;
  $('#route').setAttribute('aria-pressed', String(flag));
  mapBox.dataset.route = String(flag);
  refreshMapNote();
  if (flag && !mapLarge) setMap(true);
}
function setGoal(p) {
  guidedBambu.reset();
  destination = p;
  solution = null;
  lastNav = null;
  setNav(false);
  setMap(false);
  announce('Destino marcado');
}
function clearGoal() {
  guidedBambu.reset();
  destination = null;
  solution = null;
  clearRouteHud();
  lastNav = null;
  setNav(false);
  refreshMapNote();
}
function updateNavigation() {
  if (guidedBambu.update()) return;
  if (!destination) return;
  const [x, z] = playerXZ(),
    mode = drivingCar ? 'drive' : 'walk';
  if (Math.hypot(x - destination[0], z - destination[1]) < 7) {
    clearGoal();
    announce('Has llegado');
    return;
  }
  if (!lastNav || Math.hypot(x - lastNav.x, z - lastNav.z) > 15 || lastNav.mode !== mode) {
    lastNav = { x, z, mode };
    solution = router.route([x, z], destination, { mode });
    refreshMapNote();
  }
}
function drawRoute(g) {
  if (!destination) return;
  const stroke = (pts, color, width, dots) => {
    if (pts.length < 2) return;
    g.beginPath();
    pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dots);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
    g.setLineDash([]);
  };
  if (solution?.kind === 'road') {
    stroke(solution.road, '#172a21cb', 9, []);
    stroke(solution.road, '#85e2bc', 5.2, []);
    for (const path of solution.connectors) stroke(path, '#e1efd3', 3, [5, 7]);
  } else if (solution) stroke(solution.points, '#efca86', 3.3, [6, 9]);
  const [x, z] = destination;
  g.fillStyle = '#86eac1';
  g.beginPath();
  g.arc(X(x), Z(z), 7.2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#172822';
  g.lineWidth = 2;
  g.stroke();
}
