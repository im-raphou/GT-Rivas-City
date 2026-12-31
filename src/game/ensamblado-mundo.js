crossPrefetch393.start();
if(mobileLite) await liteYield("Preparando relieve y carreteras…");
/*TERRAIN*/
if(mobileLite) await liteYield("Preparando edificios…");
/*FACADES*/
for (const q of outerBridges.colliders) blocks.push({ ...datumOf(q), q, kind: 'bridgePier' });
if(mobileLite) await liteYield("Preparando barrios…");
/*EXPANSION_BUILDINGS*/
/*CLARIN_ACCESS*/
/*PUEBLO_METRO*/
/*MIGUEL_RIOS*/
const stageYaw = (-39 * Math.PI) / 180,
  stageQ = [
    [-7, -15],
    [-7, 15],
    [7, 15],
    [7, -15],
  ].map(([x, z]) => [
    miguelRiosSite.stage[0] + Math.cos(stageYaw) * x - Math.sin(stageYaw) * z,
    miguelRiosSite.stage[1] + Math.sin(stageYaw) * x + Math.cos(stageYaw) * z,
  ]);
blocks.push({ ...datumOf(stageQ), q: stageQ, kind: 'venueStage' });
if(mobileLite) await liteYield("Preparando calles y parcelas…");
/*CORE_STREET*/
if(mobileLite) await liteYield("Preparando vegetación…");
/*CORE_TREES*/
if(mobileLite) await liteYield("Preparando cruces…");
/*INTERCHANGE*/
if(mobileLite) await liteYield("Preparando vehículos…");
/*VEHICLE*/
if(mobileLite) await liteYield("Preparando tráfico…");
/*AMBIENT*/
