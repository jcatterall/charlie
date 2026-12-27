import type { ImageSourcePropType } from 'react-native';

import { darkNeutrals, lightNeutrals, mix, type Neutrals, type NeutralName } from './palette';
import type { AreaColours, Swatch } from './swatches';
import {
  defaultFonts, defaultType, elevation as defaultElevation, radius as defaultRadius,
  type Elevation, type Fonts, type Radii, type TypeScale, type TypeSpec, type TypeVariant,
} from './tokens';

/** The shapes that ship with the package. An app can add its own as PNG masks drawn by `npx charlie marks`. */
export const SHAPE_NAMES = ['pebble', 'capsule', 'drop', 'moon', 'scallop', 'arch', 'squircle', 'leaf'] as const;
export type ShapeName = (typeof SHAPE_NAMES)[number];

/**
 * Any shape at run time: a built-in shape's name, the name of one in the theme's `shapes`, or a white-on-clear PNG, as
 * `require('./assets/marks/kettle.png')`. Component props use the narrower `Shape`, which knows the registered theme's names.
 */
export type ShapeSource = string | ImageSourcePropType;

export function isShapeName(shape: unknown): shape is ShapeName {
  return typeof shape === 'string' && (SHAPE_NAMES as readonly string[]).includes(shape);
}

/**
 * One kind of thing an app tracks or shows. It has a block colour, a mark colour and a shape, so it is never told apart by
 * colour alone. Screens only ever name the area; components work out the rest.
 */
export type AreaSpec<S extends string = string> = Swatch & {
  /** A built-in shape, one of the theme's own `shapes` by name, or a PNG. */
  shape: ShapeName | S | ImageSourcePropType;
  /** The area's name in words, for documentation and for screen readers where a component needs one. */
  label?: string;
};

export type Scheme = 'light' | 'dark';

/** The colours for one scheme: the neutrals, then each area's block (`plant`) and mark (`plantMark`). */
export type Palette<A extends string = string> = Neutrals & { [K in A]: string } & { [K in `${A}Mark`]: string };

/** What an app may change about the brand. Everything left out keeps the Soft Blocks default. */
export type Brand = {
  light?: Partial<Neutrals>;
  dark?: Partial<Neutrals>;
  fonts?: Fonts;
};

export type Theme<A extends string = string, S extends string = string> = {
  name: string;
  areas: Record<A, AreaSpec<S>>;
  /** The app's own shapes, by name. */
  shapes: Record<S, ImageSourcePropType>;
  /** The area names in the order they were given. */
  areaNames: readonly A[];
  palettes: Record<Scheme, Palette<A>>;
  /** The neutrals for each scheme, without the area colours. */
  neutrals: Record<Scheme, Neutrals>;
  fonts: Fonts;
  /** The type scale: the Soft Blocks scale with the theme's own steps over it. */
  type: TypeScale;
  /** Corner radii: the defaults with the theme's own over them. */
  radius: Radii;
  /** Shadows for each step: none by default. */
  elevation: Elevation;
};

/** What a theme may change about the type scale: any step, and any part of a step. */
export type TypeOverrides = Partial<Record<TypeVariant, Partial<TypeSpec>>>;

const NEUTRAL_NAMES = Object.keys(lightNeutrals) as NeutralName[];
const HEX = /^#[0-9A-Fa-f]{6}$/;

function checkHex(where: string, value: string | undefined) {
  if (value !== undefined && !HEX.test(value)) throw new Error(`charlie: ${where} must be a "#RRGGBB" colour, got "${value}".`);
}

function checkSize(where: string, value: number | undefined) {
  if (value !== undefined && !(Number.isFinite(value) && value >= 0)) throw new Error(`charlie: ${where} must be a number of points, got "${value}".`);
}

function resolveType(overrides: TypeOverrides | undefined): TypeScale {
  const type = { ...defaultType };
  for (const [variant, step] of Object.entries(overrides ?? {}) as [TypeVariant, Partial<TypeSpec>][]) {
    if (!(variant in defaultType)) throw new Error(`charlie: the type scale has no variant "${variant}". Its variants are: ${Object.keys(defaultType).join(', ')}.`);
    checkSize(`type.${variant}.fontSize`, step.fontSize);
    checkSize(`type.${variant}.lineHeight`, step.lineHeight);
    type[variant] = { ...defaultType[variant], ...step };
  }
  return type;
}

function resolveRadius(overrides: Partial<Radii> | undefined): Radii {
  for (const [name, value] of Object.entries(overrides ?? {})) {
    if (!(name in defaultRadius)) throw new Error(`charlie: there is no radius "${name}". The radii are: ${Object.keys(defaultRadius).join(', ')}.`);
    checkSize(`radius.${name}`, value);
  }
  return { ...defaultRadius, ...overrides };
}

