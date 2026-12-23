import { fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { AreaPicker, ShapePicker } from '../components/pickers';
import { createTheme, defaultTheme, swatches, ThemeProvider } from '../theme';
import { expectOnlyFades, styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});
afterEach(() => { mockReduced = false; });

const COLOURS: ['milk' | 'pea' | 'lilac' | 'mint' | 'butter', string][] = [['milk', 'Blue'], ['pea', 'Green'], ['lilac', 'Lilac'], ['mint', 'Mint'], ['butter', 'Yellow']];
const SHAPES: ['drop' | 'leaf' | 'dot', string][] = [['drop', 'Drop'], ['leaf', 'Leaf'], ['dot', 'No picture']];

describe('AreaPicker', () => {
  it('offers each colour by name, easy to hit, five to a row on the narrowest phone', async () => {
    await render(<AreaPicker options={COLOURS} value="milk" onChange={() => {}} />);
    const all = screen.getAllByRole('radio');
    expect(all.map((s) => s.props.accessibilityLabel)).toEqual(['Blue', 'Green', 'Lilac', 'Mint', 'Yellow']);
    for (const s of all) expect(tapHeight(s)).toBeGreaterThanOrEqual(TOUCH);
    const { gap } = styleOf(all[0]!.parent!) as { gap: number };
    expect(all.reduce((sum, s) => sum + (styleOf(s) as { width: number }).width, gap * (all.length - 1))).toBeLessThanOrEqual(320 - 32);
  });

  it.each(['light', 'dark'] as const)('marks the chosen colour with a ring and a tick as well, and reports a new one, %s', async (scheme) => {
    const phone = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);
    const onChange = jest.fn();
    await render(<AreaPicker options={COLOURS} value="pea" onChange={onChange} />);
    phone.mockRestore();
    const color = defaultTheme.palettes[scheme];
    expect(screen.getByRole('radio', { checked: true }).props.accessibilityLabel).toBe('Green');
    expect(styleOf(screen.getByTestId('swatch-pea'))).toMatchObject({ backgroundColor: color.pea, borderWidth: 3, borderColor: color.ink });
    expect(styleOf(screen.getByTestId('swatch-milk'))).toMatchObject({ backgroundColor: color.milk, borderWidth: 1, borderColor: color.outline });
    expect(screen.getByTestId('icon-check').props.tintColor).toBe(color.peaMark);
    await fireEvent.press(screen.getByRole('radio', { name: 'Blue' }));
    expect(onChange).toHaveBeenCalledWith('milk');
  });

  it('only fades under a finger with Reduce Motion on', async () => {
    mockReduced = true;
    await render(<AreaPicker options={COLOURS} value="pea" onChange={() => {}} />);
    await expectOnlyFades(screen.getByRole('radio', { name: 'Blue' }), 'light');
  });
});

describe('ShapePicker', () => {
  it.each(['light', 'dark'] as const)('offers each picture by name, and draws the chosen one in its area\'s colours with an ink outline, %s', async (scheme) => {
    const phone = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);
    const onChange = jest.fn();
    await render(<ShapePicker options={SHAPES} value="leaf" area="lilac" onChange={onChange} />);
    phone.mockRestore();
    const color = defaultTheme.palettes[scheme];
    for (const s of screen.getAllByRole('radio')) expect(tapHeight(s)).toBeGreaterThanOrEqual(TOUCH);
    expect(screen.getByRole('radio', { checked: true }).props.accessibilityLabel).toBe('Leaf');
    expect(styleOf(screen.getByTestId('shape-leaf'))).toMatchObject({ backgroundColor: color.lilac, borderWidth: 2, borderColor: color.ink });
    expect(screen.getByTestId('mark-leaf').props.tintColor).toBe(color.lilacMark);
    expect(styleOf(screen.getByTestId('shape-drop'))).toMatchObject({ backgroundColor: color.surface, borderWidth: 1, borderColor: color.outline });
    expect(screen.getByTestId('mark-drop').props.tintColor).toBe(color.muted);
    await fireEvent.press(screen.getByRole('radio', { name: 'No picture' }));
    expect(onChange).toHaveBeenCalledWith('dot');
  });

  it('draws the theme\'s own shapes, with the theme\'s corner', async () => {
    const theme = createTheme({ shapes: { kettle: 7 }, areas: { tea: { shape: 'kettle', ...swatches.sand } }, radius: { sm: 6 } });
    await render(<ThemeProvider theme={theme}><ShapePicker options={[['kettle' as never, 'Kettle']]} value={'kettle' as never} area={'tea' as never} onChange={() => {}} /></ThemeProvider>);
    expect(screen.getByTestId('mark-kettle').props.source).toBe(7);
    expect(styleOf(screen.getByTestId('shape-kettle'))).toMatchObject({ borderRadius: 6 });
  });

  it('only fades under a finger with Reduce Motion on', async () => {
    mockReduced = true;
    await render(<ShapePicker options={SHAPES} value="leaf" area="lilac" onChange={() => {}} />);
    await expectOnlyFades(screen.getByRole('radio', { name: 'Drop' }), 'light');
  });
});
