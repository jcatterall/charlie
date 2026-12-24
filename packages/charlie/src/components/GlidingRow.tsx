import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { withDelay, withSequence, withTiming, type LayoutAnimation, type LayoutAnimationsValues } from 'react-native-reanimated';

import { spring, useColors, useStill } from '../theme';

/** Gone before the row below has moved far enough to be under its words. */
const FADES = 70;

function moveRow(v: LayoutAnimationsValues, leaps: boolean): LayoutAnimation {
  'worklet';
  const move = { duration: spring.move.duration };
  const to = (y: number) => (leaps ? withDelay(FADES, withTiming(y, { duration: 0 })) : withTiming(y, move));
  return {
    initialValues: { originX: v.currentOriginX, originY: v.currentOriginY, width: v.currentWidth, height: v.currentHeight, opacity: 1 },
    animations: {
      originX: withTiming(v.targetOriginX, move), originY: to(v.targetOriginY), width: withTiming(v.targetWidth, move), height: withTiming(v.targetHeight, move),
      opacity: leaps ? withSequence(withTiming(0, { duration: FADES }), withDelay(FADES, withTiming(1, { duration: move.duration - 2 * FADES }))) : withTiming(1, { duration: 0 }),
    },
  };
}

/** A row that makes room for another stays in sight all the way. */
export function glideRow(v: LayoutAnimationsValues): LayoutAnimation {
  'worklet';
  return moveRow(v, false);
}

/** A row that passes others fades out and comes back in its new place, as gliding there drew its words over theirs. */
export function leapRow(v: LayoutAnimationsValues): LayoutAnimation {
  'worklet';
  return moveRow(v, true);
}

/** The fewest rows that passed the others to get from one order to the next. Of two that changed places, it is the one sent down. */
export function leaping(before: string[], after: string[]): string[] {
  const rows = after.filter((id) => before.includes(id));
  // The longest run of rows still in their old order, ending at each row.
  const runs: string[][] = [];
  rows.forEach((id, i) => {
    let longest: string[] = [];
    for (let j = 0; j < i; j++) if (before.indexOf(rows[j]!) < before.indexOf(id) && runs[j]!.length > longest.length) longest = runs[j]!;
    runs.push([...longest, id]);
  });
  const stayed = runs.reduce((best, run) => (run.length > best.length ? run : best), []);
  return rows.filter((id) => !stayed.includes(id));
}

/** The rows that passed others when the list was last sorted, for each `GlidingRow`'s `leaps`. */
export function useLeaping(rows: string[]): string[] {
  const [last, setLast] = useState<{ rows: string[]; leaps: string[] }>({ rows, leaps: [] });
  if (last.rows.join('\n') === rows.join('\n')) return last.leaps;
  const leaps = leaping(last.rows, rows);
  setLast({ rows, leaps });
  return leaps;
}

/**
 * Around a row of a list that is sorted again while it is looked at, with the row's `key` on it: the row moves to its new place
 * (`glideRow`), or `leaps` there (`leapRow`). It has arrived before `useStillRows` lets it be tapped. With Reduce Motion on it is there
 * at once. `line` draws a thin line above it, as a `ListCard` does above each of its rows.
 */
export function GlidingRow({ leaps = false, line, children }: { leaps?: boolean; line?: boolean; children: ReactNode }) {
  const color = useColors();
  return (
    <Animated.View testID="gliding-row" layout={useStill() ? undefined : leaps ? leapRow : glideRow}>
      {line ? <View testID="gliding-row-line" style={{ borderTopWidth: 1, borderTopColor: color.line }}>{children}</View> : children}
    </Animated.View>
  );
}
