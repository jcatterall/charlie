import type { ShapeName, SwatchName } from '@jcatterall/charlie';

/**
 * Where each piece rests: the balance point across and up in stage units, and its turn in degrees. Every number came out of
 * `sim.ts` at rest, so nothing slumps when the first piece is touched. On a wide page `x` counts from the text's left edge
 * (`on: 'left'`) or the page's right one; on a phone from the middle.
 */
export type Rest = { size: number; x: number; y: number; a: number };
export type Piece = { shape: ShapeName; tint: SwatchName; /** `strong` wears the swatch's mark colour; `glow` does so only in the dark, where every block is dim. */ tone: 'soft' | 'strong' | 'glow'; on: 'left' | 'right'; wide: Rest; tall: Rest };

const r = (size: number, x: number, y: number, a: number): Rest => ({ size, x, y, a });

export const PIECES: readonly Piece[] = [
  { shape: 'arch', tint: 'marmalade', tone: 'glow', on: 'right', wide: r(370, -556.7, -128.1, -0.1), tall: r(170.2, -134.5, -58.9, -0.1) },
  { shape: 'scallop', tint: 'rhubarb', tone: 'glow', on: 'right', wide: r(280, -295.6, -112.4, 289.4), tall: r(128.8, -14.6, -51.7, 289.2) },
  { shape: 'squircle', tint: 'lilac', tone: 'soft', on: 'right', wide: r(315, -73.9, -109.9, 287.5), tall: r(144.9, 87.4, -50.5, 287.3) },
  { shape: 'drop', tint: 'milk', tone: 'strong', on: 'right', wide: r(230, -385.8, -275.8, 194.8), tall: r(105.8, -56, -126.8, 195.2) },
  { shape: 'capsule', tint: 'coral', tone: 'glow', on: 'right', wide: r(280, -142.9, -269.5, 179.5), tall: r(128.8, 55.7, -123.7, 179.9) },
  { shape: 'leaf', tint: 'pea', tone: 'strong', on: 'right', wide: r(275, -246.8, -343.6, 347.6), tall: r(126.5, 8.2, -158.1, 348) },
  { shape: 'moon', tint: 'butter', tone: 'glow', on: 'right', wide: r(260, -457.5, -356.6, 88.5), tall: r(119.6, -88.7, -163.9, 88.7) },
  { shape: 'pebble', tint: 'mint', tone: 'soft', on: 'right', wide: r(285, -332.0, -497.7, 256.6), tall: r(131.1, -30.9, -228.8, 256.3) },
  { shape: 'scallop', tint: 'orchid', tone: 'strong', on: 'left', wide: r(136, 390.5, -729.4, 0), tall: r(56, 162, -21.5, 0) },
];
