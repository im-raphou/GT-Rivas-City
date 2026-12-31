function setSwitchState(el,on){const s=String(on);if(el.getAttribute('aria-pressed')!==s)el.setAttribute('aria-pressed',s);}
// Narrow roof seam strips follow the actual roof triangles and shared cadastral boundaries.
// They do not change the building volume, collision, or any parcel access.
const roofSeams639=(()=>{
 const records=[[[-48.42035,39.92412,-2208.45186],[-48.50638,39.92412,-2208.38331],[-41.24025,39.92412,-2199.26416],[-41.15422,39.92412,-2199.3327],[0.061937,0.077359,0.091157],217],[[-29.75473,39.60156,-2172.23604],[-29.66874,39.60156,-2172.30464],[-36.66622,39.60156,-2181.07525],[-36.75221,39.60156,-2181.00665],[0.061937,0.077359,0.091157],219],[[-42.14565,39.73926,-2162.53313],[-42.05963,39.73926,-2162.60169],[-49.32624,39.73926,-2171.72046],[-49.41227,39.73926,-2171.6519],[0.061937,0.077359,0.091157],219],[[-118.45169,36.70355,-2101.96009],[-118.36568,36.70355,-2102.02866],[-125.63489,36.70355,-2111.14537],[-125.72089,36.70355,-2111.07679],[0.061937,0.077359,0.091157],219],[[-124.57965,36.70355,-2097.02813],[-124.49363,36.70355,-2097.09669],[-131.76024,36.70355,-2106.21546],[-131.84627,36.70355,-2106.1469],[0.061937,0.077359,0.091157],219]],live=new Map();
 let matl=null,serial=0,last=-1,lastNear=false;
 function make(id){
  const pos=[],col=[];
  for(const [a,b,c,d,shade,k]of records){if(k!==id)continue;for(const p of [a,b,c,a,c,d]){pos.push(...p);col.push(...shade);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();
  if(!matl)matl=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide});
  const m=new T.Mesh(g,matl);m.name='Cubiertas compartidas · Mariana Pineda / Guillermina Medrano';m.receiveShadow=true;m.castShadow=false;scene.add(m);live.set(id,m);serial++;
 }
 const ids=[...new Set(records.map(r=>r[5]))];
 if(!mobileStream)for(const id of ids)make(id);
 function update(stamp,x,z){
  if(!mobileStream)return serial;
  const near=Math.hypot(x+80,z+2150)<520;
  if(stamp===last&&near===lastNear)return serial;
  last=stamp;lastNear=near;
  for(const id of ids){
   const wanted=near&&scene.children.some(m=>m.userData.mobileStreamId===id);
   if(wanted&&!live.has(id))make(id);
   else if(!wanted&&live.has(id)){const m=live.get(id);scene.remove(m);m.geometry.dispose();live.delete(id);serial++;}
  }
  return serial;
 }
 return {update,stats:()=>({source:records.length,loaded:[...live.keys()],triangles:[...live.values()].reduce((s,m)=>s+m.geometry.attributes.position.count/3,0)})};
})();
let firstFrame364=false,playable364=false,lastShadowSectorStamp579="";
// During the light-mode startup, keep the first visible frame, then let the
// critical sector queue finish without repeatedly redrawing partial geometry.
// Input, physics, loading, collision and map updates continue at every frame.
// An actual camera/action change always renders, and ready requires the final
// world draw, so neither the user nor diagnostics see a false ready state.
const bootRender810=globalThis.rivasBootRender810={enabled:mobileEconomy403&&globalThis.__RIVAS_BOOT_RENDER_BASELINE810__!==true,skipped:0,draws:0,renderMs:0,first:null,last:null,finalDrawn:false};
let bootView810=null;
function initialSector810(){
 const b=mobileBuildingStream355.stats(),r=mobileRoadStream359?.stats(),g=greenStream363.stats(),t=mobileTerrainStream360.stats(),cg=coreGroundStream365.stats(),cs=coreStreetStream375.stats(),cr=roundStream386.stats(),ca=a3Stream388.stats(),fd=facadeStream576.stats();
 const failed=!!(fd.failures||b.failures||r?.failures||g.failures||t.failures||cg.failures||cs.failures||cr.failures||ca.failures);
 const complete=(!fd.enabled||!fd.loading&&!fd.pending&&!fd.failures)&&(!b.enabled||!b.loading&&!b.pending&&!b.failures)&&(!r||!r.loading&&!r.pending&&!r.failures)&&(!g.enabled||!g.loading&&!g.pending&&!g.failures)&&(!t.enabled||!t.loading&&!t.pending&&!t.failures)&&(!cg.enabled||!cg.loading&&!cg.pending&&!cg.failures)&&(!cs.enabled||!cs.loading&&!cs.pending&&!cs.failures)&&(!cr.enabled||!cr.loading&&!cr.pending&&!cr.failures)&&(!ca.enabled||!ca.loading&&!ca.pending&&!ca.failures);
 return {failed,complete,snapshot:{radius:Number.isFinite(bootRadius383)?bootRadius383:null,building:b,facade:fd,road:r,green:g,terrain:t,coreGround:cg,street:cs,roundabouts:cr,a3:ca}};
}
function bootViewChanged810(v){const q=bootView810;if(!q)return true;
 return q[6]!==drivingCar||q[7]!==mode||Math.hypot(v.position.x-q[0],v.position.y-q[1],v.position.z-q[2])>.08||Math.abs(v.rotation.x-q[3])+Math.abs(v.rotation.y-q[4])+Math.abs(v.rotation.z-q[5])>.008;
}
function rememberBootView810(v){bootView810=[v.position.x,v.position.y,v.position.z,v.rotation.x,v.rotation.y,v.rotation.z,drivingCar,mode];}

