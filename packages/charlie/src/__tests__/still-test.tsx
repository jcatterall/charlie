import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import Animated, { getAnimatedStyle, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';

import { Skeleton } from '../components/Skeleton';
import { Text } from '../components/primitives';
import { defaultTheme, ThemeProvider, useStill } from '../theme';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let setReduceMotion: (on: boolean) => void = () => {};
const listen = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((name: string, f: (on: boolean) => void) => {
  if (name === 'reduceMotionChanged') setReduceMotion = f;
  return { remove: () => {} };
}) as never);

// The mock of worklets gives this helper no arguments in its types.
const animated = getAnimatedStyle as unknown as (node: unknown) => { opacity?: number };
const opacity = (node: unknown) => animated(node).opacity;
const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

function Says() {
  return <Text>{useStill() ? 'still' : 'moving'}</Text>;
}

/** An app's own animation, which knows nothing of charlie: it fades in over a second each time `run` changes. */
function AppsOwn({ run }: { run: number }) {
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.set(0);
    shown.set(withTiming(1, { duration: 1000 }));
  }, [run, shown]);
  return <Animated.View testID="apps-own" style={useAnimatedStyle(() => ({ opacity: shown.get() }))} />;
}

// Reanimated warns that its setting is overwritten, which is the point.
jest.spyOn(console, 'warn').mockImplementation(() => {});

describe('switching Reduce Motion while the app is open', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(async () => {
    await act(async () => setReduceMotion(false));
    jest.useRealTimers();
  });

  it('is known at once, both ways, from one listener however many ask', async () => {
    await render(<ThemeProvider theme={defaultTheme}><Says /><Says /></ThemeProvider>);
    expect(screen.getAllByText('moving')).toHaveLength(2);
    await act(async () => setReduceMotion(true));
    expect(screen.getAllByText('still')).toHaveLength(2);
    await act(async () => setReduceMotion(false));
    expect(screen.getAllByText('moving')).toHaveLength(2);
    expect(listen.mock.calls.filter(([name]) => name === 'reduceMotionChanged')).toHaveLength(1);
  });

  it('stops a skeleton that is already breathing, fully drawn, and lets it breathe again', async () => {
    await render(<ThemeProvider theme={defaultTheme}><Skeleton lines={1} /></ThemeProvider>);
    const bar = () => screen.getByRole('progressbar');
    await wait(450);
    expect(opacity(bar())).toBeLessThan(0.95);
    await act(async () => setReduceMotion(true));
    await wait(450);
    expect(opacity(bar()) ?? 1).toBe(1);
    await act(async () => setReduceMotion(false));
    await wait(450);
    expect(opacity(bar())).toBeLessThan(0.95);
  });

  it('reaches an animation of the app\'s own', async () => {
    const page = (run: number) => <ThemeProvider theme={defaultTheme}><AppsOwn run={run} /></ThemeProvider>;
    const { rerender } = await render(page(1));
    await wait(200);
    expect(opacity(screen.getByTestId('apps-own'))).toBeLessThan(0.9);
    await act(async () => setReduceMotion(true));
    await rerender(page(2));
    await wait(32);
    expect(opacity(screen.getByTestId('apps-own'))).toBe(1);
    await act(async () => setReduceMotion(false));
    await rerender(page(3));
    await wait(200);
    expect(opacity(screen.getByTestId('apps-own'))).toBeLessThan(0.9);
  });
});
