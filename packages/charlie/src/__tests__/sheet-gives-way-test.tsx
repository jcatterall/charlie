import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';
import { AppState, Modal, Platform, type AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import * as charlie from '../index';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const { ActionSheet, ChoiceSheet, PageInFront, Text, useConfirm, useGivesWay } = charlie;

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
    <Modal visible={open && !away}><Text>Panel</Text><Text onPress={() => { setOpen(false); done(true); }}>Delete</Text></Modal></>;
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

  it('is left without an answer when the app goes away, and can be opened again on coming back', async () => {
    await render(page(Panel));
    await open();
    await app('inactive', 'background');
    expect(screen.queryByText('Panel')).toBeNull();
    await app('active');
    await wait(1000);
    await works();
  });

  it('stays while the app is only covered for a moment', async () => {
    await render(page(Panel));
    await open();
    await app('inactive', 'active');
    expect(screen.getByText('Panel')).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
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

  it('does not open while the app is away', async () => {
    const before = AppState.currentState;
    Object.assign(AppState, { currentState: 'background' });
    await render(page(Panel));
    await open();
    expect(screen.queryByText('Panel')).toBeNull();
    Object.assign(AppState, { currentState: before });
    await works();
  });

  // Android says the app has gone away for the list of open apps, a permission's question or the share sheet, and leaves the panel up.
  it.each([['on Android', 'android'], ['in a browser when another tab is chosen', 'web']] as const)('stays %s', async (_where, os) => {
    jest.replaceProperty(Platform, 'OS', os);
    await render(page(Panel));
    await open();
    await app('background', 'active');
    expect(screen.getByText('Panel')).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
  });

  it('listens for nothing once it has closed or its page has gone', async () => {
    const { unmount } = await render(page(Panel));
    const before = listeners.length;
    await open();
    expect(listeners.length).toBe(before + 1);
    await fireEvent.press(screen.getByText('Delete'));
    await wait(1000);
    expect(listeners.length).toBe(before);
    await open();
    await unmount();
    expect(listeners.length).toBe(0);
  });
});

describe('a panel on its way out', () => {
  it('goes at once when the app goes away, and is not answered twice', async () => {
    await render(page(Choices));
    await open();
    await fireEvent.press(screen.getByText('Cancel'));
    expect(screen.getByText('Panel', { includeHiddenElements: true })).toBeTruthy();
    await app('background');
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
