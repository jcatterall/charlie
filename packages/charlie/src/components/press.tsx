import type { ComponentProps } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { duration, pressFade, spring, useStill } from '../theme';

/** How small a control goes under a finger. */
const PRESSED = 0.97;

/** A `Pressable` that can take the style `usePress` gives. */
export const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * How everything a person taps answers a finger: it fades a little and gives way, then springs back. It starts as the finger
 * lands, and never holds up the tap. With Reduce Motion on it only fades, at once.
 *
 *   const { style, ...press } = usePress();
 *   <AnimatedPressable {...press} style={[look, style]} onPress={water} />
 *
 * `Press` is the two together. *
 * `fade` is how far it fades: large surfaces least. Pass `shrink: false` for a part of a larger control or a row of a list,
 * which would come away from its neighbours. `rest` is its opacity when not pressed, for a control that is off.
 */
export function usePress({ fade = 'light', shrink = true, rest = 1 }: { fade?: keyof typeof pressFade; shrink?: boolean; rest?: number } = {}) {
  const still = useStill();
  const down = useSharedValue(0);
  const faded = pressFade[fade];
  const least = shrink && !still ? PRESSED : 1;
  const style = useAnimatedStyle(() => ({
    opacity: rest * (1 - down.get() * (1 - faded)),
    transform: [{ scale: 1 - down.get() * (1 - least) }],
  }));
  return {
    onPressIn: () => { down.set(still ? 1 : withTiming(1, { duration: duration.pressIn, easing: Easing.out(Easing.quad) })); },
    onPressOut: () => { down.set(still ? 0 : withSpring(0, spring.press)); },
    style,
  };
}

type PressProps = Omit<ComponentProps<typeof AnimatedPressable>, 'style' | 'onPressIn' | 'onPressOut'> & Parameters<typeof usePress>[0] & { style?: StyleProp<ViewStyle> };

/** Something you draw yourself that can be tapped: it answers a finger as charlie's own controls do. `fade`, `shrink` and `rest` are `usePress`'s. */
export function Press({ fade, shrink, rest, style, ...props }: PressProps) {
  const { style: pressed, ...press } = usePress({ fade, shrink, rest });
  return <AnimatedPressable {...props} {...press} style={[style, pressed]} />;
}
