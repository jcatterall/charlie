import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChoiceList, Fact, FactRow, IconLine, StepList, Tile } from '../components/patterns';
import { defaultTheme } from '../theme';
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
