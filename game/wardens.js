// Named wardens with readable states and countdowns. A warden who
// hears an echo investigates that empty corner, then searches
// while interest decays — search-and-lose-you, never instant catch
// unless a cone fills detection to 100%.
export const COVER_WARDENS = [
  { name: 'Captain Sorrel Vane', kind: 'Captain', state: 'turns', timer: '0.4s' },
  { name: 'Bram', kind: 'Dozer', state: 'dozing, wakes', timer: '4.0s' },
  { name: 'Tove', kind: 'Watcher', state: 'watching', timer: 'fixed cone' },
  { name: 'Ansel', kind: 'Searcher', state: 'searching, losing you', timer: '38%' },
  { name: 'Mireille', kind: 'Shadowreader', state: 'reads the shadow edge', timer: '6.0s' },
];
export class Warden {
  constructor(name, kind, beat) {
    this.name = name; this.kind = kind; this.beat = beat;
    this.x = beat[0][0]; this.y = beat[0][1];
    this.leg = 0; this.state = 'patrol'; this.interest = 0;
    this.tx = this.x; this.ty = this.y; this.face = 0; this.timer = 0;
  }
  hearEcho(x, y, loud) {
    const reach = this.kind === 'Listener' || this.kind === 'Captain'
      ? 340 : 190;
    if (Math.hypot(x - this.x, y - this.y) > reach * loud) return false;
    if (this.kind === 'Dozer' && loud < 2) return false;
    this.state = 'investigate'; this.tx = x; this.ty = y;
    this.interest = 100;
    return true;
  }
  update(dt, pace) {
    const speed = (this.state === 'investigate' ? 92 : 54) * pace;
    if (this.state === 'patrol') {
      const [gx, gy] = this.beat[(this.leg + 1) % this.beat.length];
      if (this.moveToward(gx, gy, speed * dt)) {
        this.leg = (this.leg + 1) % this.beat.length;
        this.state = 'pause'; this.timer = this.kind === 'Sweeper' ? 0.4 : 1.2;
      }
    } else if (this.state === 'pause') {
      this.timer -= dt;
      this.face += dt * (this.kind === 'Sweeper' ? 2.2 : 1.1);
      if (this.timer <= 0) this.state = 'patrol';
    } else if (this.state === 'investigate') {
      if (this.moveToward(this.tx, this.ty, speed * dt)) {
        this.state = 'search';
      }
    } else if (this.state === 'search') {
      const decay = this.kind === 'Searcher' || this.kind === 'Captain'
        ? 7 : 13;
      this.interest = Math.max(0, this.interest - decay * dt);
      this.face += dt * 1.6;
      if (this.interest <= 0) this.state = 'patrol';
    }
  }
  moveToward(gx, gy, step) {
    const dx = gx - this.x, dy = gy - this.y;
    const d = Math.hypot(dx, dy);
    if (d < 4) return true;
    this.face = Math.atan2(dy, dx);
    this.x += dx / d * Math.min(step, d);
    this.y += dy / d * Math.min(step, d);
    return d <= step + 4;
  }
  sees(px, py, coneScale, blocked) {
    const d = Math.hypot(px - this.x, py - this.y);
    const reach = (this.kind === 'Lantern' ? 215 : 175) * coneScale;
    if (d > reach || blocked) return 0;
    let a = Math.atan2(py - this.y, px - this.x) - this.face;
    while (a > Math.PI) a -= 2 * Math.PI;
    while (a < -Math.PI) a += 2 * Math.PI;
    const half = this.kind === 'Lantern' ? 0.62 : 0.46;
    if (Math.abs(a) > half) return 0;
    return (1 - d / reach) * (1 - Math.abs(a) / half);
  }
}
