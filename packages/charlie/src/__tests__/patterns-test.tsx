import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChoiceList, Fact, FactRow, IconLine, MenuTile, MoreButton, StepList, Tile } from '../components/patterns';
import { createTheme, defaultTheme, rowHeight, swatches, ThemeProvider } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

const color = defaultTheme.palettes.light;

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
});

describe('Tile', () => {
  it('reports selected only when used as a choice, and ticks the chosen one', async () => {
    await render(<><Tile title="Wet" area="milk" selected onPress={() => {}} /><Tile title="Dry" area="milk" selected={false} onPress={() => {}} /><Tile title="Log" area="milk" onPress={() => {}} /></>);
    expect(screen.getByRole('button', { name: 'Wet', selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dry', selected: false })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Log' }).props.accessibilityState?.selected).toBeUndefined();
    expect(screen.getAllByTestId('icon-check')).toHaveLength(1);
    expect(styleOf(screen.getByRole('button', { name: 'Dry' })).backgroundColor).toBe(color.surface);
    expect(styleOf(screen.getByRole('button', { name: 'Wet' }))).toMatchObject({ backgroundColor: color.milk, borderColor: color.ink });
  });
  it('with an image, fills its top with the photo on a quiet fill, with the title under it', async () => {
    const photo = { uri: 'https://example.com/basil.jpg' };
    const onPress = jest.fn();
    await render(<Tile title="Basil" subtitle="Herb" image={photo} onPress={onPress} />);
    const tile = screen.getByRole('button', { name: 'Basil' });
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
    expect(styleOf(other)).toMatchObject({ borderWidth: 2, borderColor: color.line });
    expect(screen.getAllByTestId('icon-check')).toHaveLength(1);
    expect(styleOf(screen.getByTestId('tile-tick'))).toMatchObject({ backgroundColor: color.surface });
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
});

describe('MoreButton', () => {
  it('is a dashed full-width button with a plus on a primary badge, tall enough to tap', async () => {
    const onPress = jest.fn();
    await render(<MoreButton label="Add plant" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Add plant' });
    expect(tapHeight(button)).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(button)).toMatchObject({ minHeight: rowHeight, borderStyle: 'dashed', borderWidth: 1.5, borderColor: color.line, borderRadius: 28 });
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
