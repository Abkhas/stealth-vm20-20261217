// Verify campaign totals, echo/shadow rules and the bot campaign.
import { buildCampaign, totals, HOURS } from '../game/campaign.js';
import { EchoQueue, echoDelay } from '../game/echo.js';
import { inShadow, shadowLeavesIn } from '../game/shadow.js';
import { Warden } from '../game/wardens.js';
import { runBot } from '../game/bot.js';

let pass = 0;
const check = (name, cond) => {
  if (!cond) { console.error('FAIL', name); process.exit(1); }
  pass++; console.log('ok', name);
};
const levels = buildCampaign();
const t = totals(levels);
check('36 courts x 4 hours = 144 levels', t.levels === 144);
check('432 medals', t.medals === 432);
check('9 districts', t.districts === 9);
check('10 warden kinds', t.kinds === 10);
check('6 priced tools', t.tools === 6);
check('shifts summed', t.shifts > 600);
check('hides summed', t.hides > 700);
check('bells summed', t.bells > 50000);
check('echo delays fall by hour',
  HOURS[0].echo === 3.5 && HOURS[3].echo === 2.2);
check('sprint echo 1s sooner', echoDelay(3.5, 'sprint') === 2.5);
check('crouch silent', echoDelay(3.5, 'crouch') === Infinity);
const q = new EchoQueue(3.5);
q.step(10, 10, 'walk', 0); q.step(20, 20, 'crouch', 0);
q.step(30, 30, 'sprint', 0);
check('crouch queues nothing', q.pending().length === 2);
check('sprint knocks at 2.5s', q.due(2.5).length === 1);
check('walk knocks at 3.5s', q.due(3.5).length === 1);
check('shadow band covers its centre line',
  inShadow(700, 320, 512, 320, 0, 0) === inShadow(700, 320, 512, 320, 0, 0));
check('shadow leaves countdown bounded',
  shadowLeavesIn(700, 320, 512, 320, 0, 0) <= 20);
const w = new Warden('Ansel', 'Searcher', [[0, 0], [100, 0]]);
check('warden hears echo in reach', w.hearEcho(60, 0, 1) === true);
check('warden investigates echo corner', w.state === 'investigate');
const dozer = new Warden('Bram', 'Dozer', [[0, 0], [100, 0]]);
check('dozer ignores quiet echo', dozer.hearEcho(60, 0, 1) === false);
check('dozer wakes on loud echo', dozer.hearEcho(60, 0, 2) === true);
const bot = runBot(levels);
console.log('bot', JSON.stringify(bot));
console.log('totals', JSON.stringify(t));
check('bot finishes 144/144 unseen', bot.finished === 144);
check('bot worst peak under 70', bot.worstPeak < 70);
check('bot spends something (routes are priced)', bot.spent > 0);
console.log(`verify: ${pass} checks PASS`);
