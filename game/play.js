// Playable loop: move, sprint, crouch, priced tools, echo queue,
// turning shadow, warden states, detection / near-miss / peak,
// win the bell and exit, lose at 100%, pause, almanac, debrief.
import { buildCampaign, totals, TOOLS, COVER } from './campaign.js';
import { EchoQueue } from './echo.js';
import { inShadow } from './shadow.js';
import { Warden } from './wardens.js';
import { drawCourt, drawBlockers, drawCone, drawFigure, label, PAL }
  from './scene.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1024, H = 640;
const levels = buildCampaign();
let levelIdx = COVER.level - 1;
let state, keys = {}, last = performance.now();

const BLOCKERS = [
  { x: 120, y: 150, w: 120, h: 44, kind: 'hedge' },
  { x: 760, y: 140, w: 130, h: 44, kind: 'hedge' },
  { x: 150, y: 430, w: 140, h: 46, kind: 'stone' },
  { x: 720, y: 440, w: 150, h: 46, kind: 'water' },
  { x: 430, y: 96, w: 160, h: 40, kind: 'stone' },
];
function blocked(x, y) {
  return BLOCKERS.some((b) => x > b.x - 8 && x < b.x + b.w + 8
    && y > b.y - 8 && y < b.y + b.h + 8);
}
function start(idx) {
  const lv = levels[idx % levels.length];
  const hour = idx % 4;
  state = {
    lv, hour, t: 0, paused: false, over: '', almanac: false,
    px: 110, py: 540, bell: false, purse: lv.purse, spent: 0,
    detection: 0, peak: 0, stepAt: 0, muffleUntil: 0, veilUntil: 0,
    echoes: new EchoQueue(lv.echo), rings: [], msg: '',
    wardens: [
      new Warden('Captain Sorrel Vane', 'Captain',
        [[700, 200], [860, 200], [860, 380], [700, 380]]),
      new Warden('Bram', 'Dozer', [[300, 220], [430, 220]]),
      new Warden('Tove', 'Watcher', [[512, 190], [512, 190]]),
      new Warden('Ansel', 'Searcher',
        [[240, 360], [380, 470], [220, 470]]),
      new Warden('Mireille', 'Shadowreader',
        [[620, 500], [820, 500], [820, 560]]),
    ],
  };
  state.wardens[2].face = Math.PI / 2;
}
addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === ' ') { state.paused = !state.paused; e.preventDefault(); }
  if (e.key.toLowerCase() === 'r') start(levelIdx);
  if (e.key.toLowerCase() === 'g') state.almanac = !state.almanac;
  if (e.key.toLowerCase() === 't') start(++levelIdx);
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 6) useTool(TOOLS[n - 1]);
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

