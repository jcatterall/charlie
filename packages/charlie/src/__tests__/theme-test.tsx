import { render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { Block } from '../components/Block';
import { MarkBadge } from '../components/Mark';
import { Notice } from '../components/layout';
import { Button, IconButton, Stepper, Text } from '../components/primitives';
import {
  areaLook, checkThemeContrast, contrast, createTheme, defaultTheme, mix, space, swatches, SHAPE_NAMES, textStyle, ThemeProvider, touch, TYPE_VARIANTS,
  type Theme,
} from '../theme';
import { styleOf } from './helpers';

/** A theme with every swatch as an area, so the contrast check covers every ready-made colour. */
const everySwatch = createTheme({
  name: 'Every swatch',
  areas: Object.fromEntries(Object.entries(swatches).map(([name, s], i) => [name, { shape: SHAPE_NAMES[i % SHAPE_NAMES.length]!, ...s }])),
});

describe('contrast (WCAG AA)', () => {
  it.each([['the default theme', defaultTheme], ['a theme of every swatch', everySwatch]] as [string, Theme][])('%s passes in light and dark', (_name, theme) => {
    expect(checkThemeContrast(theme)).toEqual([]);
  });

  it('names each failing pair, its ratio and the scheme', () => {
    const weak = createTheme({ areas: { haze: { shape: 'pebble', light: { block: '#6E6A80', mark: '#76728A' }, dark: swatches.milk.dark } } });
    const failures = checkThemeContrast(weak);
    expect(failures.some((f) => f.startsWith('light: ink text on area "haze" block'))).toBe(true);
    expect(failures.some((f) => f.startsWith('light: the mark on area "haze" block'))).toBe(true);
    expect(failures.every((f) => f.startsWith('light'))).toBe(true);
  });

  it('checks each area\'s mark off its block, where charts and timelines draw it', () => {
    const faint = createTheme({ areas: { haze: { shape: 'pebble', light: { block: '#3A3A4A', mark: '#E4E4EC' }, dark: swatches.milk.dark } } });
    const failures = checkThemeContrast(faint);
    expect(failures.some((f) => f.startsWith('light: area "haze" mark on surface'))).toBe(true);
    expect(failures.some((f) => f.startsWith('light: area "haze" mark on fill'))).toBe(true);
  });

  it('checks a brand\'s own neutrals too', () => {
    const pale = createTheme({ areas: { a: { shape: 'pebble', ...swatches.milk } }, brand: { light: { muted: '#B0B0B0' } } });
    expect(checkThemeContrast(pale).some((f) => f.includes('muted text on bg'))).toBe(true);
  });

  it('measures black on white as 21:1', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21);
  });
});

