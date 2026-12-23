import { act, renderHook } from '@testing-library/react-native';

import { useStillRows } from '../components/stillRows';
import { freeze } from './helpers';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

describe('useStillRows', () => {
  const sorted = ['basil', 'fern', 'done', 'mint'];
  const start = async (options?: Parameters<typeof useStillRows>[1]) => {
    const { result, rerender } = await renderHook(({ rows }: { rows: string[] }) => useStillRows(rows, options), { initialProps: { rows: sorted } });
    return { now: () => result.current, sort: (rows: string[]) => rerender({ rows }) };
  };

  it('keeps every row where it was tapped until a second has passed with no further tap', async () => {
    const list = await start({ divider: 'done' });
    await act(async () => list.now().hold());
    await list.sort(['fern', 'done', 'basil', 'mint']);
    expect(list.now().rows).toEqual(sorted);
    await wait(900);
    await act(async () => list.now().hold());
    await wait(900);
    expect(list.now().rows).toEqual(sorted);
    await wait(100);
    expect(list.now().rows).toEqual(['fern', 'done', 'basil', 'mint']);
  });
  it('while held, drops a row that has gone and adds a new one at the end', async () => {
    const list = await start({ divider: 'done' });
    await act(async () => list.now().hold());
    await list.sort(['rose', 'fern', 'done', 'mint']);
    expect(list.now().rows).toEqual(['fern', 'done', 'mint', 'rose']);
  });
  it('says a row that has just moved is not settled, for a moment', async () => {
    const list = await start();
    await wait(400);
    expect(list.now().settled('fern')).toBe(true);
    await list.sort(['fern', 'basil', 'done', 'mint']);
    expect(['fern', 'basil', 'mint'].map(list.now().settled)).toEqual([false, false, true]);
    await wait(320);
    expect(list.now().settled('fern')).toBe(true);
  });
  it('says so of a row that moved first when the rows are sorted again straight after', async () => {
    const list = await start();
    await wait(400);
    await list.sort(['fern', 'basil', 'done', 'mint']);
    await wait(100);
    await list.sort(['fern', 'basil', 'mint', 'done']);
    expect(['fern', 'basil', 'mint'].map(list.now().settled)).toEqual([false, false, false]);
    await wait(320);
    expect(['fern', 'basil', 'mint'].map(list.now().settled)).toEqual([true, true, true]);
  });
  it('says so of every row when the whole list has moved on its page', async () => {
    const list = await start();
    await act(async () => list.now().placed(300));
    await wait(400);
    await act(async () => list.now().placed(300));
    expect(sorted.map(list.now().settled)).toEqual([true, true, true, true]);
    await act(async () => list.now().placed(180));
    expect(sorted.map(list.now().settled)).toEqual([false, false, false, false]);
    await wait(320);
    expect(sorted.map(list.now().settled)).toEqual([true, true, true, true]);
  });
  it('says so still when the phone was too busy to hear a tap for all of that moment', async () => {
    jest.useRealTimers();
    const list = await start();
    await list.sort(['fern', 'basil', 'done', 'mint']);
    await freeze(500);
    expect(list.now().settled('fern')).toBe(false);
  });
  it('takes its times from you', async () => {
    const list = await start({ holdMs: 200, movedMs: 50 });
    await act(async () => list.now().hold());
    await list.sort(['fern', 'basil', 'done', 'mint']);
    await wait(200);
    expect(list.now().rows[0]).toBe('fern');
    expect(list.now().settled('fern')).toBe(false);
    await wait(50);
    expect(list.now().settled('fern')).toBe(true);
  });
});
