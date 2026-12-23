import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { DayTable, type DayTableColumn } from '../components/DayTable';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const color = defaultTheme.palettes.light;
const columns: DayTableColumn[] = [{ key: 'water', label: 'Water', area: 'milk' }, { key: 'sun', label: 'Sun', area: 'butter', wide: true }];
const wednesday = { key: '9', label: 'Wed 9', cells: [{ text: '3' }, { text: '13h 37m' }], spoken: 'Wednesday 9 December: 3 waterings, 13 hours 37 minutes of sun' };

const before = ReactNative.Dimensions.get('window');
const textScale = (fontScale: number) => act(() => ReactNative.Dimensions.set({ window: { ...before, fontScale }, screen: { ...before, fontScale } }));

describe('DayTable', () => {
  beforeEach(() => textScale(1));
  afterEach(() => textScale(before.fontScale));

  it('reads each row aloud as its sentence, and the headings not at all', async () => {
    await render(<DayTable columns={columns} rows={[wednesday]} />);
    expect(screen.getByLabelText(wednesday.spoken).props.accessible).toBe(true);
    expect(screen.queryByText('Water')).toBeNull();
    expect(screen.getByText('Water', { includeHiddenElements: true })).toBeTruthy();
  });

  it('is a button with an arrow only for a row that opens something, tall enough to tap', async () => {
    const onPress = jest.fn();
    await render(<DayTable columns={columns} rows={[{ ...wednesday, onPress }, { ...wednesday, key: '8', spoken: 'Tuesday 8 December: nothing to open' }]} />);
    const row = screen.getByRole('button');
    expect(row.props.accessibilityLabel).toBe(wednesday.spoken);
    expect(tapHeight(row)).toBeGreaterThanOrEqual(TOUCH);
    expect(screen.getAllByTestId('chevron-right')).toHaveLength(1);
    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('lines the figures up in columns of one width, and shrinks a long one rather than cutting it off', async () => {
    await render(<DayTable columns={columns} rows={[wednesday, { ...wednesday, key: '8', cells: [{ text: '0', muted: true }, { text: '2h' }] }]} />);
    for (const [key, width] of [['water', 42], ['sun', 82]] as const) {
      for (const row of ['9', '8']) expect(styleOf(screen.getByTestId(`cell-${row}-${key}`))).toMatchObject({ width, textAlign: 'right', fontVariant: ['tabular-nums'] });
    }
    expect(screen.getByTestId('cell-9-sun').props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
    expect(styleOf(screen.getByTestId('cell-8-water'))).toMatchObject({ color: color.muted });
  });

  it('widens its columns with the text and lets them drop under the day', async () => {
    await textScale(2);
    await render(<DayTable columns={columns} rows={[wednesday]} />);
    expect(styleOf(screen.getByTestId('cell-9-sun'))).toMatchObject({ width: 164 });
    expect(styleOf(screen.getByLabelText(wednesday.spoken))).toMatchObject({ flexWrap: 'wrap' });
    expect(styleOf(screen.getByLabelText(wednesday.spoken)).height).toBeUndefined();
  });

  it('marks a day unlike the rest under its name, and says in words when it has no figures', async () => {
    await render(<DayTable columns={columns} rows={[
      { ...wednesday, label: 'Today', note: 'so far', spoken: 'Today so far: 3 waterings' }, wednesday,
      { key: '7', label: 'Mon 7', cells: [], none: 'Nothing noted', spoken: 'Monday 7 December: nothing noted' },
    ].map((r, i) => ({ ...r, key: String(i) }))} />);
    expect(screen.getAllByText('so far')).toHaveLength(1);
    expect(screen.getByText('Nothing noted')).toBeTruthy();
    expect(screen.queryByTestId('cell-2-water')).toBeNull();
  });

  it.each(['light', 'dark'] as const)('takes its colours from the scheme, %s', async (scheme) => {
    const phone = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(scheme);
    await render(<DayTable columns={columns} rows={[wednesday]} />);
    phone.mockRestore();
    const palette = defaultTheme.palettes[scheme];
    expect(styleOf(screen.getByTestId('cell-9-water'))).toMatchObject({ color: palette.ink });
    expect(screen.getByTestId('mark-drop', { includeHiddenElements: true }).props.tintColor).toBe(palette.milkMark);
  });
});