/**
 * Builds a theme from an app's areas and, optionally, its own brand. The area names become the type of every `area` prop
 * once the theme is registered (see `Register`).
 *
 *   export const theme = createTheme({
 *     name: 'Gardening',
 *     shapes: { kettle: require('./assets/marks/kettle.png') },
 *     areas: { water: { shape: 'kettle', ...swatches.milk }, prune: { shape: 'leaf', ...swatches.pea } },
 *   });
 *
 * `shapes` names the app's own PNG shapes once, so areas and `shape` props can use them by name: `<Mark shape="kettle" />`.
 * A shape with a built-in shape's name replaces the built-in one for this app.
 *
 * `type`, `radius` and `elevation` change the type scale, the corners and the shadows, for an app whose look is not Soft
 * Blocks. Each one left out keeps the Soft Blocks value.
 */
export function createTheme<
  const Shapes extends Record<string, ImageSourcePropType> = Record<never, never>,
  const Areas extends Record<string, AreaSpec<Extract<keyof Shapes, string>>> = Record<string, AreaSpec<Extract<keyof Shapes, string>>>,
>(spec: {
  name?: string; shapes?: Shapes; areas: Areas; brand?: Brand;
  /** Steps of the type scale to change, as `{ body: { fontSize: 18, lineHeight: 28 } }`. */
  type?: TypeOverrides;
  /** Corner radii to change, as `{ lg: 24 }`. */
  radius?: Partial<Radii>;
  /** Shadows for `card` and `float`, as React Native styles. */
  elevation?: Partial<Elevation>;
}): Theme<Extract<keyof Areas, string>, Extract<keyof Shapes, string>> {
  type A = Extract<keyof Areas, string>;
  type S = Extract<keyof Shapes, string>;
  const areaNames = Object.keys(spec.areas) as A[];
  const areas = spec.areas as Record<A, AreaSpec<S>>;
  if (!areaNames.length) throw new Error('charlie: a theme needs at least one area.');
  const shapes = (spec.shapes ?? {}) as Record<S, ImageSourcePropType>;
  for (const name of areaNames) {
    if ((NEUTRAL_NAMES as string[]).includes(name) || name.endsWith('Mark')) {
      throw new Error(`charlie: "${name}" cannot be an area name, because it clashes with a colour token. Choose another name.`);
    }
    for (const scheme of ['light', 'dark'] as const) {
      const colours: AreaColours | undefined = areas[name][scheme];
      if (!colours) throw new Error(`charlie: area "${name}" needs ${scheme} colours.`);
      checkHex(`${name}.${scheme}.block`, colours.block);
      checkHex(`${name}.${scheme}.mark`, colours.mark);
      checkHex(`${name}.${scheme}.soft`, colours.soft);
      checkHex(`${name}.${scheme}.shape`, colours.shape);
    }
    const shape = areas[name].shape;
    if (typeof shape === 'string' && !(shape in shapes) && !isShapeName(shape)) {
      throw new Error(`charlie: area "${name}" uses the shape "${shape}", which is neither built in nor in the theme's shapes.`);
    }
  }
  const neutrals = {
    light: { ...lightNeutrals, ...spec.brand?.light },
    dark: { ...darkNeutrals, ...spec.brand?.dark },
  };
  const palette = (scheme: Scheme) => {
    const out: Record<string, string> = { ...neutrals[scheme] };
    for (const name of areaNames) {
      out[name] = areas[name][scheme].block;
      out[`${name}Mark`] = areas[name][scheme].mark;
    }
    return out as Palette<A>;
  };
  return {
    name: spec.name ?? 'Untitled',
    areas,
    shapes,
    areaNames,
    palettes: { light: palette('light'), dark: palette('dark') },
    neutrals,
    fonts: spec.brand?.fonts ?? defaultFonts,
    type: resolveType(spec.type),
    radius: resolveRadius(spec.radius),
    elevation: { ...defaultElevation, ...spec.elevation },
  };
}

/** Everything a component needs to draw one area in one scheme. */
export type AreaLook = {
  /** The block's fill. */
  block: string;
  /** The colour of a small shape drawn on the block. */
  mark: string;
  /** The colour of the large shape in a block's corner: a deeper step of the block, so text over it still reads. */
  shape: string;
  /** The block most of the way to the page, for a large quiet surface such as a sheet's wash or a stepper's track. */
  wash: string;
  /** The picture to draw. */
  source: ShapeSource;
};

/** An area's colours and shape. `soft` gives the paler block for a guess or a suggestion. */
export function areaLook<A extends string>(theme: Theme<A>, scheme: Scheme, area: A, soft?: boolean): AreaLook {
  const spec = theme.areas[area];
  if (!spec) throw new Error(`charlie: the theme "${theme.name}" has no area "${area}". Its areas are: ${theme.areaNames.join(', ')}.`);
  const colours = spec[scheme];
  const bg = theme.neutrals[scheme].bg;
  const block = soft ? softBlock(colours, bg) : colours.block;
  return {
    block,
    mark: colours.mark,
    // Two tones per block: in light mode a step towards the mark, in dark a step towards the page.
    shape: colours.shape ?? (scheme === 'dark' ? mix(block, bg, 0.4) : mix(block, colours.mark, 0.22)),
    wash: mix(colours.block, bg, 0.55),
    source: spec.shape,
  };
}

/** The paler block: the area's own `soft`, or the block half way to the page. */
export function softBlock(colours: AreaColours, bg: string): string {
  return colours.soft ?? mix(colours.block, bg, 0.5);
}