describe('createTheme', () => {
  it('puts each area\'s block and mark in both palettes under its own name', () => {
    const theme = createTheme({ areas: { water: { shape: 'drop', ...swatches.milk } } });
    expect(theme.palettes.light.water).toBe(swatches.milk.light.block);
    expect(theme.palettes.dark.waterMark).toBe(swatches.milk.dark.mark);
    expect(theme.areaNames).toEqual(['water']);
  });

  it('keeps the default brand unless it is overridden', () => {
    const theme = createTheme({ areas: { a: { shape: 'pebble', ...swatches.pea } }, brand: { light: { accent: '#0B57D0' } } });
    expect(theme.palettes.light.accent).toBe('#0B57D0');
    expect(theme.palettes.dark.accent).toBe(defaultTheme.palettes.dark.accent);
  });

  it('refuses an area name that would hide a colour token, and a colour that is not #RRGGBB', () => {
    expect(() => createTheme({ areas: { ink: { shape: 'pebble', ...swatches.pea } } })).toThrow(/clashes/);
    expect(() => createTheme({ areas: { leafMark: { shape: 'pebble', ...swatches.pea } } })).toThrow(/clashes/);
    expect(() => createTheme({ areas: { a: { shape: 'pebble', light: { block: 'red', mark: '#000000' }, dark: swatches.pea.dark } } })).toThrow(/#RRGGBB/);
    expect(() => createTheme({ areas: {} })).toThrow(/at least one area/);
  });

  it('works out a soft block when an area gives none, and says which area is missing', () => {
    const theme = createTheme({ areas: { a: { shape: 'pebble', ...swatches.pea } } });
    expect(areaLook(theme, 'light', 'a', true).block).toBe(mix(swatches.pea.light.block, theme.neutrals.light.bg, 0.5));
    expect(areaLook(defaultTheme, 'light', 'lilac', true).block).toBe(swatches.lilac.light.soft);
    expect(() => areaLook(theme, 'light', 'nope' as never)).toThrow(/has no area "nope"/);
  });

  it('gives every block two visible tones: the corner shape is deeper than the block', () => {
    for (const scheme of ['light', 'dark'] as const) {
      for (const area of everySwatch.areaNames) {
        const { block, shape } = areaLook(everySwatch, scheme, area);
        expect(contrast(shape, block)).toBeGreaterThan(1.05);
      }
    }
  });
});

describe('a corner shape of the area\'s own', () => {
  const shaped = createTheme({ areas: { water: { shape: 'drop', light: { ...swatches.milk.light, shape: '#AABBCC' }, dark: swatches.milk.dark } } });

  it('is drawn as given, on the soft block too, and worked out in a scheme that gives none', () => {
    expect(areaLook(shaped, 'light', 'water').shape).toBe('#AABBCC');
    expect(areaLook(shaped, 'light', 'water', true).shape).toBe('#AABBCC');
    expect(areaLook(shaped, 'dark', 'water').shape).toBe(mix(swatches.milk.dark.block, shaped.neutrals.dark.bg, 0.4));
  });

  it('must be #RRGGBB, and is checked under text like any other', () => {
    const own = (shape: string) => createTheme({ areas: { water: { shape: 'drop', light: { ...swatches.milk.light, shape }, dark: swatches.milk.dark } } });
    expect(() => own('navy')).toThrow(/water\.light\.shape must be a "#RRGGBB"/);
    expect(checkThemeContrast(own('#1E1A2E')).length).toBeGreaterThan(0);
  });
});

describe('mix', () => {
  it('works out a step between two hex colours', () => {
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });

  it('leaves the browser to mix a CSS variable, whichever side it is on', () => {
    expect(mix('var(--block)', '#FFFFFF', 0.25)).toBe('var(--charlie-mix, color-mix(in srgb, #FFFFFF 25%, var(--block)))');
    expect(mix('#FFFFFF', 'var(--bg)', 0.55)).toContain('color-mix(in srgb, var(--bg) 55%, #FFFFFF)');
  });
});

describe('ThemeProvider', () => {
  const garden = createTheme({ name: 'Garden', areas: { water: { shape: 'drop', ...swatches.sky } } });

  it('gives components the app\'s areas and colours', async () => {
    await render(<ThemeProvider theme={garden}><MarkBadge area={'water' as never} /></ThemeProvider>);
    expect(styleOf(screen.getByTestId('badge-water'))).toMatchObject({ backgroundColor: swatches.sky.light.block });
  });

  it('follows the phone\'s scheme, and can force one', async () => {
    const scheme = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    await render(<><Text>Phone</Text><ThemeProvider theme={garden} scheme="light"><Text>Forced</Text></ThemeProvider></>);
    scheme.mockRestore();
    expect(styleOf(screen.getByText('Phone'))).toMatchObject({ color: defaultTheme.palettes.dark.ink });
    expect(styleOf(screen.getByText('Forced'))).toMatchObject({ color: garden.palettes.light.ink });
  });

  it('inside another keeps the outer scheme, unless it is given its own', async () => {
    await render(
      <ThemeProvider theme={defaultTheme} scheme="dark">
        <ThemeProvider theme={garden}><Text>Inner</Text></ThemeProvider>
        <ThemeProvider theme={garden} scheme="light"><Text>Forced</Text></ThemeProvider>
        <ThemeProvider theme={garden} scheme="system"><Text>Phone</Text></ThemeProvider>
      </ThemeProvider>,
    );
    expect(styleOf(screen.getByText('Inner'))).toMatchObject({ color: garden.palettes.dark.ink });
    expect(styleOf(screen.getByText('Forced'))).toMatchObject({ color: garden.palettes.light.ink });
    expect(styleOf(screen.getByText('Phone'))).toMatchObject({ color: garden.palettes.light.ink });
  });

  it('warns once in development about a theme that fails contrast', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const weak = createTheme({ name: 'Weak', areas: { haze: { shape: 'pebble', light: { block: '#6E6A80', mark: '#76728A' }, dark: swatches.milk.dark } } });
    await render(<ThemeProvider theme={weak}><Text>a</Text></ThemeProvider>);
    await render(<ThemeProvider theme={weak}><Text>b</Text></ThemeProvider>);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/"Weak" has \d+ colour pairs below WCAG AA/);
    warn.mockRestore();
  });

  it('uses the brand\'s own fonts', async () => {
    const serif = createTheme({ areas: { a: { shape: 'pebble', ...swatches.pea } }, brand: { fonts: { display: { '700': 'Lora_700Bold' }, text: { '400': 'Lora_400Regular', '700': 'Lora_700Bold' } } } });
    await render(<ThemeProvider theme={serif}><Text>Body</Text><Text variant="title">Title</Text><Text weight="500">Medium</Text></ThemeProvider>);
    expect(styleOf(screen.getByText('Body'))).toMatchObject({ fontFamily: 'Lora_400Regular' });
    // The face has no 800, so a title falls back to its nearest weight.
    expect(styleOf(screen.getByText('Title'))).toMatchObject({ fontFamily: 'Lora_700Bold' });
    expect(styleOf(screen.getByText('Medium'))).toMatchObject({ fontFamily: 'Lora_400Regular' });
  });
});

