function setSwitchState(el,on){const s=String(on);if(el.getAttribute('aria-pressed')!==s)el.setAttribute('aria-pressed',s);}
function frame(now) {
  if (active) {
    updatePositionHud(now);
    garage.ui();
    if(tick%8===0)grimeyStageUI();
    if(drivingCar){
      setSwitchState($('#carLights'),vehicleFX.status.signal);
      setSwitchState($('#carDoor'),vehicleFX.status.door[0]>.5);
    }
  }
  const dt = Math.max(0, Math.min(0.1, (now - row) / 1000));
  row = now;
  RivasPad.update(active && !garage.on && !commerce.isOpen && !mapLarge && !aerial && !cameraMode);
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
  } else {carAccumulator = 0;vehicleFX.tick(dt);}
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
    stepFoot(dt);
  } else if(drivingCar||RivasInterior.active) {
    if(footJump.airborne)footJump.reset();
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
    throttle: drivingInputs().throttle,
    slip: slipMps,
    insideTunnel:
      (!!carTrack && atRoute(carTrack.r, carTrack.s).covered) ||
      (roadLayer === puebloLevels.id &&
        atRoute(puebloLevels.r, nearestRoute(puebloLevels.r, carPos.x, carPos.z).s).covered),
    surface: lastSurface,
    hand: drivingInputs().hand,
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
  scene.fog.density = aerial ? (night ? 0.0013 : mode===3?.00112:.00076) : night ? 0.0023 : mode===3?.00173:.0015;
  const insideNow = RivasInterior.active;
  const footCam=walkerView.camera(dt, active&&!drivingCar&&!insideNow&&!garage.on, cameraMode||aerial);
  const view = garage.on
    ? garage.camera()
    : cameraMode
      ? photo
      : insideNow
        ? RivasInterior.cam
        : aerial
          ? fly
          : footCam;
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
  const pedestriansMove = !insideNow && coreStreet.plazaPaving?.tickPedestrians(active && !mapLarge ? dt : 0, view.position);
  const districtMoves=!insideNow&&districtWalkers.tick(active&&!mapLarge&&!cameraMode?dt:0,view.position,{x:actor.x,y:actor.y,z:actor.z,vehicle:drivingCar});
  const trainMoves = !insideNow && metroSurface?.update(active && !mapLarge ? dt : 0, view.position);
  const fx = vehicleFX.status;
  const multiplayerStamp=RivasOnline.update(dt,view,insideNow);
  const stamp = [
    RivasInterior.serial,
    multiplayerStamp,
    grimeyYard?.event,
    animateWater || trafficMoves || trainMoves || pedestriansMove || districtMoves ? (now / 32) | 0 : 0,
    view.position.x,
    view.position.y,
    view.position.z,
    view.rotation.x,
    view.rotation.y,
    view.rotation.z,
    mode,
    drivingCar,walkerView.enabled,
    carPos.x,
    carPos.z,
    carYaw,
    chassisPitch,
    chassisRoll,
    fx.signal,fx.braking,...fx.door,fx.live?(now/24)|0:-1,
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
    pinLabels(footCam);
  }
  requestAnimationFrame(frame);
}
