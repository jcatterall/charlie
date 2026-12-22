import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';

/**
 * Lines an arrow's tip up with the margin of the row it ends or starts. The symbol has clear space beside the arrow in its own
 * box, as a share of the drawn size: more in Material's than in Apple's.
 */
const CLEAR = Platform.OS === 'ios' ? { side: 0.2, turn: 0 } : { side: 0.45, turn: 0.34 };

export function ArrowAtEdge({ size = 18, edge = 'right', turns, children }: { size?: number; edge?: 'left' | 'right'; turns?: boolean; children: ReactNode }) {
  const pull = -Math.round(size * (turns ? CLEAR.turn : CLEAR.side));
  return <View testID="arrow-at-edge" style={edge === 'left' ? { marginLeft: pull } : { marginRight: pull }}>{children}</View>;
}
