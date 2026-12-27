import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Disclosure, GroupRow, ListGroup } from '../components/lists';
import { Reveal } from '../components/Reveal';
import { Button, FormError, Segmented, Spinner, Text } from '../components/primitives';
import { ActionSheet, ChoiceSheet } from '../components/sheets';
import { Skeleton } from '../components/Skeleton';
import { ToastBar, ToastProvider, useToast, type ToastInput } from '../components/toast';
import { defaultTheme } from '../theme';
import { styleNow, styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

/** Whether the phone's Reduce Motion setting is on, for the next render. */
let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 34 } };
const color = defaultTheme.palettes.light;

function stillMotion() {
  mockReduced = true;
  return { mockRestore: () => { mockReduced = false; } };
}

describe('ToastBar', () => {
  it('runs its actions, which are at least 48 points to tap', async () => {
    const undo = jest.fn();
    await render(<ToastBar message="Entry saved" actions={[{ label: 'Undo', onPress: undo }]} />);
    const button = screen.getByRole('button', { name: 'Undo' });
    expect(tapHeight(button)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(button);
    expect(undo).toHaveBeenCalled();
  });
  it('shows the area\'s badge and a second line', async () => {
    await render(<ToastBar message="Watered" detail="Basil" area="milk" actions={[]} />);
    expect(styleOf(screen.getByTestId('badge-milk'))).toMatchObject({ backgroundColor: color.milk });
    expect(screen.getByText('Basil')).toBeTruthy();
  });
  it('draws the time left to undo, and leaves it out with Reduce Motion on', async () => {
    const { rerender } = await render(<ToastBar message="Saved" actions={[]} lifeMs={8000} />);
    expect(screen.getByTestId('toast-time-left')).toBeTruthy();
    const still = stillMotion();
    await rerender(<ToastBar message="Saved" actions={[]} lifeMs={8000} />);
    still.mockRestore();
    expect(screen.queryByTestId('toast-time-left')).toBeNull();
    expect(screen.getByText('Saved')).toBeTruthy();
  });
});

describe('a leaving toast', () => {
  const exit = () => screen.getByText('Saved').parent!.parent!.props.exiting;
  it('drops away, and with Reduce Motion on is simply gone', async () => {
    const { rerender } = await render(<ToastBar message="Saved" actions={[]} />);
    expect(exit()).toBeDefined();
    const still = stillMotion();
    await rerender(<ToastBar key="still" message="Saved" actions={[]} />);
    expect(exit()).toBeUndefined();
    still.mockRestore();
  });
});

describe('ToastProvider', () => {
  let show: (t: ToastInput) => void = () => {};
  function Trigger() {
    show = useToast();
    return <Text>page</Text>;
  }
  const mount = () => render(<GestureHandlerRootView><SafeAreaProvider initialMetrics={METRICS}><ToastProvider><Trigger /></ToastProvider></SafeAreaProvider></GestureHandlerRootView>);

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows a toast, announces it, and hides it after 8 seconds', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions');
    await mount();
    await act(async () => show({ message: 'Entry saved', detail: 'Basil' }));
    expect(screen.getByText('Entry saved')).toBeTruthy();
    expect(announce).toHaveBeenCalledWith('Entry saved.', { queue: true });
    await act(async () => { jest.advanceTimersByTime(8001); });
    expect(screen.queryByText('Entry saved')).toBeNull();
  });
  it('Undo puts things back and closes the toast; a failed undo says so', async () => {
    const undo = jest.fn(() => Promise.reject(new Error('offline')));
    await mount();
    await act(async () => show({ message: 'Entry deleted', undo }));
    await act(async () => { jest.advanceTimersByTime(401); });
    await act(async () => { fireEvent.press(screen.getByRole('button', { name: 'Undo' })); });
    expect(undo).toHaveBeenCalled();
    expect(screen.queryByText('Entry deleted')).toBeNull();
    expect(screen.getByText('Could not undo')).toBeTruthy();
  });
});

