let facadeIndex = -1,
  facility = null,
  urbanSpot = 0;
const urbanPlaces = EXPANSION.poi.slice(0, 4),
  shortDistrict = ['LA LUNA', 'URBANIZACIONES', 'PUEBLO', 'MIGUEL RÍOS'];
const urbanJump = $('#urbanJump'),
  hudTitle = $('.tag strong');
function urbanVisit(i = urbanSpot) {
  if (!active || !urbanPlaces[i]) return;
  const [name, p] = urbanPlaces[i],
    q = landing(...p, drivingCar);
  if (!god) {
    setGoal(p);
    announce('Ruta a ' + name);
  } else if (q) {
    unlock();
    keys.clear();
    RivasInterior.flush();
    setAerial(false);
    setMap(false);
    walkLayer = 'ground';
    facility = 'urban' + i;
    const near = EXPANSION.r
      .filter(([r, w, c]) => r[0] && r.length > 1 && w >= 4 && projected(r[0], p) < 0.1)
      .sort((a, b) => (a[2] === 'tertiary' ? -1 : 1))[0]?.[0];
    const d = near ? directionForJump(near[0], near[1]) : 0;
    if (drivingCar) {
      surfaceDestination(q);
      carYaw = d;
      clearMotion();
    }
    cam.position.set(q[0], heightAt(...q) + 1.72, q[1]);
    yaw = d;
    pitch = -0.045;
    announce(name);
  } else {
    announce('No hay suelo libre cerca de ese punto');
    return;
  }
  urbanSpot = (i + 1) % urbanPlaces.length;
  urbanJump.textContent = 'BARRIOS · ' + shortDistrict[urbanSpot];
}
function directionForJump(a, b) {
  return forwardYaw(b[0] - a[0], b[1] - a[1]);
}
urbanJump.addEventListener('click', () => urbanVisit());

