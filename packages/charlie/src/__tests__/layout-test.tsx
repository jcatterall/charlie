import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { AccessibilityInfo, Dimensions, Keyboard, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { aboveTabBar, BackButton, BottomOverlay, ClearOfToast, DockSpace, Header, Notice, Pager, PageTop, Screen, ScrollRefContext, Section, SheetHeader, UnderSheet, UnderSheetHidden, WarningBanner } from '../components/layout';
import { Button, Chip, Stepper, Text } from '../components/primitives';
import { ActionSheet, ChoiceSheet, useConfirm } from '../components/sheets';
import { areaLook, defaultTheme, SheetArea, textStyle } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const color = defaultTheme.palettes.light;
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const Safe = ({ children }: { children: React.ReactNode }) => <SafeAreaProvider initialMetrics={METRICS}>{children}</SafeAreaProvider>;

describe('Screen', () => {
  const scrollView = () => {
    let node = screen.getByText('content') as { props: Record<string, any>; parent: unknown } | null;
    while (node && node.props.contentContainerStyle === undefined) node = node.parent as typeof node;
    return node!;
  };
  it('runs onRefresh when pulled, and has no pull to refresh without one', async () => {
    const onRefresh = jest.fn(() => Promise.resolve());
    const { rerender } = await render(<Safe><Screen onRefresh={onRefresh}><Text>content</Text></Screen></Safe>);
    await act(async () => scrollView().props.refreshControl.props.onRefresh());
    expect(onRefresh).toHaveBeenCalledTimes(1);
    await rerender(<Safe><Screen><Text>content</Text></Screen></Safe>);
    expect(scrollView().props.refreshControl).toBeUndefined();
  });
  it('keeps a modal form\'s header and footer outside the scrolling content', async () => {
    await render(<Safe><Screen modal header={<Text>title</Text>} footer={<Text>save</Text>}><Text>content</Text></Screen></Safe>);
    const scroll = within(scrollView() as never);
    expect(scroll.getByText('content')).toBeTruthy();
    expect(scroll.queryByText('title')).toBeNull();
    expect(scroll.queryByText('save')).toBeNull();
    expect(screen.getByText('save')).toBeTruthy();
  });
  it('puts a docked bar above the tab bar on iPhone', () => {
    expect(aboveTabBar(34)).toBe(98);
    expect(aboveTabBar(83)).toBe(83);
  });
  it('while loading draws the sheet in its area with nothing on it, then the content once read', async () => {
    const { rerender } = await render(<Safe><Screen sheet area="pea" loading><SheetHeader title="Watering" onClose={() => {}} /><Text>content</Text></Screen></Safe>);
    expect(screen.queryByText('Watering')).toBeNull();
    expect(screen.queryByText('content')).toBeNull();
    await rerender(<Safe><Screen sheet area="pea" loading={false}><SheetHeader title="Watering" onClose={() => {}} /><Text>content</Text></Screen></Safe>);
    expect(screen.getByText('Watering')).toBeTruthy();
    expect(screen.getByText('content')).toBeTruthy();
  });
  it('can be loading with no children at all', async () => {
    await render(<Safe><Screen loading /></Safe>);
    expect(screen.toJSON()).toBeTruthy();
  });
});

describe('SheetHeader on a Screen with an area', () => {
  it('is a block of that colour, and the sheet\'s chosen chip and stepper take it too', async () => {
    await render(<Safe>
      <Screen sheet area="marmalade">
        <SheetHeader title="Marmalade" subtitle="Last: 19:10" onClose={() => {}} />
        <Chip label="Small" selected onPress={() => {}} /><Chip label="Large" onPress={() => {}} />
        <Stepper label="Jars" value="2" onMinus={() => {}} onPlus={() => {}} />
      </Screen>
    </Safe>);
    expect(screen.getByTestId('mark-scallop', { includeHiddenElements: true })).toBeTruthy();
    expect(styleOf(screen.getByText('Last: 19:10'))).toMatchObject({ color: color.onBlockMuted });
    expect(styleOf(screen.getByRole('button', { name: 'Close' }))).toMatchObject({ backgroundColor: color.surface });
    expect(styleOf(screen.getByRole('button', { name: 'Small' }))).toMatchObject({ backgroundColor: color.marmalade, borderColor: color.ink });
    expect(styleOf(screen.getByText('Small'))).toMatchObject({ color: color.ink, fontFamily: 'Figtree_700Bold' });
    expect(styleOf(screen.getByRole('button', { name: 'Large' }))).toMatchObject({ backgroundColor: color.surface });
    expect(styleOf(screen.getByText('2').parent!)).toMatchObject({ backgroundColor: areaLook(defaultTheme, 'light', 'marmalade').wash });
  });
  it('without an area the header is plain and a chosen chip is ink', async () => {
    await render(<Safe><Screen sheet><SheetHeader title="Log" onClose={() => {}} /><Chip label="All" selected onPress={() => {}} /></Screen></Safe>);
    expect(screen.queryByTestId(/^mark-/, { includeHiddenElements: true })).toBeNull();
    expect(styleOf(screen.getByRole('button', { name: 'All' }))).toMatchObject({ backgroundColor: color.primary });
  });
  it('every sheet header is a heading with a close button', async () => {
    const onClose = jest.fn();
    await render(<SheetHeader title="Edit entry" onClose={onClose} />);
    expect(screen.getByRole('header', { name: 'Edit entry' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Header and Section', () => {
  it('are headings, and a section holds an action on the right', async () => {
    await render(<><Header title="Today" subtitle="Mon 7 Dec" /><Section title="Recent" action={<Text>Add</Text>}><Text>row</Text></Section></>);
    expect(screen.getByRole('header', { name: 'Today' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Recent' })).toBeTruthy();
    expect(screen.getByText('Add')).toBeTruthy();
  });
  it('keeps the room of a button it hides, which can be neither pressed nor read aloud', async () => {
    const page = (editing: boolean) => <Header title="Plants" hideRight={editing} right={<Button label="Edit" onPress={() => {}} />} />;
    await render(page(false));
    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
    await screen.rerender(page(true));
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    expect(screen.getByText('Edit', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('header-right-hidden', { includeHiddenElements: true }).props).toMatchObject({ pointerEvents: 'none', style: { opacity: 0 } });
  });
});

describe('WarningBanner', () => {
  it('has no strip or line behind it when it floats over a page', async () => {
    await render(<WarningBanner message="Checking" floating />);
    const strip = screen.getByTestId('banner-strip').props.style;
    expect(strip.borderBottomWidth).toBeUndefined();
    expect(strip.backgroundColor).toBeUndefined();
  });

  it('announces its message as an alert, on a solid strip of the page colour', async () => {
    await render(<WarningBanner message="You are offline" />);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(styleOf(screen.getByTestId('banner-strip'))).toMatchObject({ backgroundColor: color.bg, borderBottomColor: color.line });
  });
  it('becomes a button when it can be tapped', async () => {
    const onPress = jest.fn();
    await render(<WarningBanner message="Not synced since 14:02" icon="cloudOff" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Not synced since 14:02' }));
    expect(onPress).toHaveBeenCalled();
  });
  it('is at least 48 points to tap', async () => {
    await render(<WarningBanner message="Backup is off" onPress={() => {}} />);
    expect(tapHeight(screen.getByRole('button', { name: 'Backup is off' }))).toBeGreaterThanOrEqual(TOUCH);
  });
  it.each([['a notice', undefined], ['a button', () => {}]])('as %s, is spoken on iPhone when it appears and when it changes, and not again otherwise', async (_kind, onPress) => {
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
    say.mockClear();
    const { rerender } = await render(<WarningBanner message="Offline" onPress={onPress} />);
    await rerender(<WarningBanner message="Offline" onPress={onPress} />);
    expect(say.mock.calls).toEqual([['Offline', { queue: true }]]);
    await rerender(<WarningBanner message="Not synced since 14:02" onPress={onPress} />);
    expect(say).toHaveBeenCalledTimes(2);
    say.mockRestore();
  });
  it.each([['a notice', undefined, 'alert'], ['a button', () => {}, 'button']] as const)('as %s, is spoken on Android by its live region alone', async (_kind, onPress, role) => {
    const os = Platform.OS;
    Platform.OS = 'android';
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    say.mockClear();
    try {
      await render(<WarningBanner message="Offline" onPress={onPress} />);
      expect(screen.getByRole(role).props.accessibilityLiveRegion).toBe('polite');
      expect(say).not.toHaveBeenCalled();
    } finally {
      Platform.OS = os;
      say.mockRestore();
    }
  });
});

describe('BackButton and Pager', () => {
  it('names where it goes back to', async () => {
    const onPress = jest.fn();
    await render(<BackButton label="Settings" onPress={onPress} />);
    expect(screen.getByTestId('chevron-left')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Back to Settings' }));
    expect(onPress).toHaveBeenCalled();
  });
  it('hides an arrow that has no handler', async () => {
    await render(<Pager label="Today" onPrevious={() => {}} previousLabel="Previous day" nextLabel="Next day" />);
    expect(screen.getByRole('button', { name: 'Previous day' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Next day' })).toBeNull();
  });
});

it('ClearOfToast tells the app how tall a page\'s pinned buttons are, and that they have gone', async () => {
  const report = jest.fn();
  const view = await render(<DockSpace.Provider value={report}><ClearOfToast><Text>Share</Text></ClearOfToast></DockSpace.Provider>);
  await fireEvent(screen.getByTestId('clear-of-toast'), 'layout', { nativeEvent: { layout: { height: 104 } } });
  expect(report).toHaveBeenLastCalledWith(104);
  await view.unmount();
  expect(report).toHaveBeenLastCalledWith(0);
});

it('PageTop takes the page to its top only when what it shows has changed', async () => {
  const scrollTo = jest.fn();
  const at = (opened: string) => <ScrollRefContext.Provider value={{ current: { scrollTo } } as never}><PageTop opened={opened} /></ScrollRefContext.Provider>;
  const view = await render(at('beds'));
  await view.rerender(at('beds'));
  expect(scrollTo).not.toHaveBeenCalled();
  await view.rerender(at('pots'));
  expect(scrollTo.mock.calls).toEqual([[{ y: 0, animated: false }]]);
});

describe('a double tap on a button that leaves the page', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
  it.each([
    ['Close', (leave: () => void) => <SheetHeader title="Edit plant" onClose={leave} />],
    ['Back to Settings', (leave: () => void) => <BackButton label="Settings" onPress={leave} />],
  ])('%s leaves once, and works again a moment later', async (name, draw) => {
    const leave = jest.fn();
    await render(draw(leave));
    const button = () => screen.getByRole('button', { name });
    await fireEvent.press(button());
    await wait(505);
    await fireEvent.press(button());
    expect(leave).toHaveBeenCalledTimes(1);
    await wait(100);
    await fireEvent.press(button());
    expect(leave).toHaveBeenCalledTimes(2);
  });
});

describe('ChoiceSheet and useConfirm', () => {
  // Drawn only above the panel, it left the page light in the two corners the panel's own round.
  it('dims the whole page, also behind the panel’s round corners', async () => {
    await render(<Safe><ChoiceSheet visible title="Change which dates?" choices={[{ label: 'Only this one', onPress: () => {} }]} onClose={() => {}} /></Safe>);
    expect(styleOf(screen.getByTestId('choice-scrim', { includeHiddenElements: true }))).toMatchObject({ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: defaultTheme.palettes.light.scrim });
    expect(styleOf(screen.getByTestId('choice-backdrop', { includeHiddenElements: true })).backgroundColor).toBeUndefined();
  });

  it('runs a choice after closing, and Cancel only closes', async () => {
    const onClose = jest.fn();
    const onCancel = jest.fn();
    const pick = jest.fn();
    await render(<Safe><ChoiceSheet visible title="Change which dates?" choices={[{ label: 'Only this one', onPress: pick }]} onClose={onClose} onCancel={onCancel} /></Safe>);
    await fireEvent.press(screen.getByRole('button', { name: 'Only this one' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(pick).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalled();
  });
  it('asks before a delete and answers true for the red button, false for Cancel', async () => {
    let ask: ReturnType<typeof useConfirm>[0] = async () => false;
    function Host() {
      const [a, sheet] = useConfirm();
      ask = a;
      return <>{sheet}</>;
    }
    await render(<Safe><Host /></Safe>);
    let answer: Promise<boolean> = Promise.resolve(false);
    await act(async () => { answer = ask({ title: 'Delete this note?', message: 'It cannot be undone.', confirm: 'Delete note' }); });
    expect(screen.getByRole('header', { name: 'Delete this note?' })).toBeTruthy();
    expect(styleOf(screen.getByRole('button', { name: 'Delete note' }))).toMatchObject({ backgroundColor: color.danger });
    await fireEvent.press(screen.getByRole('button', { name: 'Delete note' }));
    await expect(answer).resolves.toBe(true);
    await act(async () => { answer = ask({ title: 'Delete this note?', confirm: 'Delete note' }); });
    await fireEvent.press(screen.getAllByRole('button', { name: 'Cancel' })[0]!);
    await expect(answer).resolves.toBe(false);
    await act(async () => { void ask({ title: 'Turn on reminders?', confirm: 'Remind me', harmless: true }); });
    expect(styleOf(screen.getByRole('button', { name: 'Remind me' })).backgroundColor).not.toBe(color.danger);
  });
});

describe('a question on an area\'s block', () => {
  it('has no shape in the corner for its words to run over', async () => {
    await render(<Safe><ChoiceSheet visible area="milk" title="Delete this note?" message="It cannot be undone." choices={[]} onClose={() => {}} /></Safe>);
    expect(screen.getByRole('header', { name: 'Delete this note?' })).toBeTruthy();
    expect(screen.queryByTestId(/^mark-/, { includeHiddenElements: true })).toBeNull();
  });

  it('takes the colour and shape of the sheet it is asked on', async () => {
    await render(<Safe><Screen sheet area="milk"><ChoiceSheet visible title="Close without saving?" choices={[]} onClose={() => {}} /></Screen></Safe>);
    expect(screen.getByRole('header', { name: 'Close without saving?' })).toBeTruthy();
    expect(screen.getAllByTestId(/^mark-/, { includeHiddenElements: true })).toHaveLength(1);
  });
});

describe('the room under a panel', () => {
  const foot = () => styleOf(screen.getByTestId('choice-foot')).paddingBottom;
  const phone = (bottom: number) => fireEvent(screen.getByTestId('choice-room'), 'insetsChange', { nativeEvent: { frame: METRICS.frame, insets: { top: 0, left: 0, right: 0, bottom } } });
  it.each([['a home bar', 34], ['no home bar', 0], ['Android buttons', 48]])('is the phone\'s own with %s, not the page\'s with its tab bar', async (_name, bottom) => {
    const page = { ...METRICS, insets: { ...METRICS.insets, bottom: 98 } };
    await render(<SafeAreaProvider initialMetrics={page}><ActionSheet visible title="Basil" actions={[]} onClose={() => {}} /></SafeAreaProvider>);
    await phone(bottom);
    expect(foot()).toBe(bottom);
  });
});

describe('Chip', () => {
  afterEach(() => jest.restoreAllMocks());
  it('says whether it is chosen on a phone', async () => {
    await render(<><Chip label="On" selected onPress={() => {}} /><Chip label="Off" onPress={() => {}} /></>);
    expect(screen.getByRole('button', { name: 'On' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Off' })).not.toBeSelected();
    expect(screen.getByRole('button', { name: 'On' }).props['aria-pressed']).toBeUndefined();
  });
  it('on the web says it with aria-pressed, which browsers read on a button', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    await render(<><Chip label="On" selected onPress={() => {}} /><Chip label="Off" onPress={() => {}} /></>);
    expect(screen.getByRole('button', { name: 'On' }).props['aria-pressed']).toBe(true);
    expect(screen.getByRole('button', { name: 'Off' }).props['aria-pressed']).toBe(false);
  });
});

describe('Screen and what floats over the page', () => {
  afterEach(() => jest.restoreAllMocks());
  const notched = { ...METRICS, insets: { ...METRICS.insets, bottom: 34 } };
  const padding = () => {
    let node = screen.getByText('content') as { props: Record<string, any>; parent: unknown } | null;
    while (node && node.props.contentContainerStyle === undefined) node = node.parent as typeof node;
    return node!.props.contentContainerStyle.paddingBottom as number;
  };
  const page = (props: Record<string, unknown>, overlay = 68) => (
    <SafeAreaProvider initialMetrics={notched}><BottomOverlay.Provider value={overlay}><Screen {...props}><Text>content</Text></Screen></BottomOverlay.Provider></SafeAreaProvider>
  );
  it('scrolls a tab page clear of the tab bar and the floating bar', async () => {
    await render(page({ tabs: true }));
    expect(padding()).toBe(34 + 64 + 16 + 68);
  });
  it('leaves only the usual gap at the foot of an Android tab page, which ends above its tab bar', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await render(page({ tabs: true }, 0));
    expect(padding()).toBe(16);
  });
  it('scrolls a page with no tab bar clear of the floating bar and the home indicator under it, and keeps its usual foot when nothing floats', async () => {
    const { rerender } = await render(page({}));
    expect(padding()).toBe(32 + 34 + 68);
    await rerender(page({}, 0));
    expect(padding()).toBe(32);
  });
  it('lifts a pinned footer above the floating bar, so the bar never covers its button', async () => {
    const { rerender } = await render(page({ footer: <Button label="Share" onPress={() => {}} /> }));
    expect(styleOf(screen.getByTestId('keyboard-space')).paddingBottom).toBe(68 + 34);
    expect(padding()).toBe(32);
    await rerender(page({ footer: <Button label="Share" onPress={() => {}} /> }, 0));
    expect(styleOf(screen.getByTestId('keyboard-space')).paddingBottom).toBe(0);
  });
  it('pins a footer on a pushed page clear of the home indicator, which a modal\'s safe area already clears', async () => {
    const { rerender } = await render(page({ footer: <Text>share</Text> }, 0));
    expect(styleOf(screen.getByTestId('footer')).paddingBottom).toBe(12 + 34);
    await rerender(page({ modal: true, footer: <Text>share</Text> }, 0));
    expect(styleOf(screen.getByTestId('footer')).paddingBottom).toBe(12);
  });
  it('scrolls a tab clear of its docked bar, and reports the bar\'s height while it shows and 0 when it goes', async () => {
    const report = jest.fn();
    const tab = (dock: boolean) => (
      <Safe><DockSpace.Provider value={report}><Screen tabs dock={dock ? <Text>bar</Text> : undefined}><Text>content</Text></Screen></DockSpace.Provider></Safe>
    );
    const { rerender } = await render(tab(true));
    await fireEvent(screen.getByTestId('dock'), 'layout', { nativeEvent: { layout: { height: 260 } } });
    expect(padding()).toBe(64 + 16 + 260);
    expect(report).toHaveBeenLastCalledWith(260);
    await rerender(tab(false));
    expect(report).toHaveBeenLastCalledWith(0);
  });
});

describe('Screen with the keyboard open', () => {
  const scrollView = () => {
    let node = screen.getByText('content') as { props: Record<string, any>; parent: unknown } | null;
    while (node && node.props.contentContainerStyle === undefined) node = node.parent as typeof node;
    return node!;
  };
  const keyboardAt = (screenY: number) => ({ duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY, width: 390, height: 800 - screenY } });
  // The page's body as measured on screen: 740 points tall from 20 down, so its foot is at 760.
  const measured = () => jest.spyOn(View.prototype, 'measureInWindow').mockImplementation(((done: (x: number, y: number, w: number, h: number) => void) => done(0, 20, 390, 740)) as never);
  const listeners: Record<string, (e: unknown) => void> = {};
  const emit = (name: string, e: unknown) => listeners[name]?.(e);
  // A field out of sight is scrolled to after a short wait; held here so it never runs after the test.
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, heard: (e: unknown) => void) => {
      listeners[name] = heard;
      return { remove: () => { delete listeners[name]; } };
    }) as never);
  });
  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('lifts an iPhone form\'s pinned footer by the keyboard\'s height less the home indicator under it, and puts it back', async () => {
    measured();
    const notched = { ...METRICS, insets: { ...METRICS.insets, bottom: 34 } };
    await render(<SafeAreaProvider initialMetrics={notched}><Screen modal header={<Text>title</Text>} footer={<Text>save</Text>}><Text>content</Text></Screen></SafeAreaProvider>);
    expect(scrollView().props.automaticallyAdjustKeyboardInsets).toBeUndefined();
    await act(async () => emit('keyboardWillShow', keyboardAt(500)));
    expect(styleOf(screen.getByTestId('keyboard-space'))).toMatchObject({ paddingBottom: 300 - 34 });
    await act(async () => emit('keyboardWillHide', keyboardAt(800)));
    expect(styleOf(screen.getByTestId('keyboard-space'))).toMatchObject({ paddingBottom: 0 });
  });
  it('on Android makes room by what the keyboard covers on screen, and makes a sheet taller only by how much the keyboard grew', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    measured();
    const { unmount } = await render(<Safe><Screen><Text>content</Text></Screen></Safe>);
    await act(async () => emit('keyboardDidShow', keyboardAt(500)));
    expect(styleOf(screen.getByTestId('keyboard-space'))).toMatchObject({ paddingBottom: 260 });
    await unmount();
    await render(<Safe><Screen sheet><Text>content</Text></Screen></Safe>);
    const foot = () => scrollView().props.contentContainerStyle.paddingBottom;
    const closed = foot();
    await act(async () => emit('keyboardDidShow', keyboardAt(560)));
    expect(foot()).toBe(closed);
    await act(async () => emit('keyboardDidShow', keyboardAt(500)));
    expect(foot()).toBe(closed + 60);
    await act(async () => emit('keyboardDidHide', keyboardAt(800)));
    expect(foot()).toBe(closed);
  });
  it('closes when the page or a sheet is dragged, and on a tap on the empty part of the header', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
    await render(<Safe><Screen modal header={<Text>title</Text>} footer={<Text>save</Text>}><Text>content</Text></Screen></Safe>);
    expect(scrollView().props.keyboardDismissMode).toBe('interactive');
    expect(screen.getByText('title').parent!.props.onStartShouldSetResponder()).toBe(false);
    expect(dismiss).toHaveBeenCalledTimes(1);
    await render(<Safe><Screen sheet><Text>content</Text></Screen></Safe>);
    expect(scrollView().props).toMatchObject({ keyboardDismissMode: 'interactive', automaticallyAdjustKeyboardInsets: true, keyboardShouldPersistTaps: 'handled' });
  });
});

describe('a sheet is modal for a screen reader', () => {
  const page = (under: boolean) => <Safe><UnderSheet.Provider value={under}><Screen><Text>content</Text></Screen></UnderSheet.Provider></Safe>;
  it('hides the page under an open sheet, and shows it again when the sheet closes', async () => {
    const { rerender } = await render(page(true));
    expect(screen.getByTestId('page', { includeHiddenElements: true }).props).toMatchObject({ importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true });
    expect(screen.queryByText('content')).toBeNull();
    await rerender(page(false));
    expect(screen.getByText('content')).toBeTruthy();
  });
  it('never hides the sheet itself', async () => {
    await render(<Safe><UnderSheet.Provider value><Screen sheet><Text>content</Text></Screen></UnderSheet.Provider></Safe>);
    expect(screen.getByText('content')).toBeTruthy();
  });
  it('hides the tab bar under a sheet on Android, and leaves it to the system on iPhone', async () => {
    const tabs = <UnderSheet.Provider value><UnderSheetHidden><Text>tabs</Text></UnderSheetHidden></UnderSheet.Provider>;
    const { unmount } = await render(tabs);
    expect(screen.getByText('tabs')).toBeTruthy();
    await unmount();
    jest.replaceProperty(Platform, 'OS', 'android');
    await render(tabs);
    expect(screen.getByTestId('under-sheet', { includeHiddenElements: true }).props).toMatchObject({ importantForAccessibility: 'no-hide-descendants', collapsable: false });
    expect(screen.queryByText('tabs')).toBeNull();
    jest.restoreAllMocks();
  });
  it('moves a screen reader to the title once a sheet has opened', async () => {
    jest.useFakeTimers();
    const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    focus.mockClear();
    await render(<SheetHeader title="Weeds" onClose={() => {}} />);
    expect(focus).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(400); });
    expect(focus).toHaveBeenCalledWith(expect.anything(), 'focus');
    focus.mockRestore();
    jest.useRealTimers();
  });
  it('a sheet header with no title is only its close button', async () => {
    await render(<SheetHeader onClose={() => {}} />);
    expect(screen.queryByRole('header')).toBeNull();
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });
});

describe('ChoiceSheet for a screen reader and the keyboard', () => {
  const sheet = (onCancel = () => {}) => (
    <Safe><ChoiceSheet visible title="Delete this feed?" choices={[{ label: 'Delete feed', danger: true, onPress: () => {} }]} onClose={() => {}} onCancel={onCancel} /></Safe>
  );
  it('opens on its question: the dimmed page behind is no stop, but still closes it on a tap', async () => {
    const onCancel = jest.fn();
    await render(sheet(onCancel));
    const backdrop = screen.getByTestId('choice-backdrop', { includeHiddenElements: true });
    expect(backdrop.props).toMatchObject({ accessible: false, importantForAccessibility: 'no', accessibilityElementsHidden: true });
    expect(screen.getAllByRole('button').map((b) => b.props.accessibilityLabel)).toEqual(['Delete feed', 'Cancel']);
    await fireEvent.press(backdrop);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
  it('keeps VoiceOver inside the panel and cancels on its two-finger scrub', async () => {
    const onCancel = jest.fn();
    await render(sheet(onCancel));
    let panel = screen.getByRole('header').parent;
    while (panel && !panel.props.accessibilityViewIsModal) panel = panel.parent;
    await act(async () => panel!.props.onAccessibilityEscape());
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
  it('closes the keyboard as it opens, and moves a screen reader to its question', async () => {
    jest.useFakeTimers();
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
    const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    await render(sheet());
    expect(dismiss).toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(400); });
    expect(focus).toHaveBeenCalledWith(expect.anything(), 'focus');
    jest.restoreAllMocks();
    jest.useRealTimers();
  });
});

describe('Header, Section and WarningBanner', () => {
  const before = Dimensions.get('window');
  const textScale = (fontScale: number) => Dimensions.set({ window: { ...before, fontScale }, screen: { ...before, fontScale } });
  afterEach(() => { Dimensions.set({ window: before, screen: before }); });

  it('a page title of one word stays whole beside its buttons, and a longer one wraps', async () => {
    textScale(1.35);
    await render(<><Header title="Seedlings" right={<Text>Add</Text>} /><Header title="Garden and greenhouse" /></>);
    expect(screen.getByText('Seedlings').props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
    expect(screen.getByText('Garden and greenhouse').props.numberOfLines).toBeUndefined();
    expect(screen.queryByTestId('header-stacked')).toBeNull();
  });
  it('a page\'s buttons go under its title at the largest text sizes', async () => {
    textScale(1.65);
    await render(<Header title="Seedlings" right={<Text>Add</Text>} />);
    expect(within(screen.getByTestId('header-stacked')).getByText('Add')).toBeTruthy();
  });
  it('a page title grows to twice its size at most, and a section heading is ink, a step stronger than a field label', async () => {
    await render(<><Header title="Today" /><Section title="Recent"><Text>row</Text></Section></>);
    expect(screen.getByRole('header', { name: 'Today' }).props.maxFontSizeMultiplier).toBe(2);
    expect(styleOf(screen.getByRole('header', { name: 'Recent' }))).toMatchObject({ color: color.ink });
  });
  it('a section heading is in the display face on a page, and one line of it fits the row it always had; on a sheet with an area it stays small', async () => {
    const { heading, section } = defaultTheme.type;
    await render(<><Section title="Recent"><Text>row</Text></Section><SheetArea.Provider value="milk"><Section title="Amount"><Text>row</Text></Section></SheetArea.Provider></>);
    const page = styleOf(screen.getByRole('header', { name: 'Recent' })) as { fontSize: number; lineHeight: number };
    expect(page).toMatchObject({ fontSize: 18, fontFamily: textStyle('heading').fontFamily });
    expect(page.fontSize).toBeLessThan(heading.fontSize);
    expect(page.lineHeight).toBeLessThanOrEqual(28);
    expect(styleOf(screen.getByRole('header', { name: 'Amount' }))).toMatchObject({ fontSize: section.fontSize, fontFamily: textStyle('section').fontFamily });
  });
  it('a banner that leads nowhere is an alert, never a button switched off', async () => {
    await render(<WarningBanner message="You are offline" />);
    const alert = screen.getByRole('alert');
    expect(alert.props.accessibilityState?.disabled).toBeUndefined();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Notice', () => {
  it('says its tone in a symbol and a word, never in the colour of its text', async () => {
    await render(<><Notice message="Photos are kept on this phone." /><Notice tone="danger" title="Could not load" message="Check the connection." /></>);
    expect(screen.getByLabelText('Note: Photos are kept on this phone.')).toBeTruthy();
    expect(screen.getByRole('alert', { name: 'Problem: Could not load. Check the connection.' })).toBeTruthy();
    expect(screen.getByTestId('icon-warning').props.tintColor).toBe(color.danger);
    expect(styleOf(screen.getByText('Check the connection.', { includeHiddenElements: true }))).toMatchObject({ color: color.ink });
  });
  it('carries one action and a dismiss button, each reachable and 48 points to tap', async () => {
    const retry = jest.fn();
    const dismiss = jest.fn();
    await render(<Notice tone="warn" message="3 photos did not upload." action={{ label: 'Try again', onPress: retry }} onDismiss={dismiss} />);
    const action = screen.getByRole('button', { name: 'Try again' });
    expect(tapHeight(action)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(action);
    await fireEvent.press(screen.getByRole('button', { name: 'Dismiss' }));
    expect(retry).toHaveBeenCalled();
    expect(dismiss).toHaveBeenCalled();
  });
});

describe('ActionSheet', () => {
  it('lists actions as buttons with Cancel last; an action closes the sheet, then acts', async () => {
    const order: string[] = [];
    await render(<Safe><ActionSheet visible title="Basil" onClose={() => order.push('close')}
      actions={[{ label: 'Edit plant', icon: 'edit', onPress: () => order.push('edit') }, { label: 'Delete plant', icon: 'trash', danger: true, onPress: () => {} }]} /></Safe>);
    expect(screen.getByRole('header', { name: 'Basil' })).toBeTruthy();
    const buttons = screen.getAllByRole('button').map((b) => b.props.accessibilityLabel);
    expect(buttons).toEqual(['Edit plant', 'Delete plant', 'Cancel']);
    expect(tapHeight(screen.getByRole('button', { name: 'Edit plant' }))).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(screen.getByText('Delete plant'))).toMatchObject({ color: color.danger });
    expect(screen.getByTestId('icon-trash')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Edit plant' }));
    expect(order).toEqual(['close', 'edit']);
  });
});
