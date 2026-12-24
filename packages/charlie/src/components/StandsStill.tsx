import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, View, type LayoutChangeEvent } from 'react-native';
import Animated, { ReduceMotion, withSpring, type LayoutAnimation, type LayoutAnimationsValues } from 'react-native-reanimated';

import { space } from '../theme';
import { SlideReach } from './slideReach';

/** How an iPhone slides a sheet to a new height, measured frame by frame. It does so with Reduce Motion on too. */
const SHEET_SLIDE = { mass: 1, stiffness: 388, damping: 39.4, reduceMotion: ReduceMotion.Never };

/** Longer than the slide. */
const SLIDE_MS = 600;

/** Only the place moves: a new size is there at once, so what is in it can be tapped. */
export function againstSheet(v: LayoutAnimationsValues): LayoutAnimation {
  'worklet';
  const size = { originX: v.targetOriginX, width: v.targetWidth, height: v.targetHeight };
  // Its foot stands still, where Save is, so anything new in it opens upwards.
  const originY = v.currentOriginY + v.currentHeight - v.targetHeight;
  return { initialValues: { ...size, originY }, animations: { originY: withSpring(v.targetOriginY, SHEET_SLIDE) } };
}

/**
 * Around everything in a sheet below something a choice adds or takes away. An iPhone lays the sheet out at its new height at once but
 * slides it there, which would throw what is below down, or up, and back. This slides against it by as much, so it stays where it is.
 * While it slides, an iPhone draws the sheet in one place and takes its taps in another, up to the whole change of height away, so a quick
 * tap on Save landed on nothing. Until it is there, a `Button` in this takes taps where it is drawn as well.
 * On Android turn the sheet's own slide off instead: `sheetResizeAnimationEnabled: false` in the route's options.
 */
export function StandsStill({ children }: { children: ReactNode }) {
  const style = { gap: space.lg };
  if (Platform.OS !== 'ios') return <View style={style}>{children}</View>;
  return <Sliding style={style}>{children}</Sliding>;
}

function Sliding({ style, children }: { style: { gap: number }; children: ReactNode }) {
  const [reach, setReach] = useState(0);
  const foot = useRef<number>(undefined);
  useEffect(() => {
    if (!reach) return;
    const timer = setTimeout(() => setReach(0), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [reach]);
  // This is the last thing in the sheet, so its foot moves by as much as the sheet grows.
  const laidOut = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    const now = layout.y + layout.height;
    if (foot.current !== undefined && foot.current !== now) setReach(now - foot.current);
    foot.current = now;
  };
  return <Animated.View testID="stands-still" layout={againstSheet} onLayout={laidOut} style={style}><SlideReach.Provider value={reach}>{children}</SlideReach.Provider></Animated.View>;
}
