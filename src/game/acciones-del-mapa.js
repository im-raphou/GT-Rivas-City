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
 if(flag&&rideTransfer)return;
  if (flag) unlock();
  if (!flag && cityMap.active) cityMap.set(false);
  mapLarge = flag;
  mapBox.classList.toggle('large', flag);
  const b = $('#expand');
  b.setAttribute('aria-expanded', String(flag));
  b.textContent = flag ? '×' : '⛶';
  b.setAttribute('aria-label', flag ? 'Cerrar mapa ampliado' : 'Ampliar mapa');
  minimap();
}
function setAerial(flag) {
 if(flag&&rideTransfer)return;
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
  goToMapPoint(x,z);
});
function goToMapPoint(x,z,label){if(rideTransfer)return;
  if (navMode || !god) {
    setGoal([x, z]);
    if(label)announce('Ruta marcada · '+label);
    return;
  }
  const point = landing(x, z, drivingCar);
  if (!point) {
    announce('No hay suelo libre cerca de ese punto');
    return;
  }
  unlock();
  keys.clear();
  setAerial(false);
  if (drivingCar) surfaceDestination(point);
  walkLayer = 'ground';
  const y = (!drivingCar ? clarinSteps.at(...point) : null) ?? contactGround744(...point);
  cam.position.set(point[0], y + 1.72, point[1]);
  jump = { at: performance.now(), point };
  // Paint the map only after the committed player/car position changes.
  setMap(false);
  const distance = Math.hypot(point[0] - x, point[1] - z);
  announce(label || (distance > 0.05 ? 'Punto ocupado · aterrizaje en suelo libre' : 'Teletransporte completado'));
}
const castanosMapPoint=pareadosStreetEdges.pos(0,310,0);
const bohemiosMapPoint=fundMix(D.r[2038][0][0],D.r[2038][0][1],.46);
const covibarMapPoint=[70.01,-1982.17]; // mapped Victoria Kent midpoint
const partijaMapPoint=(()=>{const q=D.r.find(r=>r[3]==='Calle de Cazorla')[0];return fundMix(q[2],q[3],.48);})();
const santaMartaMapPoint=fundMix(EXPANSION.r[1367][0][2],EXPANSION.r[1367][0][3],.73);
const clarinMapPoint=fundMix(EXPANSION.r[919][0][4],EXPANSION.r[919][0][5],.5);
for(const [id,p,label] of [['castanosJump',castanosMapPoint,'Calle de los Castaños · Los Almendros'],
 ['bohemiosJump',bohemiosMapPoint,'Calle de los Bohemios · Los Almendros'],
 ['covibarJump',covibarMapPoint,'Calle de Victoria Kent · Covibar'],
 ['partijaJump',partijaMapPoint,'Calle de Cazorla · Partija'],
 ['santaMartaJump',santaMartaMapPoint,'Aigües Tortes · Santa Marta'],
 ['clarinJump',clarinMapPoint,'Avenida de Dolores Ibárruri · Clarín']]){
 $('#'+id).addEventListener('click',()=>{
  if(!active)return;
  if(cityMap.active)cityMap.set(false);
  goToMapPoint(...p,label);
 });
}

