import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';
import { AppState, Keyboard, Modal, Platform, StyleSheet, type AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import * as charlie from '../index';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const { ActionSheet, ChoiceSheet, PageInFront, PanelHost, Text, useConfirm, useGivesWay, usePanelOpen } = charlie;

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const Safe = ({ children }: { children: ReactNode }) => <SafeAreaProvider initialMetrics={METRICS}>{children}</SafeAreaProvider>;

let listeners: ((s: AppStateStatus) => void)[] = [];
const app = (...states: AppStateStatus[]) => act(async () => { for (const s of states) [...listeners].forEach((l) => l(s)); });
const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

beforeEach(() => {
  jest.useFakeTimers();
  listeners = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((type, l) => {
    if (type === 'change') listeners.push(l as (s: AppStateStatus) => void);
    return { remove: () => { listeners = listeners.filter((x) => x !== l); } } as ReturnType<typeof AppState.addEventListener>;
  });
});
afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

const done = jest.fn();
beforeEach(() => done.mockClear());

/** Each panel, opened by the page's button, telling `done` how it was left. An `ActionSheet` closes, false, before it acts. */
function Question() {
  const [ask, sheet] = useConfirm();
  return <><Text onPress={() => { void ask({ title: 'Panel', confirm: 'Delete' }).then(done); }}>Open</Text>{sheet}</>;
}
function Choices() {
  const [open, setOpen] = useState(false);
  return <><Text onPress={() => setOpen(true)}>Open</Text>
    <ChoiceSheet visible={open} title="Panel" choices={[{ label: 'Delete', danger: true, onPress: () => done(true) }]} onClose={() => setOpen(false)} onCancel={() => done(false)} /></>;
}
function Actions() {
  const [open, setOpen] = useState(false);
  return <><Text onPress={() => setOpen(true)}>Open</Text>
    <ActionSheet visible={open} title="Panel" actions={[{ label: 'Delete', danger: true, onPress: () => done(true) }]} onClose={() => { setOpen(false); done(false); }} /></>;
}
function Own() {
  const [open, setOpen] = useState(false);
  const away = useGivesWay(open, () => { setOpen(false); done(false); });
  return <><Text onPress={() => setOpen(true)}>Open</Text>
    <PanelHost><Modal visible={open && !away}><Text>Panel</Text><Text onPress={() => { setOpen(false); done(true); }}>Delete</Text></Modal></PanelHost></>;
}

const page = (Panel: () => ReactNode, front = true, outer = true) => (
  <Safe><PageInFront value={outer}><PageInFront value={front}><Panel /></PageInFront></PageInFront></Safe>
);
const open = () => fireEvent.press(screen.getByText('Open'));

describe.each([['useConfirm', Question, [[true]]], ['ChoiceSheet', Choices, [[true]]], ['ActionSheet', Actions, [[false], [true]]], ['a window of the app\'s own', Own, [[true]]]])('%s, over a page that something else takes over', (_name, Panel, chosen) => {
  const works = async () => {
    expect(screen.queryByText('Panel')).toBeNull();
    expect(done.mock.calls).toEqual([[false]]);
    await open();
    expect(screen.getByText('Panel')).toBeTruthy();
    await fireEvent.press(screen.getByText('Delete'));
    expect(done.mock.calls).toEqual([[false], ...chosen]);
  };

  // An iPhone says the app has gone away for its notifications pulled right down, Android for a permission's question, a browser for another tab.
  it.each(['ios', 'android', 'web'] as const)('stays when the app goes away and comes back, on %s', async (os) => {
    jest.replaceProperty(Platform, 'OS', os);
    await render(page(Panel));
    await open();
    await app('inactive', 'background');
    expect(screen.getByText('Panel')).toBeTruthy();
    await app('active');
    await wait(1000);
    expect(screen.getByText('Panel')).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Delete'));
    expect(done.mock.calls).toEqual(chosen);
  });

  it('is left without an answer when the app comes back to another page over its own', async () => {
    const { rerender } = await render(page(Panel));
    await open();
    await app('inactive', 'background', 'active');
    await rerender(page(Panel, false));
    expect(screen.queryByText('Panel')).toBeNull();
    await rerender(page(Panel));
    await wait(1000);
    await works();
  });

  it.each([['page', [false, true]], ['page\'s own group of pages', [true, false]]] as const)('is left without an answer when its %s loses the front', async (_which, [front, outer]) => {
    const { rerender } = await render(page(Panel));
    await open();
    await rerender(page(Panel, front, outer));
    expect(screen.queryByText('Panel')).toBeNull();
    await rerender(page(Panel));
    await wait(1000);
    await works();
  });

  it('does not open over the page in front of its own', async () => {
    const { rerender } = await render(page(Panel, false));
    await open();
    expect(screen.queryByText('Panel')).toBeNull();
    await rerender(page(Panel));
    await works();
  });
});

describe.each([['ChoiceSheet', Choices], ['ActionSheet', Actions], ['a window of the app\'s own', Own]])('%s', (_name, Panel) => {
  it('is held in a view with no size, so one the phone never shows leaves nothing over the page', async () => {
    await render(page(Panel));
    await open();
    expect(StyleSheet.flatten(screen.getByTestId('panel-host').props.style)).toEqual({ position: 'absolute', width: 0, height: 0, overflow: 'hidden' });
  });

  it('is counted by usePanelOpen until it has gone, whichever way it goes', async () => {
    const Up = () => <Text>{usePanelOpen() ? 'something up' : 'nothing up'}</Text>;
    const both = (front: boolean) => <>{page(Panel, front)}<Up /></>;
    const { rerender } = await render(both(true));
    expect(screen.getByText('nothing up')).toBeTruthy();
    await open();
    expect(screen.getByText('something up')).toBeTruthy();
    await fireEvent.press(screen.getByText('Delete'));
    expect(screen.getByText('nothing up')).toBeTruthy();
    await open();
    await rerender(both(false));
    expect(screen.getByText('nothing up')).toBeTruthy();
    await open();
    expect(screen.getByText('nothing up')).toBeTruthy();
  });
});

describe('a question the phone never showed', () => {
  it('is drawn afresh when it is asked again, and the first is answered no', async () => {
    await render(page(Question));
    await open();
    const first = screen.getByTestId('choice-rise');
    await open();
    expect(screen.getByTestId('choice-rise')).toBe(first);
    await wait(1500);
    await open();
    expect(screen.getByTestId('choice-rise')).not.toBe(first);
    expect(done.mock.calls).toEqual([[false], [false]]);
    await fireEvent.press(screen.getByText('Delete'));
    expect(done.mock.calls).toEqual([[false], [false], [true]]);
    await wait(1500);
    await open();
    expect(screen.getByText('Panel')).toBeTruthy();
  });
});

describe('a panel on its way out', () => {
  it('goes at once when its page loses the front, and is not answered twice', async () => {
    const { rerender } = await render(page(Choices));
    await open();
    await fireEvent.press(screen.getByText('Cancel'));
    expect(screen.getByText('Panel', { includeHiddenElements: true })).toBeTruthy();
    await rerender(page(Choices, false));
    expect(screen.queryByText('Panel', { includeHiddenElements: true })).toBeNull();
    await wait(1000);
    expect(done.mock.calls).toEqual([[false]]);
  });
});

describe('a question that is never answered', () => {
  it('is answered no when its page is removed', async () => {
    const { rerender } = await render(page(Question));
    await open();
    await rerender(<Safe><Text>Another page</Text></Safe>);
    expect(done.mock.calls).toEqual([[false]]);
  });

  it('is answered no when another is asked over it, and only the new one is left to answer', async () => {
    const answers: string[] = [];
    let ask: ReturnType<typeof useConfirm>[0] = async () => false;
    function Host() {
      const [a, sheet] = useConfirm();
      ask = a;
      return <>{sheet}</>;
    }
    await render(<Safe><Host /></Safe>);
    await act(async () => { void ask({ title: 'First', confirm: 'Delete first' }).then((yes) => answers.push(`first ${yes}`)); });
    await act(async () => { void ask({ title: 'Second', confirm: 'Delete second' }).then((yes) => answers.push(`second ${yes}`)); });
    expect(answers).toEqual(['first false']);
    expect(screen.queryByText('First')).toBeNull();
    await fireEvent.press(screen.getByText('Delete second'));
    expect(answers).toEqual(['first false', 'second true']);
  });
});

describe('keyboardLeaves', () => {
  const { OS } = Platform;
  afterEach(() => { Platform.OS = OS; });

  it('closes the keyboard on Android and is done once it has gone', async () => {
    Platform.OS = 'android';
    jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
    const gone = jest.fn();
    void charlie.keyboardLeaves()!.then(gone);
    expect(dismiss).toHaveBeenCalled();
    await wait(300);
    expect(gone).not.toHaveBeenCalled();
    await wait(100);
    expect(gone).toHaveBeenCalled();
  });

  it('has nothing to wait for on an iPhone, or with no keyboard up', () => {
    Platform.OS = 'ios';
    const up = jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
    expect(charlie.keyboardLeaves()).toBeNull();
    Platform.OS = 'android';
    up.mockReturnValue(false);
    expect(charlie.keyboardLeaves()).toBeNull();
  });
});

describe.each([['useConfirm', Question], ['ChoiceSheet', Choices], ['ActionSheet', Actions], ['a window of the app\'s own', Own]])('%s, opened while the keyboard is up', (_name, Panel) => {
  const { OS } = Platform;
  beforeEach(() => { jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true); });
  afterEach(() => { Platform.OS = OS; });

  it('waits on Android until the keyboard has closed, so the page beneath comes back down', async () => {
    Platform.OS = 'android';
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    await render(page(Panel));
    await open();
    expect(dismiss).toHaveBeenCalled();
    expect(screen.queryByText('Panel')).toBeNull();
    await wait(400);
    expect(screen.getByText('Panel')).toBeOnTheScreen();
    expect(done).not.toHaveBeenCalled();
  });

  it('waits on an iPhone only until the field has let go of it', async () => {
    Platform.OS = 'ios';
    await render(page(Panel));
    await open();
    expect(screen.queryByText('Panel')).toBeNull();
    await act(async () => { jest.advanceTimersByTime(50); });
    expect(screen.getByText('Panel')).toBeOnTheScreen();
  });
});