describe('Segmented', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const segments = (value: string) => <Segmented options={[['day', 'Day'], ['week', 'Week'], ['year', 'Year']]} value={value} onChange={() => {}} />;
  const layOut = async (width: number) => {
    for (const [i, name] of ['Day', 'Week', 'Year'].entries()) await fireEvent(screen.getByRole('tab', { name }), 'layout', { nativeEvent: { layout: { x: 4 + i * width, y: 4, width, height: 40 } } });
  };
  const fillX = () => (styleNow(screen.getByTestId('segment-fill')).transform as { translateX: number }[])[0]!.translateX;
  const filled = (name: string) => styleOf(screen.getByRole('tab', { name })).backgroundColor === color.primary;
  const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

  it('takes the colour of the area the chosen view belongs to, and the usual look with none', async () => {
    const of = (value: 'day' | 'week') => <Segmented options={[['day', 'Day'], ['week', 'Week']]} areas={{ day: 'mint' }} value={value} onChange={() => {}} />;
    const { rerender } = await render(of('day'));
    const own = styleOf(screen.getByRole('tab', { name: 'Day' })).backgroundColor;
    expect(own).not.toBe(color.primary);
    expect(own).not.toBe('transparent');
    await rerender(of('week'));
    expect(filled('Week')).toBe(true);
    for (const name of ['Day', 'Week']) await fireEvent(screen.getByRole('tab', { name }), 'layout', { nativeEvent: { layout: { x: 4, y: 4, width: 100, height: 40 } } });
    await rerender(of('day'));
    expect(styleOf(screen.getByTestId('segment-fill')).backgroundColor).toBe(own);
  });

  it('shows the choice from the first frame, then slides its fill to a new one', async () => {
    const { rerender } = await render(segments('day'));
    expect(filled('Day')).toBe(true);
    await layOut(100);
    expect(filled('Day')).toBe(false);
    expect(fillX()).toBe(4);
    await rerender(segments('year'));
    await wait(100);
    expect(fillX()).toBeGreaterThan(4);
    expect(fillX()).toBeLessThan(204);
    await wait(1000);
    expect(fillX()).toBeCloseTo(204);
  });
  it('does not slide when the track is laid out afresh, as when the phone is turned', async () => {
    await render(segments('week'));
    await layOut(100);
    await layOut(200);
    await wait(16);
    expect(fillX()).toBe(204);
  });
  it('is simply there with Reduce Motion on', async () => {
    const still = stillMotion();
    const { rerender } = await render(segments('day'));
    await layOut(100);
    await rerender(segments('year'));
    still.mockRestore();
    expect(screen.queryByTestId('segment-fill')).toBeNull();
    expect(filled('Year')).toBe(true);
  });
});

describe('a disclosure\'s arrow', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const row = (open: boolean) => <Disclosure title="More" open={open}><Text>Detail</Text></Disclosure>;
  const turn = () => parseFloat((styleNow(screen.getByTestId('chevron-turn')).transform as { rotate: string }[])[0]!.rotate);
  it('turns to point up as the row opens', async () => {
    const { rerender } = await render(row(false));
    expect(turn()).toBe(0);
    await rerender(row(true));
    await act(async () => { jest.advanceTimersByTime(80); });
    expect(turn()).toBeGreaterThan(0);
    expect(turn()).toBeLessThan(180);
    await act(async () => { jest.advanceTimersByTime(300); });
    expect(turn()).toBe(180);
  });
  it('points up at once with Reduce Motion on', async () => {
    const still = stillMotion();
    const { rerender } = await render(row(false));
    await rerender(row(true));
    still.mockRestore();
    await act(async () => { jest.advanceTimersByTime(16); });
    expect(turn()).toBe(180);
  });
});

