/**
 * What a home-screen widget needs from charlie, as plain values: the theme's colours as hex, the shapes as SVG paths, and the
 * names of the font files. A widget is drawn apart from the app (SwiftUI through expo-widgets on iPhone, Android's
 * RemoteViews through react-native-android-widget), so it cannot use charlie's components or hooks. This entry imports
 * nothing from React Native at run time, and every value in it can be written to a widget's timeline or a file.
 *
 *   import { shapeSvg, widgetPalette, widgetFonts } from '@jcatterall/charlie/widgets';
 *
 * How to draw a widget that matches the app is `docs/widgets.md`.
 */
import { areaLook, isShapeName, type Scheme, type ShapeName, type Theme } from './theme/theme';
import type { Neutrals } from './theme/palette';

const f = (n: number) => Number(n.toFixed(4)).toString();
const circle = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;

function capsule(): string {
  const half = 10;
  const r = 9;
  const turn = (-38 * Math.PI) / 180;
  const at = (x: number, y: number) => `${f(24 + x * Math.cos(turn) - y * Math.sin(turn))} ${f(24 + x * Math.sin(turn) + y * Math.cos(turn))}`;
  return `M${at(-half, -r)}L${at(half, -r)}A${r} ${r} 0 0 1 ${at(half, r)}L${at(-half, r)}A${r} ${r} 0 0 1 ${at(-half, -r)}Z`;
}

/**
 * The built-in shapes as SVG paths in a 48 by 48 box: the same outlines `npx charlie marks --builtin` draws into the PNGs
 * that `Mark` tints, so a widget's shape is the app's. `bin/shapes.mjs` is the source the CLI draws from;
 * `__tests__/widgets-test.ts` fails when the two differ.
 */
export const SHAPE_PATHS: Record<ShapeName, readonly string[]> = {
  pebble: ['M8 29c0-11 7-20 17-20s16 8 16 18-8 14-18 14S8 37 8 29z'],
  capsule: [capsule()],
  drop: ['M24 4C24 4 9 20 9 30a15 15 0 0 0 30 0C39 20 24 4 24 4Z'],
  moon: ['M42 25.6A18 18 0 1 1 22.4 6 14 14 0 0 0 42 25.6z'],
  scallop: [circle(24, 24, 12), ...Array.from({ length: 6 }, (_, i) => circle(24 + 11 * Math.cos((Math.PI / 3) * i), 24 + 11 * Math.sin((Math.PI / 3) * i), 9))],
  arch: ['M9 38V21A15 15 0 0 1 39 21V38A4 4 0 0 1 35 42H13A4 4 0 0 1 9 38Z'],
  squircle: ['M24 8C36.5 8 40 11.5 40 24S36.5 40 24 40 8 36.5 8 24 11.5 8 24 8Z'],
  leaf: ['M13 40A21 21 0 0 1 35 8A26 26 0 0 1 13 40Z'],
};

/** An app's own shapes, as it gave them to `npx charlie marks`: one path or a list of paths joined together, in the same box. */
export type ShapePaths = Record<string, string | readonly string[]>;

/**
 * A shape as an SVG document in one colour, for Android's `SvgWidget`, which can draw an SVG in any colour but cannot tint a
 * picture. `own` holds the app's shapes, which win over a built-in one of the same name, as the theme's `shapes` do. An
 * unknown name draws a pebble, as `Mark` does. `turn` rotates it about the middle, as a block turns its corner shape.
 */
export function shapeSvg(shape: string, color: string, { own = {}, turn = 0 }: { own?: ShapePaths; turn?: number } = {}): string {
  const mine = own[shape];
  const paths = mine !== undefined ? (typeof mine === 'string' ? [mine] : mine) : isShapeName(shape) ? SHAPE_PATHS[shape] : SHAPE_PATHS.pebble;
  const rotate = turn ? ` transform="rotate(${turn} 24 24)"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g fill="${color}"${rotate}>${paths.map((d) => `<path d="${d}"/>`).join('')}</g></svg>`;
}

/** One area as a widget draws it: the block's fill, a small shape on it, the large corner shape, and the shape's name. */
export type WidgetArea = {
  block: string;
  mark: string;
  /** The large shape in the block's corner, a deeper step of the block, as `Block` draws it. */
  corner: string;
  /** The shape's name, built in or the app's own; empty when the theme gave a picture rather than a name. */
  shape: string;
};

/** The colours a widget needs in one scheme, all "#RRGGBB". */
export type WidgetPalette<A extends string = string> = Pick<
  Neutrals,
  'bg' | 'surface' | 'fill' | 'line' | 'ink' | 'muted' | 'onBlockMuted' | 'primary' | 'onPrimary' | 'accent' | 'ok' | 'okButton' | 'onOkButton'
> & { areas: Record<A, WidgetArea> };

/**
 * The theme's colours for one scheme as plain values a widget can carry, worked out exactly as the app's components work
 * them out, so a block on the home screen is the block on the screen. Text on a block is `ink` and `onBlockMuted`, never the
 * mark colour, as in the app.
 */
export function widgetPalette<A extends string>(theme: Theme<A>, scheme: Scheme = 'light'): WidgetPalette<A> {
  const n = theme.neutrals[scheme];
  const areas = Object.fromEntries(
    theme.areaNames.map((name) => {
      const look = areaLook(theme, scheme, name);
      return [name, { block: look.block, mark: look.mark, corner: look.shape, shape: typeof look.source === 'string' ? look.source : '' }];
    }),
  ) as Record<A, WidgetArea>;
  return {
    bg: n.bg, surface: n.surface, fill: n.fill, line: n.line, ink: n.ink, muted: n.muted, onBlockMuted: n.onBlockMuted,
    primary: n.primary, onPrimary: n.onPrimary, accent: n.accent, ok: n.ok, okButton: n.okButton, onOkButton: n.onOkButton, areas,
  };
}

/**
 * The font files a widget draws its words in, by the names an Android widget's `fontFamily` takes once the files are copied
 * into the app (react-native-android-widget's `fonts` in app.json). A face the theme leaves to the system is `undefined`,
 * and the widget uses the system font. iPhone widgets use the system's rounded face instead: see `docs/widgets.md`.
 */
export function widgetFonts(theme: Pick<Theme, 'fonts'>): { display?: string; text?: string; textBold?: string } {
  const { display, text } = theme.fonts;
  const file = (face: typeof display, weights: readonly ('400' | '500' | '600' | '700' | '800')[]) =>
    face === 'system' ? undefined : weights.map((w) => face[w]).find(Boolean);
  return { display: file(display, ['700', '800']), text: file(text, ['500', '400']), textBold: file(text, ['700', '600']) };
}

/** The same colour at `opacity` (0 to 1), as "#RRGGBBAA", for a widget that cannot set opacity on a view. */
export function withAlpha(hex: string, opacity: number): string {
  return `${hex.slice(0, 7)}${Math.round(Math.min(1, Math.max(0, opacity)) * 255).toString(16).padStart(2, '0').toUpperCase()}`;
}
