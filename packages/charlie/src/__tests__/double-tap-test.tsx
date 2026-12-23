import { act, render, screen } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';
import { AccessibilityInfo, AppState, BackHandler, Platform, Pressable, StyleSheet, Text, View, type AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ActionSheet, ChoiceSheet, DoubleTapShield, useConfirm, useHoldTouches } from '../index';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const hidden = { includeHiddenElements: true };
const removed = jest.fn();
let screenReader = false;
let away: (s: AppStateStatus) => void = () => {};

type Place = { pageX: number; pageY: number };
/** Where every tap lands unless a test says otherwise, so a second one is on the first. */
const HERE: Place = { pageX: 200, pageY: 700 };
const ELSEWHERE: Place = { pageX: 60, pageY: 300 };

const pass = async (ms: number) => { for (let left = ms; left > 0; left -= 25) await act(async () => { jest.advanceTimersByTime(Math.min(left, 25)); }); };
const button = (name: string) => screen.queryAllByRole('button', { name, ...hidden }).at(-1);
/** A tap as a phone gives it: the app's shell sees the finger, and the button gets it only when nothing is over it and the shell does not take it first. */
async function tap(name: string, at = HERE) {
  const shell = screen.getByTestId('page-touches', hidden);
  const shield = screen.queryByTestId('page-shield', hidden);
  const { left = 0, top = 0, width = Infinity, height = Infinity } = shield ? (StyleSheet.flatten(shield.props.style) as Record<string, number>) : { left: Infinity };
  const covered = (at.pageX >= left && at.pageX <= left + width && at.pageY >= top && at.pageY <= top + height) || shell.props.onStartShouldSetResponderCapture({ nativeEvent: at });
  const target = button(name)!;
  await act(async () => {
    shell.props.onTouchStartCapture({ nativeEvent: at });
    shell.props.onTouchEndCapture({ nativeEvent: at });
  });
  if (!covered) await act(async () => { target.props.onClick({ nativeEvent: {}, persist: () => {}, stopPropagation: () => {}, preventDefault: () => {} }); });
}

const Remove = () => <Pressable accessibilityRole="button" onPress={removed}><Text>Remove plant</Text></Pressable>;
function App({ start = '/' }: { start?: string }) {
  const [page, setPage] = useState(start);
  return (
    <DoubleTapShield page={page} guarded={(p) => p === '/form'}>
      <Remove />
      {page === '/form' ? <Pressable accessibilityRole="button" onPress={() => setPage('/')}><Text>Save</Text></Pressable>
        : <Pressable accessibilityRole="button" onPress={() => setPage('/form')}><Text>Add plant</Text></Pressable>}
    </DoubleTapShield>
  );
}

function Asks() {
  const [ask, sheet] = useConfirm();
  return <><Pressable accessibilityRole="button" onPress={() => { void ask({ title: 'Panel', confirm: 'Delete' }); }}><Text>Open</Text></Pressable>{sheet}</>;
}
function Chooses({ Sheet }: { Sheet: (p: { visible: boolean; onClose: () => void }) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><Pressable accessibilityRole="button" onPress={() => setOpen(true)}><Text>Open</Text></Pressable><Sheet visible={open} onClose={() => setOpen(false)} /></>;
}
const PANELS: [string, () => ReactNode][] = [
  ['useConfirm', Asks],
  ['ChoiceSheet', () => <Chooses Sheet={(p) => <ChoiceSheet title="Panel" choices={[{ label: 'Delete', onPress: () => {} }]} {...p} />} />],
  ['ActionSheet', () => <Chooses Sheet={(p) => <ActionSheet title="Panel" actions={[{ label: 'Delete', onPress: () => {} }]} {...p} />} />],
];

/** From the first tap to the second, as measured on phones. */
const GAPS = [80, 150, 300, 513];

beforeEach(() => {
  jest.useFakeTimers();
  removed.mockClear();
  screenReader = false;
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockImplementation(async () => screenReader);
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, l) => {
    away = l as typeof away;
    return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
  });
});
afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

describe('the second tap of a double tap', () => {
  it.each(GAPS)('that closed a form, %d ms later, does not press what was under it', async (gap) => {
    await render(<App start="/form" />);
    await tap('Save');
    await pass(gap);
    await tap('Remove plant');
    expect(removed).not.toHaveBeenCalled();
    await pass(610 - gap);
    await tap('Remove plant');
    expect(removed).toHaveBeenCalledTimes(1);
  });

  describe.each(PANELS)('on %s', (_name, Panel) => {
    const app = <SafeAreaProvider initialMetrics={METRICS}><DoubleTapShield page="/" guarded={() => false}><Remove /><Panel /></DoubleTapShield></SafeAreaProvider>;

    it.each(GAPS)('that opened it, %d ms later, does not answer it', async (gap) => {
      await render(app);
      await tap('Open');
      await pass(gap);
      await tap('Cancel');
      expect(screen.getByText('Panel')).toBeTruthy();
      await pass(610 - gap);
      await tap('Cancel');
      expect(screen.queryByText('Panel')).toBeNull();
    });

    it.each(['Cancel', 'Delete'].flatMap((answer) => GAPS.map((gap) => [answer, gap] as const)))('on %s, %d ms later, does not press what was under it', async (answer, gap) => {
      await render(app);
      await tap('Open');
      await pass(1000);
      await tap(answer);
      await pass(gap);
      await tap('Remove plant');
      expect(removed).not.toHaveBeenCalled();
      await pass(610 - gap);
      await tap('Remove plant');
      expect(removed).toHaveBeenCalledTimes(1);
    });
  });
});

describe('the shield keeps out of the way of', () => {
  it('a tap somewhere else, once the page has been there for 0.3 seconds', async () => {
    await render(<App start="/form" />);
    await tap('Save');
    await pass(200);
    await tap('Remove plant', ELSEWHERE);
    expect(removed).not.toHaveBeenCalled();
    await pass(125);
    await tap('Remove plant', ELSEWHERE);
    expect(removed).toHaveBeenCalledTimes(1);
  });

  it('a screen reader, whose double tap is one action', async () => {
    screenReader = true;
    await render(<App start="/form" />);
    await pass(25);
    await tap('Save');
    await tap('Remove plant');
    expect(removed).toHaveBeenCalledTimes(1);
  });

  it('someone who leaves the app and comes back', async () => {
    await render(<App start="/form" />);
    await tap('Save');
    await act(async () => { away('background'); });
    await tap('Remove plant');
    expect(removed).toHaveBeenCalledTimes(1);
  });
});

it('holds off a second press of Android’s Back after a form closes, and no longer', async () => {
  const remove = jest.fn();
  const add = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
  await render(<App start="/form" />);
  await tap('Save');
  expect(add).toHaveBeenCalledTimes(1);
  expect(add.mock.calls[0]![1]!({} as never)).toBe(true);
  await pass(575);
  expect(remove).not.toHaveBeenCalled();
  await pass(50);
  expect(remove).toHaveBeenCalled();
});

it('does nothing outside a shield', async () => {
  function Holds() {
    const hold = useHoldTouches();
    return <View testID="held" onLayout={() => hold()} />;
  }
  await render(<Holds />);
  expect(() => screen.getByTestId('held').props.onLayout()).not.toThrow();
});
