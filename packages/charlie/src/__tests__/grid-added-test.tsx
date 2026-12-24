import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BlockGrid, GestureRoot } from '../components/grid';
import { FootRoom, Screen, ScrollRefContext } from '../components/layout';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});

const scrollTo = jest.fn();
let card = { top: 0, height: 104 };
beforeEach(() => {
  jest.useFakeTimers();
  scrollTo.mockClear();
  Object.assign(View.prototype, { getBoundingClientRect: () => card });
});
afterEach(() => {
  jest.useRealTimers();
  mockReduced = false;
  delete (View.prototype as { getBoundingClientRect?: unknown }).getBoundingClientRect;
});

/** A page 700 high, 200 of it under the edit bar and the tabs, with 1500 of content scrolled down by 300. */
const page = { current: { scrollTo, scrollTop: 300, scrollHeight: 1500, clientHeight: 700, getBoundingClientRect: () => ({ top: 0 }), contains: () => true } };
const grid = (keys: string[], editing = true) => (
  <GestureRoot><ScrollRefContext.Provider value={page as never}><FootRoom.Provider value={200}>
    <BlockGrid editing={editing} items={keys.map((key) => ({ key, size: 'full', label: key, children: <Text>{key}</Text> }))}
      onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} />
  </FootRoom.Provider></ScrollRefContext.Provider></GestureRoot>);
const wait = () => act(async () => { jest.advanceTimersByTime(1000); });

async function change(from: string[], to: string[], editing = true) {
  const { rerender } = await render(grid(from, editing));
  await wait();
  await rerender(grid(to, editing));
  await wait();
}

describe('a card added while editing', () => {
  it.each([
    ['behind the edit bar is brought up clear of it', { top: 450, height: 104 }, 354],
    ['below the page is brought up clear of the bar', { top: 900, height: 104 }, 800],
    ['above the page is brought down', { top: -200, height: 104 }, 84],
    ['taller than the room there is, is shown from its top', { top: 450, height: 600 }, 734],
  ])('%s', async (_name, at, y) => {
    card = at;
    await change(['tasks'], ['tasks', 'sown']);
    expect(scrollTo.mock.calls).toEqual([[{ y, animated: true }]]);
  });
  it('jumps there with Reduce Motion on', async () => {
    mockReduced = true;
    card = { top: 450, height: 104 };
    await change(['tasks'], ['tasks', 'sown']);
    expect(scrollTo).toHaveBeenCalledWith({ y: 354, animated: false });
  });
  it.each<[string, string[], string[], number, boolean]>([
    ['one already in sight', ['tasks'], ['tasks', 'sown'], 200, true],
    ['one that comes when nobody is editing', ['tasks'], ['tasks', 'sown'], 450, false],
    ['cards only moved', ['tasks', 'sown'], ['sown', 'tasks'], 450, true],
    ['several at once, as after a reset', ['tasks'], ['tasks', 'sown', 'rain'], 450, true],
    ['a card taken away', ['tasks', 'sown'], ['tasks'], 450, true],
  ])('leaves the page where it is for %s', async (_name, from, to, top, editing) => {
    card = { top, height: 104 };
    await change(from, to, editing);
    expect(scrollTo).not.toHaveBeenCalled();
  });
  it('is told by its page how much of the foot is covered', async () => {
    let room = 0;
    const Reads = () => <FootRoom.Consumer>{(covered) => { room = covered; return null; }}</FootRoom.Consumer>;
    const metrics = { frame: { x: 0, y: 0, width: 390, height: 800 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
    await render(<SafeAreaProvider initialMetrics={metrics}><Screen tabs dock={<Text>Done</Text>}><Reads /></Screen></SafeAreaProvider>);
    await fireEvent(screen.getByTestId('dock'), 'layout', { nativeEvent: { layout: { height: 160 } } });
    expect(room).toBe(120 + 160);
  });
});
