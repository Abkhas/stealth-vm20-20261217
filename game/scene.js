// Clean flat scene: one palette, big shapes, no checkerboard.
// Cream court, ink outlines, teal shadow band, orange cones.
export const PAL = {
  cream: '#f4ead2', ink: '#1d2733', teal: '#14666b', shadow: '#2b4a5e',
  orange: '#e8702a', red: '#c73e2e', gold: '#d9a441', stone: '#d8c9a3',
  hedge: '#3e7d4e', water: '#7fb3b0', paper: '#fffaf0',
};
export function drawCourt(ctx, W, H, hour, t) {
  ctx.fillStyle = hour === 3 ? '#2e3448' : PAL.cream;
  ctx.fillRect(0, 0, W, H);
  // Stone rings of the great dial.
  ctx.strokeStyle = hour === 3 ? '#454e6e' : PAL.stone;
  ctx.lineWidth = 10;
  for (const r of [90, 170, 250]) {
    ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 7); ctx.stroke();
  }
  // Hour ticks.
  ctx.fillStyle = hour === 3 ? '#8b96bd' : PAL.teal;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.save();
    ctx.translate(W / 2 + Math.cos(a) * 250, H / 2 + Math.sin(a) * 250);
    ctx.rotate(a); ctx.fillRect(-4, -14, 8, 28); ctx.restore();
  }
  // The turning shadow band from the gnomon.
  const a = -0.9 + hour * 0.55 + Math.sin(t * [6, 9, 12, 15][hour]
    * Math.PI / 1800) * 0.85;
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(a);
  ctx.fillStyle = 'rgba(43,74,94,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, -26); ctx.lineTo(560, -120); ctx.lineTo(560, 120);
  ctx.lineTo(0, 26); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Gnomon.
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 34, H / 2 + 30); ctx.lineTo(W / 2 + 40, H / 2 + 30);
  ctx.lineTo(W / 2 + 6, H / 2 - 58); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.stroke();
}
export function drawBlockers(ctx, blockers) {
  for (const b of blockers) {
    ctx.fillStyle = b.kind === 'hedge' ? PAL.hedge
      : b.kind === 'water' ? PAL.water : PAL.stone;
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill(); ctx.stroke();
  }
}
export function drawCone(ctx, w, coneScale) {
  const reach = (w.kind === 'Lantern' ? 215 : 175) * coneScale;
  const half = w.kind === 'Lantern' ? 0.62 : 0.46;
  ctx.fillStyle = w.state === 'search' || w.state === 'investigate'
    ? 'rgba(199,62,46,0.34)' : 'rgba(232,112,42,0.30)';
  ctx.beginPath(); ctx.moveTo(w.x, w.y);
  ctx.arc(w.x, w.y, reach, w.face - half, w.face + half);
  ctx.closePath(); ctx.fill();
}
export function drawFigure(ctx, x, y, coat, hat, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(29,39,51,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 26, 17, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.roundRect(-13, -8, 26, 36, 10); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(0, -18, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.roundRect(-15, -32, 30, 9, 4); ctx.fill(); ctx.stroke();
  ctx.restore();
}
export function label(ctx, x, y, text, dark = false) {
  ctx.font = 'bold 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = dark ? PAL.ink : PAL.paper;
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 26, 13);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark ? PAL.paper : PAL.ink;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}
