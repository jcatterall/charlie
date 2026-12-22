import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import { ReducedMotionConfig, ReduceMotion, useReducedMotion } from 'react-native-reanimated';

/** What the phone's Reduce Motion setting was changed to while the app was open. Null until then: the value at launch stands. */
let changed: boolean | null = null;
const listeners = new Set<() => void>();
let listening = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!listening) {
    listening = true;
    // Kept for the life of the app, so a change made while nothing on screen moves is not missed.
    AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => {
      changed = on;
      listeners.forEach((l) => l());
    });
  }
  return () => { listeners.delete(listener); };
}

const useChanged = () => useSyncExternalStore(subscribe, () => changed, () => null);

/**
 * True while the phone's Reduce Motion setting is on. Draw the finished thing then, with no movement. It follows the setting
 * as it is switched; Reanimated's `useReducedMotion` only knows what it was when the app started.
 */
export function useStill(): boolean {
  const atLaunch = useReducedMotion();
  return useChanged() ?? atLaunch;
}

/**
 * Tells Reanimated of a change too, so every animation in the app follows it, not only charlie's. Nothing is drawn until there
 * is one. It names the setting outright, as Reanimated's own `System` would go back to the value at launch.
 */
export function FollowReduceMotion() {
  const on = useChanged();
  return on === null ? null : <ReducedMotionConfig mode={on ? ReduceMotion.Always : ReduceMotion.Never} />;
}
