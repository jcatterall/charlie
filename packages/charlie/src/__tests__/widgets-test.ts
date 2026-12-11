import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { areaLook, createTheme, defaultTheme, lightNeutrals, swatches } from '../theme';
import { SHAPE_PATHS, shapeSvg, widgetFonts, widgetPalette, withAlpha } from '../widgets';

const bin = resolve(__dirname, '../../bin');

describe('the widget shapes', () => {
  it('are the outlines the CLI draws the PNGs from, so a widget shape is the app shape', () => {
    const script = `import { SHAPES } from ${JSON.stringify(`${bin}/shapes.mjs`)}; process.stdout.write(JSON.stringify(SHAPES));`;
    const fromCli = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' })) as Record<string, string | string[]>;
    const asLists = Object.fromEntries(Object.entries(fromCli).map(([name, d]) => [name, typeof d === 'string' ? [d] : d]));
    expect(SHAPE_PATHS).toEqual(asLists);
  });

  it('draw as one-colour SVG, with an app shape winning over a built-in one and an unknown name drawing a pebble', () => {
    expect(shapeSvg('drop', '#0E6F80')).toBe(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g fill="#0E6F80"><path d="${SHAPE_PATHS.drop[0]}"/></g></svg>`);
    expect(shapeSvg('drop', '#000000', { own: { drop: 'M0 0H48V48Z' } })).toContain('<path d="M0 0H48V48Z"/>');
    expect(shapeSvg('flower', '#000000', { own: { flower: ['M1 1Z', 'M2 2Z'] } })).toContain('<path d="M1 1Z"/><path d="M2 2Z"/>');
    expect(shapeSvg('nothing', '#000000')).toContain(SHAPE_PATHS.pebble[0]);
    expect(shapeSvg('leaf', '#000000', { turn: -8 })).toContain('transform="rotate(-8 24 24)"');
  });
});

describe('the widget entry', () => {
  it('imports nothing from React Native at run time, since a widget is drawn without it', () => {
    const source = readFileSync(resolve(__dirname, '../widgets.ts'), 'utf8');
    const runtime = source.split('\n').filter((line) => /^import (?!type)/.test(line));
    expect(runtime.join('\n')).not.toMatch(/react-native|from '\.\/components|from '\.\/theme'/);
  });
});

describe('widgetPalette', () => {
  const theme = createTheme({ areas: { water: { shape: 'drop', ...swatches.milk }, own: { shape: 'pebble', ...swatches.sand } }, brand: { light: { accent: '#B0451E' } } });

  it('gives each area the colours its Block draws with, the corner shape included', () => {
    const p = widgetPalette(theme);
    const look = areaLook(theme, 'light', 'water');
    expect(p.areas.water).toEqual({ block: look.block, mark: look.mark, corner: look.shape, shape: 'drop' });
  });

  it('carries the neutrals with the brand over them, and the dark set when asked', () => {
    expect(widgetPalette(theme).accent).toBe('#B0451E');
    expect(widgetPalette(theme).bg).toBe(lightNeutrals.bg);
    expect(widgetPalette(theme, 'dark').bg).toBe(theme.neutrals.dark.bg);
  });

  it('holds only strings, which a widget timeline can store', () => {
    const values = JSON.stringify(widgetPalette(defaultTheme));
    expect(JSON.parse(values)).toEqual(widgetPalette(defaultTheme));
  });
});

describe('widgetFonts and withAlpha', () => {
  it('names the default faces by their files', () => {
    expect(widgetFonts(defaultTheme)).toEqual({ display: 'BricolageGrotesque_700Bold', text: 'Figtree_500Medium', textBold: 'Figtree_700Bold' });
    expect(widgetFonts({ fonts: { display: 'system', text: 'system' } })).toEqual({ display: undefined, text: undefined, textBold: undefined });
  });

  it('writes an opacity as the hex alpha byte', () => {
    expect(withAlpha('#1E1A2E', 0.12)).toBe('#1E1A2E1F');
    expect(withAlpha('#1E1A2E', 2)).toBe('#1E1A2EFF');
  });
});
