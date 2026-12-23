import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { afterListening } from './listening';

/** Longer than a double tap, and than the gap between quick taps down a list. */
const HOLD_MS = 1000;
/** As long as a `ListGroup`'s rows take to slide, and sooner than anyone can see that a row has moved and tap it on purpose. */
const MOVED_MS = 320;

/**
 * For a list that a tap on one of its rows sorts again, such as "Done" moving a task to the end: another row would move under the
 * finger, and the next tap would land on the wrong one. Give it the ids in their sorted order and draw `rows`.
 *
 * - Call `hold` as a row is tapped. The rows keep their places until `holdMs` has passed with no further tap.
 * - `settled(id)` is false for `movedMs` after that row has moved, for whatever reason. Ignore a tap then: it was meant for the row
 *   that was there before.
 * - `placed(y)` is told where the list is on its page, for one that things above it come and go from. When that changes, no row is
 *   settled for `movedMs`. Give it to the list's `onLayout`.
 * - `divider` is the id of a line among the rows, such as the one above what is done, which keeps its place with them.
 */
export function useStillRows(sorted: string[], { divider, holdMs = HOLD_MS, movedMs = MOVED_MS }: { divider?: string; holdMs?: number; movedMs?: number } = {}) {
  const [held, setHeld] = useState<string[] | null>(null);
  const release = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(release.current), []);
  const rows = held ? [...held.filter((id) => id === divider || sorted.includes(id)), ...sorted.filter((id) => id !== divider && !held.includes(id))] : sorted;

  const moved = useRef(new Set<string>());
  const clearing = useRef<() => void>(undefined);
  const before = useRef<string[]>(rows);
  const unsettle = useCallback((ids: string[]) => {
    ids.forEach((id) => moved.current.add(id));
    clearing.current?.();
    clearing.current = afterListening(movedMs, () => moved.current.clear());
  }, [movedMs]);
  useEffect(() => () => clearing.current?.(), []);
  const key = JSON.stringify(rows);
  useLayoutEffect(() => {
    const now: string[] = JSON.parse(key);
    const was = before.current;
    before.current = now;
    // Added to those still moving: sorted twice in a row, the first to move are no more settled than the last.
    unsettle(now.filter((id, i) => was[i] !== id));
  }, [key, unsettle]);

  const top = useRef<number | null>(null);
  const placed = useCallback((y: number) => {
    if (top.current === y) return;
    top.current = y;
    unsettle(before.current);
  }, [unsettle]);

  const hold = () => {
    setHeld(rows);
    clearTimeout(release.current);
    release.current = setTimeout(() => setHeld(null), holdMs);
  };
  const settled = useCallback((id: string) => !moved.current.has(id), []);
  return { rows, hold, settled, placed };
}
