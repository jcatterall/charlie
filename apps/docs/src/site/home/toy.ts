import { PIECES } from './stack';
import { piece, topOf, World, type Body, type Box } from './sim';

/** The same width as the one in home.css where the stage changes shape. */
export const WIDE = '(min-width: 1001px)';
const DEG = Math.PI / 180;
/** The small flower, the one piece that lives on the headline. */
const FLOWER = PIECES.length - 1;
/** After this many throws back to the pile in a row, tidy up instead. */
const TRIES = 5;

type Look = { home: { x: number; y: number }; squash: number; speed: number; lean: number; /** Seconds spent at rest where nothing should stay. */ lodged: number };

/**
 * Runs the hero. The page draws the pieces at rest with CSS alone; this takes over at the first touch, moving each from where
 * the CSS put it, and stops asking for frames as soon as everything is still or scrolled away.
 */
export class Toy {
  private world = new World();
  private looks: Look[] = [];
  private u = 1;
  private width = 0;
  private middle = 0;
  private frame = 0;
  private then = 0;
  private seen = true;
  private started = false;
  private wide = true;
  private tries = 0;
  private held: { i: number; id: number; x: number; y: number; moved: boolean } | null = null;
  private watch: IntersectionObserver;
  private sizes: ResizeObserver;

  constructor(private stage: HTMLElement, private els: HTMLElement[], private onPlay: (playing: boolean) => void) {
    this.watch = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.run(); });
    this.watch.observe(stage);
    this.sizes = new ResizeObserver(() => { if (this.started && this.stage.clientWidth !== this.width) this.reset(false); });
    this.sizes.observe(stage);
  }

  stop() { cancelAnimationFrame(this.frame); this.watch.disconnect(); this.sizes.disconnect(); }

  private still() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  private start() {
    if (this.started) return;
    this.started = true;
    const wide = this.wide = window.matchMedia(WIDE).matches;
    this.tries = 0;
    const [probe, end] = this.stage.querySelectorAll<HTMLElement>('.home-probe');
    this.u = probe.offsetWidth / 1000;
    this.width = this.stage.clientWidth;
    this.middle = this.width / 2;
    const start = (probe.offsetLeft - this.middle) / this.u;
    const finish = (end.offsetLeft - this.middle) / this.u;
    this.looks = [];
    this.world.bodies = PIECES.map((p) => {
      const at = wide ? p.wide : p.tall;
      const from = !wide ? 0 : p.on === 'left' ? start : finish;
      this.looks.push({ home: { x: from + at.x, y: at.y }, squash: 0, speed: 0, lean: 0, lodged: 0 });
      return piece(p.shape, at.size, from + at.x, at.y, at.a * DEG);
    });
    this.world.bounds(-this.middle / this.u, this.middle / this.u, this.words());
    this.onPlay(true);
  }

  /** The headline's lines and the controls under it, as things to land on. */
  private words(): Box[] {
    const s = this.stage.getBoundingClientRect();
    return [...this.stage.querySelectorAll<HTMLElement>('[data-solid]')].flatMap((el) => {
      const [top, bottom] = (el.dataset.solid || '0 1').split(' ').map(Number);
      // One box for each line the words wrap to, so nothing rests on the empty end of a short line.
      return [...el.getClientRects()].map((r) => ({ x: (r.left - s.left - this.middle) / this.u, y: (r.top + r.height * top - s.bottom) / this.u, w: r.width / this.u, h: (r.height * (bottom - top)) / this.u }));
    });
  }

  private point(x: number, y: number) {
    const s = this.stage.getBoundingClientRect();
    return { x: (Math.min(Math.max(x, s.left), s.right) - s.left - this.middle) / this.u, y: (Math.min(Math.max(y, s.top), s.bottom) - s.bottom) / this.u };
  }

  grab(i: number, id: number, x: number, y: number) {
    this.start();
    const b = this.world.bodies[i];
    const at = this.point(x, y);
    this.held = { i, id, x, y, moved: false };
    this.tries = 0;
    b.loose = false;
    const c = Math.cos(-b.a), s = Math.sin(-b.a), dx = at.x - b.x, dy = at.y - b.y;
    this.world.grip = { body: b, lx: c * dx - s * dy, ly: s * dx + c * dy, tx: at.x, ty: at.y };
    this.els.forEach((el, j) => { el.style.zIndex = j === i ? '1' : ''; });
  }

  move(id: number, x: number, y: number) {
    const h = this.held, grip = this.world.grip;
    if (!h || !grip || h.id !== id) return;
    if (!h.moved && Math.hypot(x - h.x, y - h.y) < 5) return;
    h.moved = true;
    const at = this.point(x, y);
    if (this.still()) {
      grip.body.x += at.x - grip.tx;
      grip.body.y += at.y - grip.ty;
      grip.tx = at.x; grip.ty = at.y;
      this.draw(0);
      return;
    }
    grip.tx = at.x; grip.ty = at.y;
    this.world.wake();
    this.run();
  }

  drop(id: number) {
    if (this.held && this.held.id !== id) return;
    this.world.grip = null;
    if (!this.held?.moved) return;
    if (!this.still()) { this.world.wake(); this.run(); return; }
    // Nothing falls with Reduce Motion on, so a piece left half under the header only comes down far enough to be whole.
    const b = this.world.bodies[this.held.i];
    b.y += Math.max(0, this.roof() - topOf(b));
    this.draw(0);
  }

  /** The stage's top edge, where the header starts. */
  private roof() { return -this.stage.clientHeight / this.u; }

  /**
   * Sends anything that came to rest on top of the headline, or partly under the header, back to the pile. It does not wait
   * for the whole world to be still, as a piece elsewhere can go on rocking.
   */
  private unstick(dt: number) {
    const { bodies, solid, asleep, grip } = this.world;
    const line = solid[3], roof = this.roof() - 2;
    const stuck = bodies.filter((b, i) => {
      const lodged = b !== grip?.body && Math.hypot(b.vx, b.vy) < 60 && (topOf(b) < roof || (i !== FLOWER && b.y < line.y && Math.abs(b.x - line.x) < line.r + b.r));
      const l = this.looks[i];
      l.lodged = lodged ? l.lodged + dt : 0;
      return lodged && (asleep || l.lodged > 0.35);
    });
    if (stuck.length) {
      if (this.tries++ === TRIES) { this.reset(); return; }
      const right = this.middle / this.u;
      stuck.forEach((b, n) => this.world.send(b, (this.wide ? right - 330 : 0) + (n % 2 ? 110 : -110) * Math.ceil(n / 2), this.wide ? -480 : -200));
    } else if (asleep) {
      // Still in front of the words: they are solid again and ease it out.
      const loose = bodies.filter((b) => b.loose);
      loose.forEach((b) => { b.loose = false; });
      if (loose.length) this.world.wake(); else this.tries = 0;
    }
  }

  /** A press, by finger, mouse or key. The press that ends a drag does nothing. */
  press(i: number) {
    const dragged = this.held?.moved;
    this.held = null;
    if (dragged) return;
    this.start();
    const b = this.world.bodies[i];
    this.tries = 0;
    if (this.still()) { b.a += Math.PI / 4; this.draw(0); return; }
    b.vy = -1150;
    b.vx += (Math.random() - 0.5) * 220;
    b.w += (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2.5);
    this.looks[i].speed = -5;
    this.looks[i].lean = Math.PI / 2;
    this.world.wake();
    this.run();
  }

  /** Puts every piece back where the page drew it. */
  reset(gently = true) {
    if (!this.started) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.world.asleep = true;
    this.world.grip = null;
    this.held = null;
    // Unwind whole turns first, so a piece that rolled five times does not spin back five times.
    this.world.bodies.forEach((b) => { b.a = ((((b.a / DEG) % 360) + 540) % 360 - 180) * DEG; });
    this.looks.forEach((l) => { l.squash = 0; });
    this.draw(0);
    this.started = false;
    if (gently) {
      this.stage.classList.add('tidying');
      void this.stage.offsetWidth;
      window.setTimeout(() => this.stage.classList.remove('tidying'), 700);
    }
    this.els.forEach((el) => { el.style.transform = ''; el.style.zIndex = ''; });
    this.onPlay(false);
  }

  private run() {
    if (this.frame || !this.started || !this.seen || this.world.asleep) return;
    this.then = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = this.then ? (now - this.then) / 1000 : 1 / 60;
    this.then = now;
    this.world.advance(dt);
    this.draw(Math.min(dt, 1 / 30));
    this.unstick(Math.min(dt, 1 / 30));
    if (!this.started) return;
    if (this.seen && (!this.world.asleep || this.looks.some((l) => Math.abs(l.squash) > 0.002))) this.frame = requestAnimationFrame(this.tick);
    else this.frame = 0;
  };

  private draw(dt: number) {
    const { u } = this;
    this.world.bodies.forEach((b: Body, i) => {
      const l = this.looks[i];
      if (b.hit) {
        l.speed += Math.min(b.hit / 260, 3.4);
        l.lean = Math.atan2(b.hy, b.hx);
        b.hit = 0;
      }
      // A stiff spring, so a landing gives a little and settles at once.
      l.speed += (-520 * l.squash - 26 * l.speed) * dt;
      l.squash = Math.max(-0.09, Math.min(0.09, l.squash + l.speed * dt));
      const q = Math.abs(l.squash) < 0.002 ? '' : ` rotate(${l.lean.toFixed(3)}rad) scale(${(1 - l.squash).toFixed(4)}, ${(1 + l.squash * 0.7).toFixed(4)}) rotate(${(-l.lean).toFixed(3)}rad)`;
      this.els[i].style.transform = `translate(${((b.x - l.home.x) * u).toFixed(2)}px, ${((b.y - l.home.y) * u).toFixed(2)}px)${q} rotate(${b.a.toFixed(4)}rad)`;
    });
  }
}
