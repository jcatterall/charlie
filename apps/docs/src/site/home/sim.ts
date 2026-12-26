import type { ShapeName } from '@jcatterall/charlie';

import { HULLS } from './hulls';

/** A small rigid-body world for the hero: convex pieces, a floor, walls and the headline's own words to land on. Units are the stage's, y grows downwards and the floor is y = 0. */
type Vec = readonly [number, number];
type Part = { v: number[]; n: number[]; wv: number[]; wn: number[] };
export type Body = {
  x: number; y: number; a: number; vx: number; vy: number; w: number;
  /** One over the mass and over the inertia. Zero for something that never moves. */
  im: number; ii: number; r: number; parts: Part[];
  /** Resting on or against something, where it rolls to a stop as a soft thing would. */
  leaning: boolean;
  /** Passing in front of the words, on its way from the headline to the pile. */
  loose: boolean;
  /** The hardest knock since it was last read, and its direction, for the squash. */
  hit: number; hx: number; hy: number;
};
type Contact = { key: number; px: number; py: number; nx: number; ny: number; depth: number; jn: number; jt: number; mn: number; mt: number; bias: number };
type Grip = { body: Body; lx: number; ly: number; tx: number; ty: number };
export type Box = { x: number; y: number; w: number; h: number };

const G = 2600;
const STEP = 1 / 120;
const TURNS = 10;
const FRICTION = 0.62;
const SLOP = 0.4;
const TOP_SPEED = 3000;
/** Slower than this and it is as good as still. */
const STILL = 9;
const STILL_FOR = 0.45;

function part(points: readonly Vec[]): Part {
  const v = points.flat();
  const n: number[] = [];
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    const l = Math.hypot(bx - ax, by - ay);
    n.push((by - ay) / l, -(bx - ax) / l);
  }
  return { v, n, wv: v.slice(), wn: n.slice() };
}

/** The balance point of a shape in its 48 by 48 box, and its area and inertia about that point. */
function weigh(polys: readonly (readonly Vec[])[]) {
  let area = 0, cx = 0, cy = 0, about = 0;
  for (const p of polys) {
    for (let i = 0; i < p.length; i++) {
      const [ax, ay] = p[i];
      const [bx, by] = p[(i + 1) % p.length];
      const c = ax * by - ay * bx;
      area += c / 2;
      cx += (c * (ax + bx)) / 6;
      cy += (c * (ay + by)) / 6;
      about += (c * (ax * ax + ax * bx + bx * bx + ay * ay + ay * by + by * by)) / 12;
    }
  }
  cx /= area; cy /= area;
  return { area, cx, cy, inertia: about - area * (cx * cx + cy * cy) };
}

export const CENTRES = Object.fromEntries(Object.entries(HULLS).map(([name, polys]) => {
  const { cx, cy } = weigh(polys);
  return [name, [cx, cy]];
})) as unknown as Record<ShapeName, Vec>;

export function piece(shape: ShapeName, size: number, x: number, y: number, a: number): Body {
  const k = size / 48;
  const { area, cx, cy, inertia } = weigh(HULLS[shape]);
  const polys = HULLS[shape].map((p) => p.map(([px, py]) => [(px - cx) * k, (py - cy) * k] as const));
  const mass = area * k * k;
  return { x, y, a, vx: 0, vy: 0, w: 0, im: 1 / mass, ii: 1 / (inertia * k ** 4), r: Math.max(...polys.flat().map(([px, py]) => Math.hypot(px, py))), parts: polys.map(part), leaning: false, loose: false, hit: 0, hx: 0, hy: 0 };
}

function fixed({ x, y, w, h }: Box): Body {
  const body: Body = { x: x + w / 2, y: y + h / 2, a: 0, vx: 0, vy: 0, w: 0, im: 0, ii: 0, r: Math.hypot(w, h) / 2, parts: [part([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]])], leaning: false, loose: false, hit: 0, hx: 0, hy: 0 };
  place(body);
  return body;
}

