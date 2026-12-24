import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { DayPicker, MonthGrid, type MonthDay } from '../components/days';
import { defaultTheme, SheetArea } from '../theme';
import { expectOnlyFades, styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});

const { light, dark } = defaultTheme.palettes;
const before = ReactNative.Dimensions.get('window');
const textScale = (fontScale: number) => act(() => ReactNative.Dimensions.set({ window: { ...before, fontScale }, screen: { ...before, fontScale } }));
beforeEach(() => textScale(1));
afterEach(async () => { mockReduced = false; await textScale(before.fontScale); });

const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** November 2026 in whole weeks: Monday 26 October to Sunday 6 December. */
const NOVEMBER: MonthDay[] = Array.from({ length: 42 }, (_, i) => {
  const [day, month] = i < 6 ? [26 + i, 'October'] : i < 36 ? [i - 5, 'November'] : [i - 35, 'December'];
  const today = i === 15, marked = i === 17;
  return { key: `${month}-${day}`, day: String(day), label: `${NAMES[i % 7]} ${day} ${month}${today ? ', today' : ''}${marked ? ', 2 due' : ''}`, today, marked, outside: month !== 'November' };
});

describe('MonthGrid', () => {
  const grid = (props: Partial<Parameters<typeof MonthGrid>[0]> = {}) => (
    <MonthGrid title="November 2026" weekdays={['M', 'T', 'W', 'T', 'F', 'S', 'S']} days={NOVEMBER} value="November-12" onChange={() => {}} onPrevious={() => {}} onNext={() => {}} {...props} />
  );

  it('names the month, says each day in words and which is chosen, and reports taps', async () => {
    const onChange = jest.fn(), onNext = jest.fn();
    await render(grid({ onChange, onNext }));
    expect(screen.getByRole('header', { name: 'November 2026' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tuesday 10 November, today', selected: false })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Thursday 12 November, 2 due', selected: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Friday 13 November' }));
    expect(onChange).toHaveBeenCalledWith('November-13');
    await fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
    expect(onNext).toHaveBeenCalled();
  });

  it('draws a day that cannot be chosen fainter, says so, and takes no tap on it', async () => {
    const onChange = jest.fn();
    await render(grid({ onChange, days: NOVEMBER.map((d) => ({ ...d, disabled: d.key === 'November-13' })) }));
    const day = screen.getByRole('button', { name: 'Friday 13 November', disabled: true });
    await fireEvent.press(day);
    expect(onChange).not.toHaveBeenCalled();
    expect(styleOf(screen.getByText('13')).color).toBe(light.placeholder);
    expect(screen.getByRole('button', { name: 'Saturday 14 November', disabled: false })).toBeTruthy();
  });

  it('is seven columns, every day and arrow at least 48 points to tap', async () => {
    await render(grid());
    expect(screen.getAllByRole('button')).toHaveLength(42 + 2);
    expect(screen.getByLabelText('Monday 26 October').parent!.children).toHaveLength(7);
    for (const b of screen.getAllByRole('button').slice(2)) expect(tapHeight(b)).toBeGreaterThanOrEqual(TOUCH);
    expect(screen.queryByText('W')).toBeNull();
    expect(screen.getByText('W', { includeHiddenElements: true })).toBeTruthy();
  });

  it('hides an arrow with nowhere to go, and takes other words for them', async () => {
    await render(grid({ onNext: undefined, previousLabel: 'Earlier' }));
    expect(screen.getByRole('button', { name: 'Earlier' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Next month' })).toBeNull();
  });

  it.each([['light', light], ['dark', dark]] as const)('fills the chosen day, puts today in the accent colour and dots a marked day, %s', async (scheme, color) => {
    const phone = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);
    const { rerender } = await render(grid());
    expect(styleOf(screen.getByTestId('date-November-12'))).toMatchObject({ backgroundColor: color.ink });
    expect(styleOf(screen.getByText('12'))).toMatchObject({ color: color.onPrimary });
    expect(styleOf(screen.getByTestId('date-November-10'))).toMatchObject({ backgroundColor: 'transparent' });
    expect(styleOf(screen.getByText('10'))).toMatchObject({ color: color.accent });
    expect(styleOf(screen.getByText('31'))).toMatchObject({ color: color.placeholder });
    expect(screen.getAllByTestId(/^date-.*-dot$/)).toHaveLength(1);
    await rerender(grid({ value: 'November-10' }));
    phone.mockRestore();
    expect(styleOf(screen.getByTestId('date-November-10'))).toMatchObject({ backgroundColor: color.accent });
  });

  it('grows a date\'s circle as far as a seventh of a card allows, with the date held to the same limit', async () => {
    const { rerender } = await render(grid());
    expect(styleOf(screen.getByTestId('date-November-12'))).toMatchObject({ width: 34, height: 34 });
    await textScale(2);
    await rerender(grid());
    expect(styleOf(screen.getByTestId('date-November-12'))).toMatchObject({ width: 46, height: 46 });
    expect(screen.getByText('12').props.maxFontSizeMultiplier).toBe(1.35);
    expect(tapHeight(screen.getByLabelText('Friday 13 November'))).toBeGreaterThanOrEqual(46 + 12);
  });

  it('only fades under a finger with Reduce Motion on', async () => {
    mockReduced = true;
    await render(grid());
    await expectOnlyFades(screen.getByLabelText('Friday 13 November'), 'strong');
  });
});

const WEEK: [number, string, string][] = NAMES.map((name, i) => [(i + 1) % 7, name[0]!, name]);

describe('DayPicker', () => {
  const day = (name: string) => screen.getByRole('checkbox', { name });
  const layout = (width: number) => fireEvent(screen.getByTestId('day-picker'), 'layout', { nativeEvent: { layout: { width } } });

  it('turns days on and off, gives them in the order shown, and always keeps one', async () => {
    const onChange = jest.fn();
    const { rerender } = await render(<DayPicker days={WEEK} value={[3, 1]} onChange={onChange} />);
    expect(screen.getByRole('checkbox', { name: 'Monday', checked: true })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Sunday', checked: false })).toBeTruthy();
    await fireEvent.press(day('Sunday'));
    expect(onChange).toHaveBeenLastCalledWith([1, 3, 0]);
    await fireEvent.press(day('Monday'));
    expect(onChange).toHaveBeenLastCalledWith([3]);
    onChange.mockClear();
    await rerender(<DayPicker days={WEEK} value={[3]} onChange={onChange} />);
    await fireEvent.press(day('Wednesday'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('takes the one chosen look: the main colour on a page, and on a sheet its area\'s colour with an ink outline', async () => {
    const { unmount } = await render(<DayPicker days={WEEK} value={[1]} onChange={() => {}} />);
    expect(styleOf(day('Monday'))).toMatchObject({ backgroundColor: light.primary, borderColor: light.primary });
    expect(styleOf(day('Friday'))).toMatchObject({ backgroundColor: light.surface, borderColor: light.outline });
    await unmount();
    const phone = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    await render(<SheetArea value="mint"><DayPicker days={WEEK} value={[1]} onChange={() => {}} /></SheetArea>);
    phone.mockRestore();
    expect(styleOf(day('Monday'))).toMatchObject({ backgroundColor: dark.mint, borderColor: dark.ink, borderWidth: 1.5 });
  });

  it('spreads across a page, doubles at twice the text size, and wraps when seven no longer fit', async () => {
    const { rerender } = await render(<DayPicker days={WEEK} value={[1]} onChange={() => {}} />);
    await layout(361);
    expect(styleOf(day('Monday'))).toMatchObject({ width: 42, height: 42, borderRadius: 21 });
    for (const d of screen.getAllByRole('checkbox')) expect(tapHeight(d)).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(screen.getByTestId('day-picker'))).toMatchObject({ justifyContent: 'space-between' });
    await textScale(2);
    await rerender(<DayPicker days={WEEK} value={[1, 2]} onChange={() => {}} />);
    expect(styleOf(day('Monday'))).toMatchObject({ width: 84, height: 84, borderRadius: 42 });
    expect(screen.getByText('M').props.maxFontSizeMultiplier).toBe(2);
    expect(styleOf(screen.getByTestId('day-picker'))).toMatchObject({ flexWrap: 'wrap', justifyContent: 'flex-start', gap: 8 });
  });

  // The width of the row and the text size, and the circle that comes of them.
  it.each([[328, 1.3, 55], [288, 1.3, 55], [328, 2, 75]])('stands in rows of four and three, never leaving one day alone: %i wide at %f times the text size', async (width, scale, size) => {
    await textScale(scale);
    await render(<DayPicker days={WEEK} value={[1]} onChange={() => {}} />);
    await layout(width);
    expect(styleOf(day('Monday'))).toMatchObject({ width: size, height: size });
    const { paddingRight, gap } = styleOf(screen.getByTestId('day-picker')) as { paddingRight: number; gap: number };
    const room = width - paddingRight;
    expect(room).toBeGreaterThanOrEqual(4 * size + 3 * gap);
    expect(room).toBeLessThan(5 * size + 4 * gap);
  });

  it('only fades under a finger with Reduce Motion on', async () => {
    mockReduced = true;
    await render(<DayPicker days={WEEK} value={[1]} onChange={() => {}} />);
    await expectOnlyFades(day('Friday'), 'light');
  });
});