describe('a choice sheet on its way in', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => { mockReduced = false; jest.useRealTimers(); });
  const rise = () => screen.getByTestId('choice-rise');
  const drop = () => (styleNow(rise()).transform as { translateY: number }[])[0]!.translateY;
  const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
  const laidOut = (y: number, height: number) => fireEvent(rise(), 'layout', { nativeEvent: { layout: { x: 0, y, width: 390, height } } });
  const show = () => render(<SafeAreaProvider initialMetrics={METRICS}><ChoiceSheet visible title="Pick" choices={[]} onClose={() => {}} /></SafeAreaProvider>);

  // Android gives a new window its full height a moment after the panel is first laid out in it.
  it('rises from below by its own height, and only once, however its window settles', async () => {
    await show();
    expect(drop()).toBeGreaterThan(METRICS.frame.height);
    await laidOut(344, 300);
    await wait(16);
    expect(drop()).toBeLessThanOrEqual(300);
    await wait(140);
    const half = drop();
    expect(half).toBeGreaterThan(0);
    await laidOut(544, 300);
    expect(drop()).toBeLessThanOrEqual(half);
    await wait(300);
    expect(drop()).toBe(0);
  });

  it('is simply there with Reduce Motion on', async () => {
    mockReduced = true;
    await show();
    expect(drop()).toBe(0);
    await laidOut(544, 300);
    await wait(16);
    expect(drop()).toBe(0);
  });
});

describe('a choice sheet on its way out', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const hidden = { includeHiddenElements: true };
  const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
  const calls = { choose: jest.fn(), cancel: jest.fn() };
  let open: (visible: boolean) => void = () => {};
  function Page({ keeps }: { keeps?: boolean }) {
    const [visible, setVisible] = useState(true);
    open = setVisible;
    return (
      <SafeAreaProvider initialMetrics={METRICS}>
        <ChoiceSheet visible={visible} title="Pick" choices={[{ label: 'Rose', onPress: calls.choose }]} onClose={() => { if (!keeps) setVisible(false); }} onCancel={calls.cancel} />
      </SafeAreaProvider>
    );
  }
  const show = async (keeps?: boolean) => {
    calls.choose.mockClear();
    calls.cancel.mockClear();
    await render(<Page keeps={keeps} />);
    await fireEvent(screen.getByTestId('choice-panel'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 300 } } });
  };
  const drop = () => (styleNow(screen.getByTestId('choice-panel', hidden)).transform as { translateY: number }[])[0]!.translateY;
  const drag = async (down: number, velocityY = 0, end: State = State.END) => {
    await act(async () => {
      fireGestureHandler(getByGestureTestId('sheet-drag'), [{ state: State.BEGAN }, { state: State.ACTIVE, translationY: down / 2 }, { translationY: down, velocityY }, { state: end, translationY: down, velocityY }]);
    });
    // What the finger did reaches the screen a moment later.
    await wait(1);
  };
  const cancelButton = () => screen.getByRole('button', { name: 'Cancel' });

  it('slides back down when left without a choice, telling the screen at once and taking no more taps', async () => {
    await show();
    await fireEvent.press(cancelButton());
    expect(calls.cancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Pick')).toBeNull();
    expect(screen.getByTestId('choice-panel', hidden).props.pointerEvents).toBe('none');
    await wait(100);
    expect(drop()).toBeGreaterThan(0);
    await wait(100);
    expect(screen.queryByTestId('choice-panel', hidden)).toBeNull();
  });
  it('closes at once for a choice, and holds nothing up', async () => {
    await show();
    await fireEvent.press(screen.getByRole('button', { name: 'Rose' }));
    expect(calls.choose).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('choice-panel', hidden)).toBeNull();
  });
  it.each([
    ['a third of its height', 120, 0],
    ['a short way with a flick', 30, 1200],
  ])('closes when dragged down %s, which chooses nothing', async (_how, down, speed) => {
    await show();
    await drag(down, speed);
    await wait(300);
    expect(calls.cancel).toHaveBeenCalledTimes(1);
    expect(calls.choose).not.toHaveBeenCalled();
    expect(screen.queryByTestId('choice-panel', hidden)).toBeNull();
  });
  it.each([['a short way down', 40], ['up', -200]])('stays when dragged %s, and comes back to its place', async (_how, down) => {
    await show();
    await drag(down);
    await wait(1000);
    expect(calls.cancel).not.toHaveBeenCalled();
    expect(drop()).toBeCloseTo(0);
  });
  it('stays when something else takes the touch, however far down it was', async () => {
    await show();
    await drag(250, 1200, State.CANCELLED);
    await wait(1000);
    expect(calls.cancel).not.toHaveBeenCalled();
    expect(drop()).toBeCloseTo(0);
  });
  it('can be opened again before it has gone', async () => {
    await show();
    await fireEvent.press(cancelButton());
    await wait(80);
    await act(async () => open(true));
    await wait(1000);
    expect(screen.getByText('Pick')).toBeTruthy();
    expect(drop()).toBe(0);
    await fireEvent.press(cancelButton());
    expect(calls.cancel).toHaveBeenCalledTimes(2);
  });
  it('comes back when the screen keeps it open', async () => {
    await show(true);
    await drag(200);
    await wait(1000);
    expect(drop()).toBeCloseTo(0);
    await fireEvent.press(cancelButton());
    expect(calls.cancel).toHaveBeenCalledTimes(2);
  });
  it('goes at once with Reduce Motion on, and can still be dragged away', async () => {
    const still = stillMotion();
    await show();
    await drag(200);
    expect(calls.cancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('choice-panel', hidden)).toBeNull();
    await act(async () => open(true));
    await wait(16);
    expect(drop()).toBe(0);
    await fireEvent.press(cancelButton());
    expect(screen.queryByTestId('choice-panel', hidden)).toBeNull();
    still.mockRestore();
  });
});

