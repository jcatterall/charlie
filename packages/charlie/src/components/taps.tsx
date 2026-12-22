import { useRef } from 'react';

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
