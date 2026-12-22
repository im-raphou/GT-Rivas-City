const outsideTrees = [...D.t.filter((q) => !coreTrees.isCore(q)), ...EXPANSION.t].filter(p => !almendrosTrees.isPlaced(p));
const trunks = new T.InstancedMesh(
  new T.CylinderGeometry(0.13, 0.21, 2.2, 6),
  mat(0x695a40),
  outsideTrees.length
);
const leaves = new T.InstancedMesh(new T.IcosahedronGeometry(1.9, 1), mat(0x57754f), outsideTrees.length);
const tmp = new T.Object3D();
outsideTrees.forEach(([x, z], i) => {
  tmp.position.set(x, heightAt(x, z) + 1.1, z);
  tmp.updateMatrix();
  trunks.setMatrixAt(i, tmp.matrix);
  tmp.position.y = heightAt(x, z) + 3.0;
  tmp.updateMatrix();
  leaves.setMatrixAt(i, tmp.matrix);
});
trunks.castShadow = true;
leaves.castShadow = true;
leaves.receiveShadow = true;
outsideTrees.forEach((_, i) =>
  leaves.setColorAt(i, new T.Color().setHSL(0.23 + (i % 7) * 0.012, 0.29, 0.49 + (i % 5) * 0.043))
);
scene.add(trunks, leaves);
const furnitureYaw=new Map();
function prop(points, geometry, color, offset, baseY, orientation = 0) {
  if (!points.length) return;
  const m = new T.InstancedMesh(geometry, mat(color), points.length);
  m.castShadow = true;
  m.receiveShadow = true;
  points.forEach((point, i) => {
    const [x,z]=point;
    let angle=furnitureYaw.get(point);
    if(angle===undefined){
    let min = Infinity;
    angle=0;
    for (const [q] of nearby)
      for (let j = 1; j < q.length; j++) {
        const [a, b] = q[j - 1],
          [u, v] = q[j],
          dx = u - a,
          dz = v - b,
          len = dx * dx + dz * dz;
        if (!len) continue;
        const f = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / len)),
          d = (x - a - f * dx) ** 2 + (z - b - f * dz) ** 2;
        if (d < min) {
          min = d;
          angle = -Math.atan2(dz, dx);
        }
      }
    furnitureYaw.set(point,angle);
    }
    tmp.rotation.set(0, angle + orientation, 0);
    tmp.position.set(
      x + offset[0] * Math.cos(angle) + offset[1] * Math.sin(angle),
      baseY + heightAt(x, z),
      z - offset[0] * Math.sin(angle) + offset[1] * Math.cos(angle)
    );
    tmp.updateMatrix();
    m.setMatrixAt(i, tmp.matrix);
  });
  scene.add(m);
  return m;
}
const nearby = D.r.filter((a) => walk.has(a[2]));
const localBench = new Set(D.coreDetails.benches.map((a) => a[0].join(',')));
const benches = (D.street?.bench || []).filter((q) => !localBench.has(q.join(','))),
  lamps = D.street?.lamp || [];
prop(benches, new T.BoxGeometry(1.7, 0.095, 0.46), 0x926446, [0, 0], 0.48);
prop(benches, new T.BoxGeometry(1.7, 0.27, 0.09), 0xa47852, [0, 0.21], 0.77);
for (const x of [-0.57, 0.57]) prop(benches, new T.BoxGeometry(0.09, 0.6, 0.35), 0x454947, [x, 0.025], 0.3);
prop(lamps, new T.CylinderGeometry(0.052, 0.085, 5.3, 8), 0x555d5d, [0, 0], 2.65);
prop(lamps, new T.BoxGeometry(0.14, 0.1, 0.65), 0x555c60, [0, 0.255], 5.31);
const lampGlass = prop(lamps, new T.BoxGeometry(0.26, 0.08, 0.28), 0xffedce, [0, 0.53], 5.26);
const labels = [
  ...D.poi,
  ...EXPANSION.poi,
  ['PARQUE CHARLIE HEBDO', charlieHebdoPark.marker],
  ['A-3 · SALIDA 17 / RIVAS FUTURA', [1078.8, 1958.7]],
  ['M-823 · CRISTO DE RIVAS', outerBridges.cristoStart],
].map(([name, [x, z]]) => {
  const el = document.createElement('div');
  el.className = 'poi';
  el.textContent = name;
  $('#hud').append(el);
  return [el, new T.Vector3(x, 13 + heightAt(x, z), z)];
});
function pinLabels(camera=cam) {
  for (const [el, w] of labels) {
    const dist = camera.position.distanceTo(w);
    const p = w.clone().project(camera);
    el.hidden = dist > 185 || p.z < 0 || p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.7;
    if (!el.hidden) {
      el.style.left = ((p.x + 1) * innerWidth) / 2 + 'px';
      el.style.top = ((1 - p.y) * innerHeight) / 2 + 'px';
    }
  }
}
