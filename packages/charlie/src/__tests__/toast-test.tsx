import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';
import { AccessibilityInfo, Keyboard, Platform } from 'react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Text } from '../components/primitives';
import { ToastBar, ToastProvider, useLife, useScreenReader, useToast, type ToastInput } from '../components/toast';
import { defaultTheme, duration } from '../theme';
import { throwMs } from '../components/throw';
import { styleNow, styleOf } from './helpers';

// The gesture library's worklets have no native runtime under jest.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const color = defaultTheme.palettes.light;
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 34 } };
const actions = (note = () => {}, undo = () => {}) => [{ label: 'Note', onPress: note }, { label: 'Undo', onPress: undo }];

/** The phone's text size. React Native's test setup starts it at 2. */
function textScale(fontScale: number) {
  const window = ReactNative.Dimensions.get('window');
  ReactNative.Dimensions.set({ window: { ...window, fontScale }, screen: { ...window, fontScale } });
}

describe('ToastBar', () => {
  it('is the dark bar colour with a faint edge, and its words are the bar\'s own text colour', async () => {
    await render(<ToastBar message="Saved" detail="09:00" actions={actions()} />);
    const bar = styleOf(screen.getByText('Saved').parent!.parent!);
    expect(bar).toMatchObject({ backgroundColor: color.bar, borderWidth: 1 });
    expect(styleOf(screen.getByText('Saved'))).toMatchObject({ color: color.onBar });
  });
  it.each([[1, 64], [2, 128]])('moves its buttons together to a row of their own when its words have no room, at %s times the text size', async (fontScale, least) => {
    textScale(fontScale);
    await render(<ToastBar message="Basil watered" actions={actions()} />);
    const words = screen.getByLabelText('Basil watered');
    expect(styleOf(words)).toMatchObject({ flex: 1, minWidth: least });
    expect(styleOf(words.parent!)).toMatchObject({ flexWrap: 'wrap' });
    const buttons = screen.getByRole('button', { name: 'Undo' }).parent!;
    expect(buttons).toBe(screen.getByRole('button', { name: 'Note' }).parent);
    expect(styleOf(buttons)).toMatchObject({ marginLeft: 'auto' });
  });
});

describe('a toast for a screen reader', () => {
  it('is spoken when it appears on both phones, and says Undo is there only when it is', async () => {
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
    say.mockClear();
    const { rerender } = await render(<ToastBar message="Basil watered" actions={actions()} />);
    expect(say).toHaveBeenCalledWith('Basil watered. Undo available', { queue: true });
    // A small line added later is not a new toast, so nothing is said twice.
    await rerender(<ToastBar message="Basil watered" detail="Number 300." actions={actions()} />);
    expect(say).toHaveBeenCalledTimes(1);
    await render(<ToastBar message="Undone" actions={[]} />);
    expect(say).toHaveBeenLastCalledWith('Undone.', { queue: true });
    say.mockRestore();
  });

  it.each(['android', 'web'] as const)('on %s is said the plain way: the queued call is iPhone\'s, and the web has no such function', async (os) => {
    const was = Platform.OS;
    const queued = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => { throw new Error('not a function'); });
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    say.mockClear();
    Platform.OS = os;
    try {
      await render(<ToastBar message="Basil watered" actions={actions()} />);
      expect(say.mock.calls).toEqual([['Basil watered. Undo available']]);
    } finally {
      Platform.OS = was;
      queued.mockRestore();
      say.mockRestore();
    }
  });

  it('offers its buttons and Dismiss as actions on its message, and keeps the buttons as stops of their own', async () => {
    const undo = jest.fn();
    const note = jest.fn();
    const dismiss = jest.fn();
    await render(<GestureHandlerRootView><ToastBar message="Basil watered" detail="Number 300." onDismiss={dismiss} actions={actions(note, undo)} /></GestureHandlerRootView>);
    const said = screen.getByLabelText('Basil watered. Number 300.');
    expect(said.props.accessibilityActions.map((a: { label: string }) => a.label)).toEqual(['Note', 'Undo', 'Dismiss']);
    for (const name of ['Note', 'Undo', 'Dismiss']) await fireEvent(said, 'accessibilityAction', { nativeEvent: { actionName: name } });
    expect([note, undo, dismiss].map((f) => f.mock.calls.length)).toEqual([1, 1, 1]);
    expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Note' })).toBeTruthy();
  });

  it('shows no countdown line while its time is held', async () => {
    await render(<ToastBar message="Saved" actions={actions()} lifeMs={undefined} />);
    expect(screen.queryByTestId('toast-time-left')).toBeNull();
  });
});

