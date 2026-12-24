import { Children, createContext, useContext, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { pressFade, rowHeight, space, useColors, useOptionalArea, useTheme, type Area } from '../theme';
import { useCardHold } from './cardHold';
import { Text, useStacked } from './primitives';

/** `done` has happened, `upcoming` is still to come, `overdue` was due and has not happened. */
export type TimelineKind = 'done' | 'upcoming' | 'overdue';

const RAIL = 28;
const TIME = 52;
/** Room for a day such as "Tomorrow" or "Mon 7 Dec" in place of a time. */
const TIME_WIDE = 96;

const Place = createContext({ first: true, last: true });

/**
 * Events in order down a rail: a time on the left, a node on the rail, the entry on the right. Use it for what has happened
 * and for what is to come, so both read the same way. Its children are `TimelineItem`s, with at most one `TimelineNow`
 * between those that have happened and those to come.
 */
export function Timeline({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  return (
    <View>
      {items.map((child, i) => <Place.Provider key={i} value={{ first: i === 0, last: i === items.length - 1 }}>{child}</Place.Provider>)}
    </View>
  );
}

/**
 * The node's shape says the state, so colour is free to say which area: a filled dot for done, a ring for upcoming, and a
 * dot inside a ring for overdue.
 */
function Node({ kind, tint }: { kind: TimelineKind; tint: string }) {
  const color = useColors();
  if (kind === 'done') return <View testID="node-done" style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: tint }} />;
  if (kind === 'overdue') {
    return (
      <View testID="node-overdue" style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: tint, alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tint }} />
      </View>
    );
  }
  return <View testID="node-upcoming" style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color.bg, borderWidth: 2, borderColor: tint }} />;
}

/**
 * The rail beside one item, with its node level with the item's first line. An unseen line of the same text gives that line's
 * height, so the node stays level however large the phone draws text. The rail joins one node to the next; an item alone in its
 * list has nothing to join, so it draws none.
 */
function Rail({ above, below, line, children }: { above: boolean; below: boolean; line: 'secondary' | 'bodyStrong'; children: ReactNode }) {
  const color = useColors();
  const rail = (shown: boolean) => ({ width: 2, backgroundColor: shown ? color.line : undefined });
  return (
    <View testID={above || below ? 'timeline-rail' : undefined} style={{ width: RAIL, alignItems: 'center' }}>
      <View style={[{ height: space.md }, rail(above)]} />
      <View style={{ alignItems: 'center' }}>
        <Text variant={line} aria-hidden style={{ opacity: 0 }}> </Text>
        <View style={[{ position: 'absolute', top: 0, height: '50%' }, rail(above)]} />
        <View style={[{ position: 'absolute', bottom: 0, height: '50%' }, rail(below)]} />
        <View style={{ position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' }}>{children}</View>
      </View>
      <View style={[{ flex: 1 }, rail(below)]} />
    </View>
  );
}

/**
 * One event on a `Timeline`. Leave out `time` when the subtitle already says when, so a row never says its time twice.
 * An overdue item is marked by its node's shape and a plain fact in its subtitle ("Was due 08:00"), set a little bolder;
 * never by a warning colour, a count that grows or the word "late". At large text sizes the time moves onto its own line.
 */
export function TimelineItem({ time, title, subtitle, note, kind = 'done', area, action, onPress, label, hint, wideTime }: {
  time?: string; title: string; subtitle?: string;
  /** Something the person wrote about it, shown in quotation marks. */
  note?: string | null;
  kind?: TimelineKind;
  /** Colours the node. Without it the node is grey. */
  area?: Area;
  /** A small button on the right, such as "Done". It is reached separately from the row. */
  action?: ReactNode;
  onPress?: () => void;
  /** What a screen reader says for the row, when the default (time, title, subtitle, note) is not right. */
  label?: string; hint?: string;
  /** A wider left column, for a day in place of a time, so a list across many days needs no header for each date. */
  wideTime?: boolean;
}) {
  const color = useColors();
  const look = useOptionalArea(area);
  const stacked = useStacked();
  const { first, last } = useContext(Place);
  const { type } = useTheme();
  // Beside the title the time takes the title's line height, so the two and the node between them are level on the first line.
  const timeText = time != null ? <Text variant="secondary" tone="muted" style={{ fontVariant: ['tabular-nums'], ...(stacked ? null : { lineHeight: type.bodyStrong.lineHeight }) }}>{time}</Text> : null;
  const hold = useCardHold();
  const spoken = label ?? [time, title, subtitle, note].filter(Boolean).join(', ');
  const body = (
    <>
      {timeText && !stacked ? <View style={{ width: wideTime ? TIME_WIDE : TIME, paddingTop: space.md }}>{timeText}</View> : null}
      <Rail above={!first} below={!last} line={stacked && time != null ? 'secondary' : 'bodyStrong'}><Node kind={kind} tint={look ? look.mark : color.muted} /></Rail>
      <View style={{ flex: 1, paddingVertical: space.md, gap: space.xxs }}>
        {stacked ? timeText : null}
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? <Text variant="secondary" tone={kind === 'overdue' ? 'ink' : 'muted'} weight={kind === 'overdue' ? '600' : undefined}>{subtitle}</Text> : null}
        {note ? <Text variant="secondary" tone="muted">{`“${note}”`}</Text> : null}
      </View>
    </>
  );
  const row = { flex: 1, flexDirection: 'row', alignItems: 'stretch', minHeight: rowHeight } as const;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'stretch' }}>
      {onPress ? (
        <Pressable onPress={onPress} {...hold} accessibilityRole="button" accessibilityLabel={spoken} accessibilityHint={hint} style={({ pressed }) => ({ ...row, opacity: pressed ? pressFade.medium : 1 })}>{body}</Pressable>
      ) : <View accessible accessibilityLabel={spoken} style={row}>{body}</View>}
      {action ? <View style={{ justifyContent: 'center', paddingLeft: space.sm }}>{action}</View> : null}
    </View>
  );
}

/**
 * The line between what has happened and what is to come, in the accent colour with its word. Leave it out at either end
 * of the list, where it divides nothing. `noTime` matches rows drawn without a time column.
 */
export function TimelineNow({ label = 'Now', noTime }: { label?: string; noTime?: boolean }) {
  const color = useColors();
  const stacked = useStacked();
  const after = noTime || stacked;
  const word = <Text variant="caption" tone="accent" weight="700">{label}</Text>;
  return (
    <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 28, gap: after ? space.sm : 0 }}>
      {after ? null : <View style={{ width: TIME }}>{word}</View>}
      <View style={{ width: RAIL, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' }}>
        <View style={{ position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: color.line }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.accent }} />
      </View>
      {after ? word : null}
      <View testID="timeline-now-line" style={{ flex: 1, height: 2, backgroundColor: color.accent }} />
    </View>
  );
}
