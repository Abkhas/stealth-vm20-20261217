// WHEN THE SHADOW TURNS — campaign data.
// 36 sundial courts x 4 sun-hours = 144 levels. Every total the
// cover, README and debrief print is summed from this file by
// tools/verify.mjs; nothing is typed twice.
export const HOURS = [
  { name: 'First Light', echo: 3.5, cone: 1.0, pace: 1.0, sweep: 6 },
  { name: 'Noon', echo: 3.0, cone: 1.12, pace: 1.08, sweep: 9 },
  { name: 'Long Afternoon', echo: 2.6, cone: 1.2, pace: 1.16, sweep: 12 },
  { name: 'Last Bell', echo: 2.2, cone: 1.3, pace: 1.25, sweep: 15 },
];
export const DISTRICTS = [
  'Gnomon Steps', 'Marble Hours', 'The Quiet Meridian', 'Copper Courts',
  'Shadow Market', 'Bellshadow Row', 'The Turning Garden',
  'Solstice Yards', 'Captain Vane\'s Court',
];
const COURT_NAMES = [
  'Sundial Court', 'Meridian Yard', 'Hourglass Steps', 'Copper Dial',
  'Quiet Meridian', 'Long Shadow Lane', 'Bellshadow Court',
  'Turning Garden', 'Solstice Yard', 'Noon Steps', 'Gnomon Yard',
  'Marble Hour', 'Shadow Market', 'Vane Court', 'Afternoon Row',
  'First Light Yard', 'Last Bell Court', 'Dialmaker\'s Yard',
  'Sunline Steps', 'Hidden Hour', 'Pale Meridian', 'Copper Hour',
  'Garden of Hours', 'Turning Steps', 'Quiet Dial', 'Long Afternoon',
  'Shadow Steps', 'Meridian Market', 'Bell Court', 'Hour Yard',
  'Solstice Steps', 'Gnomon Garden', 'Noon Court', 'Vane Steps',
  'Afternoon Yard', 'The Last Dial',
];
// Deterministic seeded generator: same campaign on every machine.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export const TOOLS = [
  { id: 'pebble', name: 'Pebble', price: 18, loss: 'search +2s where it lands' },
  { id: 'muffle', name: 'Muffle wraps', price: 26, loss: '8s silent, crouch speed only' },
  { id: 'chime', name: 'Wind chime', price: 34, loss: 'three echoes, all hear ring 3' },
  { id: 'veil', name: 'Dust veil', price: 41, loss: 'breaks a cone 2s, glitter echo 1s' },
  { id: 'sandals', name: 'Borrowed sandals', price: 52, loss: '5s silent sprint, then a squeak' },
  { id: 'key', name: 'Meridian key', price: 63, loss: 'side gate, but its bell tolls' },
];
export const WARDEN_KINDS = [
  { kind: 'Patroller', trait: 'loops a fixed beat' },
  { kind: 'Listener', trait: 'hears echoes twice as far' },
  { kind: 'Lantern', trait: 'sweeps a wide cone' },
  { kind: 'Sweeper', trait: 'turns twice as fast' },
  { kind: 'Bellkeeper', trait: 'reaches an echo before it fades' },
  { kind: 'Dozer', trait: 'wakes only on loud echoes' },
  { kind: 'Watcher', trait: 'never moves her cone' },
  { kind: 'Searcher', trait: 'interest decays slowest' },
  { kind: 'Shadowreader', trait: 'watches the shadow edge, not the court' },
  { kind: 'Captain', trait: 'hears farthest, searches longest' },
];
export function buildCampaign() {
  const levels = [];
  for (let court = 0; court < 36; court++) {
    for (let hour = 0; hour < 4; hour++) {
      const r = rng(7000 + court * 131 + hour * 17);
      const wardens = 3 + Math.floor(r() * 4) + (hour === 3 ? 1 : 0);
      const hides = 4 + Math.floor(r() * 6);
      const gaps = 3 + Math.floor(r() * 3);
      levels.push({
        n: court * 4 + hour + 1,
        court: COURT_NAMES[court],
        district: DISTRICTS[Math.floor(court / 4)],
        hour: HOURS[hour].name,
        echo: HOURS[hour].echo,
        cone: HOURS[hour].cone,
        pace: HOURS[hour].pace,
        sweep: HOURS[hour].sweep,
        wardens,
        kinds: Array.from({ length: wardens },
          (_, i) => WARDEN_KINDS[(court + i * 3 + hour) % 10].kind),
        hides,
        gaps,
        bell: 240 + Math.floor(r() * 28) * 20,
        purse: 90 + Math.floor(r() * 7) * 12,
        medal: 40 + Math.floor(r() * 5) * 10,
        par: 34 + Math.floor(r() * 30),
      });
    }
  }
  return levels;
}
export function totals(levels = buildCampaign()) {
  return {
    courts: 36,
    hours: 4,
    levels: levels.length,
    districts: DISTRICTS.length,
    kinds: WARDEN_KINDS.length,
    medals: levels.length * 3,
    shifts: levels.reduce((a, l) => a + l.wardens, 0),
    hides: levels.reduce((a, l) => a + l.hides, 0),
    bells: levels.reduce((a, l) => a + l.bell, 0),
    tools: TOOLS.length,
  };
}
// The cover moment: level 73, Sundial Court at First Light.
export const COVER = {
  level: 73, court: 'Sundial Court', hour: 'First Light',
  bell: 500, purse: 118, medal: 60, detection: 86,
  echo: 3.5, sprintEcho: 2.5,
};