function faceTour() {
  const names = [
    ['hall', 'Ayuntamiento'],
    ['culture', 'Federico García Lorca'],
    ['mall', 'Rivas Centro'],
    ['bambu', 'Bambú · B-27'],
    ['mcd', 'McDonald’s · Calle Industria'],
  ];
  facadeIndex = (facadeIndex + 1) % names.length;
  const [id, name] = names[facadeIndex],
    k = featured[id],
    e = k.e,
    u = k.u ?? e.L * 0.48,
    [ex, ez] = localPt(e, u);
  const ideal = id === 'hall' ? 26 : id === 'mall' ? 19 : id === 'bambu' ? 13 : id === 'mcd' ? 24 : 17;
  let best = null,
    low = Infinity;
  for (const d of [ideal, ideal - 4, ideal + 4, ideal - 8, ideal + 8])
    for (const shift of [0, -5, 5, -10, 10, -16, 16, -22, 22]) {
      const q = localPt(e, u + shift, d);
      if (!clear(...q)) continue;
      const [x, z] = q;
      let score = Math.abs(d - ideal) * 0.55 + Math.abs(shift) * 0.28;
      if (D.t.some(([t, g]) => (t - x) ** 2 + (g - z) ** 2 < 18)) score += 22;
      if (id === 'mcd' && D.b.some(([b, _, __, ___, kind]) => kind === 'canopy' && inside(x, z, b)))
        score += 40;
      for (const delta of [-e.L * 0.25, -e.L * 0.13, 0, e.L * 0.13, e.L * 0.25]) {
        const [tx, tz] = localPt(e, u + delta, 0.24);
        for (let j = 1; j <= 9; j++) {
          const f = j / 10,
            px = mixR(x, tx, f),
            pz = mixR(z, tz, f);
          if (!clear(px, pz) || D.t.some(([t, g]) => (t - px) ** 2 + (g - pz) ** 2 < 2.6)) {
            score += delta === 0 ? 19 : 7;
            break;
          }
        }
      }
      if (score < low) {
        low = score;
        best = q;
      }
    }
  const point =
    id === 'hall'
      ? landing(-5.4, 10.5) || best || spawn
      : id === 'culture'
        ? landing(-5.4, 3.8) || best || spawn
        : best || landing(...localPt(e, u, ideal)) || spawn;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(point[0], heightAt(...point) + 1.72, point[1]);
  yaw =
    id === 'culture'
      ? Math.atan2(point[0] - 23.2, point[1] + 8.2)
      : id === 'hall'
        ? Math.atan2(point[0] - 35.2, point[1] - 27)
        : Math.atan2(point[0] - ex, point[1] - ez);
  pitch = id === 'culture' ? 0.115 : 0.055;
  facility = id;
  announce(name);
}
function visitPiruli() {
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  const pos = landing(-151, 87) || spawn,
    [x, z] = junction.center;
  cam.position.set(pos[0], heightAt(...pos) + 1.72, pos[1]);
  yaw = Math.atan2(pos[0] - x, pos[1] - z);
  pitch = 0.25;
  facility = 'piruli';
  announce('La Espiral · Rivas Oeste');
}
function visitMetro() {
  if (!metroExterior) return;
  const q = metroExterior.loc,
    look = metroExterior.front;
  if (!god) {
    setGoal(q);
    return;
  }
  const pos = landing(...q) || q;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(pos[0], heightAt(...pos) + 1.72, pos[1]);
  yaw = Math.atan2(pos[0] - look[0], pos[1] - look[1]);
  pitch = 0.055;
  facility = 'metro';
  announce('Metro Rivas-Urbanizaciones · Línea 9');
}
function visitSouth(id) {
  if (!southLandmarks) return;
  const isLift = id === 'futuraLift',
    isLake = id === 'h2o';
  const q = isLake
    ? southLandmarks.visitH2O
    : isLift
      ? southLandmarks.visitFuturaLift || [1851.2, 1468.7]
      : southLandmarks.visitFutura;
  const look = isLake
    ? southLandmarks.h2oLooking
    : isLift
      ? southLandmarks.futuraLiftLooking || [1857.2, 1466.1]
      : southLandmarks.futuraLooking;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) {
    announce('No hay suelo libre para la visita');
    return;
  }
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(
    p[0],
    (isLake ? heightAt(...p) : (southLandmarks.walkingY(...p) ?? heightAt(...p))) + 1.72,
    p[1]
  );
  yaw = Math.atan2(p[0] - look[0], p[1] - look[1]);
  pitch = 0.035;
  facility = id;
  announce(
    isLake
      ? 'H2O · orilla del lago'
      : isLift
        ? 'Rivas Futura · ascensor exterior de Marie Curie'
        : 'Rivas Futura · acceso de Concepción Arenal'
  );
}
$('#h2o').addEventListener('click', () => visitSouth('h2o'));
$('#futura').addEventListener('click', () => visitSouth('futura'));
$('#futuraLift').addEventListener('click', () => visitSouth('futuraLift'));
$('#viaductFutura').addEventListener('click', () => {
  if (!active) return;
  const r = futuraViaduct.r,
    p = atRoute(r, 0, 8.48),
    start = [p.x - p.dx * 2.7, p.z - p.dz * 2.7];
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding(start, forwardYaw(p.dx, p.dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'viaductFutura';
  announce('Viaducto de Aurelio Álvarez · Rivas Futura');
});
function visitCivic(id) {
  if (!municipal) return;
  const q = id === 'hallBridge' ? municipal.bridgeVisit : municipal.mallVisit;
  const look = id === 'hallBridge' ? hallEnd : [52.2, -105.0];
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) {
    announce('Acércate a la calle junto al acceso');
    return;
  }
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - look[0], p[1] - look[1]);
  pitch = 0.036;
  facility = id;
  announce(id === 'hallBridge' ? 'Pasarela sur · Ayuntamiento' : 'Rivas Centro · fachada norte');
}
$('#hallWalk').addEventListener('click', () => visitCivic('hallBridge'));
$('#northStairs').addEventListener('click', () => {
  const a = fundLow[2],
    b = fundHigh[2],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q = [a[0] - ((b[0] - a[0]) * 2.2) / l, a[1] - ((b[1] - a[1]) * 2.2) / l];
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - b[0], p[1] - b[1]);
  pitch = 0.035;
  facility = 'fundicion';
  announce('Fundición · escalinata frente a la rotonda');
});
$('#bellavista').addEventListener('click', () => {
  if (!bellavistaSite) return;
  const q = bellavistaSite.visit,
    l = bellavistaSite.look;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  RivasInterior.flush();
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - l[0], p[1] - l[1]);
  pitch = 0.043;
  facility = 'bellavista';
  announce('Parque Bellavista · sendero y mirador');
});
$('#bellaBridge').addEventListener('click', () => {
  if (!bellaBridge) return;
  const q = bellaBridge.axis(-0.048);
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  RivasInterior.flush();
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(-bellaBridge.ux, -bellaBridge.uz);
  pitch = 0.035;
  facility = 'bellaBridge';
  announce('Pasarela del parque Bellavista');
});
$('#santaMonica').addEventListener('click', () => {
  if (!active) return;
  const q = santaMonicaSite?.visit || [1172.4, -572.5],
    look = santaMonicaSite?.entrance || [1177.9, -570.2];
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  RivasInterior.flush();
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - look[0], p[1] - look[1]);
  pitch = 0.005;
  facility = 'santaMonica';
  announce('Centro de Salud Santa Mónica · calle Acacias');
});
$('#school').addEventListener('click', () => {
  if (!schoolSite) return;
  const q = schoolSite.muralVisit;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  const l = schoolSite.muralLook;
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - l[0], p[1] - l[1]);
  pitch = 0.074;
  facility = 'school';
  announce('CEIP La Escuela · exterior');
});
$('#sports').addEventListener('click', () => {
  if (!cerroSports) return;
  const q = cerroSports.entrance;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - 107, p[1] + 244);
  pitch = 0.035;
  facility = 'sports';
  announce('Polideportivo Cerro del Telégrafo');
});
$('#eco').addEventListener('click', () => {
  if (!ecoSite) return;
  const q = ecoSite.preview;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] + 52, p[1] - 111);
  pitch = 0.065;
  facility = 'eco';
  announce('Plaza Ecópolis · exterior');
});

