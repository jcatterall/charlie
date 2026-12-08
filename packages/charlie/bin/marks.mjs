// Draws shapes as white-on-clear PNG masks that `Mark` tints at runtime.
// Apps have no SVG renderer (adding one needs a new native build, which breaks over-the-air updates), so shapes ship as images.
// No dependencies: a small SVG path parser, a scanline filler with 8 samples per pixel row, and a PNG writer on node:zlib.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

/** Every shape is drawn in a 48 by 48 box. */
export const BOX = 48;
/** The size of the @1x image, in pixels. */
export const POINTS = 128;
/** Sample rows per pixel row. */
const ROWS = 8;
/** Straight segments per curve when flattening. */
const STEPS = 32;

/** Reads an SVG path one command letter, number or arc flag at a time. Flags may be written run together ("a1 1 0 012 2"). */
function scanner(d) {
  let pos = 0;
  const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
  const skip = () => {
    while (pos < d.length && /[\s,]/.test(d[pos])) pos++;
  };
  return {
    done() {
      skip();
      return pos >= d.length;
    },
    command() {
      skip();
      return /[MmLlHhVvCcSsQqTtAaZz]/.test(d[pos] ?? '') ? d[pos++] : null;
    },
    number() {
      skip();
      NUM.lastIndex = pos;
      const m = NUM.exec(d);
      if (!m) throw new Error(`charlie marks: expected a number at ${pos} in path "${d}"`);
      pos = NUM.lastIndex;
      return Number(m[0]);
    },
    flag() {
      skip();
      const c = d[pos++];
      if (c !== '0' && c !== '1') throw new Error(`charlie marks: expected an arc flag (0 or 1) at ${pos - 1} in path "${d}"`);
      return c === '1';
    },
  };
}

function cubicPoints(p0, p1, p2, p3, steps = STEPS) {
  const out = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push([
      u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
      u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1],
    ]);
  }
  return out;
}

/** An SVG elliptical arc as cubic Béziers of at most 90 degrees each, from the endpoint to centre conversion in SVG's spec. */
export function arcToCubics(x1, y1, rx, ry, phiDeg, largeArc, sweep, x2, y2) {
  if (x1 === x2 && y1 === y2) return [];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (!rx || !ry) return [[[x1, y1], [x2, y2], [x2, y2]]];
  const phi = (phiDeg * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy;
  const y1p = -sin * dx + cos * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (largeArc !== sweep ? 1 : -1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (coef * rx * y1p) / ry;
  const cyp = (-coef * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angle = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let delta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && delta > 0) delta -= 2 * Math.PI;
  if (sweep && delta < 0) delta += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2) - 1e-9));
  const step = delta / n;
  const k = (4 / 3) * Math.tan(step / 4);
  const point = (t) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const deriv = (t) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  const curves = [];
  for (let i = 0; i < n; i++) {
    const a = theta1 + i * step;
    const b = a + step;
    const p0 = point(a);
    const p3 = i === n - 1 ? [x2, y2] : point(b);
    const d0 = deriv(a);
    const d1 = deriv(b);
    curves.push([[p0[0] + k * d0[0], p0[1] + k * d0[1]], [p3[0] - k * d1[0], p3[1] - k * d1[1]], p3]);
  }
  return curves;
}

/**
 * Parses an SVG path into closed polygons, one per subpath, flattening curves into straight segments.
 * Supports M L H V C S Q T A Z in upper case (absolute) and lower case (relative).
 */
export function parsePath(d) {
  const scan = scanner(d);
  const shapes = [];
  let current = [];
  let at = [0, 0];
  let start = [0, 0];
  let lastCubic = null; // the second control point of the last C or S, for S
  let lastQuad = null; // the control point of the last Q or T, for T
  let cmd = null;
  const finish = () => {
    if (current.length) shapes.push(current);
    current = [];
  };
  const num = () => scan.number();
  while (!scan.done()) {
    const letter = scan.command();
    if (letter) cmd = letter;
    else if (cmd === null) throw new Error(`charlie marks: a path must start with M: "${d}"`);
    else if (cmd === 'Z' || cmd === 'z') throw new Error(`charlie marks: numbers after Z in "${d}"`);
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;
    const ox = rel ? at[0] : 0;
    const oy = rel ? at[1] : 0;
    let resetCubic = true;
    let resetQuad = true;
    switch (upper) {
      case 'M': {
        finish();
        at = [ox + num(), oy + num()];
        start = at;
        current = [at];
        cmd = rel ? 'l' : 'L'; // pairs after a move are lines
        break;
      }
      case 'L': {
        at = [ox + num(), oy + num()];
        current.push(at);
        break;
      }
      case 'H': {
        at = [ox + num(), at[1]];
        current.push(at);
        break;
      }
      case 'V': {
        at = [at[0], oy + num()];
        current.push(at);
        break;
      }
      case 'C': {
        const p1 = [ox + num(), oy + num()];
        const p2 = [ox + num(), oy + num()];
        const p3 = [ox + num(), oy + num()];
        current.push(...cubicPoints(at, p1, p2, p3));
        lastCubic = p2;
        resetCubic = false;
        at = p3;
        break;
      }
      case 'S': {
        const p1 = lastCubic ? [2 * at[0] - lastCubic[0], 2 * at[1] - lastCubic[1]] : at;
        const p2 = [ox + num(), oy + num()];
        const p3 = [ox + num(), oy + num()];
        current.push(...cubicPoints(at, p1, p2, p3));
        lastCubic = p2;
        resetCubic = false;
        at = p3;
        break;
      }
      case 'Q':
      case 'T': {
        const q = upper === 'Q' ? [ox + num(), oy + num()] : lastQuad ? [2 * at[0] - lastQuad[0], 2 * at[1] - lastQuad[1]] : at;
        const p3 = [ox + num(), oy + num()];
        // A quadratic is a cubic with its control points two thirds of the way to the quadratic's one.
        const p1 = [at[0] + (2 / 3) * (q[0] - at[0]), at[1] + (2 / 3) * (q[1] - at[1])];
        const p2 = [p3[0] + (2 / 3) * (q[0] - p3[0]), p3[1] + (2 / 3) * (q[1] - p3[1])];
        current.push(...cubicPoints(at, p1, p2, p3));
        lastQuad = q;
        resetQuad = false;
        at = p3;
        break;
      }
      case 'A': {
        const rx = num();
        const ry = num();
        const phi = num();
        const large = scan.flag();
        const sweep = scan.flag();
        const end = [ox + num(), oy + num()];
        let from = at;
        for (const [p1, p2, p3] of arcToCubics(at[0], at[1], rx, ry, phi, !!large, !!sweep, end[0], end[1])) {
          current.push(...cubicPoints(from, p1, p2, p3));
          from = p3;
        }
        at = end;
        break;
      }
      case 'Z': {
        finish();
        at = start;
        break;
      }
      default:
        throw new Error(`charlie marks: unknown path command "${cmd}"`);
    }
    if (resetCubic) lastCubic = null;
    if (resetQuad) lastQuad = null;
  }
  finish();
  return shapes;
}

