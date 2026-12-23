import { act, renderHook } from '@testing-library/react-native';

import { DOUBLE_TAP_MS, useSwapGuard } from '../components/taps';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const pass = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

it.each([['0.4 seconds', undefined, 400], ['as long as it is asked to', DOUBLE_TAP_MS, 600]] as const)('a button that has just taken another\'s place takes no tap for %s', async (_, forMs, ms) => {
  const { result, rerender } = await renderHook(({ shown }: { shown: string | null }) => useSwapGuard(shown, forMs), { initialProps: { shown: null as string | null } });
  expect(result.current()).toBe(true);
  await rerender({ shown: 'tall' });
  await pass(ms - 10);
  expect(result.current()).toBe(false);
  await pass(20);
  expect(result.current()).toBe(true);
});
