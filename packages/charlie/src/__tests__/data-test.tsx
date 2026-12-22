import { fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { BarChart, RangeBar, MiniBars } from '../components/charts';
import { ChartLegend, FigureCard, Meter, SplitBar } from '../components/data';
import { defaultTheme, radius } from '../theme';
import { styleOf } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

/** Whether the phone's Reduce Motion setting is on, for the next render. */
let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});

const color = defaultTheme.palettes.light;

function largeText() {
  return jest.spyOn(ReactNative, 'useWindowDimensions').mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 2 });
}

describe('FigureCard', () => {
  it('reads the figure, which way it moved and what it is compared with as one sentence', async () => {
    await render(<FigureCard title="Waterings" value="24" unit="this week" comparison="Was 19" direction="up" facts={[{ label: 'Longest gap', value: '2 days' }]} />);
    expect(screen.getByLabelText('Waterings: 24 this week, up. Was 19, Longest gap 2 days')).toBeTruthy();
  });
  it('draws the comparison and its arrow in muted colour, never as good or bad', async () => {
    await render(<><FigureCard title="Up" value="5" comparison="Was 3" direction="up" /><FigureCard title="Down" value="2" comparison="Was 3" direction="down" /></>);
    for (const text of screen.getAllByText('Was 3')) expect(styleOf(text)).toMatchObject({ color: color.muted });
    expect(screen.getByTestId('icon-up').props.tintColor).toBe(color.muted);
    expect(screen.getByTestId('icon-down').props.tintColor).toBe(color.muted);
  });
  it('is a block of its area\'s colour with an area, and a button only when it opens something', async () => {
    const onPress = jest.fn();
    await render(<><FigureCard title="Sown" value="12" comparison={null} area="pea" /><FigureCard title="Pruned" value="3" comparison="Usually 4" area="mint" onPress={onPress} hint="Opens pruning" /></>);
    expect(screen.queryByRole('button', { name: 'Sown: 12' })).toBeNull();
    expect(styleOf(screen.getByLabelText('Sown: 12'))).toMatchObject({ backgroundColor: color.pea });
    await fireEvent.press(screen.getByRole('button', { name: 'Pruned: 3, Usually 4' }));
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByText('Usually 4').props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: color.onBlockMuted })]));
  });
  it('never cuts its text off, and stacks its facts under the figure at large text sizes', async () => {
    const big = largeText();
    await render(<FigureCard title="Waterings" value="24" comparison="Was 19" facts={[{ label: 'Longest gap', value: '2 days' }]} />);
    big.mockRestore();
    expect(styleOf(screen.getByLabelText(/^Waterings/))).toMatchObject({ flexDirection: 'column' });
    expect(screen.getByText('Was 19').props.numberOfLines).toBeUndefined();
  });
});

describe('Meter', () => {
  it('is a progress bar that says its figures in words', async () => {
    await render(<Meter label="Beds weeded" value={3} goal={5} text="3 of 5" />);
    const meter = screen.getByRole('progressbar', { name: 'Beds weeded: 3 of 5' });
    expect(meter.props.accessibilityValue).toMatchObject({ min: 0, max: 5, now: 3, text: '3 of 5' });
  });
  it('keeps one colour under, at and past the goal', async () => {
    await render(<><Meter label="Under" value={1} goal={5} text="1 of 5" /><Meter label="Over" value={9} goal={5} text="9 of 5" /></>);
    const fills = screen.getAllByTestId('meter-fill', { includeHiddenElements: true });
    expect(fills.map((f) => styleOf(f).backgroundColor)).toEqual([color.ink, color.ink]);
    expect(screen.getByRole('progressbar', { name: 'Over: 9 of 5' }).props.accessibilityValue.now).toBe(5);
  });
  it('with Reduce Motion on, is drawn at its length at once', async () => {
    mockReduced = true;
    await render(<Meter label="Beds weeded" value={3} goal={4} text="3 of 4" area="pea" />);
    mockReduced = false;
    expect(styleOf(screen.getByTestId('meter-fill', { includeHiddenElements: true }))).toMatchObject({ transform: [{ translateX: '-25%' }], backgroundColor: color.peaMark });
  });
});