describe('rows that come and go', () => {
  type Slides = Record<'layout' | 'entering' | 'exiting', unknown>;
  const wrap = (words: string) => {
    let node = screen.getByText(words).parent;
    while (node && node.props.testID !== 'list-row') node = node.parent;
    return node!.props as Slides;
  };
  const list = (names: string[], more: { glide?: boolean; onRemove?: () => void } = {}) => (
    <GestureHandlerRootView><ListGroup glide={more.glide}>{names.map((n) => <GroupRow key={n} title={n} onRemove={more.onRemove} />)}</ListGroup></GestureHandlerRootView>
  );
  const slides = (words: string) => ['layout', 'entering', 'exiting'].map((k) => !!wrap(words)[k as keyof Slides]);

  it('slide when a row can be removed, or when asked to', async () => {
    await render(list(['Basil', 'Fern'], { onRemove: () => {} }));
    expect(slides('Fern')).toEqual([true, true, true]);
    await screen.unmount();
    await render(list(['Basil', 'Fern'], { glide: true }));
    expect(slides('Fern')).toEqual([true, true, true]);
  });
  it('stay plain in a list that never changes, and with Reduce Motion on', async () => {
    await render(list(['Basil', 'Fern']));
    expect(slides('Fern')).toEqual([false, false, false]);
    await screen.unmount();
    const still = stillMotion();
    await render(list(['Basil', 'Fern'], { onRemove: () => {} }));
    expect(slides('Fern')).toEqual([false, false, false]);
    still.mockRestore();
  });
  it('keep what they hold when a row above them goes', async () => {
    const rows = (names: string[]) => <ListGroup>{names.map((n) => <Disclosure key={n} title={n}><Text>{`About ${n}`}</Text></Disclosure>)}</ListGroup>;
    const { rerender } = await render(rows(['Basil', 'Fern']));
    await fireEvent.press(screen.getByRole('button', { name: 'Fern' }));
    await rerender(rows(['Fern']));
    expect(screen.getByText('About Fern')).toBeTruthy();
  });
});