describe('swiping a toast away', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  type End = { translationX?: number; translationY?: number; velocityX?: number; velocityY?: number };
  /** Shows a toast 300 points wide, drags it to `end` and lets go. */
  const swipe = async (end: End) => {
    const calls = { dismiss: jest.fn(), note: jest.fn(), undo: jest.fn() };
    await render(<GestureHandlerRootView><ToastBar message="Basil watered" onDismiss={calls.dismiss} actions={actions(calls.note, calls.undo)} /></GestureHandlerRootView>);
    await fireEvent(screen.getByTestId('toast-swipe-bar'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 60 } } });
    const move = { translationX: 0, translationY: 0, velocityX: 0, velocityY: 0, ...end };
    await act(async () => {
      fireGestureHandler(getByGestureTestId('toast-swipe'), [{ state: State.BEGAN }, { state: State.ACTIVE, ...move, translationX: move.translationX / 2, translationY: move.translationY / 2 }, move, { state: State.END, ...move }]);
    });
    await act(async () => { jest.advanceTimersByTime(1000); });
    return calls;
  };

  it.each([
    ['left, past a third of its width', { translationX: -120 }],
    ['right, past a third of its width', { translationX: 120 }],
    ['down 40 points or more', { translationY: 50 }],
    ['sideways with a quick flick, however short', { translationX: 30, velocityX: 900 }],
    ['down with a quick flick, however short', { translationY: 15, velocityY: 900 }],
  ])('goes when swiped %s, and presses none of its buttons', async (_name, end) => {
    const calls = await swipe(end);
    expect(calls.dismiss).toHaveBeenCalledTimes(1);
    expect(calls.undo).not.toHaveBeenCalled();
    expect(calls.note).not.toHaveBeenCalled();
  });

  // Android starts counting from the point the swipe began, so its first update has not moved.
  it.each([
    ['down', { translationY: 50 }],
    ['left', { translationX: -120 }],
  ])('goes when swiped %s on Android, whose first update has not moved', async (_name, end) => {
    const dismiss = jest.fn();
    await render(<GestureHandlerRootView><ToastBar message="Basil watered" onDismiss={dismiss} actions={[]} /></GestureHandlerRootView>);
    await fireEvent(screen.getByTestId('toast-swipe-bar'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 60 } } });
    const at = (share: number) => ({ translationX: ('translationX' in end ? end.translationX : 0) * share, translationY: ('translationY' in end ? end.translationY : 0) * share, velocityX: 0, velocityY: 0 });
    await act(async () => {
      fireGestureHandler(getByGestureTestId('toast-swipe'), [{ state: State.BEGAN, ...at(0) }, { state: State.ACTIVE, ...at(0) }, at(0), at(0.5), at(1), { state: State.END, ...at(1) }]);
    });
    await act(async () => { jest.advanceTimersByTime(1000); });
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a short way sideways', { translationX: 60 }],
    ['a short way down', { translationY: 20 }],
    ['up', { translationY: -200, velocityY: -900 }],
    ['sideways, then flicked back the way it came', { translationX: 40, velocityX: -900 }],
  ])('stays when dragged %s', async (_name, end) => {
    const calls = await swipe(end);
    expect(calls.dismiss).not.toHaveBeenCalled();
    expect(calls.undo).not.toHaveBeenCalled();
  });

  const bar = () => screen.getByTestId('toast-swipe-bar', { includeHiddenElements: true });
  const at = () => Object.assign({}, ...(styleNow(bar()).transform as object[])) as { translateX: number; translateY: number };
  const send = async (events: object[]) => {
    await act(async () => { fireGestureHandler(getByGestureTestId('toast-swipe'), events as never); });
    await act(async () => { jest.advanceTimersByTime(1); });
  };
  const shown = async () => {
    const dismiss = jest.fn();
    await render(<GestureHandlerRootView><ToastBar message="Basil watered" onDismiss={dismiss} actions={actions()} /></GestureHandlerRootView>);
    await fireEvent(bar(), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 60 } } });
    return dismiss;
  };

  it('takes no more taps once it is thrown, and is gone within its leaving time', async () => {
    const dismiss = await shown();
    await send([{ state: State.BEGAN }, { state: State.ACTIVE, translationX: 60 }, { translationX: 120 }, { state: State.END, translationX: 120 }]);
    expect(bar().props.pointerEvents).toBe('none');
    await act(async () => { jest.advanceTimersByTime(duration.leave); });
    expect(dismiss).toHaveBeenCalledTimes(1);
  });
  it('springs back when let go too soon, or when something else takes the touch, however far it was', async () => {
    for (const [end, far] of [[State.END, 60], [State.CANCELLED, 60], [State.CANCELLED, 200]] as const) {
      const dismiss = await shown();
      await send([{ state: State.BEGAN }, { state: State.ACTIVE, translationX: 30 }, { translationX: far }, { state: end, translationX: far }]);
      expect(at().translateX).toBeGreaterThan(0);
      await act(async () => { jest.advanceTimersByTime(1500); });
      expect(at().translateX).toBeCloseTo(0);
      expect(dismiss).not.toHaveBeenCalled();
      await screen.unmount();
    }
  });
  it('leaves as fast as it was thrown, and never slower than its longest time', () => {
    expect(throwMs(200, 0, 160)).toBe(160);
    expect(throwMs(200, -4000, 160)).toBe(100);
    expect(throwMs(200, 90000, 160)).toBe(60);
  });

  it('still takes a tap on its buttons', async () => {
    const note = jest.fn(), undo = jest.fn(), dismiss = jest.fn();
    await render(<GestureHandlerRootView><ToastBar message="Basil watered" onDismiss={dismiss} actions={actions(note, undo)} /></GestureHandlerRootView>);
    await fireEvent.press(screen.getByRole('button', { name: 'Note' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect([note, undo, dismiss].map((f) => f.mock.calls.length)).toEqual([1, 1, 0]);
  });

  it('cannot be swiped without onDismiss, and draws the same bar', async () => {
    await render(<ToastBar message="Saved" actions={[]} />);
    expect(screen.getByTestId('toast-swipe-bar')).toBeTruthy();
    expect(screen.getByLabelText('Saved').props.accessibilityActions).toEqual([]);
  });
});

describe('useLife, the time a toast stays', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const life = (held: boolean, onEnd: () => void, id: number | null = 1) => renderHook((p: { held: boolean; id: number | null }) => useLife(p.id, 8000, p.held, onEnd), { initialProps: { held, id } });

  it('ends after its time', async () => {
    const onEnd = jest.fn();
    await life(false, onEnd);
    await act(async () => { jest.advanceTimersByTime(7999); });
    expect(onEnd).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('does not run while held, and starts from full when let go', async () => {
    const onEnd = jest.fn();
    const { rerender } = await life(true, onEnd);
    await act(async () => { jest.advanceTimersByTime(60_000); });
    expect(onEnd).not.toHaveBeenCalled();
    await rerender({ held: false, id: 1 });
    await act(async () => { jest.advanceTimersByTime(7999); });
    expect(onEnd).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('gives a new toast a full life of its own', async () => {
    const onEnd = jest.fn();
    const { rerender } = await life(false, onEnd);
    await act(async () => { jest.advanceTimersByTime(5000); });
    await rerender({ held: false, id: 2 });
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(onEnd).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(3000); });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe('useScreenReader', () => {
  it('follows VoiceOver or TalkBack being turned on and off', async () => {
    let listener: (on: boolean) => void = () => {};
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((_name: string, fn: (on: boolean) => void) => { listener = fn; return { remove: () => {} }; }) as never);
    const { result } = await renderHook(() => useScreenReader());
    await act(async () => {});
    expect(result.current).toBe(true);
    await act(async () => listener(false));
    expect(result.current).toBe(false);
    jest.restoreAllMocks();
  });
});

describe('ToastProvider', () => {
  let show: (t: ToastInput) => void = () => {};
  function Trigger() {
    show = useToast();
    return <Text>page</Text>;
  }
  const mount = (held = false) => render(<GestureHandlerRootView><SafeAreaProvider initialMetrics={METRICS}><ToastProvider held={held}><Trigger /></ToastProvider></SafeAreaProvider></GestureHandlerRootView>);

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('keeps a toast while held, as under a sheet, and draws no countdown then', async () => {
    await mount(true);
    await act(async () => show({ message: 'Entry saved' }));
    await act(async () => { jest.advanceTimersByTime(60_000); });
    expect(screen.getByText('Entry saved')).toBeTruthy();
    expect(screen.queryByTestId('toast-time-left')).toBeNull();
  });

  it('with a screen reader on, keeps a toast with Undo until it is used or dismissed', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    await mount();
    await act(async () => {});
    await act(async () => show({ message: 'Entry saved', undo: () => {} }));
    await act(async () => { jest.advanceTimersByTime(60_000); });
    expect(screen.getByText('Entry saved')).toBeTruthy();
    await fireEvent(screen.getByLabelText('Entry saved'), 'accessibilityAction', { nativeEvent: { actionName: 'Dismiss' } });
    expect(screen.queryByText('Entry saved')).toBeNull();
  });

  it('stays as long as the phone\'s own setting asks, when that is longer', async () => {
    jest.spyOn(AccessibilityInfo, 'getRecommendedTimeoutMillis').mockResolvedValue(20_000);
    await mount();
    await act(async () => show({ message: 'Entry saved' }));
    await act(async () => { jest.advanceTimersByTime(19_000); });
    expect(screen.getByText('Entry saved')).toBeTruthy();
    await act(async () => { jest.advanceTimersByTime(1001); });
    expect(screen.queryByText('Entry saved')).toBeNull();
  });

  // A question that closes gives the keyboard back to the field behind it, after the toast has come up.
  it.each([
    ['ios', 'keyboardWillShow', 'keyboardWillHide', 0],
    ['android', 'keyboardDidShow', 'keyboardDidHide', 34],
  ] as const)('on %s rests just above an open keyboard, and goes back down with it', async (os, shown, hidden, bar) => {
    jest.replaceProperty(Platform, 'OS', os);
    const heard: Record<string, (e: unknown) => void> = {};
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, f: (e: unknown) => void) => { heard[name] = f; return { remove: () => {} }; }) as never);
    await mount();
    await act(async () => show({ message: 'Basil removed', undo: () => {} }));
    const bottom = () => {
      let node = screen.getByText('Basil removed') as { props: { style?: unknown }; parent: unknown } | null;
      while (node && styleOf(node as never).bottom === undefined) node = node.parent as typeof node;
      return styleOf(node as never).bottom;
    };
    expect(bottom()).toBe(34 + 72);
    await act(async () => heard[shown]!({ endCoordinates: { height: 300 } }));
    expect(bottom()).toBe(300 + bar + 8);
    await act(async () => heard[hidden]!({}));
    expect(bottom()).toBe(34 + 72);
  });

  const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

  it('keeps taking taps in its place for a moment after its button is pressed, so a double tap never reaches what is under it', async () => {
    await mount();
    await act(async () => show({ message: 'Basil watered', undo: () => {} }));
    await fireEvent(screen.getByTestId('toast-place'), 'layout', { nativeEvent: { layout: { height: 62 } } });
    await wait(500);
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.queryByText('Basil watered')).toBeNull();
    expect(styleOf(screen.getByTestId('toast-left', { includeHiddenElements: true }))).toMatchObject({ bottom: 34 + 72, height: 62 });
    await wait(601);
    expect(screen.queryByTestId('toast-left', { includeHiddenElements: true })).toBeNull();
  });

  it('does not take the second tap of the double tap that raised it for its Undo', async () => {
    const undo = jest.fn();
    await mount();
    await act(async () => show({ message: 'Basil watered', undo }));
    await wait(300);
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Basil watered')).toBeTruthy();
    await wait(200);
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it('shows, counts down and goes on the web, whose AccessibilityInfo cannot queue words or say how long to wait', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    const lacks = ['announceForAccessibilityWithOptions', 'getRecommendedTimeoutMillis'] as const;
    const had = lacks.map((name) => AccessibilityInfo[name]);
    for (const name of lacks) Object.assign(AccessibilityInfo, { [name]: undefined });
    await mount();
    await act(async () => show({ message: 'Basil watered' }));
    const shown = screen.queryByText('Basil watered');
    await wait(9000);
    lacks.forEach((name, i) => Object.assign(AccessibilityInfo, { [name]: had[i] }));
    expect(shown).toBeTruthy();
    expect(screen.queryByText('Basil watered')).toBeNull();
  });
});

describe('on the web, where React Native has fewer screen reader calls', () => {
  const was = Platform.OS;
  beforeEach(() => { Platform.OS = 'web'; });
  afterEach(() => { Platform.OS = was; });

  it('shows a toast without asking for the longer time or whether a screen reader is on', async () => {
    const timeout = jest.spyOn(AccessibilityInfo, 'getRecommendedTimeoutMillis').mockImplementation(() => { throw new Error('not a function'); });
    const reader = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    reader.mockClear();
    const Show = () => {
      const toast = useToast();
      return <Text onPress={() => toast({ message: 'Basil watered' })}>Water</Text>;
    };
    await render(<SafeAreaProvider initialMetrics={METRICS}><GestureHandlerRootView><ToastProvider><Show /></ToastProvider></GestureHandlerRootView></SafeAreaProvider>);
    await fireEvent.press(screen.getByText('Water'));
    expect(screen.getByText('Basil watered')).toBeTruthy();
    expect(reader).not.toHaveBeenCalled();
    timeout.mockRestore();
    reader.mockRestore();
  });
});
