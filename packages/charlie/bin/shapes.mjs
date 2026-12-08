// The built-in shapes, as SVG paths in a 48 by 48 box. Each must read at 18 points in a list row and at 200 points full
// screen, and never gets a face. Regenerate the PNGs with:  node packages/charlie/bin/charlie.mjs marks --builtin
const f = (n) => Number(n.toFixed(4)).toString();

/** A circle as two half arcs. */
export const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;

/** A 38 by 18 pill, tilted 38 degrees anticlockwise about the middle of the box. */
function capsule() {
  const half = 10;
  const r = 9;
  const turn = (-38 * Math.PI) / 180;
  const at = (x, y) => `${f(24 + x * Math.cos(turn) - y * Math.sin(turn))} ${f(24 + x * Math.sin(turn) + y * Math.cos(turn))}`;
  return `M${at(-half, -r)}L${at(half, -r)}A${r} ${r} 0 0 1 ${at(half, r)}L${at(-half, r)}A${r} ${r} 0 0 1 ${at(-half, -r)}Z`;
}

/** A middle circle with six round lobes around it. */
function scallop() {
  return [circle(24, 24, 12), ...Array.from({ length: 6 }, (_, i) => circle(24 + 11 * Math.cos((Math.PI / 3) * i), 24 + 11 * Math.sin((Math.PI / 3) * i), 9))];
}

export const SHAPES = {
  pebble: 'M8 29c0-11 7-20 17-20s16 8 16 18-8 14-18 14S8 37 8 29z',
  capsule: capsule(),
  drop: 'M24 4C24 4 9 20 9 30a15 15 0 0 0 30 0C39 20 24 4 24 4Z',
  moon: 'M42 25.6A18 18 0 1 1 22.4 6 14 14 0 0 0 42 25.6z',
  scallop: scallop(),
  /** A doorway: straight sides, a round top and softened feet. */
  arch: 'M9 38V21A15 15 0 0 1 39 21V38A4 4 0 0 1 35 42H13A4 4 0 0 1 9 38Z',
  /** A rounded square whose sides curve all the way into the corners. */
  squircle: 'M24 8C36.5 8 40 11.5 40 24S36.5 40 24 40 8 36.5 8 24 11.5 8 24 8Z',
  /** A pointed leaf, one side fuller than the other, leaning to the right. */
  leaf: 'M13 40A21 21 0 0 1 35 8A26 26 0 0 1 13 40Z',
};
