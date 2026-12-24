import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Breathing } from '../components/Breathing';
import { Highlight, HIGHLIGHT_MS } from '../components/Highlight';
import { styleNow } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});

const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
const at = (id: string) => styleNow(screen.getByTestId(id));

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => {
  jest.useRealTimers();
  mockReduced = false;
});

describe('Highlight', () => {
  const thing = (on: boolean, onDone?: () => void) => <Highlight on={on} onDone={onDone}><Text>Basil</Text></Highlight>;
  const seen = () => at('highlight').opacity;
  it('outlines the thing just added, once, with no pulse, then says it is done', async () => {
    const onDone = jest.fn();
    await render(thing(true, onDone));
    await wait(300);
    for (let ms = 300; ms < 1500; ms += 100) {
      expect(seen()).toBe(1);
      await wait(100);
    }
    expect(onDone).not.toHaveBeenCalled();
    await wait(HIGHLIGHT_MS - 1500);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(seen()).toBe(0);
  });
  it('is drawn whole at once and holds still with Reduce Motion on, for the same time', async () => {
    mockReduced = true;
    const onDone = jest.fn();
    await render(thing(true, onDone));
    expect(seen()).toBe(1);
    await wait(HIGHLIGHT_MS - 100);
    expect(seen()).toBe(1);
    await wait(100);
    expect(onDone).toHaveBeenCalledTimes(1);
  });
  it('stands well clear of a button at the end of a row, and close round a card that fills its place', async () => {
    const { rerender } = await render(thing(true));
    expect(at('highlight')).toMatchObject({ left: -12, right: -12, top: -4, bottom: -4 });
    await rerender(<Highlight on fill><Text>Basil</Text></Highlight>);
    expect(at('highlight')).toMatchObject({ left: -4, right: -4 });
  });
  it('takes no taps, and is not there when nothing was added', async () => {
    const { rerender } = await render(thing(true));
    expect(screen.getByTestId('highlight').props.pointerEvents).toBe('none');
    await rerender(thing(false));
    expect(screen.queryByTestId('highlight')).toBeNull();
    expect(screen.getByText('Basil')).toBeTruthy();
  });
});

describe('Breathing', () => {
  const scale = () => (at('breathing').transform as { scale: number }[])[0]!.scale;
  const picture = (on: boolean) => <Breathing on={on} swell={0.1}><Text>Kettle</Text></Breathing>;
  it('swells and falls while something is timed, and comes to rest when it stops', async () => {
    const { rerender } = await render(picture(true));
    await wait(1800);
    expect(scale()).toBeCloseTo(1.1, 1);
    await wait(1800);
    expect(scale()).toBeCloseTo(1, 1);
    await wait(900);
    await rerender(picture(false));
    await wait(500);
    expect(scale()).toBe(1);
  });
  it('never moves with Reduce Motion on', async () => {
    mockReduced = true;
    await render(picture(true));
    await wait(1800);
    expect(scale()).toBe(1);
    expect(screen.getByText('Kettle')).toBeTruthy();
  });
});
