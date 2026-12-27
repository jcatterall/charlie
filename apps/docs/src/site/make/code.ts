import type { SwatchName } from '@jcatterall/charlie';

import { CORNERS, keysFor, nameOf, type Made } from './state';

/** A piece of a line of code. One with a `tint` is drawn on that swatch. */
export type Piece = string | { text: string; tint: SwatchName };

const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&')}'`;

/** The `src/theme.ts` for a theme, line by line. What is shown and what is copied both come from here. */
export function codeFor(made: Made): Piece[][] {
  const keys = keysFor(made.areas);
  const radius = CORNERS[made.corners];
  return [
    ["import { createTheme, swatches } from '@jcatterall/charlie';"],
    [''],
    ['export const theme = createTheme({'],
    ["  name: 'My app',"],
    ['  areas: {'],
    ...made.areas.map((a, i): Piece[] => [`    ${keys[i]}: { shape: '${a.shape}', label: ${quoted(nameOf(a))}, ...`, { text: `swatches.${a.swatch}`, tint: a.swatch }, ' },']),
    ['  },'],
    ...(radius ? [[`  radius: { ${Object.entries(radius).map(([name, value]) => `${name}: ${value}`).join(', ')} },`]] : []),
    ['});'],
    [''],
    ["declare module '@jcatterall/charlie' {"],
    ['  interface Register {'],
    ['    theme: typeof theme;'],
    ['  }'],
    ['}'],
  ];
}

export const plain = (lines: Piece[][]) => `${lines.map((line) => line.map((p) => (typeof p === 'string' ? p : p.text)).join('')).join('\n')}\n`;