function mergeSpans(found) {
  const merged = [];
  for (const [a, b] of [...found].sort((p, q) => p[0] - q[0] || p[1] - q[1])) {
    if (merged.length && a <= merged[merged.length - 1][1]) merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], b);
    else merged.push([a, b]);
  }
  return merged;
}

/** The stretches of the row at height `y` that fall inside any polygon: even-odd within a polygon, joined across polygons. */
export function spans(polygons, y) {
  const found = [];
  for (const polygon of polygons) {
    const xs = [];
    for (let j = 0; j < polygon.length; j++) {
      const [x0, y0] = polygon[j];
      const [x1, y1] = polygon[(j + 1) % polygon.length];
      if ((y0 <= y) !== (y1 <= y)) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
    }
    xs.sort((a, b) => a - b);
    for (let j = 0; j + 1 < xs.length; j += 2) found.push([xs[j], xs[j + 1]]);
  }
  return mergeSpans(found);
}

function subtract(keep, cut) {
  const out = [];
  for (const [a, b] of keep) {
    let pieces = [[a, b]];
    for (const [c, d] of cut) {
      pieces = pieces.flatMap((q) => [...(q[0] < c ? [[q[0], Math.min(q[1], c)]] : []), ...(q[1] > d ? [[Math.max(q[0], d), q[1]]] : [])]).filter((p) => p[1] > p[0]);
    }
    out.push(...pieces);
  }
  return out;
}

/** A def as layers: [['add', polygons], ['cut', polygons]]. */
export function layers(def) {
  const toPolys = (paths) => paths.flatMap((p) => parsePath(p));
  if (typeof def === 'string') return [['add', toPolys([def])]];
  if (Array.isArray(def)) return [['add', toPolys(def)]];
  if (def && Array.isArray(def.add)) return [['add', toPolys(def.add)], ...(def.cut?.length ? [['cut', toPolys(def.cut)]] : [])];
  throw new Error('charlie marks: a shape is a path string, an array of path strings, or { add: [...], cut: [...] }');
}

/** Renders a def at `size` pixels square: RGBA bytes, white with the shape's coverage as alpha. */
export function drawShape(def, size) {
  const k = size / BOX;
  const scaled = layers(def).map(([op, polys]) => [op, polys.map((poly) => poly.map(([x, y]) => [x * k, y * k]))]);
  const out = new Uint8Array(size * size * 4);
  const cover = new Float64Array(size);
  for (let py = 0; py < size; py++) {
    cover.fill(0);
    for (let s = 0; s < ROWS; s++) {
      const y = py + (s + 0.5) / ROWS;
      let found = [];
      for (const [op, polys] of scaled) {
        const row = spans(polys, y);
        found = op === 'add' ? mergeSpans([...found, ...row]) : subtract(found, row);
      }
      for (const [a, b] of found) {
        for (let px = Math.max(0, Math.floor(a)); px < Math.min(size, Math.floor(b) + 1); px++) {
          cover[px] += Math.max(0, Math.min(b, px + 1) - Math.max(a, px));
        }
      }
    }
    for (let px = 0; px < size; px++) {
      const o = (py * size + px) * 4;
      out[o] = 255;
      out[o + 1] = 255;
      out[o + 2] = 255;
      out[o + 3] = Math.round(255 * Math.min(1, cover[px] / ROWS));
    }
  }
  return out;
}

const CRC = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(kind, data) {
  const head = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(kind, 'ascii'), data]);
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(body));
  return Buffer.concat([head, body, tail]);
}

/** Encodes RGBA bytes as a PNG. */
export function encodePng(rgba, size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/** Writes each def as name.png, name@2x.png and name@3x.png into `outDir`. Returns the names written. */
export function writeShapes(defs, outDir) {
  mkdirSync(outDir, { recursive: true });
  const names = [];
  for (const [name, def] of Object.entries(defs)) {
    if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`charlie marks: "${name}" is not a valid shape name; use lower-case letters, digits and hyphens`);
    for (const [times, suffix] of [[1, ''], [2, '@2x'], [3, '@3x']]) {
      const size = POINTS * times;
      writeFileSync(join(outDir, `${name}${suffix}.png`), encodePng(drawShape(def, size), size));
    }
    names.push(name);
  }
  return names;
}
