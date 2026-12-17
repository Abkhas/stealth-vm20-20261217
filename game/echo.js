// The late echo: every step knocks where you stood, seconds later.
// Walking echoes after the hour's delay, sprinting sooner and
// louder, crouching never. Wardens answer the echo, not you.
export class EchoQueue {
  constructor(delay) { this.delay = delay; this.items = []; }
  step(x, y, mode, now) {
    if (mode === 'crouch') return;
    const wait = mode === 'sprint' ? this.delay - 1.0 : this.delay;
    this.items.push({
      x, y, at: now + wait, loud: mode === 'sprint' ? 2 : 1,
      born: now,
    });
  }
  // Returns echoes that knock at `now`; keeps the rest queued.
  due(now) {
    const out = this.items.filter((e) => e.at <= now);
    this.items = this.items.filter((e) => e.at > now);
    return out;
  }
  pending() { return this.items.slice(); }
}
export function echoDelay(hourEcho, mode) {
  if (mode === 'crouch') return Infinity;
  return mode === 'sprint' ? hourEcho - 1.0 : hourEcho;
}
