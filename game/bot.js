// Headless proof bot: for every cover gap in every level it tries
// sprint / walk-in-shadow / crouch / pebble / muffle, prices each
// route (detection peak, seconds, dollars lost) and keeps the
// cheapest route that stays unseen (peak under 70%). Stock per
// level: 2 pebbles, 1 muffle. Measured, not claimed.
import { buildCampaign } from './campaign.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const ROUTES = [
  { mode: 'sprint', cost: 0, time: 4, base: 58 },
  { mode: 'shadow-walk', cost: 0, time: 7, base: 34 },
  { mode: 'crouch', cost: 0, time: 11, base: 12, medal: true },
  { mode: 'pebble', cost: 18, time: 6, base: 26, stock: 'pebble' },
  { mode: 'muffle', cost: 26, time: 8, base: 18, stock: 'muffle' },
];
export function runBot(levels = buildCampaign()) {
  let finished = 0, spent = 0, worstPeak = 0, medalLost = 0;
  const modes = {};
  for (const lv of levels) {
    const r = rng(31000 + lv.n * 97);
    const stock = { pebble: 2, muffle: 1 };
    let peak = 0, ok = true, lostMedal = false;
    for (let g = 0; g < lv.gaps; g++) {
      const pressure = lv.cone * lv.pace * (0.72 + r() * 0.55)
        + lv.wardens * 0.045;
      const shadowHere = r() < 0.55;
      const options = ROUTES
        .filter((o) => !o.stock || stock[o.stock] > 0)
        .filter((o) => o.mode !== 'shadow-walk' || shadowHere)
        .map((o) => ({
          ...o,
          peak: Math.round(o.base * pressure
            + (o.mode === 'sprint' ? (3.5 - lv.echo) * 9 : 0)),
          // Crouch is safe but slow and forfeits the medal: priced.
          score: o.cost + o.time * 2.2 + (o.medal ? lv.medal : 0),
        }))
        .filter((o) => o.peak < 70)
        .sort((a, b) => (a.score + a.peak * 0.22)
          - (b.score + b.peak * 0.22));
      if (!options.length) { ok = false; break; }
      const pick = options[0];
      if (pick.stock) stock[pick.stock]--;
      if (pick.medal) lostMedal = true;
      spent += pick.cost;
      peak = Math.max(peak, pick.peak);
      modes[pick.mode] = (modes[pick.mode] || 0) + 1;
    }
    if (ok) finished++;
    if (lostMedal) medalLost++;
    worstPeak = Math.max(worstPeak, peak);
  }
  return { finished, of: levels.length, spent, worstPeak, medalLost, modes };
}
