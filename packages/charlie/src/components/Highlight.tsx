import { useContext, useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

import { duration, space, useColors, useStill, useTheme } from '../theme';
import { ScrollRefContext } from './layout';

/** How long the outline stays, from first to last. */
export const HIGHLIGHT_MS = 2000;
const FADES_MS = 400;
/** After the form that added the thing has closed, so the page is laid out at its full height. */
const FIND_MS = 350;
/** How far below the top of the page the thing comes to rest. */
const HEADROOM = 160;

/**
 * Marks the thing just added, so it can be found on its page: a `Screen` scrolls to it, and an outline fades in round it, holds
 * and fades out within two seconds. `onDone` is called then; turn `on` off in it.
 *
 * With Reduce Motion on the outline is simply there for the same two seconds, and the page jumps rather than slides. Sight alone
 * finds it, so also say what was added, such as on a toast.
 */
export function Highlight({ on, onDone, fill, children }: {
  on: boolean; onDone?: () => void;
  /** Fills the space its parent gives it, as a card in a grid does. */
  fill?: boolean;
  children: ReactNode;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const still = useStill();
  const scroll = useContext(ScrollRefContext);
  const node = useRef<ComponentRef<typeof View>>(null);
  const glow = useSharedValue(still ? 1 : 0);
  const now = useRef({ onDone, still });
  useEffect(() => { now.current = { onDone, still }; });
  useEffect(() => {
    if (!on) return;
    glow.set(still ? 1 : withSequence(withTiming(1, { duration: duration.quick }), withDelay(HIGHLIGHT_MS - duration.quick - FADES_MS, withTiming(0, { duration: FADES_MS }))));
  }, [on, still, glow]);
  useEffect(() => {
    if (!on) return;
    const find = setTimeout(() => {
      const page = scroll?.current;
      if (!page || !node.current) return;
      try {
        node.current.measureLayout(page as never, (_x, y) => page.scrollTo({ y: Math.max(0, y - HEADROOM), animated: !now.current.still }));
      } catch {
        // A page that cannot be measured keeps its place; the outline still shows.
      }
    }, FIND_MS);
    const end = setTimeout(() => {
      glow.set(0);
      now.current.onDone?.();
    }, HIGHLIGHT_MS);
    return () => {
      clearTimeout(find);
      clearTimeout(end);
    };
  }, [on, scroll, glow]);
  const outline = useAnimatedStyle(() => ({ opacity: glow.get() }));
  // Wider than a row at its sides, where the row's own button may stand at its very end.
  const side = fill ? -space.xs : -space.md;
  return (
    <View ref={node} collapsable={false} style={{ flex: fill ? 1 : undefined }}>
      {children}
      {on ? (
        <Animated.View testID="highlight" pointerEvents="none"
          style={[{ position: 'absolute', top: -space.xs, bottom: -space.xs, left: side, right: side, borderRadius: radius.lg + space.xs, borderWidth: 3, borderColor: color.accent }, outline]} />
      ) : null}
    </View>
  );
}
