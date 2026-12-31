import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { createRef, useState } from 'react';
import * as ReactNative from 'react-native';
import { Pressable, StyleSheet } from 'react-native';

import { Disclosure, GroupRow, ListGroup, ListRow } from '../components/lists';
import {
  Button, Card, Chevron, Chip, ChipGroup, Divider, FormError, Icon, IconButton, SearchField, Segmented, Spinner, Stack, StepButton, Stepper, StepperRow, SwitchRow, switchLook, Tag, Text, TextField,
  useOneLine, useStacked,
} from '../components/primitives';
import { contrast, SheetArea, defaultTheme } from '../theme';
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
  it('never breaks a length of time between its parts, wherever the words around it wrap', async () => {
    await render(<><Text testID="whole">Night 10h 34m, 4 naps, 4h 3m</Text><Text testID="parts">Slept {'14h 37m'} in all</Text><Text testID="runs">{[{ text: 'Nap 1h 5m' }]}</Text></>);
    const drawn = (id: string) => [screen.getByTestId(id).props.children].flat().join('');
    expect(drawn('whole')).toBe('Night 10h\u00a034m, 4 naps, 4h\u00a03m');
    expect(drawn('parts')).toBe('Slept 14h\u00a037m in all');
    expect(drawn('runs')).toBe('Nap 1h\u00a05m');
  });
});

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('can be its icon alone, still named by its label and big enough to tap', async () => {
    await render(<Button label="Done" icon="tick" iconOnly onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Done' });
    expect(within(button).getByTestId('icon-tick', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByText('Done')).toBeNull();
    expect(tapHeight(button)).toBeGreaterThanOrEqual(TOUCH);
  });
  it('keeps a tap to itself while at work, so the row it is on is not opened', async () => {
    const onPress = jest.fn(), openRow = jest.fn();
    await render(<Pressable onPress={openRow}><Button label="Done" onPress={onPress} loading /></Pressable>);
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onPress).not.toHaveBeenCalled();
    expect(openRow).not.toHaveBeenCalled();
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
  it('while loading shows a spinner in its text colour, takes no taps, says busy and keeps its size', async () => {
    const onPress = jest.fn();
    const onLongPress = jest.fn();
    const { rerender } = await render(<Button label="Save plant" onPress={onPress} onLongPress={onLongPress} />);
    const before = styleOf(screen.getByRole('button', { name: 'Save plant' }));
    expect(screen.queryByTestId('button-spinner', { includeHiddenElements: true })).toBeNull();
    await rerender(<Button label="Save plant" onPress={onPress} onLongPress={onLongPress} loading />);
    const button = screen.getByRole('button', { name: 'Save plant', busy: true });
    expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    await fireEvent.press(button);
    await fireEvent(button, 'longPress');
    expect(onPress).not.toHaveBeenCalled();
    expect(onLongPress).not.toHaveBeenCalled();
    // The words still take their room, unseen, so the button is as wide and as tall as before.
    expect(styleOf(screen.getByText('Save plant', { includeHiddenElements: true }))).toMatchObject({ opacity: 0 });
    expect(styleOf(button)).toMatchObject({ minHeight: before.minHeight, paddingHorizontal: before.paddingHorizontal, opacity: 1 });
    expect(tapHeight(button)).toBeGreaterThanOrEqual(TOUCH);
    const spinner = screen.getByTestId('button-spinner', { includeHiddenElements: true });
    expect(styleOf(spinner)).toMatchObject({ position: 'absolute' });
    expect(screen.getByLabelText('Loading', { includeHiddenElements: true }).props.color).toBe(color.onPrimary);
  });
  it('a loading button that is not loading is an ordinary button', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} loading={false} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.props.accessibilityState?.busy).toBeFalsy();
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('shows its icon beside the label, in the label\'s colour, and says only the label', async () => {
    await render(<Button label="Start timer" icon="play" onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Start timer' });
    expect(styleOf(button)).toMatchObject({ flexDirection: 'row', gap: 4 });
    const glyph = screen.getByTestId('icon-play', { includeHiddenElements: true });
    expect(styleOf(glyph)).toMatchObject({ width: 18, height: 18 });
    expect(styleOf(glyph.children[0] as never)).toMatchObject({ borderLeftColor: color.onPrimary });
  });
});

describe('Icon and Chevron', () => {
  it('draws play, pause and stop solid from plain shapes, hidden from screen readers', async () => {
    await render(<><Icon name="play" /><Icon name="pause" size={20} /><Icon name="stop" tint="#123456" /></>);
    for (const name of ['play', 'pause', 'stop']) {
      expect(screen.getByTestId(`icon-${name}`, { includeHiddenElements: true }).props).toMatchObject({ accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' });
    }
    expect(screen.getByTestId('icon-pause', { includeHiddenElements: true }).children).toHaveLength(2);
    expect(styleOf(screen.getByTestId('icon-stop', { includeHiddenElements: true }).children[0] as never)).toMatchObject({ backgroundColor: '#123456' });
  });
  it('points up and down as well as left and right', async () => {
    await render(<><Chevron direction="up" /><Chevron direction="down" /><Chevron /></>);
    expect(screen.getByTestId('chevron-up').props.name).toBe('chevron.up');
    expect(screen.getByTestId('chevron-down').props.name).toBe('chevron.down');
    expect(screen.getByTestId('chevron-right').props.name).toBe('chevron.right');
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
  it('takes the first tap on a chip in a sideways row while the keyboard is open', async () => {
    await render(<ChipGroup scroll><Chip label="Fern" onPress={() => {}} /></ChipGroup>);
    expect(screen.getByTestId('chip-scroll').props.keyboardShouldPersistTaps).toBe('handled');
  });
  it('wraps by default', async () => {
    await render(<ChipGroup><Chip label="All" onPress={() => {}} /></ChipGroup>);
    expect(screen.queryByTestId('chip-scroll')).toBeNull();
  });
  it('brings the chosen chip into sight in a sideways row, with some of the next, and leaves one already in sight alone', async () => {
    const scrollTo = jest.spyOn(ReactNative.ScrollView.prototype as unknown as { scrollTo: (to: object) => void }, 'scrollTo').mockImplementation(() => {});
    const names = ['Fern', 'Ivy', 'Moss', 'Reed', 'Sage'];
    const row = (chosen: string) => <ChipGroup scroll>{names.map((n) => <Chip key={n} label={n} selected={n === chosen} onPress={() => {}} />)}</ChipGroup>;
    await render(row('Sage'));
    const lay = (el: ReturnType<typeof screen.getByTestId>, layout: object) => fireEvent(el, 'layout', { nativeEvent: { layout } });
    await lay(screen.getByTestId('chip-scroll'), { x: 0, width: 300 });
    for (const [i, n] of names.entries()) await lay(screen.getByRole('button', { name: n }).parent!, { x: 16 + i * 100, width: 90 });
    // Sage ends at 506, and 48 more is kept beside it.
    expect(scrollTo.mock.calls).toEqual([[{ x: 254, animated: false }]]);
    await fireEvent.scroll(screen.getByTestId('chip-scroll'), { nativeEvent: { contentOffset: { x: 222 } } });
    await screen.rerender(row('Reed'));
    expect(scrollTo).toHaveBeenCalledTimes(1);
    await screen.rerender(row('Fern'));
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 0, animated: true });
    scrollTo.mockRestore();
  });
  it('outlines a chip that is not chosen in the outline colour, and takes a spoken name where its word is ambiguous', async () => {
    await render(<><Chip label="Large" accessibilityLabel="Dirty, large" onPress={() => {}} /><Chip label="Small" onPress={() => {}} /></>);
    expect(screen.getByRole('button', { name: 'Dirty, large' })).toBeTruthy();
    expect(styleOf(screen.getByRole('button', { name: 'Small' }))).toMatchObject({ borderColor: color.outline });
  });
  it('makes a scrolling row as tall as a chip\'s tap area, so its edge cuts no touch off', async () => {
    await render(<ChipGroup scroll><Chip label="All" onPress={() => {}} /></ChipGroup>);
    expect(StyleSheet.flatten(screen.getByTestId('chip-scroll').props.contentContainerStyle)).toMatchObject({ paddingVertical: 4 });
  });
});

/** The phone's text size. React Native's test setup starts it at 2, past where controls stack. */
function textScale(fontScale: number) {
  const window = ReactNative.Dimensions.get('window');
  ReactNative.Dimensions.set({ window: { ...window, fontScale }, screen: { ...window, fontScale } });
}

describe('Segmented', () => {
  beforeEach(() => textScale(1));
  afterAll(() => textScale(2));
  it('keeps each label on one line inside its segment, clear of the ends', async () => {
    await render(<Segmented options={[['all', 'Every plant'], ['in', 'Indoors']]} value="all" onChange={() => {}} />);
    expect(screen.getByText('Every plant').props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
    expect(styleOf(screen.getByRole('tab', { name: 'Every plant' })).paddingHorizontal).toBeGreaterThan(0);
  });
  it('marks the selected tab, sets it bolder, and reports changes', async () => {
    const onChange = jest.fn();
    await render(<Segmented options={[['day', 'Day'], ['week', 'Week']]} value="day" onChange={onChange} />);
    expect(screen.getByRole('tab', { name: 'Day', selected: true })).toBeTruthy();
    expect(styleOf(screen.getByText('Day'))).toMatchObject({ color: color.onPrimary, fontFamily: 'Figtree_700Bold' });
    expect(styleOf(screen.getByText('Week'))).toMatchObject({ color: color.muted, fontFamily: 'Figtree_500Medium' });
    await fireEvent.press(screen.getByRole('tab', { name: 'Week' }));
    expect(onChange).toHaveBeenCalledWith('week');
  });
  it('is a tab list whose segments are tapped across the track\'s full 48 points', async () => {
    await render(<Segmented options={[['day', 'Day'], ['week', 'Week']]} value="day" onChange={() => {}} />);
    expect(screen.getByTestId('segmented').props.accessibilityRole).toBe('tablist');
    expect(tapHeight(screen.getByRole('tab', { name: 'Week' }))).toBe(TOUCH);
  });
  it('takes the chosen look of a sheet with an area: its colour, an ink outline and ink words', async () => {
    await render(<SheetArea.Provider value="lilac"><Segmented options={[['nap', 'Nap'], ['night', 'Night']]} value="night" onChange={() => {}} /></SheetArea.Provider>);
    expect(styleOf(screen.getByRole('tab', { name: 'Night' }))).toMatchObject({ backgroundColor: color.lilac, borderColor: color.ink });
    expect(styleOf(screen.getByText('Night'))).toMatchObject({ color: color.ink });
  });
  it('stacks its segments at the largest text sizes, each 48 high, so no label breaks mid-word', async () => {
    textScale(2);
    await render(<Segmented options={[['day', 'Day'], ['week', 'Week']]} value="day" onChange={() => {}} />);
    expect(styleOf(screen.getByTestId('segmented-stacked'))).toMatchObject({ flexDirection: 'column' });
    const tab = screen.getByRole('tab', { name: 'Week' });
    expect(styleOf(tab)).toMatchObject({ minHeight: TOUCH });
    expect(tab.props.hitSlop).toBeUndefined();
  });
});

describe('useStacked and useOneLine', () => {
  const Probe = () => {
    const stacked = useStacked();
    const one = useOneLine();
    return <Text {...one}>{stacked ? 'stacked' : 'side by side'}</Text>;
  };
  it('keeps a card\'s line on one line at usual sizes, and lets it wrap from 1.6 times the text size', async () => {
    textScale(1.5);
    const { rerender } = await render(<Probe />);
    expect(screen.getByText('side by side').props.numberOfLines).toBe(1);
    await act(async () => textScale(1.6));
    await rerender(<Probe />);
    expect(screen.getByText('stacked').props.numberOfLines).toBeUndefined();
    await act(async () => textScale(2));
  });
});

describe('Stepper and StepperRow', () => {
  const announce = () => jest.spyOn(ReactNative.AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
  it('has minus and plus buttons that lead with what they change, and names its figure', async () => {
    const onMinus = jest.fn();
    const onPlus = jest.fn();
    await render(<Stepper value="90" unit="ml" label="Water" onMinus={onMinus} onPlus={onPlus} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Water, less' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Water, more' }));
    expect(onMinus).toHaveBeenCalled();
    expect(onPlus).toHaveBeenCalled();
    expect(screen.getByLabelText('Water 90 ml')).toBeTruthy();
  });
  it('says what one tap does when the form gives it', async () => {
    await render(<Stepper value="70" unit="ml" label="Expressed" less="10 ml less" more="10 ml more" onMinus={() => {}} onPlus={() => {}} />);
    expect(screen.getByRole('button', { name: '10 ml less' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '10 ml more' })).toBeTruthy();
  });
  it('announces the new figure after a press, and says nothing when a press changes nothing', async () => {
    jest.replaceProperty(ReactNative.Platform, 'OS', 'ios');
    const said = announce();
    const Stepped = ({ value }: { value: string }) => <Stepper value={value} unit="ml" label="Expressed" onMinus={() => {}} onPlus={() => {}} />;
    const { rerender } = await render(<Stepped value="70" />);
    await fireEvent.press(screen.getByRole('button', { name: 'Expressed, more' }));
    await rerender(<Stepped value="80" />);
    expect(said).toHaveBeenCalledWith('Expressed 80 ml', { queue: true });
    said.mockClear();
    await rerender(<Stepped value="90" />);
    expect(said).not.toHaveBeenCalled();
    jest.restoreAllMocks();
  });
  it('a row reads its value, announces each press and has labelled buttons big enough to tap', async () => {
    jest.replaceProperty(ReactNative.Platform, 'OS', 'ios');
    const said = announce();
    const Row = ({ value }: { value: string }) => <StepperRow label="Left" value={value} unit="min" onMinus={() => {}} onPlus={() => {}} />;
    const { rerender } = await render(<Row value="10" />);
    expect(screen.getByLabelText('Left 10 min')).toBeTruthy();
    expect(tapHeight(screen.getByRole('button', { name: 'Left, more' }))).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(screen.getByRole('button', { name: 'Left, less' }));
    await rerender(<Row value="9" />);
    expect(said).toHaveBeenCalledWith('Left 9 min', { queue: true });
    jest.restoreAllMocks();
  });
  it('goes on stepping while a button is held and stops when it is let go, and a double tap is two steps', async () => {
    jest.useFakeTimers();
    const Count = () => {
      const [n, setN] = useState(0);
      return <StepperRow label="Pots" value={String(n)} onMinus={() => setN(n - 1)} onPlus={() => setN(n + 1)} />;
    };
    await render(<Count />);
    const more = screen.getByRole('button', { name: 'Pots, more' });
    const shown = (n: number) => expect(screen.getByLabelText(`Pots ${n}`)).toBeTruthy();
    const held = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
    await fireEvent.press(more);
    await fireEvent.press(more);
    shown(2);
    await fireEvent(more, 'longPress');
    shown(3);
    for (let i = 0; i < 4; i++) await held(150);
    shown(7);
    await fireEvent(more, 'pressOut');
    await held(1000);
    shown(7);
    jest.useRealTimers();
  });
  it('a step button with an amount is a pill of one width whatever its figure, and shows the amount after the sign', async () => {
    await render(<><StepButton icon="minus" amount="1m" label="One minute less" onPress={() => {}} /><StepButton icon="plus" label="More" onPress={() => {}} /></>);
    const pill = screen.getByRole('button', { name: 'One minute less' });
    expect(styleOf(pill)).toMatchObject({ minWidth: 64, minHeight: 44, flexDirection: 'row' });
    expect(styleOf(pill).height).toBeUndefined();
    expect(screen.getByText('1m')).toBeTruthy();
    expect(styleOf(screen.getByRole('button', { name: 'More' }))).toMatchObject({ minWidth: 44, paddingHorizontal: 0 });
  });
});

describe('TextField', () => {
  it('gives a multiline box with no placeholder a blank one on iPhone, which would hide the next box\'s', async () => {
    await render(<><TextField label="Story" multiline value="" onChange={() => {}} /><TextField multiline placeholder="Note" value="" onChange={() => {}} /></>);
    expect(screen.getByLabelText('Story').props.placeholder).toBe(' ');
    expect(screen.getByLabelText('Note').props.placeholder).toBe('Note');
  });
  it('shows a required field\'s label above the box, with no placeholder, and keeps the unit beside the value', async () => {
    await render(<TextField title="Weight" unit="kg" value="" onChange={() => {}} />);
    expect(screen.getByText('Weight')).toBeTruthy();
    expect(screen.getByText('kg', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByLabelText('Weight, kg').props.placeholder).toBeUndefined();
  });
  it('with a unit is one screen-reader stop, named with its unit, and the whole box still opens the keyboard', async () => {
    await render(<TextField title="Length" unit="cm" optional label="Length in centimetres" value="" onChange={() => {}} />);
    const box = screen.getByTestId('field-box');
    expect(box.props.accessible).toBeUndefined();
    expect(box.props.accessibilityRole).toBeUndefined();
    expect(box.props.onPress).toBeUndefined();
    expect(screen.queryByText('cm')).toBeNull();
    expect(screen.getByText('cm', { includeHiddenElements: true }).props).toMatchObject({ accessible: false, importantForAccessibility: 'no', accessibilityElementsHidden: true });
    expect(screen.getByLabelText('Length in centimetres')).toBeTruthy();
    expect(box.props.onStartShouldSetResponder()).toBe(true);
    expect(() => box.props.onResponderRelease()).not.toThrow();
  });
  it('names an optional field inside its box in the placeholder colour, with no label above and no Optional tag', async () => {
    await render(<TextField title="Length" unit="cm" optional value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Length, cm').props).toMatchObject({ placeholder: 'Length', placeholderTextColor: color.placeholder });
    expect(screen.queryByText('Length')).toBeNull();
    expect(screen.queryByText('Optional')).toBeNull();
  });
  it('draws its edge in the outline colour', async () => {
    await render(<TextField title="Name" value="" onChange={() => {}} />);
    expect(styleOf(screen.getByLabelText('Name'))).toMatchObject({ borderColor: color.outline });
  });
  it('offers the right keyboard and lets the phone fill in codes and passwords, but never someone else\'s name', async () => {
    await render(<>
      <TextField title="Email" kind="email" value="" onChange={() => {}} />
      <TextField title="Code" kind="code" value="" onChange={() => {}} />
      <TextField title="Password" kind="password" value="" onChange={() => {}} />
      <TextField title="Child" kind="otherName" value="" onChange={() => {}} />
    </>);
    expect(screen.getByLabelText('Email').props).toMatchObject({ keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false });
    expect(screen.getByLabelText('Code').props).toMatchObject({ keyboardType: 'number-pad', autoComplete: 'one-time-code', textContentType: 'oneTimeCode' });
    expect(screen.getByLabelText('Password').props).toMatchObject({ secureTextEntry: true, textContentType: 'password' });
    expect(screen.getByLabelText('Child').props).toMatchObject({ autoCapitalize: 'words', autoCorrect: false, autoComplete: 'off', textContentType: 'none' });
  });
  it('labels the return key done, go with a submit and next with a following field, which it then focuses', async () => {
    const after = { current: { focus: jest.fn() } };
    await render(<>
      <TextField title="Name" value="" onChange={() => {}} />
      <TextField title="Email" kind="email" value="" onChange={() => {}} onSubmit={() => {}} />
      <TextField title="Pounds" keyboardType="number-pad" value="" onChange={() => {}} next={after} />
      <TextField title="Find" kind="search" value="" onChange={() => {}} />
    </>);
    expect(screen.getByLabelText('Name').props.returnKeyType).toBe('done');
    expect(screen.getByLabelText('Email').props.returnKeyType).toBe('go');
    expect(screen.getByLabelText('Pounds').props).toMatchObject({ returnKeyType: 'next', submitBehavior: 'submit' });
    expect(screen.getByLabelText('Find').props.returnKeyType).toBe('search');
    await fireEvent(screen.getByLabelText('Pounds'), 'submitEditing');
    expect(after.current.focus).toHaveBeenCalledTimes(1);
  });
  it('keeps return for a new line in a note and gives it a Done bar on iPhone that closes the keyboard', async () => {
    jest.replaceProperty(ReactNative.Platform, 'OS', 'ios');
    const dismiss = jest.spyOn(ReactNative.Keyboard, 'dismiss').mockImplementation(() => {});
    await render(<TextField value="" onChange={() => {}} placeholder="Note" multiline />);
    const note = screen.getByLabelText('Note');
    expect(note.props.returnKeyType).toBeUndefined();
    expect(note.props.inputAccessoryViewID).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(dismiss).toHaveBeenCalledTimes(1);
    jest.restoreAllMocks();
  });
  it('holds the Done bar in a box with no size, so its hidden view never takes a tap meant for the control beside the field', async () => {
    jest.replaceProperty(ReactNative.Platform, 'OS', 'ios');
    await render(<TextField value="" onChange={() => {}} placeholder="Note" multiline />);
    expect(screen.getByTestId('done-bar-clip')).toHaveStyle({ position: 'absolute', width: 0, height: 0, overflow: 'hidden' });
    expect(within(screen.getByTestId('done-bar-clip')).getByRole('button', { name: 'Done' })).toBeTruthy();
    jest.restoreAllMocks();
  });
  it('opens the keyboard with the page only when asked', async () => {
    await render(<><TextField title="Reading" value="" onChange={() => {}} autoFocus /><TextField title="Other" value="" onChange={() => {}} /></>);
    expect(screen.getByLabelText('Reading').props.autoFocus).toBe(true);
    expect(screen.getByLabelText('Other').props.autoFocus).toBeUndefined();
  });
  it('reports typing', async () => {
    const onChange = jest.fn();
    await render(<TextField value="" onChange={onChange} placeholder="Note" multiline />);
    await fireEvent.changeText(screen.getByLabelText('Note'), 'Hello');
    expect(onChange).toHaveBeenCalledWith('Hello');
  });
  it('hands its ref to the box, opens the keyboard in it when asked, and names the return key', async () => {
    const ref = createRef<ReactNative.TextInputInstance>();
    await render(<>
      <TextField ref={ref} title="Name" value="" onChange={() => {}} autoFocus returnKeyType="next" />
      <TextField title="Note" value="" onChange={() => {}} />
      <TextField title="Find" kind="search" value="" onChange={() => {}} returnKeyType="done" />
      <TextField title="Send" value="" onChange={() => {}} onSubmit={() => {}} />
    </>);
    expect(ref.current).not.toBeNull();
    expect(typeof ref.current!.focus).toBe('function');
    expect(screen.getByLabelText('Name').props).toMatchObject({ autoFocus: true, returnKeyType: 'next' });
    expect(screen.getByLabelText('Note').props.autoFocus).toBeFalsy();
    expect(screen.getByLabelText('Find').props.returnKeyType).toBe('done');
    expect(screen.getByLabelText('Send').props.returnKeyType).toBe('go');
  });
  it('takes the email and phone keyboards without a kind', async () => {
    await render(<><TextField title="Contact" value="" onChange={() => {}} keyboardType="email-address" /><TextField title="Phone" value="" onChange={() => {}} keyboardType="phone-pad" /></>);
    expect(screen.getByLabelText('Contact').props.keyboardType).toBe('email-address');
    expect(screen.getByLabelText('Phone').props.keyboardType).toBe('phone-pad');
  });
});

describe('FormError', () => {
  it('says what is missing as one alert with an icon, and shows nothing without a message', async () => {
    await render(<><FormError message="Enter a name" /><FormError message={null} /></>);
    expect(screen.getByRole('alert', { name: 'Enter a name' })).toBeTruthy();
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByTestId('icon-alert')).toBeTruthy();
  });
  it('is announced on iPhone when it appears and when it changes, and not when nothing is missing', async () => {
    jest.replaceProperty(ReactNative.Platform, 'OS', 'ios');
    const said = jest.spyOn(ReactNative.AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
    const { rerender } = await render(<FormError message={null} />);
    said.mockClear();
    await rerender(<FormError message={null} />);
    expect(said).not.toHaveBeenCalled();
    await rerender(<FormError message="Enter a name" />);
    await rerender(<FormError message="Enter a date" />);
    expect(said.mock.calls.map((c) => c[0])).toEqual(['Enter a name', 'Enter a date']);
    jest.restoreAllMocks();
  });
  it('with keepsRoom, holds its place unseen and unspoken once the message has gone', async () => {
    const { rerender, toJSON } = await render(<FormError keepsRoom message={null} />);
    expect(toJSON()).toBeNull();
    await rerender(<FormError keepsRoom message="Enter an amount" />);
    expect(screen.getByRole('alert')).toBeTruthy();
    await rerender(<FormError keepsRoom message={null} />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('Enter an amount')).toBeNull();
    expect(styleOf(screen.getByTestId('error-room', { includeHiddenElements: true }))).toMatchObject({ opacity: 0 });
    await rerender(<FormError message={null} />);
    expect(toJSON()).toBeNull();
  });
});

describe('A field being typed in', () => {
  it('takes a thicker ink edge, keeps its size, and still tells its owner when it is left', async () => {
    const onBlur = jest.fn();
    await render(<TextField title="Name" value="" onChange={() => {}} onBlur={onBlur} />);
    const box = () => styleOf(screen.getByLabelText('Name')) as { borderWidth: number; borderColor: string; paddingVertical: number; paddingHorizontal: number };
    const inside = () => [box().borderWidth + box().paddingVertical, box().borderWidth + box().paddingHorizontal];
    const before = inside();
    await fireEvent(screen.getByLabelText('Name'), 'focus');
    expect(box()).toMatchObject({ borderWidth: 2, borderColor: color.ink });
    expect(inside()).toEqual(before);
    await fireEvent(screen.getByLabelText('Name'), 'blur');
    expect(box()).toMatchObject({ borderWidth: 1, borderColor: color.outline });
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
  it('marks the whole box of a field with a unit and of a search field', async () => {
    await render(<TextField title="Height" unit="cm" value="4" onChange={() => {}} />);
    await fireEvent(screen.getByLabelText('Height, cm'), 'focus');
    expect(styleOf(screen.getByTestId('field-box'))).toMatchObject({ borderWidth: 2, borderColor: color.ink });
    await render(<SearchField label="Search plants" value="" onChange={() => {}} />);
    await fireEvent(screen.getByLabelText('Search plants'), 'focus');
    expect(styleOf(screen.getByLabelText('Search plants').parent!)).toMatchObject({ borderWidth: 2, borderColor: color.ink });
  });
  it.each(['light', 'dark'] as const)('has an ink cursor in %s mode, and Android keeps its own see-through highlight', async (mode) => {
    const { ink } = defaultTheme.palettes[mode];
    const fields = <><TextField title="Name" value="" onChange={() => {}} /><SearchField label="Search plants" value="" onChange={() => {}} /></>;
    const scheme = jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(mode);
    await render(fields);
    for (const name of ['Name', 'Search plants']) expect(screen.getByLabelText(name).props.selectionColor).toBe(ink);
    await screen.unmount();
    jest.replaceProperty(ReactNative.Platform, 'OS', 'android');
    await render(fields);
    for (const name of ['Name', 'Search plants']) {
      expect(screen.getByLabelText(name).props).toMatchObject({ cursorColor: ink, selectionHandleColor: ink });
      expect(screen.getByLabelText(name).props.selectionColor).toBeUndefined();
    }
    scheme.mockRestore();
    jest.restoreAllMocks();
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
    expect(screen.getAllByRole('switch')).toHaveLength(1);
  });
  it('draws its own switch, hidden from the screen reader and taking no touches, the same on every platform', async () => {
    await render(<SwitchRow label="Reminders" value onChange={() => {}} />);
    const drawing = screen.getByTestId('switch-drawing', { includeHiddenElements: true });
    expect(drawing.props).toMatchObject({ pointerEvents: 'none', accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' });
    expect(styleOf(drawing)).toMatchObject({ justifyContent: 'flex-end', backgroundColor: color.primary });
    expect(styleOf(screen.getByTestId('switch-knob', { includeHiddenElements: true }))).toMatchObject({ backgroundColor: color.onPrimary });
  });
  it.each(['light', 'dark'] as const)('off and on differ by fill and by side in %s', (scheme) => {
    const c = defaultTheme.palettes[scheme];
    expect(switchLook(c, false)).toMatchObject({ track: c.fill, edge: c.outline, knob: c.outline, side: 'flex-start' });
    expect(contrast(c.outline, c.fill)).toBeGreaterThanOrEqual(3);
    expect(switchLook(c, true)).toMatchObject({ track: c.primary, side: 'flex-end' });
  });
  it('can be switched off, and says so', async () => {
    const onChange = jest.fn();
    await render(<SwitchRow label="Reminders" value disabled onChange={onChange} />);
    const row = screen.getByRole('switch', { name: 'Reminders' });
    expect(row.props.accessibilityState).toMatchObject({ checked: true, disabled: true });
    await fireEvent.press(row);
    expect(onChange).not.toHaveBeenCalled();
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
  it('a spinner is muted unless given a colour', async () => {
    await render(<><Spinner label="Saving" /><Spinner label="Sending" tint={color.ink} /></>);
    expect(screen.getByLabelText('Saving').props.color).toBe(color.muted);
    expect(screen.getByLabelText('Sending').props.color).toBe(color.ink);
  });
});

describe('ListGroup, GroupRow and ListRow', () => {
  it('draws a row\'s photo small in place of the badge, and keeps its space when there is none', async () => {
    const photo = { uri: 'https://example.com/basil.jpg' };
    await render(<ListGroup>
      <GroupRow title="Basil" image={photo} area="pea" />
      <GroupRow title="Fern" image={null} area="pea" />
      <GroupRow title="Moss" image={null} />
    </ListGroup>);
    const thumbs = screen.getAllByTestId('row-thumb');
    expect(thumbs).toHaveLength(3);
    for (const thumb of thumbs) expect(styleOf(thumb)).toMatchObject({ width: 44, height: 44, borderRadius: 12, overflow: 'hidden' });
    expect(thumbs.map((t) => styleOf(t).backgroundColor)).toEqual([color.pea, color.pea, color.fill]);
    const images = screen.getAllByTestId('row-image', { includeHiddenElements: true });
    expect(images).toHaveLength(1);
    expect(images[0]!.props.source).toEqual(photo);
    expect(images[0]!.props.accessible).toBe(false);
    // The area's shape waits behind the photo, and stands alone where there is none.
    expect(screen.getAllByTestId('mark-leaf', { includeHiddenElements: true })).toHaveLength(2);
    expect(screen.queryByTestId('badge-pea')).toBeNull();
  });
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
  it('hides its arrow when told to, for a row whose tap adds something', async () => {
    await render(<ListGroup>
      <GroupRow title="Basil" label="Add basil" chevron={false} onPress={() => {}} />
      <GroupRow title="Fern" onPress={() => {}} />
      <GroupRow title="Moss" />
    </ListGroup>);
    expect(screen.getByRole('button', { name: 'Add basil' })).toBeTruthy();
    expect(screen.getAllByTestId('chevron-right')).toHaveLength(1);
  });
  it('puts a small control at its end in place of the value, tapped apart from the row', async () => {
    const open = jest.fn();
    const add = jest.fn();
    await render(<ListGroup>
      <GroupRow title="Basil" value="Herb" onPress={open} chevron={false} trailing={<Button label="Add" size="sm" accessibilityLabel="Add basil" onPress={add} />} />
    </ListGroup>);
    expect(screen.queryByText('Herb')).toBeNull();
    const row = screen.getByRole('button', { name: 'Basil' });
    const button = screen.getByRole('button', { name: 'Add basil' });
    expect(tapHeight(button)).toBeGreaterThanOrEqual(TOUCH);
    expect(tapHeight(row)).toBeGreaterThanOrEqual(TOUCH);
    // Beside the row's own button, never inside it.
    expect(screen.getByTestId('row-trailing').parent).toBe(row.parent);
    await fireEvent.press(button);
    expect(add).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();
    await fireEvent.press(row);
    expect(open).toHaveBeenCalledTimes(1);
  });
  it('is not opened by the swipe that removes it, and opens again on the next tap', async () => {
    const open = jest.fn();
    await render(<GroupRow title="Vitamin D" onPress={open} onRemove={jest.fn()} />);
    const row = () => screen.getByRole('button', { name: 'Vitamin D' });
    await fireEvent(row(), 'pressIn');
    await act(async () => { screen.getByTestId('swipe-to-remove').props.onSwipeableOpenStartDrag(); });
    await fireEvent.press(row());
    expect(open).not.toHaveBeenCalled();
    await fireEvent(row(), 'pressIn');
    await fireEvent.press(row());
    expect(open).toHaveBeenCalledTimes(1);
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

describe('Icon and Chevron in larger text', () => {
  const { OS } = ReactNative.Platform;
  const window = ReactNative.Dimensions.get('window');
  const textScale = (fontScale: number) => ReactNative.Dimensions.set({ window: { ...window, fontScale }, screen: { ...window, fontScale } });
  afterEach(() => { ReactNative.Platform.OS = OS; textScale(window.fontScale); });
  const drawnAt = async (os: 'ios' | 'android', fontScale: number) => {
    ReactNative.Platform.OS = os;
    textScale(fontScale);
    await render(<><Icon name="plus" size={20} /><Chevron size={20} /></>);
    return ['icon-plus', 'chevron-right'].map((id) => screen.getByTestId(id, { includeHiddenElements: true }).props);
  };
  // Android draws a symbol as a letter, which grows with the phone's text size inside a box that does not, and was cut off.
  it('keep their size on Android, where the phone would grow them out of their box', async () => {
    const [icon, chevron] = await drawnAt('android', 1.5);
    expect([icon!.size, chevron!.size]).toEqual([20 / 1.5, 18]);
    expect(ReactNative.StyleSheet.flatten(icon!.style)).toMatchObject({ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' });
    expect(ReactNative.StyleSheet.flatten(chevron!.style)).toMatchObject({ width: 27, height: 27 });
  });
  it('are given their own size on iPhone, which draws them as pictures', async () => {
    expect((await drawnAt('ios', 2)).map((p) => p.size)).toEqual([20, 20]);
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

describe('Text details', () => {
  it('centres a button\'s label that wraps, and gives a unit its own spacing beside a large figure', async () => {
    await render(<><Button label="Save and add another" onPress={() => {}} /><Stepper label="Water" value="120" unit="ml" onMinus={() => {}} onPlus={() => {}} /></>);
    expect(styleOf(screen.getByText('Save and add another'))).toMatchObject({ textAlign: 'center' });
    expect(styleOf(screen.getByText(/^\s*ml$/))).toMatchObject({ letterSpacing: 0 });
  });
});
