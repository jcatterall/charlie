import { useSyncExternalStore } from 'react';
import { Platform, type AccessibilityState } from 'react-native';

/**
 * A control's state again as ARIA attributes, which is what react-native-web reads: it ignores `accessibilityState`, so without
 * these a browser's screen reader is never told that a switch is on. `pressed` is for a chosen button, `selected` for a tab.
 */
export function ariaOnWeb({ checked, selected, expanded, busy, pressed }: AccessibilityState & { pressed?: boolean }) {
  if (Platform.OS !== 'web') return {};
  return { 'aria-checked': checked, 'aria-selected': selected, 'aria-expanded': expanded, 'aria-busy': busy, 'aria-pressed': pressed };
}

/** For a part that is only for the eye, because its words are read elsewhere: no screen reader stops on it, on a phone or the web. */
export const forTheEye = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

const never = () => () => {};

/** False while React takes over HTML that was drawn on a server, which must match it exactly; true from the next render, and always on a phone. */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}
