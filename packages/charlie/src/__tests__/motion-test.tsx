import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Disclosure } from '../components/lists';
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
