import { useEffect } from 'react';
import { View, type DimensionValue } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { space, textStyle, useColors, useTheme } from '../theme';

/**
 * A quiet placeholder in the shape of what is loading, for a page's first load. It breathes gently; with Reduce Motion on it
 * is still, and fully drawn. A screen reader hears one "Loading" for the whole group, not each bar.
 */
export function Skeleton({ lines, height, width = '100%', label = 'Loading', card }: {
  /** Bars the height of body text, the last one shorter, as for a paragraph. */
  lines?: number;
  /** One block of this height, as for a card or a photo. */
  height?: number;
  width?: DimensionValue;
  label?: string;
  /** Round the block like a card (28) rather than a small control (12). */
  card?: boolean;
}) {
  const { radius, fonts, type } = useTheme();
  const color = useColors();
  const still = useReducedMotion();
  const level = useSharedValue(1);
  useEffect(() => {
    if (!still) level.set(withRepeat(withTiming(0.55, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [level, still]);
  const breathe = useAnimatedStyle(() => ({ opacity: level.get() }));
  const bar = { backgroundColor: color.fill, borderRadius: radius.xs * 2 };
  const body = lines ? (
    <View style={{ gap: space.sm }}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} testID="skeleton-line" style={[bar, { height: textStyle('body', undefined, fonts, type).fontSize, width: i === lines - 1 && lines > 1 ? '60%' : '100%' }]} />
      ))}
    </View>
  ) : (
    <View testID="skeleton-block" style={[bar, { height: height ?? 104, borderRadius: card ? radius.lg : radius.sm }]} />
  );
  return (
    <Animated.View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={[{ width }, still ? null : breathe]}>
      {body}
    </Animated.View>
  );
}
