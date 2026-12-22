import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Keyboard, Platform, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Screen } from '../components/layout';
import { Text } from '../components/primitives';
import { showFoot } from '../components/sheetRoom';
import { styleOf } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const heard: Record<string, Set<(e: unknown) => void>> = {};
const emit = (name: string, e: unknown = {}) => act(async () => { heard[name]?.forEach((f) => f(e)); });
beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, f: (e: unknown) => void) => {
    (heard[name] ??= new Set()).add(f);
    return { remove: () => { heard[name]!.delete(f); } };
  }) as never);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('an Android sheet, on a screen 800 high with a clock of 50 and a navigation bar of 24', () => {
  const metrics = { frame: { x: 0, y: 0, width: 390, height: 800 }, insets: { top: 50, left: 0, right: 0, bottom: 24 } };
  // Android's height for the keyboard leaves out the navigation bar under it, so its top is at 800 - 24 - 300.
  const keyboard = { duration: 0, endCoordinates: { screenX: 0, screenY: 476, width: 390, height: 300 } };
  const sheet = <SafeAreaProvider initialMetrics={metrics}><Screen sheet><Text>content</Text></Screen></SafeAreaProvider>;
  const room = () => styleOf(screen.getByTestId('sheet-room'));
  const open = async (height: number) => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.spyOn(jest.requireActual('react-native/Libraries/Utilities/useWindowDimensions'), 'default').mockReturnValue({ width: 390, height: 800, scale: 1, fontScale: 1 });
    await render(sheet);
    await fireEvent(screen.getByTestId('sheet-room'), 'layout', { nativeEvent: { layout: { height } } });
  };

  it('is never taller than the screen under the clock, so what does not fit scrolls', async () => {
    await open(750);
    expect(room()).toMatchObject({ maxHeight: 750, paddingBottom: 0 });
  });

  it.each([
    ['that clears the keyboard keeps its size, and grows no further than the clock', 400, { maxHeight: 450, paddingBottom: 0 }],
    ['with only the gap under its button behind the keyboard is left as it is', 440, { maxHeight: 450, paddingBottom: 0 }],
    // Android lifts it by the 150 above it less the bar's 24, so 300 - 126 is still behind the keyboard.
    ['too tall to clear the keyboard keeps its size and gives up the part behind it', 600, { maxHeight: 600, paddingBottom: 174 }],
    ['as tall as the screen is not lifted at all, so it gives up all of the keyboard\'s height', 750, { maxHeight: 750, paddingBottom: 300 }],
  ])('%s', async (_name, height, style) => {
    await open(height);
    await emit('keyboardDidShow', keyboard);
    expect(room()).toMatchObject(style);
  });

  it('goes by the keyboard as it opened when it then changes size, as the sheet does not move again', async () => {
    await open(600);
    await emit('keyboardDidShow', keyboard);
    await emit('keyboardDidShow', { ...keyboard, endCoordinates: { ...keyboard.endCoordinates, screenY: 436, height: 340 } });
    expect(room()).toMatchObject({ maxHeight: 600, paddingBottom: 174 });
  });

  it('grows to what was typed only once the keyboard has slid away', async () => {
    await open(600);
    await emit('keyboardDidShow', keyboard);
    await emit('keyboardDidHide');
    expect(room()).toMatchObject({ maxHeight: 600, paddingBottom: 0 });
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(room()).toMatchObject({ maxHeight: 750, paddingBottom: 0 });
  });

  it.each(['ios', 'web'] as const)('is not laid out this way on %s, where the scroll view must stay outermost', async (os) => {
    jest.replaceProperty(Platform, 'OS', os);
    await render(sheet);
    expect(screen.getByText('content')).toBeTruthy();
    expect(screen.queryByTestId('sheet-room')).toBeNull();
    expect(screen.queryByTestId('sheet-foot')).toBeNull();
  });
});

describe('showFoot, which keeps the main button in sight under the field', () => {
  const scrollTo = jest.fn();
  beforeEach(() => scrollTo.mockClear());
  /** A sheet 500 high from 100 down with 900 of content, and the field being typed in. */
  function typingIn(field: { top: number; height: number } | null, scrollTop: number, onSheet = true) {
    const box = field && { getBoundingClientRect: () => ({ ...field, bottom: field.top + field.height }) };
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(box as never);
    return { scrollTo, scrollTop, scrollHeight: 900, clientHeight: 500, getBoundingClientRect: () => ({ top: 100, bottom: 600 }), contains: (v: unknown) => onSheet && v === box } as never;
  }

  it.each([
    ['scrolls to the foot', { top: 560, height: 100 }, 400],
    ['stops where the field would leave the top', { top: 250, height: 100 }, 134],
    ['shows the last lines of a field taller than the sheet', { top: 250, height: 700 }, 400],
  ])('%s', (_name, field, y) => {
    showFoot(typingIn(field, 0), true);
    expect(scrollTo).toHaveBeenCalledWith({ y, animated: true });
  });

  it('moves down at once with a field that grows, from wherever it was last put', () => {
    expect(showFoot(typingIn({ top: -100, height: 600 }, 370), true, 370)).toBe(400);
    expect(scrollTo).toHaveBeenCalledWith({ y: 400, animated: false });
  });

  it('leaves a person who has scrolled up where they are, and never moves back up', () => {
    expect(showFoot(typingIn({ top: 100, height: 600 }, 200), true, 370)).toBe(370);
    showFoot(typingIn({ top: 110, height: 100 }, 390), true, 380);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does nothing with no field in use, or one on another page', () => {
    showFoot(typingIn(null, 0), true);
    showFoot(typingIn({ top: 560, height: 100 }, 0, false), true);
    showFoot(null, true);
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
