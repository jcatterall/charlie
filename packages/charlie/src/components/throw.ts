import { Easing } from 'react-native-reanimated';

/** Slows as it goes, so it sets off at the finger's own speed. */
export const thrown = Easing.out(Easing.quad);

/**
 * How long something let go of at `speed` points a second takes to cover the last `distance` out of sight, eased by `thrown`: it
 * never leaves slower than it was thrown, nor takes longer than `most`.
 */
export function throwMs(distance: number, speed: number, most: number): number {
  'worklet';
  return Math.min(most, Math.max(60, (2000 * distance) / Math.max(1, Math.abs(speed))));
}
