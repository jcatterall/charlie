import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme, type ImageSourcePropType } from 'react-native';

import { checkThemeContrast } from './contrast';
import { defaultTheme } from './defaultTheme';
import { FollowReduceMotion } from './still';
import { areaLook, type AreaLook, type Palette, type Scheme, type ShapeName, type Theme } from './theme';

/**
 * Register your theme once, so every `area` prop is typed with your own area names:
 *
 *   declare module '@jcatterall/charlie' {
 *     interface Register { theme: typeof theme }
 *   }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface Register {}

export type RegisteredTheme = Register extends { theme: infer T } ? T : typeof defaultTheme;

/** The area names of the registered theme, or of the default theme when none is registered. */
export type Area = RegisteredTheme extends Theme<infer A, string> ? A : string;

/** The names of the registered theme's own shapes. */
export type CustomShape = RegisteredTheme extends Theme<string, infer S> ? S : never;

/**
 * A shape for a `shape` prop: a built-in name, one of the registered theme's `shapes`, or a white-on-clear PNG.
 * `dot` is a plain dot, for a thing given no picture of its own, such as an activity with no icon.
 */
export type Shape = ShapeName | CustomShape | 'dot' | ImageSourcePropType;

type Value = { theme: Theme; scheme: Scheme | 'system' };
const ThemeContext = createContext<Value>({ theme: defaultTheme as Theme, scheme: 'system' });

const warned = new WeakSet<Theme>();

/**
 * Gives every component below it the app's theme. `scheme` follows the phone by default; pass `light` or `dark` to force one,
 * for example from a setting. A provider inside another keeps the outer one's scheme unless it is given its own. It also has every
 * animation follow the phone's Reduce Motion setting as it is switched.
 */
export function ThemeProvider({ theme, scheme: own, children }: { theme: Theme<string>; scheme?: Scheme | 'system'; children: ReactNode }) {
  if (typeof __DEV__ !== 'undefined' && __DEV__ && !warned.has(theme)) {
    warned.add(theme);
    const failures = checkThemeContrast(theme);
    if (failures.length) console.warn(`charlie: the theme "${theme.name}" has ${failures.length} colour pairs below WCAG AA:\n${failures.join('\n')}`);
  }
  const outer = useContext(ThemeContext).scheme;
  const scheme = own ?? outer;
  const value = useMemo(() => ({ theme, scheme }), [theme, scheme]);
  return (
    <ThemeContext.Provider value={value}>
      <FollowReduceMotion />
      {children}
    </ThemeContext.Provider>
  );
}

/** The theme in use. */
export function useTheme(): Theme<Area> {
  return useContext(ThemeContext).theme as Theme<Area>;
}

/** `light` or `dark`: the scheme forced by `ThemeProvider`, or the phone's own. */
export function useScheme(): Scheme {
  const forced = useContext(ThemeContext).scheme;
  const phone = useColorScheme();
  return forced === 'system' ? (phone === 'dark' ? 'dark' : 'light') : forced;
}

/**
 * The colours for the current scheme. Call it inside every component that draws a colour: a colour kept outside a component
 * (a module-level constant, a default parameter) stays light for ever.
 */
export function useColors(): Palette<Area> {
  const { theme } = useContext(ThemeContext);
  return (theme as Theme<Area>).palettes[useScheme()];
}

/** How strongly a raised control stands off its ground in dark mode, as a hex alpha byte (16%). */
const RAISED_DARK = '29';

/**
 * The fill of a control that stands on a coloured or `fill` ground, such as a stepper's buttons on their track. In light mode it
 * is the surface colour; in dark mode, where the surface is darker than what it sits on and would look like a hole, a veil of ink.
 */
export function useRaised(): string {
  const color = useColors();
  return useScheme() === 'dark' ? `${color.ink}${RAISED_DARK}` : color.surface;
}

/** An area's colours and shape in the current scheme. `soft` gives the paler block for a guess or a suggestion. */
export function useArea(area: Area, soft?: boolean): AreaLook {
  const theme = useTheme();
  return areaLook(theme, useScheme(), area, soft);
}

/** Like `useArea`, for a component whose area is optional: null when there is none. */
export function useOptionalArea(area: Area | null | undefined, soft?: boolean): AreaLook | null {
  const theme = useTheme();
  const scheme = useScheme();
  return area ? areaLook(theme, scheme, area, soft) : null;
}

/**
 * The area a sheet or form belongs to, set by `Screen area`. Its header becomes a block of that colour, and things chosen on it
 * (a selected chip, a stepper's track) take the colour too.
 */
export const SheetArea = createContext<Area | null>(null);

/** True for anything drawn inside a block of colour, so `Text` picks the secondary colour that reads on one. */
export const OnBlock = createContext(false);
