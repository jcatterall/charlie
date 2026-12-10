import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { Disclosure, GroupRow, ListGroup, ListRow } from '../components/lists';
import {
  Button, Card, Chip, ChipGroup, Divider, FormError, Icon, IconButton, SearchField, Segmented, Spinner, Stack, StepButton, Stepper, StepperRow, SwitchRow, Tag, Text, TextField,
} from '../components/primitives';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

const color = defaultTheme.palettes.light;

describe('Text', () => {
  it('applies tone colour and alignment from props', async () => {
    await render(<Text tone="muted" align="center">Hello</Text>);
    expect(styleOf(screen.getByText('Hello'))).toMatchObject({ color: color.muted, textAlign: 'center' });
  });
  it('uses the dark colours when the phone is in dark mode', async () => {
    const scheme = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    await render(<Text>Hello</Text>);
    scheme.mockRestore();
    expect(styleOf(screen.getByText('Hello'))).toMatchObject({ color: defaultTheme.palettes.dark.ink });
  });
  it('never caps text scaling or cuts text off by default', async () => {
    await render(<Text>Long words wrap</Text>);
    const node = screen.getByText('Long words wrap');
    expect(node.props.numberOfLines).toBeUndefined();
    expect(node.props.maxFontSizeMultiplier).toBeUndefined();
    expect(node.props.allowFontScaling).not.toBe(false);
  });
});

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('does nothing when disabled, and says so to a screen reader', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} disabled />);
    const button = screen.getByRole('button', { name: 'Save' });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
  });
  it.each(['md', 'sm'] as const)('size %s is at least the minimum touch target', async (size) => {
    await render(<Button label="Go" size={size} onPress={() => {}} />);
    expect(tapHeight(screen.getByRole('button'))).toBeGreaterThanOrEqual(TOUCH);
  });
  it('is a pill in the kind\'s colours', async () => {
    await render(<><Button label="Main" onPress={() => {}} /><Button label="Delete" kind="destructive" onPress={() => {}} /></>);
    expect(styleOf(screen.getByRole('button', { name: 'Main' }))).toMatchObject({ backgroundColor: color.primary, borderRadius: 999 });
    expect(styleOf(screen.getByRole('button', { name: 'Delete' }))).toMatchObject({ backgroundColor: color.danger });
  });
});

describe('touch targets', () => {
  it('icon buttons, chips and step buttons are at least 48 points to tap', async () => {
    await render(<>
      <IconButton icon="close" label="Close" onPress={() => {}} />
      <Chip label="Small" onPress={() => {}} />
      <StepButton icon="plus" label="More" onPress={() => {}} />
    </>);
    for (const name of ['Close', 'Small', 'More']) expect(tapHeight(screen.getByRole('button', { name }))).toBeGreaterThanOrEqual(TOUCH);
  });
});

