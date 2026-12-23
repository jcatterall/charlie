import { useCallback, useLayoutEffect, useRef } from 'react';

import { afterListening } from './listening';

/** Longer than a double tap: second taps have been measured landing up to 513 ms after the first. */
export const DOUBLE_TAP_MS = 600;

/**
 * For a button that leaves its page: gives back an `onPress` that ignores the second tap of a double tap. The page is still sliding
 * away under that tap, which would close the page beneath as well. It works again a moment later, for a page that asked something
 * first and stayed. `SheetHeader` and `BackButton` have it already.
 */
export function useOneTap(onPress: () => void): () => void {
  const tapped = useRef(-Infinity);
  return () => {
    const now = performance.now();
    if (now - tapped.current < DOUBLE_TAP_MS) return;
    tapped.current = now;
    onPress();
  };
}

/** Shorter than anyone takes to read a button that has just appeared. */
const SETTLES_MS = 400;

/**
 * For a button whose place is taken by another once tapped, such as Start by Pause: the second tap of a double tap lands on the new
 * one and would undo the first. `shown` names what the button stands for now, or is undefined until that is known. The function
 * returned says whether the button has been there long enough for a tap to be meant for it.
 *
 * Also for a choice that adds to a sheet above itself: a phone may draw the sheet's new height a moment late, and until then the
 * buttons stand lower. That takes longer to come to rest, so pass `DOUBLE_TAP_MS` as `forMs`.
 */
export function useSwapGuard(shown: string | number | null | undefined, forMs = SETTLES_MS): () => boolean {
  const settled = useRef(true);
  const before = useRef(shown);
  useLayoutEffect(() => {
    const swapped = before.current !== undefined && before.current !== shown;
    before.current = shown;
    if (!swapped) return;
    settled.current = false;
    const stop = afterListening(forMs, () => { settled.current = true; });
    return () => {
      stop();
      settled.current = true;
    };
  }, [shown, forMs]);
  return useCallback(() => settled.current, []);
}
