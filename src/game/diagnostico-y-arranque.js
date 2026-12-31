  /* mobile-hud */
  /*DESKTOP_MENU*/
  window.rivasPk19Audit = () => puebloLevels.audit;
  const releasedRenderSource364={};
  function releaseRenderRegistries364(){if(!mobileStream||globalThis.__RIVAS_QA===true)return;const items={residentialEastData,residentialSouthData,residentialTierData,covibarNorthData,covibarComplexData,dgcMissing244,dgcMissing246,dgcMissing248,roofTier341Core,roofTier342Core,roofTier343Core,roofTier344Core,roofTier346Core};for(const [name,v]of Object.entries(items)){const keys=Object.keys(v);releasedRenderSource364[name]=keys.length;if(Array.isArray(v))v.length=0;else for(const k of keys)delete v[k];}if(typeof MOBILE_CADASTRE!=='undefined')MOBILE_CADASTRE=null;}
  const releasedSurvey368={};
  function releaseSurveyCaches368(){
   if(!mobileStream||globalThis.__RIVAS_QA===true)return;
   // These fields are diagnostic build-time sampling grids and predicates.
   // Their remaining consumers were audited in source; all mesh, tree, route,
   // collision, and parcel data remain intact. Full desktop/QA unchanged.
   const rows=[
    ['cycleLane212',cycleLane212,['samples','safe','grid']],
    ['suizaFinish',suizaFinish,['samples','safe','road','allowedSeam','nearestRoad','gardenMask','built','estimates','treeSafe']],
    ['europaGround',europaGround,['samples','clear']],['charlieHebdoPark',charlieHebdoPark,['samples','clear']],
    ['lunaBoulevard',lunaBoulevard,['samples','clear']],['gavilanesGround',gavilanesGround,['samples','clear']],
    ['covibarParking',covibarParking,['samples','safe','axisMask','footMask']],
    ['olivarPartija',olivarPartija,['safe','ground']],
    ['hedges270',hedges270,['safe','prior']],
    ['alamosSportCourts',alamosSportCourts,['samples','safe','walking','courtZone']],
    ['futuraRetailCourt',futuraRetailCourt,['samples','roadDistance']],['futuraEastCourt',futuraEastCourt,['samples','roadDistance']],
    ['cirueloWalk',cirueloWalk,['samples','ok','roads']],['cirueloParking',cirueloParking,['samples','ok','img']],
    ['casaConsistorial',casaConsistorial,['sample','safe']],['sanMarcos',sanMarcos,['safe']],
    ['lunaCorridor',lunaCorridor,['samples']],['tejaFinish',tejaFinish,['samples']],
    ['puebloPaving',puebloPaving,['kept','excluded','roadMask','railMask','treeSafe','offPitches','securedSportTree','terraceQA']],
    ...[jardines227,jardines250,jardines251,jardines253,jardines267].map((o,i)=>['jardines'+i,o,['safe','road','paths','probes']])
   ];
   for(const [name,o,keys]of rows){if(!o||Object.isFrozen(o))continue;let n=0;for(const k of keys)if(Object.hasOwn(o,k)){delete o[k];n++;}if(n)releasedSurvey368[name]=n;}
  }
  window.rivasStatus = (probe = null) => ({
    coordinates: currentCoordinates(),
    heading: yaw,
    controller: { axes: {...RivasPad.input}, vehicleInput: drivingInputs() },
    roundabouts: cityRoundabouts.count,
    roads3d: urbanRoads,
    outerBridge: outerBridges.stats,
    entry17: entry17.stats,
    futuraViaduct: {
      seen: true,
      id: futuraViaduct.id,
      length: futuraViaduct.r.end - futuraViaduct.r.start,
      width: futuraViaduct.r.width,
    },
    santaMonica: santaMonicaSite,
    expansion: {
      buildings: expansionBuildings,
      terrainTiles: expandedTerrainTiles,
      extent: D.bounds,
      miguelRios: miguelRiosSite,
    },
    espiralIsland: piruliIsland ?? null,
    metroSurface: metroSurface?.stat(),
    mallPatio: mallPatioMesh,
    urbanSurfaces: {
      ...urbanCover,
      curbs: curbGrid.lists.length,
      mapped: curbGrid.explicit,
      inferred: curbGrid.derived,
      lowered: curbGrid.lowered,
    },
    garage: {
      open: garage.on,
      near: garage.near(),
      point: garage.point,
      setup: garage.setup,
      tuning: garage.tuning(),
    },
    municipalityOverview: cityMap.active,
    collision: { ...collisionAudit },
    terrainTiles,
    parkingLength: parkingMesh?.length ?? 0,
    bellavistaTrees: bellavistaSite?.treeCount ?? 0,
    bellavista: !!bellavistaSite,
    highwayPaint,
    rails: {
      shifted: railAudit.shifted,
      skipped: railAudit.skipped,
      kept: railAudit.kept,
      generated: railAudit.generated,
    },
    westPlants: oesteDetalles?.plants || 0,
    mcStreet: !!mcStreet,
    oeste: oeste?.ways || 0,
    piruliLandmark: !!piruliLandmark,
    commerceCount: commerce.count,
    gradeTiles,
    sportGrades: sportGrades.length,
    cerroSports,
    pilar: !!pilarBardem,
    school: !!schoolSite,
    storefronts: Object.keys(signedStores).length,
    motorways: D.motorways?.length || 0,
    performanceMode,mobileLite,mobileStream,sectorCodec539:sectorCodec539.stats(),cross537:cross537.stats(),cross538:cross538.stats(),sidewalkCache389:sidewalkCache389State,crossCache392:crossCache392Audit,crossPrefetch393:crossPrefetch393.audit,sampleAudit395,mobileRoadBake,roadStreaming:mobileRoadStream359?.stats()??null,terrainStreaming:mobileTerrainStream360.stats(),greenStreaming:greenStream363.stats(),facadeStreaming576:facadeStream576.stats(),coreGroundStreaming:coreGroundStream365.stats(),coreStreetStreaming:coreStreetStream375.stats(),roundStreaming:roundStream386.stats(),a3Streaming:a3Stream388.stats(),atlasStreaming:{...atlasState381,width:texture.image.width,height:texture.image.height},bootStreaming383:{...bootStreamState383,radius:Number.isFinite(bootRadius383)?bootRadius383:null,stamp:bootRadiusStamp383},sectorGate:sectorGate365.stats(),releasedRenderSource:releasedRenderSource364,releasedSurveyCaches:releasedSurvey368,maskBaking:bakedMask364?{count:maskMeta364.size,bytes:maskRaw364.byteLength}:null,buildingStreaming:mobileBuildingStream355.stats(),skipCoreVisual:{walls:streamSkippedCoreWalls362,roofs:streamSkippedCoreRoofs362,rings:streamSkippedCoreRings362},parcelStreaming:urbanPlots.mobileStats?.()??null,
    eco: !!ecoSite,
    ecoPond: ecoSite?.lagoon.length ?? 0,
    coreRoads: D.coreRoadSurvey?.roads.length || 0,
    coreStreet,
    coreTrees: { count: coreTrees.count, estimates: coreTrees.estimates, styles: coreTrees.styles },
    roofTiers: Object.keys(D.roofTiers || {}).length,
    coreFloors: Object.values(D.coreFacade).filter((r) => r[0]).length,
    interior: RivasInterior.name,
    doorNear: RivasInterior.near,
    indoorPos: RivasInterior.active ? RivasInterior.cam.position.toArray() : null,
    photoMode: cameraMode,
    focal: lenses[cameraLens],
    traffic: AmbientTraffic.status(),
    map: {
      center: [mapView.x, mapView.z],
      scale: mapView.scale,
      size,
      goal: destination,
      route: solution?.kind || null,
      routeMeters: solution?.distance || null,
    },
    lorca: localLorca,
    probeWalkable: probe ? clear(...probe) : null,
    active,
    online:RivasOnline.diagnostic(),
    god,
    mapLarge,
    mapSearch: {focus:streetSearch.focus,pin:streetSearch.pin,open:streetSearch.isOpen},
    aerial,
    night,
    ortho: showOrtho,
    orthoReady,
    height: heightAt(cam.position.x, cam.position.z),
    elevation: H.origin + heightAt(cam.position.x, cam.position.z),
    reliefRange: H.rangeM,
    pos: cam.position.toArray(),
    spawn: [...spawn],
    clearAtSpawn: clear(...spawn),
    facadeCount: D.b.filter((a) => a[4] && a[4] !== 'canopy').length,
    facility,
    driving: drivingCar,
    carPos: carPos.toArray(),
    carYaw,
    slip: slipMps,
    physics: {
      mode: carMode,
      gear: physics.gear + 1,
      transmission: physics.transmission,
      engineRpm: physics.engineRpm,
      frontDrive: physics.frontDrive,
      motor: garage.tuning().motorName,
      steer: physics.steer,
      slipR: physics.slipR,
      yawRate: physics.yawRate,
      grip: physics.grip,
      frictionBudget: physics.frictionBudget??null,
      surface: lastSurface,
      suspension: wheels.map((w) => w.userData.y - w.userData.base),
      model: carModelId,
      multiAxle:carModel.spec.multiAxle?{contacts:wheels.length,steering:wheels.map(w=>({code:w.userData.code||null,steer:!!w.userData.steerAxle,angle:w.rotation.y,suspension:w.userData.y-w.userData.base,x:w.userData.x,z:w.userData.z}))}:null,
      motorcycle:carModel.spec.bike?{lean:carModel.group.rotation.z,wheelContacts:wheels.length,rider:!!carModel.rider?.visible,posture:carModel.rider?.userData?.posture||null,alignment:carModel.rider?{positionError:carModel.rider.position.distanceTo(chassis.position),angleError:carModel.rider.quaternion.angleTo(chassis.quaternion)}:null}:null,
      race:(carModel.spec.downforce||carModel.spec.driverSeat)?{aeroLoad:physics.aeroLoad??0,speedCap:carModel.spec.speedCap,driver:!!carModel.driver?.visible}:null,
      asset:carModel?.spec?.externalId?{state:carModel.externalState||'idle',variant:carModel.externalVariant||externalVehicles404.variant(),triangles:carModel.externalTriangles||0,reflection:carModel.externalReflection||'procedural',doorRig:carModel.externalDoorRig!==false,error:carModel.externalError404||null}:null,
      chase:carModel.spec.bike&&vehicleView===2?'Casco':driveViews[vehicleView].name,
      cameraPosition:cam.position.toArray(),
      lightMode:lightModes[mode].label,
      burnout:physics.burnout||0,
      launch:physics.launchGrip||0,
      rollover:carRollover?{angle:carRollover.angle,settled:carRollover.settled}:null,
      airborne:carAir?{verticalSpeed:carAir.vy,time:carAir.time,height:carPos.y-carAir.ground,yawOffset:carAir.pose?.yawOffset??0,pitch:carAir.pose?.pitch??0}:null,
      effects: vehicleFX.status,
    },
    roadLayer,
    walkLayer,
    walkingAir:{active:footJump.airborne,vy:footJump.vertical,impact:footJump.impact},
    speed: carSpeed,
    tunnel: carTrack ? { distance: carTrack.s, covered: atRoute(carTrack.r, carTrack.s).covered } : null,
    grimey:grimeyYard?{rear:grimeyYard.rear,hoop:grimeyYard.hoop,mural:grimeyYard.mural,stageAvailable:grimeyYard.eventAvailable,stage:grimeyYard.event}:null,
    buildingCount: D.b.length,
    ways: D.r.length,
    labels: D.poi.length,
  });
  /*PARK_PATHS530*/
/*HEDGES534*/
/*PARKS535*/
/*PARTIJA543*/
/*LOLO_RICO_GROUND553*/
/*PARKS584*/
/*PARK_PATHS585*/
/*CAMELIA_JARDINES604*/
/*CAMELIA_GARDEN605*/
/*EUROPA_POOLS609*/
/*GARDEN_CROWNS614*/
if(mobileRoadBake)mobileRoadStream359.detach();
  mobileTerrainStream360.finalize();
  greenStream363.detach();
  coreGroundStream365.detach();
  coreStreetStream375.detach();
  roundStream386.detach();
  releaseRenderRegistries364();
  releaseSurveyCaches368();
  releaseTerrainBlockIndexes809();
  releaseSurveyRoads378();
  releaseSurveyBounds783();
  releasePlotSurvey370();
  releaseUrbanPlots289();
  requestAnimationFrame(frame);
})();