describe('Card', () => {
  it('centres its content when asked', async () => {
    await render(<Card center><Text>Code</Text></Card>);
    expect(styleOf(screen.getByText('Code').parent!)).toMatchObject({ alignItems: 'center' });
  });
  it('becomes a labelled button with onPress', async () => {
    const onPress = jest.fn();
    await render(<Card onPress={onPress} label="Open"><Text>x</Text></Card>);
    await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('Stack', () => {
  it('passes alignment through', async () => {
    await render(<Stack align="center"><Text>a</Text></Stack>);
    expect(styleOf(screen.getByText('a').parent!)).toMatchObject({ alignItems: 'center' });
  });
});

describe('Chip and ChipGroup', () => {
  it('marks the chosen chip as selected and fills it, with no colour-only signal', async () => {
    await render(<ChipGroup scroll><Chip label="All" selected onPress={() => {}} /><Chip label="Mine" onPress={() => {}} /></ChipGroup>);
    expect(screen.getByTestId('chip-scroll').props.horizontal).toBe(true);
    expect(screen.getByRole('button', { name: 'All', selected: true })).toBeTruthy();
    expect(styleOf(screen.getByRole('button', { name: 'All' }))).toMatchObject({ backgroundColor: color.primary, borderColor: color.primary });
    expect(styleOf(screen.getByRole('button', { name: 'Mine' }))).toMatchObject({ backgroundColor: color.surface });
  });
  it('wraps by default', async () => {
    await render(<ChipGroup><Chip label="All" onPress={() => {}} /></ChipGroup>);
    expect(screen.queryByTestId('chip-scroll')).toBeNull();
  });
});

describe('Segmented', () => {
  it('marks the selected tab, sets it bolder, and reports changes', async () => {
    const onChange = jest.fn();
    await render(<Segmented options={[['day', 'Day'], ['week', 'Week']]} value="day" onChange={onChange} />);
    expect(screen.getByRole('tab', { name: 'Day', selected: true })).toBeTruthy();
    expect(styleOf(screen.getByText('Day'))).toMatchObject({ color: color.onPrimary, fontFamily: 'Figtree_700Bold' });
    expect(styleOf(screen.getByText('Week'))).toMatchObject({ color: color.muted, fontFamily: 'Figtree_500Medium' });
    await fireEvent.press(screen.getByRole('tab', { name: 'Week' }));
    expect(onChange).toHaveBeenCalledWith('week');
  });
});

describe('Stepper and StepperRow', () => {
  it('has minus and plus buttons that say what they change', async () => {
    const onMinus = jest.fn();
    const onPlus = jest.fn();
    await render(<Stepper value="90" unit="ml" label="water" onMinus={onMinus} onPlus={onPlus} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Less water' }));
    await fireEvent.press(screen.getByRole('button', { name: 'More water' }));
    expect(onMinus).toHaveBeenCalled();
    expect(onPlus).toHaveBeenCalled();
    expect(screen.getByText('90 ml')).toBeTruthy();
  });
  it('says Less and More when it has no label', async () => {
    await render(<Stepper value="90" onMinus={() => {}} onPlus={() => {}} />);
    expect(screen.getByRole('button', { name: 'Less' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'More' })).toBeTruthy();
  });
  it('a row reads its value and has labelled buttons big enough to tap', async () => {
    await render(<StepperRow label="Left" value="10" unit="min" onMinus={() => {}} onPlus={() => {}} />);
    expect(screen.getByLabelText('Left 10 min')).toBeTruthy();
    expect(tapHeight(screen.getByRole('button', { name: 'More left' }))).toBeGreaterThanOrEqual(TOUCH);
  });
});

describe('TextField', () => {
  it('shows a required field\'s label above the box, with no placeholder, and keeps the unit beside the value', async () => {
    await render(<TextField title="Weight" unit="kg" value="" onChange={() => {}} />);
    expect(screen.getByText('Weight')).toBeTruthy();
    expect(screen.getByText('kg')).toBeTruthy();
    expect(screen.getByLabelText('Weight').props.placeholder).toBeUndefined();
  });
  it('names an optional field inside its box, with no label above and no Optional tag', async () => {
    await render(<TextField title="Length" unit="cm" optional value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Length').props.placeholder).toBe('Length');
    expect(screen.queryByText('Length')).toBeNull();
    expect(screen.queryByText('Optional')).toBeNull();
  });
  it('offers the right keyboard and lets the phone fill in codes and passwords', async () => {
    await render(<>
      <TextField title="Email" kind="email" value="" onChange={() => {}} />
      <TextField title="Code" kind="code" value="" onChange={() => {}} />
      <TextField title="Password" kind="password" value="" onChange={() => {}} />
    </>);
    expect(screen.getByLabelText('Email').props).toMatchObject({ keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false });
    expect(screen.getByLabelText('Code').props).toMatchObject({ keyboardType: 'number-pad', autoComplete: 'one-time-code', textContentType: 'oneTimeCode' });
    expect(screen.getByLabelText('Password').props).toMatchObject({ secureTextEntry: true, textContentType: 'password' });
  });
  it('reports typing', async () => {
    const onChange = jest.fn();
    await render(<TextField value="" onChange={onChange} placeholder="Note" multiline />);
    await fireEvent.changeText(screen.getByLabelText('Note'), 'Hello');
    expect(onChange).toHaveBeenCalledWith('Hello');
  });
});

describe('FormError', () => {
  it('says what is missing as an alert, and shows nothing without a message', async () => {
    await render(<><FormError message="Enter a name" /><FormError message={null} /></>);
    expect(screen.getByRole('alert').props.children).toBe('Enter a name');
    expect(screen.getAllByRole('alert')).toHaveLength(1);
  });
});

describe('SwitchRow', () => {
  it('is one switch with its label and state, toggled from anywhere on the row', async () => {
    const onChange = jest.fn();
    await render(<SwitchRow label="Reminders" detail="At 08:00" value={false} onChange={onChange} />);
    const row = screen.getByRole('switch', { name: 'Reminders' });
    expect(row.props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent.press(row);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(tapHeight(row)).toBeGreaterThanOrEqual(TOUCH);
  });
  it('keeps its thumb the surface colour when on, on the web too', async () => {
    jest.replaceProperty(ReactNative.Platform, 'OS', 'web');
    const seen = jest.fn(() => null);
    jest.spyOn(require('react-native'), 'Switch', 'get').mockReturnValue(seen as never);
    await render(<SwitchRow label="Reminders" value onChange={() => {}} />);
    expect(seen).toHaveBeenCalledWith(expect.objectContaining({ thumbColor: color.surface, activeThumbColor: color.surface }), undefined);
    jest.restoreAllMocks();
  });
});

describe('Tag, Divider and Spinner', () => {
  it('a tag is words on a pill, in an area\'s colour when given one', async () => {
    await render(<><Tag label="New" /><Tag label="Due" area="pea" /></>);
    expect(styleOf(screen.getByText('New').parent!)).toMatchObject({ backgroundColor: color.fill });
    expect(styleOf(screen.getByText('Due').parent!)).toMatchObject({ backgroundColor: color.pea });
  });
  it('a divider can carry a word, and a spinner has a spoken label', async () => {
    await render(<><Divider label="or" /><Divider /><Spinner label="Saving" /></>);
    expect(screen.getByText('or')).toBeTruthy();
    expect(screen.getByTestId('divider')).toBeTruthy();
    expect(screen.getByLabelText('Saving')).toBeTruthy();
  });
});

describe('ListGroup, GroupRow and ListRow', () => {
  it('lists rows on one card, with an area\'s badge, and a row with a handler opens on press', async () => {
    const onPress = jest.fn();
    await render(<ListGroup>
      <GroupRow title="Watering" subtitle="Every 3 days" tint="#3FA58A" label="Edit watering" onPress={onPress} />
      <GroupRow title="Milk" area="milk" />
    </ListGroup>);
    expect(screen.getByText('Every 3 days')).toBeTruthy();
    expect(screen.getByTestId('badge-milk')).toBeTruthy();
    expect(screen.getByTestId('mark-drop')).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Edit watering' }));
    expect(onPress).toHaveBeenCalled();
  });
  it('removes when a swiped row is let go, and names the action on the strip behind it', async () => {
    const onRemove = jest.fn();
    await render(<GroupRow title="Pruning" label="Edit pruning" onPress={() => {}} onRemove={onRemove} />);
    expect(screen.getByText('Remove', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByText('Remove')).toBeNull();
    await act(async () => { screen.getByTestId('swipe-to-remove').props.onSwipeableOpen(); });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
  it('slides the row back when removing fails', async () => {
    const { close } = jest.requireMock('react-native-gesture-handler/ReanimatedSwipeable');
    close.mockClear();
    await render(<GroupRow title="Pruning" onRemove={() => Promise.reject(new Error('no'))} />);
    await act(async () => { screen.getByTestId('swipe-to-remove').props.onSwipeableOpen(); });
    expect(close).toHaveBeenCalledTimes(1);
  });
  it('gives a screen reader Remove as an action on the row', async () => {
    const onRemove = jest.fn();
    await render(<GroupRow title="Pruning" label="Edit pruning" onPress={() => {}} onRemove={onRemove} />);
    const row = screen.getByRole('button', { name: 'Edit pruning' });
    expect(row.props.accessibilityActions).toEqual([{ name: 'remove', label: 'Remove' }]);
    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'remove' } });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
  it('a list row is only a button when it does something, and puts its detail under the label', async () => {
    await render(<><ListRow label="Started" value="2 Nov" detail="Mon, 08:00" /><ListRow label="Today" value="3" onPress={() => {}} /></>);
    expect(screen.queryAllByRole('button')).toHaveLength(1);
    expect(screen.getByText('Mon, 08:00')).toBeTruthy();
  });
});

describe('Icon with an unknown name', () => {
  it('draws nothing and warns, rather than crashing the screen', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await render(<Icon name={'sync' as never} />);
    expect(screen.queryByTestId('icon-sync')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no icon "sync"'));
    warn.mockRestore();
  });
});

describe('SearchField', () => {
  it('is labelled by what it searches, and offers a 48 point clear button only once there is text', async () => {
    const onChange = jest.fn();
    const { rerender } = await render(<SearchField label="Search plants" value="" onChange={onChange} />);
    expect(screen.getByLabelText('Search plants').props.placeholder).toBe('Search plants');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Search plants'), 'bas');
    expect(onChange).toHaveBeenCalledWith('bas');
    await rerender(<SearchField label="Search plants" value="bas" onChange={onChange} />);
    const clear = screen.getByRole('button', { name: 'Clear search' });
    expect(tapHeight(clear)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(clear);
    expect(onChange).toHaveBeenLastCalledWith('');
  });
});

describe('Disclosure', () => {
  it('opens its detail in place and says whether it is expanded', async () => {
    const onChange = jest.fn();
    await render(<Disclosure title="How this is counted" detail="Whole days only" onChange={onChange}><Text>Today is left out.</Text></Disclosure>);
    const row = screen.getByRole('button', { name: 'How this is counted', expanded: false });
    expect(tapHeight(row)).toBeGreaterThanOrEqual(TOUCH);
    expect(screen.queryByText('Today is left out.')).toBeNull();
    expect(screen.getByTestId('chevron-down')).toBeTruthy();
    await fireEvent.press(row);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'How this is counted', expanded: true })).toBeTruthy();
    expect(screen.getByText('Today is left out.')).toBeTruthy();
    expect(screen.getByTestId('chevron-up')).toBeTruthy();
  });
  it('follows `open` when the screen holds its state', async () => {
    await render(<Disclosure title="More" open><Text>Shown</Text></Disclosure>);
    expect(screen.getByText('Shown')).toBeTruthy();
  });
});