function place(b: Body) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  for (const p of b.parts) {
    for (let i = 0; i < p.v.length; i += 2) {
      p.wv[i] = b.x + c * p.v[i] - s * p.v[i + 1];
      p.wv[i + 1] = b.y + s * p.v[i] + c * p.v[i + 1];
      p.wn[i] = c * p.n[i] - s * p.n[i + 1];
      p.wn[i + 1] = s * p.n[i] + c * p.n[i + 1];
    }
  }
}

/** The face of `p` that `q` is furthest outside of. */
function widest(p: Part, q: Part): [number, number] {
  let best = -Infinity, face = 0;
  for (let i = 0; i < p.wv.length; i += 2) {
    const nx = p.wn[i], ny = p.wn[i + 1], px = p.wv[i], py = p.wv[i + 1];
    let low = Infinity;
    for (let j = 0; j < q.wv.length; j += 2) low = Math.min(low, (q.wv[j] - px) * nx + (q.wv[j + 1] - py) * ny);
    if (low > best) { best = low; face = i; if (best > 0) break; }
  }
  return [best, face];
}

function touch(p: Part, q: Part, pair: number, out: Contact[]) {
  const [sp, fp] = widest(p, q);
  if (sp > 0) return;
  const [sq, fq] = widest(q, p);
  if (sq > 0) return;
  const flip = sq > sp + 0.05;
  const [ref, inc, face] = flip ? [q, p, fq] : [p, q, fp];
  const nx = ref.wn[face], ny = ref.wn[face + 1];
  const next = (face + 2) % ref.wv.length;
  const ax = ref.wv[face], ay = ref.wv[face + 1], bx = ref.wv[next], by = ref.wv[next + 1];
  let low = Infinity, other = 0;
  for (let i = 0; i < inc.wn.length; i += 2) {
    const d = inc.wn[i] * nx + inc.wn[i + 1] * ny;
    if (d < low) { low = d; other = i; }
  }
  const o2 = (other + 2) % inc.wv.length;
  let x1 = inc.wv[other], y1 = inc.wv[other + 1], x2 = inc.wv[o2], y2 = inc.wv[o2 + 1];
  const tx = -ny, ty = nx;
  const lo = ax * tx + ay * ty, hi = bx * tx + by * ty;
  const a = Math.min(lo, hi), b = Math.max(lo, hi);
  let t1 = x1 * tx + y1 * ty, t2 = x2 * tx + y2 * ty;
  if (Math.max(t1, t2) < a || Math.min(t1, t2) > b) {
    // Corner to corner: the deepest corner is the one contact.
    for (let i = 0, deep = Infinity; i < inc.wv.length; i += 2) {
      const d = (inc.wv[i] - ax) * nx + (inc.wv[i + 1] - ay) * ny;
      if (d < deep) { deep = d; x1 = x2 = inc.wv[i]; y1 = y2 = inc.wv[i + 1]; }
    }
  } else {
    const cut = (t: number, x: number, y: number, ox: number, oy: number, ot: number): Vec => {
      const edge = t < a ? a : t > b ? b : t;
      if (edge === t || ot === t) return [x, y];
      const f = (edge - t) / (ot - t);
      return [x + (ox - x) * f, y + (oy - y) * f];
    };
    const [c1, c2] = [cut(t1, x1, y1, x2, y2, t2), cut(t2, x2, y2, x1, y1, t1)];
    [x1, y1] = c1; [x2, y2] = c2;
    t1 = x1 * tx + y1 * ty; t2 = x2 * tx + y2 * ty;
  }
  const sign = flip ? -1 : 1;
  const add = (x: number, y: number, n: number) => {
    const d = (x - ax) * nx + (y - ay) * ny;
    if (d <= 0) out.push({ key: pair * 8 + (flip ? 4 : 0) + n, px: x - (nx * d) / 2, py: y - (ny * d) / 2, nx: nx * sign, ny: ny * sign, depth: -d, jn: 0, jt: 0, mn: 0, mt: 0, bias: 0 });
  };
  add(x1, y1, 0);
  if (Math.abs(x1 - x2) + Math.abs(y1 - y2) > 0.5) add(x2, y2, 1);
}

