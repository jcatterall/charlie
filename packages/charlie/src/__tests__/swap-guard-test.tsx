import { act, renderHook, waitFor } from '@testing-library/react-native';

import { DOUBLE_TAP_MS, useSwapGuard } from '../components/taps';
import { freeze } from './helpers';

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

it('a tap made as the button changed, and handed over once a busy phone is free again, is still ignored', async () => {
  jest.useRealTimers();
  const { result, rerender } = await renderHook(({ shown }: { shown: string }) => useSwapGuard(shown), { initialProps: { shown: 'Start' } });
  await rerender({ shown: 'Pause' });
  await freeze(500);
  expect(result.current()).toBe(false);
  await waitFor(() => expect(result.current()).toBe(true));
});
