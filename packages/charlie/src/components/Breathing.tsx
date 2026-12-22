import { useEffect, type ReactNode } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useStill } from '../theme';

/** One breath in, or out: the pace of someone resting, slow enough to be noticed at a glance and never ask to be watched. */
const BREATH_MS = 1800;
const SETTLE_MS = 400;

/**
 * Swells its picture a little and lets it back, over and over, while something is being timed, and eases back to rest when `on`
 * turns false. `swell` is how much it grows (0.04 is 4%), and `tip` turns it by that many degrees as it does.
 *
 * With Reduce Motion on it never moves, so say what is running another way too, such as with the time itself.
 */
export function Breathing({ on, swell = 0.04, tip = 0, children }: { on: boolean; swell?: number; tip?: number; children: ReactNode }) {
  const still = useStill();
  const breath = useSharedValue(0);
  useEffect(() => {
    if (still) breath.set(0);
    else if (on) breath.set(withRepeat(withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }), -1, true));
    else breath.set(withTiming(0, { duration: SETTLE_MS }));
  }, [on, still, breath]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breath.get() * swell }, { rotate: `${breath.get() * tip}deg` }] }));
  return <Animated.View testID="breathing" style={style}>{children}</Animated.View>;
}
