import { fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { ChoiceList, Fact, FactRow, IconLine, StepList, Tile } from '../components/patterns';
import { defaultTheme } from '../theme';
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
  it('edges a choice not chosen in the outline colour, and is read with its second line', async () => {
    await render(<Tile title="Morning" subtitle="06:00" area="milk" selected={false} onPress={() => {}} />);
    expect(styleOf(screen.getByRole('button', { name: 'Morning, 06:00' }))).toMatchObject({ borderColor: color.outline, borderWidth: 2 });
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
