import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { aboveTabBar, BackButton, Header, Notice, Pager, Screen, Section, SheetHeader, WarningBanner } from '../components/layout';
import { Chip, Stepper, Text } from '../components/primitives';
import { ActionSheet, ChoiceSheet, useConfirm } from '../components/sheets';
import { tapHeight, TOUCH } from './helpers';
import { areaLook, defaultTheme } from '../theme';
import { styleOf } from './helpers';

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
});

describe('SheetHeader on a Screen with an area', () => {
  it('is a block of that colour, and the sheet\'s chosen chip and stepper take it too', async () => {
    await render(<Safe>
      <Screen sheet area="marmalade">
        <SheetHeader title="Marmalade" subtitle="Last: 19:10" onClose={() => {}} />
        <Chip label="Small" selected onPress={() => {}} /><Chip label="Large" onPress={() => {}} />
        <Stepper value="2" onMinus={() => {}} onPlus={() => {}} />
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
});

describe('WarningBanner', () => {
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

describe('ChoiceSheet and useConfirm', () => {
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
