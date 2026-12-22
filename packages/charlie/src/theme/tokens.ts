import type { TextStyle, ViewStyle } from 'react-native';

/** Spacing, smallest to largest. Refer to them by name; the values may change. */
export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export type Space = keyof typeof space;

/**
 * Corner radii. `lg` is a card or block, `sheet` the top of a panel that slides up, `pill` a button or chip.
 * An inner corner is the outer radius minus the gap between them: a 28 card with 12 padding holds 16 corners.
 */
export const radius = { xs: 4, sm: 12, md: 20, lg: 28, sheet: 34, pill: 999 } as const;

/** A theme's corner radii, by the same names as `radius`. A theme that leaves one out keeps the default. */
export type Radii = { [K in keyof typeof radius]: number };

/**
 * How far a surface stands off the page. `card` is a surface in the page, such as a `Card`; `float` is something over the
 * page, such as a toast. Soft Blocks cards are flat, and only a toast casts a shadow. A theme can give each step its own,
 * for example `{ card: { boxShadow: '0 1px 2px rgb(0 0 0 / 0.06)' } }`. The shadow's colour, where a step needs one, is the
 * palette's `shadow`, so leave `shadowColor` out to keep it.
 */
export type ElevationName = 'none' | 'card' | 'float';
export type Elevation = Record<ElevationName, ViewStyle>;
export const elevation: Elevation = {
  none: {},
  card: {},
  float: { shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
};

/** The least size a finger can reliably hit, following Apple (44pt) and Material (48dp). */
export const touch = 48;

/** A small round control such as `IconButton` or a chip. `hitSlop` brings its tappable area up to `touch`. */
export const controlSize = 40;

/** The least height of a tappable list row or wide button. */
export const rowHeight = touch + 4;

/** How far a control fades while pressed: large surfaces least, text links most. */
export const pressFade = { slight: 0.85, light: 0.8, medium: 0.7, strong: 0.6, strongest: 0.5 } as const;

/**
 * The one spring, as a damping ratio: one small overshoot, never a bounce. 1 would not overshoot at all; Reanimated's bare
 * `.damping()` values near 12 bounce several times.
 */
export const SETTLE = 0.78;

/** How long movements take. The more often something happens, the smaller and quicker its movement. */
export const duration = {
  /** A control giving way under a finger. */
  pressIn: 90,
  /** Something going away. Always quicker than it came. */
  leave: 160,
  /** A save, a chip being chosen, something fading in. */
  quick: 180,
  /** A sheet sliding up, a tab change. */
  sheet: 280,
  /** A once-a-day change such as a colour shift: a fade with no movement. */
  fade: 700,
} as const;

/**
 * The springs, for `withSpring(to, spring.move)`. Use one wherever a finger may be involved, as a spring can be caught and sent
 * another way at any moment. Only something new overshoots; a thing that changes place stops exactly where it should. The
 * lengths are how long a spring seems to take; the last trace of it runs about half as long again.
 */
export const spring = {
  /** A control coming back after a press. */
  press: { duration: 180, dampingRatio: 1 },
  /** Something changing place: a chosen segment's fill, a panel let go of, a row. */
  move: { duration: 280, dampingRatio: 1 },
  /** Something new, such as a toast. */
  arrive: { duration: 450, dampingRatio: SETTLE },
} as const;

/** The weights a typeface file can be named for. */
export type Weight = '400' | '500' | '600' | '700' | '800';
export type TextWeight = Exclude<Weight, '800'>;

/**
 * One typeface: a font file for each weight it has, or `'system'` for the phone's own face (San Francisco on iPhone, Roboto
 * on Android), whose weights are chosen with `fontWeight` because it has no files to name.
 */
export type Face = Partial<Record<Weight, string>> | 'system';

/**
 * The two typefaces. A file face's weight is chosen by naming its file, never with `fontWeight`, which would have Android
 * draw a fake bold on top of a bold file.
 */
export type Fonts = {
  /** Titles, headings and large figures. */
  display: Face;
  /** Everything else. Body text is never under 17 points. */
  text: Face;
  /**
   * The text face's italic, a file for each weight, for the italic runs of a line such as a plant's botanical name. Left
   * out, or for a run in the display face, the phone slants the upright file instead, which reads as italic but is cruder.
   */
  italic?: Face;
};

/** Bricolage Grotesque for display, Figtree for text. Load them with `fontFiles` from `@jcatterall/charlie/fonts`. */
export const defaultFonts: Fonts = {
  display: { '700': 'BricolageGrotesque_700Bold', '800': 'BricolageGrotesque_800ExtraBold' },
  text: { '400': 'Figtree_400Regular', '500': 'Figtree_500Medium', '600': 'Figtree_600SemiBold', '700': 'Figtree_700Bold' },
  italic: { '400': 'Figtree_400Regular_Italic', '500': 'Figtree_500Medium_Italic', '600': 'Figtree_600SemiBold_Italic', '700': 'Figtree_700Bold_Italic' },
};

/** One step of the type scale: which face, its weight, its size and line height in points, and optional tracking. */
export type TypeSpec = { family: 'display' | 'text'; weight: Weight; fontSize: number; lineHeight: number; letterSpacing?: number; tabular?: boolean };

const scale = {
  title: { family: 'display', weight: '800', fontSize: 32, lineHeight: 36, letterSpacing: -1 },
  heading: { family: 'display', weight: '700', fontSize: 21, lineHeight: 26, letterSpacing: -0.4 },
  body: { family: 'text', weight: '400', fontSize: 17, lineHeight: 23 },
  bodyStrong: { family: 'text', weight: '600', fontSize: 17, lineHeight: 23 },
  secondary: { family: 'text', weight: '500', fontSize: 15, lineHeight: 20 },
  section: { family: 'text', weight: '600', fontSize: 15, lineHeight: 20 },
  caption: { family: 'text', weight: '500', fontSize: 13, lineHeight: 18 },
  /** Chart axis labels and scale figures only. */
  axis: { family: 'text', weight: '500', fontSize: 11, lineHeight: 18 },
  /** A figure that changes, with fixed-width digits so it does not shift sideways. */
  number: { family: 'display', weight: '800', fontSize: 32, lineHeight: 36, letterSpacing: -1, tabular: true },
  /** A running timer: large, fixed-width digits. */
  timer: { family: 'display', weight: '800', fontSize: 46, lineHeight: 50, letterSpacing: -1.5, tabular: true },
  /** One figure that fills the screen, such as a celebration. May be capped at large text sizes. */
  display: { family: 'display', weight: '800', fontSize: 88, lineHeight: 88, letterSpacing: -4, tabular: true },
} satisfies Record<string, TypeSpec>;

export type TypeVariant = keyof typeof scale;
export const TYPE_VARIANTS = Object.keys(scale) as TypeVariant[];

/** The Soft Blocks type scale. A theme can change any step with `createTheme({ type })`. */
export type TypeScale = Record<TypeVariant, TypeSpec>;
export const defaultType: TypeScale = scale;

/** The variants that may stop growing at large text sizes. Everything else scales with the phone's text size. */
export const CAPPED_VARIANTS: readonly TypeVariant[] = ['timer', 'display'];

const ORDER: Weight[] = ['400', '500', '600', '700', '800'];

/** The file for `weight` in a face, or the nearest weight it has. */
function file(face: Partial<Record<Weight, string>>, weight: Weight, own: Weight): string | undefined {
  if (face[weight]) return face[weight];
  if (face[own]) return face[own];
  const at = ORDER.indexOf(weight);
  const byDistance = [...ORDER].sort((a, b) => Math.abs(ORDER.indexOf(a) - at) - Math.abs(ORDER.indexOf(b) - at));
  return byDistance.map((w) => face[w]).find(Boolean);
}

/**
 * The text style for a variant. `weight` swaps the weight within the variant's own typeface, as for a chosen tab. A face
 * without that weight keeps the variant's own (the display face has no light weights). `type` is the theme's scale, which
 * `Text` passes; left out, it is the Soft Blocks scale.
 */
export function textStyle(
  variant: TypeVariant, weight?: Weight, fonts: Fonts = defaultFonts, type: TypeScale = defaultType,
): TextStyle & { fontSize: number; lineHeight: number } {
  const { family, weight: own, fontSize, lineHeight, letterSpacing, tabular }: TypeSpec = type[variant];
  const face = fonts[family];
  const figures = tabular ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : {};
  if (face === 'system') return { fontWeight: weight ?? own, fontSize, lineHeight, letterSpacing, ...figures };
  const fontFamily = weight && family === 'display' && !face[weight] ? file(face, own, own) : file(face, weight ?? own, own);
  return { fontFamily, fontSize, lineHeight, letterSpacing, ...figures };
}

/**
 * The style for an italic run inside a line of `variant`: the italic file for the line's weight when the text face has one,
 * otherwise `fontStyle: 'italic'`, which the system face draws as its true italic and a file face as a slant.
 */
export function italicStyle(
  variant: TypeVariant, weight?: Weight, fonts: Fonts = defaultFonts, type: TypeScale = defaultType,
): TextStyle {
  const { family, weight: own } = type[variant];
  const face = fonts.italic;
  if (family !== 'text' || !face || face === 'system' || fonts.text === 'system') return { fontStyle: 'italic' };
  const fontFamily = file(face, weight ?? own, own);
  return fontFamily ? { fontFamily } : { fontStyle: 'italic' };
}

export type Tone = 'ink' | 'muted' | 'subtle' | 'ok' | 'warn' | 'accent' | 'danger' | 'onPrimary' | 'onBar';
