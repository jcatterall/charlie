import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Disclosure } from '../components/lists';
import { Button, Spinner, Text } from '../components/primitives';
import { ActionSheet, ChoiceSheet } from '../components/sheets';
import { Skeleton } from '../components/Skeleton';
import { ToastBar, ToastProvider, useToast, type ToastInput } from '../components/toast';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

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
    expect(styleOf(group).opacity).toBeUndefined();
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