/** The highest point of a body. */
export function topOf(b: Body) {
  place(b);
  return Math.min(...b.parts.flatMap((p) => p.wv.filter((_, i) => i % 2)));
}

export class World {
  bodies: Body[] = [];
  solid: Body[] = [];
  grip: Grip | null = null;
  asleep = true;
  private quiet = 0;
  private spare = 0;
  private last = new Map<number, Contact>();

  /** Walls at `left` and `right`, the floor at 0, and anything else that never moves. There is no ceiling: what goes up comes down. */
  bounds(left: number, right: number, boxes: Box[]) {
    const T = 600;
    // The floor and walls stay the first three: a held piece still meets those.
    this.solid = [{ x: left - T, y: 0, w: right - left + 2 * T, h: T }, { x: left - T, y: -9000, w: T, h: 9500 }, { x: right, y: -9000, w: T, h: 9500 }, ...boxes].map(fixed);
  }

  wake() { this.asleep = false; this.quiet = 0; }

  /** Moves the world on by `dt` seconds in steps of one size, so it behaves the same on every screen. */
  advance(dt: number) {
    if (this.asleep) return;
    this.spare = Math.min(this.spare + dt, 0.05);
    while (this.spare >= STEP) { this.spare -= STEP; this.step(); }
  }

  step() {
    const { bodies, solid, grip } = this;
    for (const b of bodies) { b.vy += G * STEP; b.leaning = false; place(b); }

    const pairs: [Body, Body, Contact[]][] = [];
    const seen = new Map<number, Contact>();
    const all = bodies.length + solid.length;
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < all; j++) {
        const p = bodies[i], q = j < bodies.length ? bodies[j] : solid[j - bodies.length];
        // A held piece passes in front of the words; let go, they are solid again and ease it out.
        if (j >= bodies.length + 3 && (p.loose || grip?.body === p)) continue;
        if (q.im && (p.x - q.x) ** 2 + (p.y - q.y) ** 2 > (p.r + q.r) ** 2) continue;
        const contacts: Contact[] = [];
        for (let m = 0; m < p.parts.length; m++) for (let n = 0; n < q.parts.length; n++) touch(p.parts[m], q.parts[n], ((i * 64 + j) * 8 + m) * 8 + n, contacts);
        if (contacts.length) { pairs.push([p, q, contacts]); p.leaning = q.leaning = true; }
      }
    }

    for (const [p, q, contacts] of pairs) {
      for (const c of contacts) {
        const rx = c.px - p.x, ry = c.py - p.y, sx = c.px - q.x, sy = c.py - q.y;
        const rn = rx * c.ny - ry * c.nx, sn = sx * c.ny - sy * c.nx;
        const rt = rx * c.nx + ry * c.ny, st = sx * c.nx + sy * c.ny;
        c.mn = 1 / (p.im + q.im + p.ii * rn * rn + q.ii * sn * sn);
        c.mt = 1 / (p.im + q.im + p.ii * rt * rt + q.ii * st * st);
        const into = (q.vx - q.w * sy - p.vx + p.w * ry) * c.nx + (q.vy + q.w * sx - p.vy - p.w * rx) * c.ny;
        c.bias = Math.min((0.16 / STEP) * Math.max(0, c.depth - SLOP), 420) + (into < -160 ? -0.2 * into : 0);
        if (into < -60) {
          for (const b of [p, q]) if (-into > b.hit) { b.hit = -into; b.hx = c.nx; b.hy = c.ny; }
        }
        const was = this.last.get(c.key);
        if (was) { c.jn = was.jn * 0.9; c.jt = was.jt * 0.9; push(p, q, c, c.jn, c.jt); }
        seen.set(c.key, c);
      }
    }
    this.last = seen;

    for (let turn = 0; turn < TURNS; turn++) {
      if (grip) this.pull(grip);
      for (const [p, q, contacts] of pairs) {
        for (const c of contacts) {
          const rx = c.px - p.x, ry = c.py - p.y, sx = c.px - q.x, sy = c.py - q.y;
          let dx = q.vx - q.w * sy - p.vx + p.w * ry, dy = q.vy + q.w * sx - p.vy - p.w * rx;
          const jt = Math.max(-FRICTION * c.jn, Math.min(FRICTION * c.jn, c.jt - c.mt * (dy * c.nx - dx * c.ny)));
          push(p, q, c, 0, jt - c.jt);
          c.jt = jt;
          dx = q.vx - q.w * sy - p.vx + p.w * ry; dy = q.vy + q.w * sx - p.vy - p.w * rx;
          const jn = Math.max(0, c.jn - c.mn * (dx * c.nx + dy * c.ny - c.bias));
          push(p, q, c, jn - c.jn, 0);
          c.jn = jn;
        }
      }
    }

    let fastest = 0;
    for (const b of bodies) {
      const speed = Math.hypot(b.vx, b.vy);
      const k = (speed > TOP_SPEED ? TOP_SPEED / speed : 1) * 0.9992;
      b.vx *= k; b.vy *= k; b.w = Math.max(-16, Math.min(16, b.w * (b.leaning ? 0.98 : 0.996)));
      b.x += b.vx * STEP; b.y += b.vy * STEP; b.a += b.w * STEP;
      fastest = Math.max(fastest, speed, Math.abs(b.w) * b.r);
    }
    this.land();
    this.quiet = fastest < STILL && !grip ? this.quiet + STEP : 0;
    if (this.quiet > STILL_FOR) {
      this.asleep = true;
      for (const b of bodies) b.vx = b.vy = b.w = b.hit = 0;
    }
  }

  /** Throws a body in an arc to `x`, `y`, in front of the words until it is past them. */
  send(b: Body, x: number, y: number) {
    b.vy = -260;
    const t = (-b.vy + Math.sqrt(b.vy ** 2 + 2 * G * Math.max(0, y - b.y))) / G;
    b.vx = (x - b.x) / t;
    b.w = Math.sign(b.vx) * 2;
    b.loose = true;
    this.wake();
  }

  /** The words are solid again to a loose body once it is below the headline's top and clear of every line. */
  private land() {
    const words = this.solid.slice(3);
    for (const b of this.bodies) {
      if (!b.loose || b.y < Math.min(...words.map((w) => w.y))) continue;
      b.loose = words.some((w) => {
        const [x, y] = w.parts[0].v;
        return Math.hypot(Math.max(0, Math.abs(b.x - w.x) + x), Math.max(0, Math.abs(b.y - w.y) + y)) < b.r;
      });
    }
  }

  /** Draws the held point towards the pointer, giving a little, so a heavy piece swings. */
  private pull({ body: b, lx, ly, tx, ty }: Grip) {
    const c = Math.cos(b.a), s = Math.sin(b.a);
    const rx = c * lx - s * ly, ry = s * lx + c * ly;
    let wx = (tx - b.x - rx) * 16, wy = (ty - b.y - ry) * 16;
    const far = Math.hypot(wx, wy);
    if (far > TOP_SPEED) { wx *= TOP_SPEED / far; wy *= TOP_SPEED / far; }
    const ex = (wx - b.vx + b.w * ry) * 0.35, ey = (wy - b.vy - b.w * rx) * 0.35;
    const k11 = b.im + b.ii * ry * ry, k22 = b.im + b.ii * rx * rx, k12 = -b.ii * rx * ry;
    const det = k11 * k22 - k12 * k12;
    const jx = (k22 * ex - k12 * ey) / det, jy = (k11 * ey - k12 * ex) / det;
    b.vx += b.im * jx; b.vy += b.im * jy; b.w += b.ii * (rx * jy - ry * jx);
  }
}

function push(p: Body, q: Body, c: Contact, jn: number, jt: number) {
  const jx = c.nx * jn - c.ny * jt, jy = c.ny * jn + c.nx * jt;
  p.vx -= p.im * jx; p.vy -= p.im * jy; p.w -= p.ii * ((c.px - p.x) * jy - (c.py - p.y) * jx);
  q.vx += q.im * jx; q.vy += q.im * jy; q.w += q.ii * ((c.px - q.x) * jy - (c.py - q.y) * jx);
}
