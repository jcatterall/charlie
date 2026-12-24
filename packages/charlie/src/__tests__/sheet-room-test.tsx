import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Keyboard, PixelRatio, Platform, TextInput, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Screen, ScrollRefContext } from '../components/layout';
import { Needed } from '../components/Needed';
import { Text, TextField } from '../components/primitives';
import { showField, showSheetEnd } from '../components/inSight';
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
  beforeEach(() => {
    scrollTo.mockClear();
    jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(1);
  });
  /** A sheet 500 high from 100 down with 900 of content, and the field being typed in. */
  function typingIn(field: { top: number; height: number } | null, scrollTop: number, onSheet = true) {
    const box = field && { getBoundingClientRect: () => ({ ...field, bottom: field.top + field.height }) };
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(box as never);
    return { scrollTo, scrollTop, scrollHeight: 900, clientHeight: 500, getBoundingClientRect: () => ({ top: 100, bottom: 600 }), contains: (v: unknown) => onSheet && v === box } as never;
  }

  it.each([
    ['scrolls to the foot', { top: 560, height: 100 }, 400],
    ['stops where the field\'s label would leave the top', { top: 250, height: 100 }, 122],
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

describe('the field being typed in, on a page or an iPhone sheet', () => {
  const scrollTo = jest.fn(), scrollToEnd = jest.fn();
  beforeEach(() => {
    scrollTo.mockClear();
    scrollToEnd.mockClear();
    jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(1);
  });
  /** A page from 100 down with 900 of content, scrolled to `scrollTop`, and the field `top` points down its content. */
  function page({ tall, field, scrollTop = 0 }: { tall: number; field: { top: number; height: number }; scrollTop?: number }) {
    const box = { getBoundingClientRect: () => ({ top: 100 + field.top - scrollTop, height: field.height }) };
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(box as never);
    return { scrollTo, scrollToEnd, scrollTop, scrollHeight: 900, clientHeight: tall, getBoundingClientRect: () => ({ top: 100 }), contains: (v: unknown) => v === box };
  }

  // 28 above a field is its label. 88 under it is the button that follows it.
  it.each([
    ['is brought up with room for the button under it', { tall: 400, field: { top: 500, height: 52 } }, 240],
    ['keeps its label in sight where the page is too short for the button as well', { tall: 130, field: { top: 300, height: 52 } }, 272],
    ['is whole where the page is too short for its label', { tall: 60, field: { top: 300, height: 52 } }, 292],
    ['is brought down from behind the header with its label', { tall: 400, field: { top: 300, height: 52 }, scrollTop: 320 }, 272],
    ['taller than the page is shown by its last lines', { tall: 200, field: { top: 300, height: 260 } }, 360],
    ['at the foot of the page goes no further than the page does', { tall: 400, field: { top: 840, height: 52 } }, 500],
  ])('%s', (_name, at, y) => {
    showField(page(at), true);
    expect(scrollTo).toHaveBeenCalledWith({ y, animated: true });
  });

  it('is left where it is when it, its label and the button are in sight', () => {
    showField(page({ tall: 400, field: { top: 300, height: 52 }, scrollTop: 200 }), true);
    showField(page({ tall: 130, field: { top: 28, height: 52 } }), true);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('has more kept above it in larger text, as its label is taller', () => {
    jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(2);
    showField(page({ tall: 130, field: { top: 300, height: 52 } }), false);
    expect(scrollTo).toHaveBeenCalledWith({ y: 252, animated: false });
  });

  // 700 is the most the sheet can be tall, and the keyboard 300.
  it('stays in sight on an iPhone sheet too tall for its main button as well', () => {
    showSheetEnd(page({ tall: 700, field: { top: 200, height: 52 } }), true, 300, 700);
    expect(scrollTo).toHaveBeenCalledWith({ y: 172, animated: true });
    expect(scrollToEnd).not.toHaveBeenCalled();
  });

  it.each([
    ['its last field is near the end', { tall: 700, field: { top: 780, height: 52 } }],
    ['the field is taller than what is left', { tall: 700, field: { top: 100, height: 600 } }],
  ])('an iPhone sheet goes to its end when %s', (_name, at) => {
    showSheetEnd(page(at), true, 300, 700);
    expect(scrollToEnd).toHaveBeenCalledWith({ animated: true });
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('Screen, while the keyboard is open', () => {
  const metrics = { frame: { x: 0, y: 0, width: 390, height: 800 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
  const keyboard = { duration: 0, endCoordinates: { screenX: 0, screenY: 500, width: 390, height: 300 } };
  it('looks at the field again when a message makes the page shorter and when another field takes the keyboard, and not once it has closed', async () => {
    const looked = jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(null as never);
    jest.spyOn(View.prototype, 'measureInWindow').mockImplementation(((done: (x: number, y: number, w: number, h: number) => void) => done(0, 0, 390, 800)) as never);
    await render(<SafeAreaProvider initialMetrics={metrics}><Screen modal><TextField title="Name" value="" onChange={() => {}} /></Screen></SafeAreaProvider>);
    const looks = async (change: () => unknown) => {
      looked.mockClear();
      await change();
      await act(async () => { jest.advanceTimersByTime(100); });
      return looked.mock.calls.length;
    };
    let page = screen.getByLabelText('Name').parent!;
    while (!page.props.contentContainerStyle) page = page.parent!;
    const shorter = () => fireEvent(page, 'layout', { nativeEvent: { layout: { height: 300 } } });
    // A field's focus bubbles to the page on a phone, and not in a test.
    const typing = () => fireEvent(screen.getByTestId('keyboard-space'), 'focus');
    expect(await looks(shorter)).toBe(0);
    expect(await looks(() => emit('keyboardWillShow', keyboard))).toBe(1);
    expect(await looks(shorter)).toBe(1);
    expect(await looks(typing)).toBe(1);
    expect(await looks(() => emit('keyboardWillHide'))).toBe(0);
    expect(await looks(shorter)).toBe(0);
  });
});

describe('Needed, round what a form asks for', () => {
  const scrollTo = jest.fn();
  let part = { top: 0, height: 100 };
  const dismiss = jest.fn();
  beforeEach(() => {
    scrollTo.mockClear();
    dismiss.mockClear();
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(dismiss);
    Object.assign(View.prototype, { getBoundingClientRect: () => part });
  });
  afterEach(() => { delete (View.prototype as { getBoundingClientRect?: unknown }).getBoundingClientRect; });
  const page = { current: { scrollTo, scrollTop: 0, scrollHeight: 900, clientHeight: 400, getBoundingClientRect: () => ({ top: 0 }), contains: () => true } };
  const form = (asked: number) => <ScrollRefContext.Provider value={page as never}><Needed asked={asked}><Text>Size</Text></Needed></ScrollRefContext.Provider>;
  const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

  it('closes the keyboard and scrolls to a part out of sight, each time it is asked for', async () => {
    part = { top: 350, height: 100 };
    const { rerender } = await render(form(0));
    await wait(1000);
    expect(dismiss).not.toHaveBeenCalled();
    for (const asked of [1, 2]) {
      await rerender(form(asked));
      await wait(50);
      expect(dismiss).toHaveBeenCalledTimes(asked);
      await wait(350);
      expect(scrollTo).toHaveBeenCalledTimes(asked);
    }
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 334, animated: true });
  });

  it('leaves the page and the keyboard alone when the part is in sight', async () => {
    part = { top: 200, height: 100 };
    await render(form(1));
    await wait(1000);
    expect(dismiss).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
