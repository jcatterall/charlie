import { useRef, type ReactNode } from 'react';
import type { LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { duration, useStill } from '../theme';

/** Further down than any screen is tall, for the moment before the panel's height is known. */
const OUT_OF_SIGHT = 10_000;

/**
 * Slides what is in it up from the foot of a `Modal` as it appears, as `ChoiceSheet` does. For a panel of your own. With Reduce
 * Motion on it is simply there.
 *
 * It moves the panel by its own height from wherever the window has it. Reanimated's `SlideInDown` heads for one fixed place, and
 * Android gives a new window its full height only after that is chosen, so the panel stopped too high and then dropped.
 */
export function SlideUp({ children, style, testID }: { children: ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
  const still = useStill();
  const drop = useSharedValue(still ? 0 : OUT_OF_SIGHT);
  const placed = useRef(false);
  const rise = (e: LayoutChangeEvent) => {
    if (placed.current) return;
    placed.current = true;
    if (still) return drop.set(0);
    drop.set(e.nativeEvent.layout.height);
    drop.set(withTiming(0, { duration: duration.sheet, easing: Easing.out(Easing.cubic) }));
  };
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: drop.get() }] }));
  return <Animated.View testID={testID} onLayout={rise} style={[style, moved]}>{children}</Animated.View>;
}
