function minimap() {
  const g = ctxMap;
  if (cityMap.active) {
    cityMap.plot(g);
    return;
  }
  updateMapView();
  updateNavigation();
  g.fillStyle = '#19231e';
  g.fillRect(0, 0, size, size);
  mapBasePaint(g);
  if (showOrtho && orthoReady) {
    g.save();
    g.beginPath();
    g.rect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
    g.clip();
    orthoPaint(g);
    g.fillStyle = '#141e1538';
    g.fillRect(0, 0, size, size);
    g.restore();
    g.fillStyle = '#fff3d4';
    g.font = '800 16px system-ui';
    g.fillText('PNOA · IGN', 10, size - 11);
  }
  g.fillStyle = '#f8efd9';
  g.font = '800 22px system-ui';
  g.fillText('N ↑', 14, 30);
  commerce.paint(g, X, Z, size);
  garage.marker(g, X, Z);
  drawRoute(g);
  if (mapLarge) {
    const loc = [['Plaza de la Constitución', spawn], ...D.poi],
      boxes = [];
    g.font = '800 14px system-ui';
    for (const [label, [px, pz]] of loc) {
      const x = X(px),
        z = Z(pz),
        w = g.measureText(label).width + 14;
      let tx = Math.min(size - w - 3, Math.max(3, x + 12)),
        ty = z - 24;
      for (const [dx, dy] of [
        [12, -28],
        [12, 10],
        [-w - 12, -28],
        [-w - 12, 10],
        [12, -53],
        [12, 33],
        [-w - 12, -53],
        [-w - 12, 33],
      ]) {
        const l = Math.max(3, Math.min(size - w - 3, x + dx)),
          t = Math.max(3, Math.min(size - 24, z + dy));
        if (!boxes.some((b) => l < b[0] + b[2] + 3 && b[0] < l + w + 3 && t < b[1] + 24 && b[1] < t + 24)) {
          tx = l;
          ty = t;
          break;
        }
      }
      boxes.push([tx, ty, w]);
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(Math.max(tx, Math.min(tx + w, x)), ty + 10);
      g.lineWidth = 1.6;
      g.strokeStyle = '#ffdc8d';
      g.stroke();
      g.fillStyle = '#ffdc8d';
      g.beginPath();
      g.arc(x, z, 3.8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#14201bf2';
      g.fillRect(tx, ty, w, 20);
      g.fillStyle = '#fff0c8';
      g.fillText(label, tx + 7, ty + 14);
    }
  }
  const now = performance.now();
  if (jump && now - jump.at < 900) {
    const [x, z] = jump.point,
      t = (now - jump.at) / 900;
    g.strokeStyle = 'rgba(255,221,148,' + (1 - t) + ')';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(X(x), Z(z), 10 + 22 * t, 0, 2 * Math.PI);
    g.stroke();
  }
  const loc = drivingCar ? carPos : cam.position,
    heading = drivingCar ? carYaw : yaw;
  const x = X(loc.x),
    z = Z(loc.z);
  g.strokeStyle = '#ffdc8d';
  g.lineWidth = 4.8;
  g.beginPath();
  g.moveTo(x, z);
  g.lineTo(x - Math.sin(heading) * 26, z - Math.cos(heading) * 26);
  g.stroke();
  g.fillStyle = '#ffdc8d';
  g.beginPath();
  g.arc(x, z, 10, 0, Math.PI * 2);
  g.fill();
}