describe('Reveal', () => {
  const entering = () => screen.getByTestId('more').props.entering;
  const more = (open: boolean) => <Reveal open={open} testID="more"><Text>How much</Text></Reveal>;
  it('fades in when it opens, is there at once when open from the start, and goes at once', async () => {
    const { rerender } = await render(more(true));
    expect(entering()).toBeUndefined();
    await rerender(more(false));
    expect(screen.queryByText('How much')).toBeNull();
    await rerender(more(true));
    expect(entering()).toBeDefined();
  });
  it('is there at once with Reduce Motion on', async () => {
    const still = stillMotion();
    const { rerender } = await render(more(false));
    await rerender(more(true));
    still.mockRestore();
    expect(screen.getByText('How much')).toBeTruthy();
    expect(entering()).toBeUndefined();
  });
  it('brings in a form\'s error, and leaves nothing behind when it is put right', async () => {
    const { rerender } = await render(<FormError />);
    expect(screen.toJSON()).toBeNull();
    await rerender(<FormError message="Enter a name" />);
    expect(screen.getByRole('alert', { name: 'Enter a name' })).toBeTruthy();
    await rerender(<FormError message={null} />);
    expect(screen.toJSON()).toBeNull();
  });
});

describe('Reduce Motion: every animation has a complete still version', () => {
  it('a choice sheet appears without sliding or fading', async () => {
    const still = stillMotion();
    await render(<SafeAreaProvider initialMetrics={METRICS}><ChoiceSheet visible title="Pick" choices={[]} onClose={() => {}} /></SafeAreaProvider>);
    still.mockRestore();
    expect(screen.getByRole('header', { name: 'Pick' })).toBeTruthy();
    let node = screen.getByRole('header', { name: 'Pick' }) as { props: Record<string, unknown>; parent: unknown } | null;
    while (node && node.props.animationType === undefined) node = node.parent as typeof node;
    expect(node?.props.animationType).toBe('none');
  });
  it('a skeleton is still and fully drawn, and is one "Loading" to a screen reader', async () => {
    const still = stillMotion();
    await render(<Skeleton lines={3} />);
    still.mockRestore();
    const group = screen.getByRole('progressbar', { name: 'Loading' });
    expect(styleOf(group).opacity ?? 1).toBe(1);
    expect(screen.getAllByTestId('skeleton-line', { includeHiddenElements: true })).toHaveLength(3);
  });
  it('an action sheet appears without sliding or fading', async () => {
    const still = stillMotion();
    await render(<SafeAreaProvider initialMetrics={METRICS}><ActionSheet visible title="Basil" actions={[]} onClose={() => {}} /></SafeAreaProvider>);
    still.mockRestore();
    let node = screen.getByRole('header', { name: 'Basil' }) as { props: Record<string, unknown>; parent: unknown } | null;
    while (node && node.props.animationType === undefined) node = node.parent as typeof node;
    expect(node?.props.animationType).toBe('none');
  });
  it('a spinner is three still dots of the spinner\'s size, with its spoken label', async () => {
    const still = stillMotion();
    await render(<Spinner label="Connecting" />);
    still.mockRestore();
    const dots = screen.getByLabelText('Connecting');
    expect(dots.props.testID).toBe('spinner-still');
    expect(styleOf(dots)).toMatchObject({ width: 20, height: 20 });
    expect(dots.children).toHaveLength(3);
    expect(styleOf(dots.children[0] as never)).toMatchObject({ backgroundColor: color.muted });
  });
  it('a loading button shows the still spinner in its text colour, and is still busy', async () => {
    const still = stillMotion();
    await render(<Button label="Save plant" loading onPress={() => {}} />);
    still.mockRestore();
    expect(screen.getByRole('button', { name: 'Save plant', busy: true })).toBeTruthy();
    const dots = screen.getByTestId('spinner-still', { includeHiddenElements: true });
    expect(styleOf(dots.children[0] as never)).toMatchObject({ backgroundColor: color.onPrimary });
  });
  it('a disclosure\'s detail is there at once, with no entering animation', async () => {
    const still = stillMotion();
    await render(<Disclosure title="More" defaultOpen><Text>Detail</Text></Disclosure>);
    still.mockRestore();
    expect(screen.getByText('Detail')).toBeTruthy();
    expect(screen.getByTestId('disclosure-detail').props.entering).toBeUndefined();
  });
});