describe('scales', () => {
  it('spacing grows in order', () => {
    const values = Object.values(space);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });
  it('every text style has a line height at least as tall as its size', () => {
    for (const v of TYPE_VARIANTS) expect(textStyle(v).lineHeight).toBeGreaterThanOrEqual(textStyle(v).fontSize);
  });
  it('body text is at least 17pt and the touch target at least 48', () => {
    expect(textStyle('body').fontSize).toBeGreaterThanOrEqual(17);
    expect(touch).toBeGreaterThanOrEqual(48);
  });
  it('a weight is a typeface file, never a font weight, so Android does not thicken a bold face', () => {
    expect(textStyle('body').fontFamily).toBe('Figtree_400Regular');
    expect(textStyle('body', '700').fontFamily).toBe('Figtree_700Bold');
    expect(textStyle('title').fontFamily).toBe('BricolageGrotesque_800ExtraBold');
    for (const v of TYPE_VARIANTS) expect(textStyle(v).fontWeight).toBeUndefined();
  });
  it('a weight the display face lacks keeps the variant\'s own', () => {
    expect(textStyle('heading', '400').fontFamily).toBe('BricolageGrotesque_700Bold');
  });
  it('figures that change keep fixed-width digits', () => {
    for (const v of ['number', 'timer', 'display'] as const) expect(textStyle(v).fontVariant).toEqual(['tabular-nums']);
  });
});

describe('a control raised off a block or a panel', () => {
  const dark = defaultTheme.neutrals.dark;
  const fillOf = (name: string) => (styleOf(screen.getByRole('button', { name })) as { backgroundColor: string }).backgroundColor;
  const controls = (
    <>
      <Block area={'sky' as never}><IconButton icon="close" label="Close" onPress={() => {}} /><Button kind="secondary" label="Add" onPress={() => {}} /></Block>
      <Notice message="Not uploaded" action={{ label: 'Try again', onPress: () => {} }} onDismiss={() => {}} dismissLabel="Hide" />
      <Stepper label="Water" value="120" onMinus={() => {}} onPlus={() => {}} />
    </>
  );

  it('is the surface colour in light mode and a veil of ink in dark, where the surface would look like a hole', async () => {
    await render(<ThemeProvider theme={everySwatch} scheme="light">{controls}</ThemeProvider>);
    for (const name of ['Close', 'Add', 'Try again', 'Hide', 'Water, less']) expect(fillOf(name)).toBe(defaultTheme.neutrals.light.surface);
    await render(<ThemeProvider theme={everySwatch} scheme="dark">{controls}</ThemeProvider>);
    for (const name of ['Close', 'Add', 'Try again', 'Hide', 'Water, less']) expect(fillOf(name)).toBe(`${dark.ink}29`);
  });

  it('keeps ink at 4.5:1 on the veil, over every swatch in dark mode', () => {
    const grounds = everySwatch.areaNames.flatMap((area) => { const look = areaLook(everySwatch, 'dark', area); return [look.block, look.wash, look.shape]; });
    for (const ground of [...grounds, dark.fill]) expect(contrast(dark.ink, mix(ground, dark.ink, 0x29 / 255))).toBeGreaterThanOrEqual(4.5);
  });
});
