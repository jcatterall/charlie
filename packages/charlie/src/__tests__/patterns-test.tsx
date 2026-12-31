import { fireEvent, render, screen, within } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { ChoiceList, Fact, FactRow, IconLine, MenuTile, MoreButton, StepList, Tile } from '../components/patterns';
import { Mark } from '../components/Mark';
import { createTheme, defaultTheme, rowHeight, swatches, ThemeProvider } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

const color = defaultTheme.palettes.light;

/** The phone's text size. React Native's test setup starts it at 2, past where a card's line wraps. */
function textScale(fontScale: number) {
  const window = ReactNative.Dimensions.get('window');
  ReactNative.Dimensions.set({ window: { ...window, fontScale }, screen: { ...window, fontScale } });
}

describe('IconLine', () => {
  it('is a quiet line, a button with an arrow only when it goes somewhere, with a 48 point tap area', async () => {
    const onPress = jest.fn();
    await render(<><IconLine icon="calendar" text="Dentist at 14:00" onPress={onPress} /><IconLine area="pea" text="Due today" /></>);
    const line = screen.getByRole('button', { name: 'Dentist at 14:00' });
    expect(tapHeight(line)).toBeGreaterThanOrEqual(TOUCH);
    expect(screen.getAllByTestId('chevron-right')).toHaveLength(1);
    expect(screen.getByTestId('mark-leaf')).toBeTruthy();
    await fireEvent.press(line);
    expect(onPress).toHaveBeenCalled();
  });
  it('that goes nowhere is one plain stop, never a button switched off', async () => {
    await render(<IconLine icon="calendar" text="Health visitor, 10:00" />);
    const line = screen.getByLabelText('Health visitor, 10:00');
    expect(line.props.accessible).toBe(true);
    expect(line.props.accessibilityState).toBeUndefined();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('StepList', () => {
  it('reads each step with its number, on circles of the area\'s block', async () => {
    await render(<StepList area="butter" steps={['Open Settings', 'Tap Export', 'Choose CSV']} />);
    expect(screen.getByLabelText('Step 2, Tap Export')).toBeTruthy();
    expect(styleOf(screen.getByText('1').parent!)).toMatchObject({ backgroundColor: color.butter });
  });
});

describe('Fact and FactRow', () => {
  it('reads a fact as one sentence', async () => {
    await render(<FactRow><Fact label="Longest" value="3h" detail="Tue" /><Fact inline label="Last" value="14:00" /></FactRow>);
    expect(screen.getByLabelText('Longest: 3h, Tue')).toBeTruthy();
    expect(screen.getByLabelText('Last: 14:00')).toBeTruthy();
  });
  it('keeps an inline fact on one right-aligned line, and lets it wrap from the left at the largest text sizes', async () => {
    textScale(1);
    await render(<Fact inline label="Last feed" value="14:00" />);
    expect(styleOf(screen.getByLabelText('Last feed: 14:00'))).toMatchObject({ justifyContent: 'flex-end', flexWrap: 'nowrap' });
    expect(screen.getByText('Last feed').props.numberOfLines).toBe(1);
    textScale(2);
    await render(<Fact inline label="Last feed" value="14:00" />);
    expect(styleOf(screen.getByLabelText('Last feed: 14:00'))).toMatchObject({ justifyContent: 'flex-start', flexWrap: 'wrap' });
    expect(screen.getByText('Last feed').props.numberOfLines).toBeUndefined();
  });
  // At 1.3 times the text size on Android, the label sat about 5 points below its figure.
  it.each([['android', undefined], ['ios', 18]] as const)('on %s an inline label has a line height of %s', async (os, lineHeight) => {
    jest.replaceProperty(ReactNative.Platform, 'OS', os);
    textScale(1);
    await render(<Fact inline label="Last feed" value="14:00" />);
    expect(styleOf(screen.getByText('Last feed')).lineHeight).toBe(lineHeight);
    jest.restoreAllMocks();
  });
});

describe('Tile', () => {
  it('reports selected only when used as a choice, and ticks the chosen one', async () => {
    await render(<><Tile title="Wet" area="milk" selected onPress={() => {}} /><Tile title="Dry" area="milk" selected={false} onPress={() => {}} /><Tile title="Log" area="milk" onPress={() => {}} /></>);
    expect(screen.getByRole('button', { name: 'Wet', selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dry', selected: false })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Log' }).props.accessibilityState?.selected).toBeUndefined();
    expect(screen.getAllByTestId('icon-tick')).toHaveLength(1);
    expect(styleOf(screen.getByRole('button', { name: 'Dry' })).backgroundColor).toBe(color.surface);
    expect(styleOf(screen.getByRole('button', { name: 'Wet' }))).toMatchObject({ backgroundColor: color.milk, borderColor: color.ink });
  });
  it('edges a choice not chosen in the outline colour, and is read with its second line', async () => {
    await render(<Tile title="Morning" subtitle="06:00" area="milk" selected={false} onPress={() => {}} />);
    expect(styleOf(screen.getByRole('button', { name: 'Morning, 06:00' }))).toMatchObject({ borderColor: color.outline, borderWidth: 2 });
  });
  it('a quiet one has nothing behind it until it is chosen', async () => {
    await render(<><Tile title="None" area="milk" quiet selected={false} height={48} onPress={() => {}} /><Tile title="Some" area="milk" quiet selected height={48} onPress={() => {}} /></>);
    expect(styleOf(screen.getByRole('button', { name: 'None' })).backgroundColor).toBe('transparent');
    expect(styleOf(screen.getByRole('button', { name: 'Some' })).backgroundColor).toBe(color.milk);
    expect(tapHeight(screen.getByRole('button', { name: 'None' }))).toBeGreaterThanOrEqual(TOUCH);
  });
  it('with a drawing, shows it over a small title, and is read by its label', async () => {
    await render(<Tile title="Small" label="Small box" art={<Mark area="milk" />} center selected={false} onPress={() => {}} />);
    const tile = screen.getByRole('button', { name: 'Small box' });
    expect(tapHeight(tile)).toBeGreaterThanOrEqual(TOUCH);
    expect(within(tile).getByTestId(/^mark-/, { includeHiddenElements: true })).toBeTruthy();
    expect(within(tile).getByText('Small')).toBeTruthy();
  });
  it('with an image, fills its top with the photo on a quiet fill, with the title under it', async () => {
    const photo = { uri: 'https://example.com/basil.jpg' };
    const onPress = jest.fn();
    await render(<Tile title="Basil" subtitle="Herb" image={photo} onPress={onPress} />);
    const tile = screen.getByRole('button', { name: 'Basil, Herb' });
    expect(tapHeight(tile)).toBeGreaterThanOrEqual(TOUCH);
    const frame = screen.getByTestId('tile-photo-frame');
    expect(styleOf(frame)).toMatchObject({ width: '100%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: color.fill });
    const image = screen.getByTestId('tile-photo', { includeHiddenElements: true });
    expect(image.props.source).toEqual(photo);
    expect(image.props.accessible).toBe(false);
    expect(image.parent).toBe(frame);
    expect(screen.getByText('Basil').parent).not.toBe(frame);
    expect(screen.getByText('Basil').parent).toBe(screen.getByText('Herb').parent);
    await fireEvent.press(tile);
    expect(onPress).toHaveBeenCalled();
  });
  it('with an image, still shows the chosen one by an ink outline and a tick, not by colour alone', async () => {
    const photo = { uri: 'https://example.com/basil.jpg' };
    await render(<><Tile title="Basil" image={photo} selected onPress={() => {}} /><Tile title="Fern" image={null} selected={false} onPress={() => {}} /></>);
    const chosen = screen.getByRole('button', { name: 'Basil', selected: true });
    const other = screen.getByRole('button', { name: 'Fern', selected: false });
    expect(styleOf(chosen)).toMatchObject({ borderWidth: 2, borderColor: color.ink });
    expect(styleOf(other)).toMatchObject({ borderWidth: 2, borderColor: color.outline });
    expect(screen.getAllByTestId('icon-tick')).toHaveLength(1);
    expect(styleOf(screen.getByTestId('tile-tick'))).toMatchObject({ backgroundColor: color.ink });
    // No photo yet: the frame keeps its space, so the two tiles are the same size.
    expect(screen.getAllByTestId('tile-photo-frame')).toHaveLength(2);
    expect(screen.getAllByTestId('tile-photo', { includeHiddenElements: true })).toHaveLength(1);
  });
  it('with an image, takes its photo\'s corner from the theme', async () => {
    const square = createTheme({ areas: { tea: { shape: 'leaf', ...swatches.sand } }, radius: { md: 10 } });
    await render(<ThemeProvider theme={square}><Tile title="Basil" image={null} onPress={() => {}} /></ThemeProvider>);
    expect(styleOf(screen.getByTestId('tile-photo-frame'))).toMatchObject({ borderRadius: 2 });
  });
});

describe('ChoiceList', () => {
  it('is a set of radio rows with the chosen one checked', async () => {
    const onChange = jest.fn();
    await render(<ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive']]} value="csv" onChange={onChange} />);
    expect(screen.getByRole('radio', { name: 'Spreadsheet', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Archive' }));
    expect(onChange).toHaveBeenCalledWith('zip');
  });
  it('rings each row, the empty ring in the outline colour, and shows a detail line only where one is given', async () => {
    await render(<ChoiceList options={[['now', 'Give now'], ['done', 'Already given', 'Done 08:53, by Sam']]} value="now" onChange={() => {}} />);
    expect(styleOf(screen.getByTestId('radio-ring-done'))).toMatchObject({ borderColor: color.outline, borderWidth: 2 });
    expect(styleOf(screen.getByTestId('radio-ring-now'))).toMatchObject({ borderColor: color.ink, borderWidth: 6 });
    expect(screen.getByText('Done 08:53, by Sam')).toHaveStyle({ color: color.muted });
    expect(screen.getAllByRole('radio').map((r) => styleOf(r).paddingVertical)).toEqual([0, 8]);
  });
  it('with a tick, draws no circle on any row and a tick at the end of the chosen one, so a done item never looks unticked', async () => {
    await render(<ChoiceList mark="tick" options={[['am', 'Morning', 'Done 08:53'], ['pm', 'Evening']]} value="am" onChange={() => {}} />);
    expect(screen.queryByTestId('radio-ring-am')).toBeNull();
    expect(screen.queryByTestId('radio-ring-pm')).toBeNull();
    expect(screen.getByTestId('choice-tick-am')).toBeTruthy();
    expect(screen.queryByTestId('choice-tick-pm')).toBeNull();
    expect(styleOf(screen.getByRole('radio', { checked: true })).backgroundColor).toBe(color.fill);
  });
});

describe('MoreButton', () => {
  it('is a dashed full-width button with a plus on a primary badge, tall enough to tap', async () => {
    const onPress = jest.fn();
    await render(<MoreButton label="Add plant" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Add plant' });
    expect(tapHeight(button)).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(button)).toMatchObject({ minHeight: rowHeight, borderStyle: 'dashed', borderWidth: 1.5, borderColor: color.outline, borderRadius: 28 });
    expect(styleOf(screen.getByTestId('more-badge'))).toMatchObject({ backgroundColor: color.primary });
    expect(screen.getByTestId('icon-plus').props.tintColor).toBe(color.onPrimary);
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalled();
  });
  it('shows three dots for a row that opens a list, and can say more aloud than it shows', async () => {
    await render(<MoreButton label="View more" icon="more" accessibilityLabel="View more notes" onPress={() => {}} />);
    expect(screen.getByRole('button', { name: 'View more notes' })).toBeTruthy();
    expect(screen.getByTestId('icon-more')).toBeTruthy();
    expect(screen.queryByTestId('icon-plus')).toBeNull();
  });
  it('takes its corner from the theme', async () => {
    const square = createTheme({ areas: { tea: { shape: 'leaf', ...swatches.sand } }, radius: { lg: 10 } });
    await render(<ThemeProvider theme={square}><MoreButton label="Add note" onPress={() => {}} /></ThemeProvider>);
    expect(styleOf(screen.getByRole('button', { name: 'Add note' }))).toMatchObject({ borderRadius: 10 });
  });
});

describe('MenuTile', () => {
  it('is a button read as its title then its line, on a surface tile with an arrow', async () => {
    const onPress = jest.fn();
    await render(<MenuTile icon="settings" title="Settings" line="Units and reminders" hint="Opens settings" onPress={onPress} />);
    const tile = screen.getByRole('button', { name: 'Settings. Units and reminders' });
    expect(tile.props.accessibilityHint).toBe('Opens settings');
    expect(tapHeight(tile)).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(tile)).toMatchObject({ minHeight: 84, backgroundColor: color.surface, borderRadius: 28 });
    expect(styleOf(screen.getByTestId('menu-badge'))).toMatchObject({ width: 52, height: 52, backgroundColor: color.fill });
    expect(screen.getByTestId('icon-settings').props.tintColor).toBe(color.ink);
    expect(screen.getByTestId('chevron-right')).toBeTruthy();
    await fireEvent.press(tile);
    expect(onPress).toHaveBeenCalled();
  });
  it('with an area, puts the symbol in its mark colour on a badge of its block', async () => {
    await render(<MenuTile icon="note" title="Notes" line="3 this week" area="pea" onPress={() => {}} />);
    expect(styleOf(screen.getByTestId('menu-badge'))).toMatchObject({ backgroundColor: color.pea });
    expect(screen.getByTestId('icon-note').props.tintColor).toBe(color.peaMark);
  });
});
