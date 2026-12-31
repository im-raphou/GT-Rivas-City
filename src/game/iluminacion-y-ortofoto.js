let god = true,
  mapLarge = false,
  aerial = false,
  jump = null,
  noticeTimer = 0,
  mode = 0,
  night = false,
  showOrtho = false;
const lightModes = [
  {
    label: 'ATARDECER',
    pos: [-310, 265, 215],
    c: 0xffdbad,
    i: 2.4,
    a: 1.6,
    sky: 0xffefd7,
    ground: 0x899093,
    fog: 0xb6c4cd,
    ex: 1.03,
  },
  {
    label: 'DÍA',
    pos: [150, 450, -270],
    c: 0xfff0d7,
    i: 2.45,
    a: 1.65,
    sky: 0xd9ecff,
    ground: 0xa69c83,
    fog: 0xb9cbd7,
    ex: 1.04,
  },
  {
    label: 'NOCHE',
    pos: [-280, 335, -160],
    c: 0x7394ff,
    i: 0.35,
    a: 0.68,
    sky: 0x7696db,
    ground: 0x6a6279,
    fog: 0x202c44,
    ex: 1.12,
  },
  {
    label: 'LUZ DORADA',
    pos: [-355, 117, 246],
    c: 0xffc586,
    i: 3.20,
    a: 1.36,
    sky: 0xccdcff,
    ground: 0xa08c75,
    fog: 0xd8ae88,
    ex: 1.02,
  },
];
function lighting(next) {
  mode = ((next % lightModes.length) + lightModes.length) % lightModes.length;
  const v = lightModes[mode];
  night = mode === 2;
  controls.night.value = Number(night);
  for(const material of mobileTerrainTints367)material.color.setHex(night?0x627bb0:mode===3?0xffdda8:0xffffff);
  metalSculpture.emissiveIntensity = night ? 0.7 : 0.025;
  sky.material.uniforms.lightDir.value.set(...v.pos).normalize();
  sky.material.uniforms.nightSky.value = Number(night);
  sky.material.uniforms.daySky.value = Number(mode === 1);
  sky.material.uniforms.amberSky.value = Number(mode === 3);
  sun.position.set(
    v.pos[0] + sun.target.position.x,
    v.pos[1] + sun.target.position.y,
    v.pos[2] + sun.target.position.z
  );
  sun.color.setHex(v.c);
  sun.intensity = v.i;
  ambient.intensity = v.a;
  ambient.color.setHex(v.sky);
  ambient.groundColor.setHex(v.ground);
  scene.fog.color.setHex(v.fog);
  renderer.toneMappingExposure = v.ex;
  if (lampGlass) {
    lampGlass.material.emissive.setHex(night ? 0xffab59 : 0x000000);
    lampGlass.material.emissiveIntensity = night ? 1.7 : 0;
  }
  mappedFurniture209.setNight(night);
  renderer.shadowMap.needsUpdate = true;
  $('#lighting').textContent = v.label;
}
function toggleOrtho() {
  if (!orthoReady) return;
  showOrtho = !showOrtho;
  $('#ortho').setAttribute('aria-pressed', String(showOrtho));
  if (showOrtho && !mapLarge) setMap(true);
  else minimap();
}
function orthoPaint(g) {
  const [e0, n0, ex, nx, ez, nz] = H.georef,
    det = ex * nz - ez * nx;
  const [L, S, R, N] = D.orthoExtent;
  function xy(e, n) {
    const de = e - e0,
      dn = n - n0;
    return [X((de * nz - dn * ez) / det), Z((dn * ex - de * nx) / det)];
  }
  const a = xy(L, N),
    b = xy(R, N),
    c = xy(L, S);
  g.save();
  g.setTransform(
    (b[0] - a[0]) / orthoImg.width,
    (b[1] - a[1]) / orthoImg.width,
    (c[0] - a[0]) / orthoImg.height,
    (c[1] - a[1]) / orthoImg.height,
    a[0],
    a[1]
  );
  g.drawImage(orthoImg, 0, 0);
  g.restore();
}
