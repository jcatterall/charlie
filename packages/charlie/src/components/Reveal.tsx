import { useState } from 'react';
import type { ViewProps } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { duration, useStill } from '../theme';

const ARRIVES = FadeIn.duration(duration.quick);

/**
 * Content that appears in a page when something is chosen, such as the amounts once a kind is picked: it fades in while the
 * page makes room for it. With Reduce Motion on, and when it is `open` from the start, it is there at once.
 *
 * It goes at once too. What is below moves up into its place straight away, and would be drawn over it as it faded.
 */
export function Reveal({ open, children, ...rest }: ViewProps & { open: boolean }) {
  const still = useStill();
  const [fromStart, setFromStart] = useState(open);
  if (fromStart && !open) setFromStart(false);
  if (!open) return null;
  return <Animated.View {...rest} entering={still || fromStart ? undefined : ARRIVES}>{children}</Animated.View>;
}