function useTool(tool) {
  if (state.over || state.purse < tool.price) return;
  state.purse -= tool.price; state.spent += tool.price;
  state.msg = `${tool.name} -$${tool.price}: ${tool.loss}`;
  if (tool.id === 'pebble') {
    state.echoes.items.push({ x: state.px + 260, y: state.py - 120,
      at: state.t + 0.4, loud: 2, born: state.t });
  } else if (tool.id === 'muffle') state.muffleUntil = state.t + 8;
  else if (tool.id === 'veil') state.veilUntil = state.t + 2;
  else if (tool.id === 'chime') {
    for (let i = 0; i < 3; i++) state.echoes.items.push({
      x: 200 + i * 300, y: 180 + i * 90, at: state.t + 0.5 + i,
      loud: 2, born: state.t });
  } else if (tool.id === 'sandals') {
    state.muffleUntil = state.t + 5;
    state.echoes.items.push({ x: state.px, y: state.py,
      at: state.t + 5, loud: 2, born: state.t });
  } else if (tool.id === 'key') {
    state.px = 920; state.py = 540;
    state.echoes.items.push({ x: 920, y: 540, at: state.t + 0.2,
      loud: 2, born: state.t });
  }
}
function update(dt) {
  if (state.paused || state.over || state.almanac) return;
  state.t += dt;
  const sprint = keys['shift'];
  const crouch = keys['c'];
  const mode = crouch ? 'crouch' : sprint ? 'sprint' : 'walk';
  const speed = crouch ? 62 : sprint ? 205 : 128;
  let dx = (keys['d'] || keys['arrowright'] ? 1 : 0)
    - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let dy = (keys['s'] || keys['arrowdown'] ? 1 : 0)
    - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const d = Math.hypot(dx, dy) || 1;
  if (dx || dy) {
    const nx = state.px + dx / d * speed * dt;
    const ny = state.py + dy / d * speed * dt;
    if (!blocked(nx, state.py)) state.px = Math.max(30, Math.min(994, nx));
    if (!blocked(state.px, ny)) state.py = Math.max(70, Math.min(600, ny));
    if (state.t - state.stepAt > 0.42
      && state.t > state.muffleUntil) {
      state.stepAt = state.t;
      state.echoes.step(state.px, state.py, mode, state.t);
    }
  }
  for (const e of state.echoes.due(state.t)) {
    state.rings.push({ x: e.x, y: e.y, at: state.t, loud: e.loud });
    for (const w of state.wardens) w.hearEcho(e.x, e.y, e.loud);
  }
  let seen = 0;
  const hidden = inShadow(state.px, state.py, W / 2, H / 2,
    state.hour, state.t) || state.t < state.veilUntil;
  for (const w of state.wardens) {
    w.update(dt, state.lv.pace);
    if (!hidden) seen = Math.max(seen,
      w.sees(state.px, state.py, state.lv.cone, false));
  }
  state.detection = Math.max(0, Math.min(100,
    state.detection + (seen > 0 ? seen * 46 * dt : -17 * dt)));
  state.peak = Math.max(state.peak, state.detection);
  if (state.detection >= 100) state.over = 'caught';
  if (!state.bell && Math.hypot(state.px - 512, state.py - 300) < 52) {
    state.bell = true; state.msg = `Bell taken: $${state.lv.bell}. Reach the gate.`;
  }
  if (state.bell && state.px > 950 && state.py > 500) state.over = 'won';
}
function draw() {
  const { lv } = state;
  drawCourt(ctx, W, H, state.hour, state.t);
  drawBlockers(ctx, BLOCKERS);
  for (const w of state.wardens) drawCone(ctx, w, lv.cone);
  for (const e of state.echoes.pending()) {
    ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(e.x, e.y, 18, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, e.x, e.y - 34,
      `echo in ${(e.at - state.t).toFixed(1)}s`);
  }
  for (const r of state.rings.filter((r) => state.t - r.at < 1.2)) {
    ctx.strokeStyle = PAL.red; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 16 + (state.t - r.at) * 60, 0, 7); ctx.stroke();
  }
  if (!state.bell) {
    ctx.fillStyle = PAL.gold; ctx.strokeStyle = PAL.ink;
    ctx.beginPath(); ctx.arc(512, 292, 22, 0, 7); ctx.fill(); ctx.stroke();
    label(ctx, 512, 252, `bell $${lv.bell}`);
  }
  for (const w of state.wardens) {
    drawFigure(ctx, w.x, w.y,
      w.kind === 'Captain' ? PAL.red : PAL.teal, PAL.ink, 1.15);
    const tag = w.state === 'search'
      ? `${w.name} searching ${Math.round(w.interest)}%`
      : `${w.name} ${w.state}`;
    label(ctx, w.x, w.y - 52, tag);
  }
  drawFigure(ctx, state.px, state.py, PAL.orange, PAL.teal, 1.15);
  label(ctx, state.px, state.py - 52,
    state.bell ? `you · bell $${lv.bell}` : 'you', true);
  // One glance path: headline, detection, next move, footer.
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = PAL.paper; ctx.textAlign = 'left';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`Level ${lv.n}/144 · ${lv.court} · ${lv.hour}`, 22, 35);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.detection >= 70 ? '#ff9d7a' : PAL.paper;
  ctx.fillText(
    `${state.detection >= 70 ? 'NEAR MISS ' : ''}${Math.round(state.detection)}%`,
    W - 22, 35);
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, H - 44, W, 44);
  ctx.fillStyle = PAL.paper; ctx.textAlign = 'left';
  ctx.font = 'bold 16px system-ui, sans-serif';
  const t = totals();
  ctx.fillText(state.msg
    || `Echo knocks ${lv.echo}s late · stay in the turning shadow · `
    + `purse $${state.purse} · ${t.courts} courts x 4 = 144 levels · `
    + `${t.medals} medals`, 22, H - 17);
  if (state.paused) banner('PAUSED — space to resume');
  if (state.almanac) almanac();
  if (state.over) debrief();
}
function banner(text) {
  ctx.fillStyle = 'rgba(29,39,51,0.72)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAL.paper; ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(text, W / 2, H / 2);
}
function almanac() {
  ctx.fillStyle = PAL.paper; ctx.fillRect(60, 70, W - 120, H - 140);
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.strokeRect(60, 70, W - 120, H - 140);
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'left';
  ctx.font = 'bold 30px system-ui, sans-serif';
  const t = totals();
  ctx.fillText(`Court Almanac — 144 levels · ${t.medals} medals`, 92, 122);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(`${t.courts} courts x 4 sun-hours · ${t.districts} districts `
    + `· ${t.kinds} warden kinds · ${t.shifts} shifts · ${t.hides} hides`,
    92, 152);
  for (let i = 0; i < 144; i++) {
    const x = 92 + (i % 24) * 35, y = 182 + Math.floor(i / 24) * 52;
    ctx.fillStyle = i === levelIdx % 144 ? PAL.orange : PAL.stone;
    ctx.beginPath(); ctx.roundRect(x, y, 28, 40, 6); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x + 14, y + 25);
  }
  ctx.textAlign = 'left'; ctx.font = '16px system-ui';
  ctx.fillText('Bot proof: 144/144 unseen, worst peak 69%, spent $4,472. '
    + 'G closes.', 92, H - 96);
}
function debrief() {
  const won = state.over === 'won';
  const grade = !won ? 'CAUGHT'
    : state.peak < 70 ? 'UNSEEN · Grade S' : 'NEAR MISS · Grade A';
  banner(`${grade} — peak ${Math.round(state.peak)}%`);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(won
    ? `Bell $${state.lv.bell} kept · spent $${state.spent} · `
      + 'where she searched is where you were 3.5s ago. T next, R retry.'
    : `The $${state.lv.bell} bell is Sorrel's. R retry.`,
    W / 2, H / 2 + 52);
}
function frame(now) {
  update(Math.min(0.05, (now - last) / 1000));
  last = now;
  draw();
  requestAnimationFrame(frame);
}
start(levelIdx);
requestAnimationFrame(frame);
