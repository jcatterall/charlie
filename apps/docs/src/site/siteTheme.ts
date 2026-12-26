import { defaultTheme, type Neutrals } from '@jcatterall/charlie';

// The shadow stays a plain colour: react-native-web cannot make a variable see-through, and it is the same in both schemes.
const v = (name: string) => (name === 'shadow' ? defaultTheme.neutrals.light.shadow : `var(--c-${name})`);

/**
 * The default theme with each colour as the CSS variable of the same name (see `swatchCss`), so charlie's own components
 * change scheme with the page, in the same frame and before React has started. Each area is named after its swatch.
 */
function withVariables(theme: typeof defaultTheme): typeof defaultTheme {
  const neutrals = Object.fromEntries(Object.keys(theme.neutrals.light).map((name) => [name, v(name)])) as Neutrals;
  const palette = Object.fromEntries(Object.keys(theme.palettes.light).map((name) => [name, v(name)])) as (typeof theme)['palettes']['light'];
  const areas = Object.fromEntries(theme.areaNames.map((name) => {
    const colours = { block: v(name), mark: v(`${name}Mark`), soft: v(`${name}Soft`), shape: v(`${name}Shape`) };
    return [name, { ...theme.areas[name], light: colours, dark: colours }];
  })) as (typeof theme)['areas'];
  return { ...theme, areas, neutrals: { light: neutrals, dark: neutrals }, palettes: { light: palette, dark: palette } };
}

export const siteTheme = withVariables(defaultTheme);
