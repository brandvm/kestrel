// Solutions bird (requested: act like a hummingbird). It hangs in the air on fast wings with a small figure-8,
// then darts to a new spot, braking hard; it turns to face a photo, leans into the dash, and now and then
// slips backwards or sideways without turning, as hummingbirds do.
// Position is held inside the canvas: the box around the bird plus the free room CSS gives it.
import type { BirdScene } from '../bird/bird-scene';

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = -1, b = 1) => Math.min(b, Math.max(a, v));

export class Hummingbird {
  private t = 0;
  private pos = { x: 0, y: 0 };                 // −1…1 of the free room
  private from = { x: 0, y: 0 };
  private to = { x: 0, y: 0 };
  private dash = 0;                             // seconds left in the current dart
  private dashLen = 1;
  private wait = 1.4;
  private face = -1;                            // −1 looks left, 1 looks right
  private turn = 0;                             // eased rotation.y (0 left, π right)
  private tilt = 0;
  private beats = 4;

  constructor(private bird: BirdScene, private canvas: HTMLCanvasElement) {}

  private next() {
    this.from = { ...this.pos };
    // Far enough to read as a dart, not a drift.
    do { this.to = { x: rand(-1, 1), y: rand(-1, 1) }; }
    while (Math.hypot(this.to.x - this.pos.x, this.to.y - this.pos.y) < 0.7);
    const dx = this.to.x - this.pos.x;
    if (Math.random() > 0.3 && Math.abs(dx) > 0.2) this.face = Math.sign(dx);   // otherwise: backwards or sideways
    this.dashLen = this.dash = rand(0.38, 0.6);
    this.wait = rand(1.1, 2.6);
  }

  step(dt: number) {
    this.t += dt;
    let lean = 0;
    if (this.dash > 0) {
      this.dash = Math.max(0, this.dash - dt);
      const u = 1 - this.dash / this.dashLen;
      const e = 1 - Math.pow(1 - u, 3.2);                         // quick off the mark, hard brake
      this.pos.x = this.from.x + (this.to.x - this.from.x) * e;
      this.pos.y = this.from.y + (this.to.y - this.from.y) * e;
      const push = Math.sin(Math.PI * Math.min(1, u * 1.1));
      lean = push * 0.34 * Math.sign((this.to.x - this.from.x) * this.face || 1);   // nose down going forward, up reversing
    } else if ((this.wait -= dt) <= 0) this.next();

    const k = (rate: number) => 1 - Math.exp(-dt * rate);
    this.turn += ((this.face > 0 ? Math.PI : 0) - this.turn) * k(9);
    this.tilt += (lean - this.tilt) * k(12);
    this.beats += ((this.dash > 0 ? 6 : 4) - this.beats) * k(8);
    this.place();
  }

  /** Canvas size → design px (1/16 em); called every frame and on resize. */
  place() {
    const c = this.canvas, unit = parseFloat(getComputedStyle(c).fontSize) / 16;
    const box = c.clientHeight / unit - 2 * this.room(), w = c.clientWidth / unit;
    const hx = Math.sin(this.t * 2.1) * 0.022 * box, hy = Math.sin(this.t * 4.2) * 0.016 * box;   // hovering figure-8
    this.bird.beatsPerSecond = this.beats;
    this.bird.tilt = this.tilt;
    this.bird.setState({
      x: clamp(this.pos.x) * (w - box) / 2 + hx, y: c.clientHeight / unit / 2 + clamp(this.pos.y) * this.room() + hy,
      size: box * 0.82, r: this.turn, b: 0,
    });
  }

  /** Free room above and below, in design px: --room-y (CSS) is its share of the canvas height. */
  private room() {
    const c = this.canvas, unit = parseFloat(getComputedStyle(c).fontSize) / 16;
    return c.clientHeight / unit * Number(getComputedStyle(c).getPropertyValue('--room-y') || 0);
  }
}
