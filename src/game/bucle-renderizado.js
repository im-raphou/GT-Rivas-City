function frame(now) {
  if (active) {
    updatePositionHud(now);
    garage.ui();
  }
  const dt = Math.max(0, Math.min(0.1, (now - row) / 1000));
  row = now;
  if (
    active &&
    !garage.on &&
    !commerce.isOpen &&
    !mapLarge &&
    !aerial &&
    !cameraMode &&
    !RivasInterior.active &&
    drivingCar
  ) {
    carAccumulator = Math.min(0.1, carAccumulator + dt);
    while (carAccumulator >= 1 / 120) {
      carStep(1 / 120);
      carAccumulator -= 1 / 120;
    }
  } else carAccumulator = 0;
  if (
    active &&
    !garage.on &&
    !commerce.isOpen &&
    !mapLarge &&
    !aerial &&
    !cameraMode &&
    !RivasInterior.active &&
    !drivingCar
  ) {
    const k = (...s) => s.some((v) => keys.has(v));
    if (k('ArrowLeft')) yaw += dt * 1.7;
    if (k('ArrowRight')) yaw -= dt * 1.7;
    const f = Number(k('KeyW', 'ArrowUp')) - Number(k('KeyS', 'ArrowDown'));
    const r = Number(k('KeyD')) - Number(k('KeyA'));
    if (f || r) {
      const step = ((k('ShiftLeft', 'ShiftRight') ? 8.3 : 4.7) * dt) / Math.hypot(f, r);
      const x = cam.position.x + (-f * Math.sin(yaw) + r * Math.cos(yaw)) * step;
      const z = cam.position.z + (-f * Math.cos(yaw) - r * Math.sin(yaw)) * step;
      const y = cam.position.y - 1.72;
      let nav = navigation(x, z, walkLayer, y, 0.32, [cam.position.x, cam.position.z]);
      if (nav) {
        walkLayer = nav.layer;
        cam.position.set(x, nav.y + 1.72, z);
      } else
        for (const [xx, zz] of [
          [x, cam.position.z],
          [cam.position.x, z],
        ]) {
          nav = navigation(xx, zz, walkLayer, y, 0.32, [cam.position.x, cam.position.z]);
          if (nav) {
            walkLayer = nav.layer;
            cam.position.set(xx, nav.y + 1.72, zz);
            break;
          }
        }
    }
  }
  if (cameraMode) photoStep(dt);
  else if (RivasInterior.active) RivasInterior.move(dt);
  if (tick % 8 === 0) RivasInterior.updateNear();
  RivasAudio.update({
    dt,
    driving: drivingCar && active && !mapLarge && !aerial && !cameraMode && !RivasInterior.active,
    speed: carSpeed,
    gear: physics.gear,
    rpm: physics.rpm,
    throttle:
      Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown')),
    slip: slipMps,
    insideTunnel:
      (!!carTrack && atRoute(carTrack.r, carTrack.s).covered) ||
      (roadLayer === puebloLevels.id &&
        atRoute(puebloLevels.r, nearestRoute(puebloLevels.r, carPos.x, carPos.z).s).covered),
    surface: lastSurface,
    hand: keys.has('Space'),
  });
  if (!drivingCar) cam.rotation.set(pitch, yaw, 0, 'YXZ');
  if (aerial) {
    const district =
      typeof facility === 'string' && facility.startsWith('urban')
        ? urbanPlaces[Number(facility.slice(5))]?.[1]
        : null;
    const west =
      facility === 'piruli' ||
      facility === 'westLoop' ||
      facility === 'piruliWalk' ||
      carTrack ||
      roadLayer === 'bridge';
    if (west) {
      fly.position.set(-490, 68, 470);
      fly.lookAt(-221, 8, 66);
    } else if (facility === 'h2o' || (playerXZ()[0] > 1500 && playerXZ()[1] > 1710)) {
      fly.position.set(1566, 152, 1767);
      fly.lookAt(1745, -34, 1978);
    } else if (district) {
      const [x, z] = district,
        y = heightAt(x, z);
      fly.position.set(x - 104, y + 107, z + 125);
      fly.lookAt(x, y + 3, z);
    } else if (facility === 'futura' || facility === 'futuraLift') {
      fly.position.set(1764, 110, 1349);
      fly.lookAt(1915, -21, 1507);
    } else if (facility === 'metro') {
      fly.position.set(89, 210, -1140);
      fly.lookAt(-29, heightAt(-29, -1300), -1300);
    } else {
      fly.position.set(145, 285, 240);
      fly.lookAt(-12, heightAt(-12, -12), -12);
    }
  }
  scene.fog.density = aerial ? (night ? 0.0013 : 0.00076) : night ? 0.0023 : 0.0015;
  const insideNow = RivasInterior.active;
  const view = garage.on
    ? garage.camera()
    : cameraMode
      ? photo
      : insideNow
        ? RivasInterior.cam
        : aerial
          ? fly
          : cam;
  const shadowX = Math.round((aerial || cameraMode ? view.position.x : playerXZ()[0]) / 340) * 340;
  const shadowZ = Math.round((aerial || cameraMode ? view.position.z : playerXZ()[1]) / 340) * 340;
  if (!insideNow && (shadowX !== sun.target.position.x || shadowZ !== sun.target.position.z)) {
    const y = heightAt(shadowX, shadowZ);
    sun.target.position.set(shadowX, y, shadowZ);
    const v = lightModes[mode].pos;
    sun.position.set(shadowX + v[0], y + v[1], shadowZ + v[2]);
    renderer.shadowMap.needsUpdate = true;
  }
  const animateWater =
    !insideNow &&
    southLandmarks &&
    !mapLarge &&
    view.position.distanceToSquared(southLandmarks.waterCenter) < 470 * 470;
  const actor = drivingCar ? carPos : { x: cam.position.x, y: cam.position.y - 1.72, z: cam.position.z };
  const trafficMoves =
    !insideNow && AmbientTraffic.update(dt, view, actor, { live: active && !mapLarge && !cameraMode, night });
  const trainMoves = !insideNow && metroSurface?.update(active && !mapLarge ? dt : 0, view.position);
  const stamp = [
    RivasInterior.serial,
    animateWater || trafficMoves || trainMoves ? (now / 32) | 0 : 0,
    view.position.x,
    view.position.y,
    view.position.z,
    view.rotation.x,
    view.rotation.y,
    view.rotation.z,
    mode,
    drivingCar,
    carPos.x,
    carPos.z,
    carYaw,
    chassisPitch,
    chassisRoll,
  ].join('/');
  if (stamp !== renderKey || (!insideNow && renderer.shadowMap.needsUpdate)) {
    renderKey = stamp;
    if (insideNow) renderer.render(RivasInterior.root, view);
    else {
      sky.position.copy(view.position);
      if (animateWater) southLandmarks.renderWater(view, now);
      renderer.render(scene, view);
    }
  }
  if (tick++ % 5 === 0) {
    minimap();
    pinLabels();
  }
  requestAnimationFrame(frame);
}
