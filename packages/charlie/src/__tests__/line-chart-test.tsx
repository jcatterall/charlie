import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { LineChart, type LinePoint } from '../components/LineChart';
import { defaultTheme } from '../theme';
import { styleOf } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const color = defaultTheme.palettes.light;
const points: LinePoint[] = [
  { key: 'a', x: 0, y: 30, detail: 'Sun 1 Nov: 30 cm' },
  { key: 'b', x: 14, y: 38, detail: 'Sun 15 Nov: 38 cm' },
];
const marks = (most: number) => [{ at: 0, label: 'Sown' }, { at: 7, label: '1w' }, { at: 14, label: '2w' }].slice(0, most);
type Props = Partial<Parameters<typeof LineChart>[0]>;
const chart = (props: Props = {}) => <LineChart area="pea" points={points} xFrom={0} xTo={14} xTicks={marks} yTicks={() => [30, 35, 40]} unit="cm" {...props} />;
const measure = (width: number, node = screen.getByTestId('line-chart')) => fireEvent(node, 'layout', { nativeEvent: { layout: { width, height: 240 } } });

const before = ReactNative.Dimensions.get('window');
const textScale = (fontScale: number) => act(() => ReactNative.Dimensions.set({ window: { ...before, fontScale }, screen: { ...before, fontScale } }));

describe('LineChart', () => {
  beforeEach(() => textScale(1));
  afterEach(() => textScale(before.fontScale));

  it('makes each point a button read as its sentence, and names a tapped one above the chart until it is tapped again', async () => {
    await render(chart());
    await measure(300);
    expect(screen.getByText('cm')).toBeTruthy();
    const point = screen.getByRole('button', { name: 'Sun 15 Nov: 38 cm', selected: false });
    expect(screen.queryByText('Sun 15 Nov: 38 cm')).toBeNull();
    await fireEvent.press(point);
    expect(screen.getByText('Sun 15 Nov: 38 cm').props.accessibilityLiveRegion).toBe('polite');
    expect(screen.getByRole('button', { name: 'Sun 15 Nov: 38 cm', selected: true })).toBeTruthy();
    // Chosen by a thicker ink ring, not by colour alone.
    expect(styleOf(screen.getByTestId('line-dot-b'))).toMatchObject({ borderWidth: 3, borderColor: color.ink });
    await fireEvent.press(point);
    expect(screen.queryByText('Sun 15 Nov: 38 cm')).toBeNull();
  });

  it('makes each point\'s whole column its touch target, meeting the next one halfway', async () => {
    await render(chart());
    await measure(300);
    expect(styleOf(screen.getByTestId('line-point-a'))).toMatchObject({ left: 0, width: 150, top: 0, bottom: 0 });
    expect(styleOf(screen.getByTestId('line-point-b'))).toMatchObject({ left: 150, width: 150 });
  });

  it('draws a line over two points so close that their edges would hide it, and every other line once, under the points', async () => {
    await render(chart({ points: [points[0]!, { key: 'b', x: 13, y: 38.1, detail: 'Sat 14 Nov: 38.1 cm' }, { key: 'c', x: 13.5, y: 38, detail: 'Sun 15 Nov: 38 cm' }] }));
    await measure(300);
    const order = screen.getByTestId('line-chart').children.map((c) => (typeof c === 'string' ? '' : String(c.props.testID ?? ''))).filter(Boolean);
    expect(order).toEqual(['line-join-b', 'line-point-a', 'line-point-b', 'line-point-c', 'line-join-c']);
    expect(screen.getByTestId('line-join-c').props.pointerEvents).toBe('none');
  });

  it.each(['light', 'dark'] as const)('takes its area\'s mark colour, %s', async (scheme) => {
    const phone = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);
    await render(chart());
    await measure(300);
    phone.mockRestore();
    const { peaMark, surface } = defaultTheme.palettes[scheme];
    expect(styleOf(screen.getByTestId('line-join-b'))).toMatchObject({ backgroundColor: peaMark });
    expect(styleOf(screen.getByTestId('line-dot-a'))).toMatchObject({ backgroundColor: peaMark, borderColor: surface });
  });

  it('asks for fewer marks when it is narrow or the text is large, and caps the scales\' words at double', async () => {
    const xTicks = jest.fn(marks), yTicks = jest.fn(() => [30, 40]);
    const { rerender } = await render(chart({ xTicks, yTicks }));
    await measure(300);
    expect(xTicks).toHaveBeenLastCalledWith(6);
    expect(yTicks).toHaveBeenLastCalledWith(7);
    await measure(120);
    expect(xTicks).toHaveBeenLastCalledWith(2);
    await textScale(3);
    await rerender(chart({ xTicks, yTicks }));
    expect(yTicks).toHaveBeenLastCalledWith(3);
    expect(screen.getByText('cm').props.maxFontSizeMultiplier).toBe(2);
  });

  it('keeps the first and last marks inside the chart', async () => {
    await render(chart());
    await measure(300);
    const label = (words: string) => styleOf(screen.getByText(words, { includeHiddenElements: true })) as { left: number; width: number };
    expect(label('Sown').left).toBeGreaterThanOrEqual(0);
    expect(label('2w').left + label('2w').width).toBeLessThanOrEqual(300);
  });

  it('two charts of different widths each keep their own', async () => {
    await render(<>{chart()}{chart({ points: [{ ...points[0]!, key: 'c' }, { ...points[1]!, key: 'd' }] })}</>);
    const [wide, narrow] = screen.getAllByTestId('line-chart');
    await measure(300, wide);
    await measure(200, narrow);
    expect(styleOf(screen.getByTestId('line-point-b'))).toMatchObject({ left: 150, width: 150 });
    expect(styleOf(screen.getByTestId('line-point-d'))).toMatchObject({ left: 100, width: 100 });
  });

  it('shows a tag and a line under it only when given them, and draws one point, or none, without a line', async () => {
    const { rerender } = await render(chart({ points: [points[0]!] }));
    await measure(300);
    expect(screen.queryByTestId('line-chart-tag')).toBeNull();
    expect(screen.queryByTestId(/^line-join/)).toBeNull();
    expect(styleOf(screen.getByTestId('line-point-a'))).toMatchObject({ left: 0, width: 300 });
    await rerender(chart({ points: [], tag: 'Estimated', xTitle: 'Weeks from sowing' }));
    expect(screen.getByText('Estimated')).toBeTruthy();
    expect(screen.getByText('Weeks from sowing')).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