$('#god').addEventListener('click', () => setGod(!god));
// Exclusive, hand-checked Futura–Rivas Centro itinerary; no change to global OSM routing.
const guidedBambu = (() => {
  const start=[1845.7988,1485.0006], turn=[156.26,-52.97], stopStation=72.0;
  // W36073641 then W894686341, in the mapped one-way roundabout direction.
  const ring=[[156.26,-52.97],[159.83,-56.54],[162.08,-61.05],[162.77,-66.04],[161.84,-71],[159.37,-75.4],[155.63,-78.79],[151.01,-80.81],[146.21,-81.29],[141.49,-80.27],[137.31,-77.88],[134.05,-74.32],[132.03,-69.94],[131.45,-65.16],[132.34,-60.44],[134.63,-56.21],[138.1,-52.86],[140.77,-51.3]];
  const foot=[[-52.05,-38.7],[-55.90,-35.28],[-45.56,-24.76],[-30.5,-25.5],[-21.5,-37],[-13.68,-48.50]];
  const P=(s,v=0)=>{const a=parking.sample(s);return [a.x-a.dz*v,a.z+a.dx*v];};
  const baySide=s=>3.85*clampN((97-s)/24,0,1);
  const walkOut=s=>{const q=[];for(let i=Math.min(77,s);i>1;i-=2)q.push(P(i,1.81));return [...q,...foot];};
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let phase=null, itinerary=null, index=0, lastPhase=null, pedestrian=null;
  function geometry(){
    if(itinerary)return itinerary;
    const external=router.route(start,[140.16,-51.68],{mode:'drive'}).points;
    const hit=external.findIndex(p=>dist(p,turn)<.1);
    if(hit<0)return null;
    const inner=[];for(let s=parking.near(140.77,-51.3).s-.5;s>stopStation;s-=.95)inner.push(P(s,baySide(s)));
    return itinerary=[...external.slice(0,hit),...ring,...inner,P(stopStation,baySide(stopStation))];
  }
  function reset(){phase=null;lastPhase=null;index=0;pedestrian=null;}
  function begin(){
    const at=playerXZ();
    if(phase){reset();return false;}
    if(dist(at,start)>135||!geometry())return false;
    phase=drivingCar?'drive':'approach';setGod(false);setMap(false);setAerial(false);
    update();return true;
  }
  function draw(q,label){
    let best=index,d=Infinity;
    for(let i=Math.max(0,index-2);i<Math.min(q.length,index+18);i++){
      const gap=dist(playerXZ(),q[i]);if(gap<d){best=i;d=gap;}
    }
    index=Math.max(index,best);
    const road=[playerXZ(),...q.slice(Math.max(0,index-1))],end=q.at(-1);
    let meters=0;for(let i=1;i<road.length;i++)meters+=dist(road[i-1],road[i]);
    destination=end;solution={kind:'road',points:road,connectors:[],road,distance:meters,roadDistance:meters,followRoad:q.slice(index),hudLabel:phase==='foot'?'A pie a Bambú':phase==='ready'?'Detén el coche':phase==='drive'?'Parking de Rivas Centro':'Acceso de Futura'};
    if(lastPhase!==phase){announce(label);lastPhase=phase;}
    note.textContent=label+' · '+Math.round(meters)+' m';
  }
  function update(){
    if(!phase)return false;
    const now=playerXZ();
    if(phase==='approach'){
      if(drivingCar&&dist(now,start)<34){phase='drive';index=0;}
      else {const p=router.route(now,start,{mode:'walk'});draw(p?.points||[start],'Futura · ve al acceso de Concepción Arenal y sube con C');return true;}
    }
    if(phase==='drive'){
      const p=parking.near(...now),atBay=p.s<80&&p.s>62&&p.side>2.8;
      if(!drivingCar&&walkLayer==='parking'&&atBay){phase='foot';index=0;pedestrian=walkOut(p.s);}
      else if(drivingCar&&roadLayer==='parking'&&atBay){
        phase='ready';index=0;
      }else {
        draw(geometry(),drivingCar?'Rivas Centro · entra por el parking este desde Fundición':'Sube al coche con C para seguir hacia Rivas Centro');return true;
      }
    }
    if(phase==='ready'){
      if(!drivingCar){phase='foot';index=0;pedestrian=walkOut(parking.near(...now).s);}
      else {draw([P(stopStation,baySide(stopStation))],'Arcén interior · detén el coche y pulsa C');return true;}
    }
    if(phase==='foot'){
      if(dist(now,foot.at(-1))<2.8&&walkLayer==='ground'){
        reset();destination=null;solution=null;lastNav=null;refreshMapNote();announce('Bambú · pulsa E para entrar');return true;
      }
      draw(pedestrian||foot,'A pie hacia Bambú · conexión del prototipo');return true;
    }
    return true;
  }
  return {begin,update,reset,geometry,foot,spawn:start,ring};
})();
$('#routeBambu').addEventListener('click', () => {
  if (!active) return;
  if (guidedBambu.begin()) return;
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
