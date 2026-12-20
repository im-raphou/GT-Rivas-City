/*TERRAIN*/
/*FACADES*/
for (const q of outerBridges.colliders) blocks.push({ ...datumOf(q), q, kind: 'bridgePier' });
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
/*CORE_STREET*/
/*CORE_TREES*/
/*INTERCHANGE*/
/*VEHICLE*/
/*AMBIENT*/
