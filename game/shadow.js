// The turning shadow: one great gnomon shadow sweeps every court.
// Inside the band you are unseen even in a cone; the band moves at
// the hour's sweep speed, so safety is a place that will not stay.
export function shadowAngle(hour, t) {
  // t seconds into the level; angle of the band centre, radians.
  const base = -0.9 + hour * 0.55;
  const speed = [6, 9, 12, 15][hour] * Math.PI / 180 / 10;
  return base + Math.sin(t * speed) * 0.85;
}
export function inShadow(x, y, cx, cy, hour, t) {
  const a = shadowAngle(hour, t);
  const dx = x - cx, dy = y - cy;
  const along = dx * Math.cos(a) + dy * Math.sin(a);
  const across = -dx * Math.sin(a) + dy * Math.cos(a);
  return along > 0 && Math.abs(across) < 46 + along * 0.16;
}
export function shadowLeavesIn(x, y, cx, cy, hour, t) {
  // Seconds until the band edge passes this point (cover countdown).
  for (let dt = 0; dt <= 20; dt += 0.1) {
    if (!inShadow(x, y, cx, cy, hour, t + dt)) return Math.round(dt * 10) / 10;
  }
  return 20;
}
