import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import Animated, { ReduceMotion, withSpring, type LayoutAnimation, type LayoutAnimationsValues } from 'react-native-reanimated';

import { space } from '../theme';

/** How an iPhone slides a sheet to a new height, measured frame by frame. It does so with Reduce Motion on too. */
const SHEET_SLIDE = { mass: 1, stiffness: 388, damping: 39.4, reduceMotion: ReduceMotion.Never };

/** Only the place moves: a new size is there at once, so what is in it can be tapped. */
export function againstSheet(v: LayoutAnimationsValues): LayoutAnimation {
  'worklet';
  const size = { originX: v.targetOriginX, width: v.targetWidth, height: v.targetHeight };
  return { initialValues: { ...size, originY: v.currentOriginY }, animations: { originY: withSpring(v.targetOriginY, SHEET_SLIDE) } };
}

/**
 * Around everything in a sheet below something a choice adds or takes away. An iPhone lays the sheet out at its new height at once but
 * slides it there, which would throw what is below down, or up, and back. This slides against it by as much, so it stays where it is.
 * On Android turn the sheet's own slide off instead: `sheetResizeAnimationEnabled: false` in the route's options.
 */
export function StandsStill({ children }: { children: ReactNode }) {
  const style = { gap: space.lg };
  if (Platform.OS !== 'ios') return <View style={style}>{children}</View>;
  return <Animated.View testID="stands-still" layout={againstSheet} style={style}>{children}</Animated.View>;
}