$('#piruliWalk').addEventListener('click', () => {
  const q = pedP(-4.06);
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(-pedDx, -pedDz);
  pitch = 0.045;
  facility = 'piruliWalk';
  announce('Pasarela peatonal de la entrada');
});
$('#mallNorth').addEventListener('click', () => visitCivic('mallNorth'));
$('#metro').addEventListener('click', visitMetro);
$('#facadeTour').addEventListener('click', faceTour);
$('#rcParking').addEventListener('click', () => {
  if (!active || cameraMode) return;
  const q = parking.sample(0);
  if (!god) {
    setGoal([q.x, q.z]);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding([q.x - q.dx * 3.8, q.z - q.dz * 3.8], forwardYaw(q.dx, q.dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'rcParking';
  announce('Parking Rivas Centro · sigue la rampa oeste');
});
$('#westLoop').addEventListener('click', () => {
  if (!active || cameraMode || !oeste) return;
  const q = oeste.loop,
    index = 1,
    p = q[index],
    before = q[index - 1],
    after = q[index + 1],
    dx = after[0] - before[0],
    dz = after[1] - before[1],
    l = Math.hypot(dx, dz) || 1;
  const start = [p[0] - (dz / l) * 1.52, p[1] + (dx / l) * 1.52];
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding(start, forwardYaw(dx, dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'westLoop';
  announce('Rivas Oeste · desde el ramal, sigue la curva y cruza el puente');
});
$('#piruli').addEventListener('click', visitPiruli);
$('#lower').addEventListener('click', jumpTunnel);
$('#bridge').addEventListener('click', jumpBridge);
$('#bridgeNorth').addEventListener('click', () => {
  if (!active) return;
  const r = outerBridges.shape,
    p = atRoute(r, 0, -1.6),
    start = [p.x - p.dx * 3.35, p.z - p.dz * 3.35];
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding(start, forwardYaw(p.dx, p.dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'bridgeNorth';
  announce('Puente norte · accede por tu carril');
});
