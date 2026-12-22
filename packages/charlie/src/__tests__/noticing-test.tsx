import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Breathing } from '../components/Breathing';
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
