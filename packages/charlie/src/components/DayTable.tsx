import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { pressFade, rowHeight, space, useColors, useTheme, type Area } from '../theme';
import { Mark } from './Mark';
import { forTheEye } from './onWeb';
import { Chevron, oneLine, Text, useTextScale } from './primitives';

/** `area` draws its shape over the heading; `wide` makes room for a length of time such as "13h 37m". */
export type DayTableColumn = { key: string; label: string; area?: Area; wide?: boolean };
/** `muted` greys a figure with nothing in it, such as a 0. */
export type DayTableCell = { text: string; muted?: boolean };
export type DayTableRow = {
  key: string;
  /** The day, short: "Wed 9". */
  label: string;
  /** A figure for each column, in the same order. */
  cells: DayTableCell[];
  /** The whole row read aloud as one sentence: "Wednesday 9 December: 3 waterings, 2 hours of sun". */
  spoken: string;
  onPress?: () => void;
  /** A few muted words under the day, for one unlike the rest: "so far" on a day that is not over. */
  note?: string;
  /** Words in place of the figures, for a day with none to give: "Nothing noted". */
  none?: string;
};

/** The arrow's column, kept in every row so the figures line up whether or not a row opens. */
const ARROW_W = 18;

/**
 * Several figures a day in columns, one row a day, so a measure can be read down its column. The day is on the left and each
 * figure under a heading with its area's shape. In larger text the figures drop under the day, still in their columns. Each
 * row is one stop for a screen reader, and a button only when it opens something. It is its own surface, so it needs no `Card`.
 */
export function DayTable({ columns, rows }: { columns: DayTableColumn[]; rows: DayTableRow[] }) {
  const { radius } = useTheme();
  const color = useColors();
  const scale = useTextScale(3);
  const width = (c: DayTableColumn) => Math.ceil((c.wide ? 82 : 42) * scale);
  const day = { flexGrow: 1, minWidth: Math.ceil(64 * scale) };
  const line = { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.lg } as const;
  const figures = (inside: ReactNode, arrow?: ReactNode) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' }}>
      {inside}
      <View style={{ width: ARROW_W, alignItems: 'flex-end' }}>{arrow}</View>
    </View>
  );
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
      {/* The headings are for the eye: each row says its own figures aloud. */}
      <View {...forTheEye} style={{ ...line, alignItems: 'flex-end', alignContent: 'flex-end', paddingTop: space.md, paddingBottom: space.xs }}>
        <View style={day} />
        {figures(columns.map((c) => (
          <View key={c.key} style={{ width: width(c), alignSelf: 'flex-end', alignItems: 'flex-end', gap: space.xxs }}>
            {c.area ? <Mark area={c.area} size={14} /> : null}
            <Text variant="caption" tone="muted" {...oneLine}>{c.label}</Text>
          </View>
        )))}
      </View>
      {rows.map((r) => {
        const box = { ...line, alignItems: 'center', alignContent: 'center', minHeight: rowHeight, paddingVertical: space.xs, borderTopWidth: 1, borderTopColor: color.line } as const;
        const inside = (
          <>
            <View style={day}>
              <Text>{r.label}</Text>
              {r.note ? <Text variant="caption" tone="muted">{r.note}</Text> : null}
            </View>
            {figures(r.none ? <Text tone="muted" align="right">{r.none}</Text> : columns.map((c, i) => {
              const cell = r.cells[i];
              return (
                <Text key={c.key} testID={`cell-${r.key}-${c.key}`} variant={cell?.muted ? 'body' : 'bodyStrong'} tone={cell?.muted ? 'muted' : 'ink'} align="right" {...oneLine}
                  style={{ width: width(c), fontVariant: ['tabular-nums'] }}>{cell?.text}</Text>
              );
            }), r.onPress ? <Chevron size={12} /> : null)}
          </>
        );
        return r.onPress ? (
          <Pressable key={r.key} onPress={r.onPress} accessibilityRole="button" accessibilityLabel={r.spoken} style={({ pressed }) => ({ ...box, opacity: pressed ? pressFade.strong : 1 })}>{inside}</Pressable>
        ) : <View key={r.key} accessible accessibilityLabel={r.spoken} style={box}>{inside}</View>;
      })}
    </View>
  );
}