/*PASOS537*/
/*PASOS538*/
// Visible renderer stalls are not a tab suspension. Catch up only the bounded physics budget.
let resumeClock694=document.hidden;
document.addEventListener('visibilitychange',()=>{resumeClock694=true;});
function frameClock694(wallDt,hidden,resumed){
 const paused=hidden||resumed||wallDt>10;
 return {simulation:paused?0:Math.min(.75,wallDt),paused:paused?wallDt:0};
}
function frame(now) {
  if(active&&carModel?.spec?.externalId)externalVehicles404.service(carModel);
  if(mobileLite&&!active){row=now;requestAnimationFrame(frame);return;}
  if (active) {
    updatePositionHud(now);
    garage.ui();updateTrafficHint(now);
    if(tick%8===0)grimeyStageUI();
    if(drivingCar){
      setSwitchState($('#carLights'),vehicleFX.status.signal);
      setSwitchState($('#carBeacon'),vehicleFX.status.beacon);
      setSwitchState($('#carUtility'),!!vehicleFX.status.utility?.target);
      setSwitchState($('#carDoor'),vehicleFX.status.door[0]>.5);
    }
  }
  // The 120 Hz car simulation must keep up with real time on slow frames.
  // Preserve the shorter visual delta and discard genuine suspend/resume gaps.
  const wallDt = Math.max(0, (now - row) / 1000);
  const dt = Math.min(0.1, wallDt);
  const frameTime694=frameClock694(wallDt,document.hidden,resumeClock694);
  resumeClock694=false;
  const carDt=frameTime694.simulation;
  row = now;
  RivasPad.update(active && !garage.on && !commerce.isOpen && !mapLarge && !aerial && !cameraMode);
const wasTransferring=!!rideTransfer;
if(wasTransferring){carAccumulator=0;tickRideTransfer(Math.min(.18,wallDt));}
else if(coastCar&&!drivingCar)advanceCoast(Math.min(.18,wallDt));
  if (
    active &&
    !garage.on &&
    !commerce.isOpen &&
    !mapLarge &&
    !aerial &&
    !cameraMode &&
    !RivasInterior.active &&
    !wasTransferring && drivingCar
  ) {
    // Catch up renderer stalls, but never let expensive physics monopolize a frame.
const clockStep=1/120,clockBudget=Math.min(75,Math.max(11,wallDt*350)),clockStart=performance.now();
let clockSteps=0;
carAccumulator = Math.min(.75 + clockStep, carAccumulator + carDt);
    while (carAccumulator + 1e-10 >= clockStep && clockSteps<91 && (!clockSteps||performance.now()-clockStart<clockBudget)) {
      carStep(1 / 120);
      clockSteps++;
carAccumulator = Math.max(0, carAccumulator - clockStep);
    }
  // Discard full missed ticks rather than accumulate a runaway catch-up backlog.
  const clockDeferred=Math.floor((carAccumulator+1e-10)/clockStep)*clockStep;
  carAccumulator=Math.max(0,carAccumulator-clockDeferred);
  const clockPaused=frameTime694.paused;
  window.rivasCarClock={wallMs:wallDt*1000,simulationMs:clockSteps*clockStep*1000,cpuMs:performance.now()-clockStart,budgetMs:clockBudget,pausedMs:clockPaused*1000,cpuDroppedMs:clockDeferred*1000,frameDroppedMs:Math.max(0,(wallDt-carDt-clockPaused+clockDeferred)*1000),steps:clockSteps};
} else {carAccumulator = 0;if(!wasTransferring)vehicleFX.tick(dt);}
  if (
    active &&
    !garage.on &&
    !commerce.isOpen &&
    !mapLarge &&
    !aerial &&
    !cameraMode &&
    !RivasInterior.active &&
    !wasTransferring && !drivingCar
  ) {
    if(footInertia)stepFootInertia(dt);else stepFoot(dt);
  } else if(drivingCar||RivasInterior.active) {
    if(footJump.airborne)footJump.reset();
  }
  if (cameraMode) photoStep(dt);
  else if (RivasInterior.active) RivasInterior.move(dt);
  // Refresh the actual visible canvas immediately after player physics, before expensive 3D rendering.
  // RAF's timestamp is from the start of the frame; use the same monotonic clock as minimap().
  const mapVisible=active&&mapEl.getClientRects().length>0;
  if(mapVisible){
    const t=performance.now(),p=playerXZ(),h=drivingCar?carYaw:yaw,q=lastMapPaintProof;
    const changed=!q||q.driving!==drivingCar||Math.hypot(p[0]-q.player[0],p[1]-q.player[1])>.35||
      (q.mode==='mini'&&Math.abs(Math.atan2(Math.sin(h-q.heading),Math.cos(h-q.heading)))>.02);
    if(!q||t-mapLastPaintAt>=80||(changed&&t-mapLastPaintAt>=35))minimap();
  }
  if (tick % 8 === 0) RivasInterior.updateNear();
  RivasAudio.update({
    dt,
    driving: drivingCar && active && !mapLarge && !aerial && !cameraMode && !RivasInterior.active,
    speed: carSpeed,
    model: carModelId,
    kind: carModel?.spec?.kind,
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
  scene.fog.density = mobileLite?(aerial?.0022:.0033):aerial ? (night ? 0.0013 : mode===3?.00112:.00076) : night ? 0.0023 : mode===3?.00173:.0015;
  const insideNow = RivasInterior.active;
  const footCam=walkerView.camera(dt, active&&!drivingCar&&!insideNow&&!garage.on, cameraMode||aerial);
  const normalView = garage.on
    ? garage.camera()
    : cameraMode
      ? photo
      : insideNow
        ? RivasInterior.cam
        : aerial
          ? fly
          : footCam;
const view=resolveRideView(dt,normalView);
  const parcelStamp = mobileLite&&active&&!insideNow&&!mapLarge?urbanPlots.mobileUpdate(view.position.x,view.position.z,now):0;
  const cross537Stamp=active&&!insideNow&&!mapLarge?cross537.update(view.position.x,view.position.z):0;
const cross538Stamp=active&&!insideNow&&!mapLarge?cross538.update(view.position.x,view.position.z):0;
  
  const roadStamp=mobileRoadBake&&active&&!insideNow&&!mapLarge?mobileRoadStream359.update(view.position.x,view.position.z):0;
  const a3Stamp388=a3Bake388&&active&&!insideNow&&!mapLarge?a3Stream388.update(view.position.x,view.position.z):0;
  const terrainStamp=terrainStreaming360&&active&&!insideNow&&!mapLarge?mobileTerrainStream360.update(view.position.x,view.position.z):0;
  const coreGroundStamp=coreGroundBake365&&active&&!insideNow&&!mapLarge?coreGroundStream365.update(view.position.x,view.position.z):0;
  const streetStamp=coreStreetBake375&&active&&!insideNow&&!mapLarge?coreStreetStream375.update(view.position.x,view.position.z):0;
  const roundStamp386=roundBake386&&active&&!insideNow&&!mapLarge?roundStream386.update(view.position.x,view.position.z):0;
  const buildingStamp=mobileStream&&active&&!insideNow&&!mapLarge?mobileBuildingStream355.update(view.position.x,view.position.z):0;
  const roofSeamStamp639=roofSeams639.update(buildingStamp,view.position.x,view.position.z);
  const facadeStamp576=facadeBake576&&active&&!insideNow&&!mapLarge?facadeStream576.update(view.position.x,view.position.z):0;
const gardenStamp754=globalThis.rivasGarden754&&active&&!insideNow&&!mapLarge?globalThis.rivasGarden754.update(view.position.x,view.position.z):0;
const poolStamp777=globalThis.rivasPool777&&active&&!insideNow&&!mapLarge?globalThis.rivasPool777.update(view.position.x,view.position.z):0;
const cycleStamp780=globalThis.rivasCycle780&&active&&!insideNow&&!mapLarge?globalThis.rivasCycle780.update(view.position.x,view.position.z):0;
const pitchStamp781=globalThis.rivasPitch781&&active&&!insideNow&&!mapLarge?globalThis.rivasPitch781.update(view.position.x,view.position.z,buildingStamp):0;
const yardStamp782=globalThis.rivasYards782&&active&&!insideNow&&!mapLarge?globalThis.rivasYards782.update(view.position.x,view.position.z):0;
const plantStamp784=globalThis.rivasPlants784&&active&&!insideNow&&!mapLarge?globalThis.rivasPlants784.update(view.position.x,view.position.z):0;
const dgcStamp778=globalThis.rivasDgc778&&active&&!insideNow&&!mapLarge?globalThis.rivasDgc778.update(view.position.x,view.position.z):0;
const solarStamp773=globalThis.rivasSolar773&&active&&!insideNow&&!mapLarge?globalThis.rivasSolar773.update(view.position.x,view.position.z,buildingStamp):0;
  const greenStamp=greenBake363&&active&&!insideNow&&!mapLarge?greenStream363.update(view.position.x,view.position.z):0;
  const shadowStep579=mobileStream&&renderer.shadowMap.enabled?110:340;
  if(mobileStream&&renderer.shadowMap.enabled&&!insideNow){const s=[buildingStamp,facadeStamp576,greenStamp,roadStamp,a3Stamp388,terrainStamp,coreGroundStamp,streetStamp,roundStamp386].join("/");if(s!==lastShadowSectorStamp579){lastShadowSectorStamp579=s;renderer.shadowMap.needsUpdate=true;}}else lastShadowSectorStamp579="";
  const shadowX = Math.round((aerial || cameraMode ? view.position.x : playerXZ()[0]) / shadowStep579) * shadowStep579;
  const shadowZ = Math.round((aerial || cameraMode ? view.position.z : playerXZ()[1]) / shadowStep579) * shadowStep579;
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
  const districtMoves=!insideNow&&districtWalkers.tick(active&&!mapLarge&&!cameraMode?dt:0,view.position,{x:actor.x,y:actor.y,z:actor.z,vehicle:drivingCar,layer:drivingCar?roadLayer:walkLayer,yaw:carYaw,speed:Math.abs(carSpeed),halfWidth:carModel.spec.width*.47,halfLength:carModel.spec.length*.455});
  const trainMoves = !insideNow && metroSurface?.update(active && !mapLarge ? dt : 0, view.position);
  const fx = vehicleFX.status;
  const multiplayerStamp=RivasOnline.update(dt,view,insideNow);
  const stamp = [
    RivasInterior.serial,cross538Stamp,cross537Stamp,parcelStamp,buildingStamp,facadeStamp576,gardenStamp754,poolStamp777,cycleStamp780,pitchStamp781,yardStamp782,dgcStamp778,roofSeamStamp639,roadStamp,a3Stamp388,terrainStamp,greenStamp,coreGroundStamp,streetStamp,roundStamp386,atlasUpgradeStamp381,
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
    drivingCar,walkerView.enabled,rideTransfer?.serial??0,rideTransfer?.t??0,coastCar?.age??0,
    carPos.x,
    carPos.z,
    carYaw,
    chassisPitch,
    chassisRoll,
    fx.signal,fx.braking,...fx.door,fx.live?(now/24)|0:-1,
  ].join('/');
  const bootPending810=mobileLite&&active&&!playable364,initial810=bootPending810?initialSector810():null;
  const redraw810=stamp!==renderKey||(!insideNow&&renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate);
  const holdBoot810=bootRender810.enabled&&bootPending810&&firstFrame364&&!initial810.complete&&!initial810.failed&&!insideNow&&!garage.on&&!commerce.isOpen&&!mapLarge&&!aerial&&!cameraMode&&!rideTransfer&&!coastCar&&!keys.size&&!drag&&!Object.values(RivasPad.input).some(Boolean)&&!bootViewChanged810(view);
  if(holdBoot810&&redraw810)bootRender810.skipped++;
  if (!holdBoot810&&(redraw810||(bootRender810.enabled&&bootPending810&&initial810.complete&&!bootRender810.finalDrawn))) {
    renderKey = stamp;
    if (insideNow) renderer.render(RivasInterior.root, view);
    else {
      sky.position.copy(view.position);
      if (animateWater) southLandmarks.renderWater(view, now);
      const renderStart810=bootPending810?performance.now():0;
      renderer.render(scene, view);
      if(bootPending810&&!renderer.getContext().isContextLost()){
       bootRender810.draws++;bootRender810.renderMs+=performance.now()-renderStart810;
       const ri=renderer.info.render,stats810={calls:ri.calls,triangles:ri.triangles};
       if(!bootRender810.first)bootRender810.first=stats810;bootRender810.last=stats810;
       if(bootRender810.enabled)rememberBootView810(view);if(initial810.complete)bootRender810.finalDrawn=true;
      }
      if(mobileLite&&active&&!firstFrame364&&!renderer.getContext().isContextLost()){firstFrame364=true;performance.mark('rivas-first-frame');if(typeof bootPhase364==='function')bootPhase364('sector','Cargando elementos cercanos');}
    }
  }
  if(bootPending810&&firstFrame364){
   if(initial810.failed){if(typeof bootPhase364==='function'&&window.rivasBootStatus().phase!=='error')bootPhase364('error','Algún recurso del sector no se ha podido cargar');}
   else if(initial810.complete&&(!bootRender810.enabled||bootRender810.finalDrawn)){playable364=true;bootStreamState383.readySnapshot=initial810.snapshot;if(typeof bootPhase364==='function')bootPhase364('ready','Controles disponibles');}
  }
  if(active&&!qualityApplied638&&(!mobileLite||playable364))applyPreferredQuality638();
  if(playable364&&active){advanceMobileRadius383();if(bootStreamState383.stage==='full')startAtlasUpgrade381(now);}
  
  if (tick++ % 5 === 0) {
  if(!mapVisible){updateMapView();updateNavigation();}
  if(!mobileLite)pinLabels(footCam);
  }
  requestAnimationFrame(frame);
}