describe('SplitBar and ChartLegend', () => {
  it('names every part in a row with its shape, and leaves the bar to sighted readers', async () => {
    await render(<SplitBar parts={[{ label: 'Indoor', amount: 3, detail: '3 plants', area: 'pea' }, { label: 'Outdoor', amount: 0, detail: 'None', area: 'milk' }]} />);
    expect(screen.getByLabelText('Indoor: 3 plants')).toBeTruthy();
    expect(screen.getByLabelText('Outdoor: None')).toBeTruthy();
    expect(screen.getByTestId('split-bar', { includeHiddenElements: true }).props.accessibilityElementsHidden).toBe(true);
    expect(screen.queryByTestId('split-Outdoor', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('mark-leaf')).toBeTruthy();
  });
  it('a legend shows a series by its shape and a line by its dash', async () => {
    await render(<ChartLegend items={[{ label: 'Watered', area: 'milk' }, { label: 'Average', mark: 'dash' }, { label: 'Now', mark: 'line' }]} />);
    expect(screen.getByTestId('mark-drop')).toBeTruthy();
    expect(screen.getByTestId('legend-dash-Average')).toBeTruthy();
    expect(styleOf(screen.getByTestId('legend-line-Now'))).toMatchObject({ backgroundColor: color.accent });
  });
});

describe('BarChart', () => {
  const bars = [
    { key: 'mon', label: 'Mon', detail: 'Mon 2 Nov, 3 waterings', amount: 3 },
    { key: 'tue', label: 'Tue', detail: 'Tue 3 Nov, none', amount: 0 },
    { key: 'wed', label: 'Today', detail: 'Today so far, 1 watering', amount: 1, partial: true },
  ];
  it('gives each bar a spoken sentence, and names the tapped bar above the bars', async () => {
    await render(<BarChart bars={bars} area="milk" average={2} />);
    expect(screen.queryByText('Mon 2 Nov, 3 waterings')).toBeNull();
    const bar = screen.getByRole('button', { name: 'Mon 2 Nov, 3 waterings' });
    await fireEvent.press(bar);
    expect(screen.getByText('Mon 2 Nov, 3 waterings')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mon 2 Nov, 3 waterings', selected: true })).toBeTruthy();
    await fireEvent.press(bar);
    expect(screen.queryByText('Mon 2 Nov, 3 waterings')).toBeNull();
  });
  it('draws bars in the area\'s mark colour, an empty day as a stub and an unfinished one with a dashed ink outline', async () => {
    await render(<BarChart bars={bars} area="milk" average={2} />);
    expect(styleOf(screen.getByTestId('bar-mon-fill').children[0] as never)).toMatchObject({ backgroundColor: color.milkMark });
    expect(screen.getByTestId('bar-tue-none')).toBeTruthy();
    expect(styleOf(screen.getByTestId('bar-wed-so-far'))).toMatchObject({ borderStyle: 'dashed', borderColor: color.ink, opacity: 1 });
    expect(styleOf(screen.getByTestId('chart-average'))).toMatchObject({ backgroundColor: color.surface });
    expect(screen.getByText('Avg', { includeHiddenElements: true })).toBeTruthy();
  });
  it('has round corners on a few bars and tight ones on many, whose first date starts at the chart\'s edge', async () => {
    const days = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `${i}`, label: i === 0 ? '1 Nov' : '', detail: `Day ${i + 1}`, amount: 2 }));
    await render(<BarChart bars={days(7)} area="milk" />);
    expect(styleOf(screen.getByTestId('bar-0-fill'))).toMatchObject({ borderRadius: radius.sm });
    expect(styleOf(screen.getByText('1 Nov', { includeHiddenElements: true }))).toMatchObject({ textAlign: 'center' });
    await render(<BarChart bars={days(30)} area="milk" />);
    expect(styleOf(screen.getByTestId('bar-0-fill'))).toMatchObject({ borderRadius: radius.xs });
    expect(styleOf(screen.getByText('1 Nov', { includeHiddenElements: true }))).toMatchObject({ textAlign: 'left', left: 0 });
  });
  it('stacks segments in each area\'s colour', async () => {
    await render(<BarChart area="milk" bars={[{ key: 'a', label: 'Mon', detail: 'Mon, 2 watered, 1 fed', segments: [{ amount: 2, area: 'milk' }, { amount: 1, area: 'pea' }] }]} />);
    const parts = screen.getByTestId('bar-a-fill').children as never[];
    expect(parts.map((p) => styleOf(p).backgroundColor)).toEqual([color.milkMark, color.peaMark]);
  });
});

describe('RangeBar', () => {
  it('is one picture with a sentence in its place', async () => {
    await render(<RangeBar label="Sun from 07:10 to 16:40" spans={[{ key: 'sun', start: 0.3, end: 0.7, area: 'butter' }]} ticks={[{ at: 0, label: '00' }, { at: 0.5, label: '12' }]} />);
    expect(screen.getByRole('image', { name: 'Sun from 07:10 to 16:40' })).toBeTruthy();
    expect(styleOf(screen.getByTestId('span-sun', { includeHiddenElements: true }))).toMatchObject({ left: '30%', width: '40%', backgroundColor: color.butterMark });
  });
  it('outlines an expected span rather than fading it, and steps a tick aside for the marker', async () => {
    await render(<RangeBar label="Frost likely overnight" marker={0.52} spans={[{ key: 'frost', start: 0.8, end: 1, area: 'milk', expected: true }]} ticks={[{ at: 0, label: '00' }, { at: 0.5, label: '12' }]} />);
    const span = styleOf(screen.getByTestId('span-frost', { includeHiddenElements: true }));
    expect(span).toMatchObject({ borderStyle: 'dashed', borderColor: color.milkMark });
    expect(span.backgroundColor).toBeUndefined();
    expect(span.opacity).toBeUndefined();
    expect(screen.getByTestId('range-marker', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('Now', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByText('12', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByText('00', { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('MiniBars', () => {
  it('draws a bar for each day with some and a hairline for each with none, and is read as one sentence', async () => {
    await render(<MiniBars area="milk" label="Rain by day" bars={[{ label: 'M', amount: 0 }, { label: 'T', amount: 4 }, { label: 'W', amount: 12 }]} />);
    expect(screen.getAllByTestId('mini-bar-fill')).toHaveLength(2);
    expect(screen.getAllByTestId('mini-bar-none')).toHaveLength(1);
    expect(screen.getByLabelText('Rain by day')).toBeTruthy();
  });
});
