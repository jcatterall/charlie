import { Children, useRef, type ReactNode } from 'react';
import { type AccessibilityActionEvent, Pressable, View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { pressFade, rowHeight, space, touch, useColors, type Area, type Shape, useTheme } from '../theme';
import { MarkBadge } from './Mark';
import { Chevron, Icon, Text, useStacked } from './primitives';

/** The parts of a row as one spoken sentence, leaving out any it lacks: "Longest gap, 3h, Tue 00:53". */
const said = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(', ');

/**
 * A label on the left and a value on the right, tappable when `onPress` is given. `detail` is a grey line under the label, such
 * as when. At the largest text sizes the value goes under the label, so neither breaks mid-word. A row that only tells is read
 * as one sentence ("Units, Metric, ml and kg"), never as a button switched off.
 */
export function ListRow({ label, value, detail, onPress, children }: { label: string; value?: string; detail?: string; onPress?: () => void; children?: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  const stacked = useStacked();
  const box = { flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'flex-start' : 'center', justifyContent: 'space-between', gap: stacked ? space.xxs : space.md,
    minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: color.surface, borderRadius: radius.md } as const;
  const testID = stacked ? 'list-row-stacked' : undefined;
  const inside = (
    <>
      {detail ? (
        <View style={{ flexShrink: 1 }}>
          <Text tone="muted">{label}</Text>
          <Text variant="secondary" tone="muted">{detail}</Text>
        </View>
      ) : <Text tone="muted">{label}</Text>}
      {children ?? <Text variant="bodyStrong" style={{ flexShrink: 1, textAlign: stacked ? 'left' : 'right' }}>{value}</Text>}
    </>
  );
  // Children keep their own names.
  if (!onPress) return <View testID={testID} accessible={!children} accessibilityLabel={children ? undefined : said(label, value, detail)} style={box}>{inside}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" testID={testID} style={({ pressed }) => ({ ...box, opacity: pressed ? pressFade.light : 1 })}>
      {inside}
    </Pressable>
  );
}

/**
 * Rows of a plain list on one rounded card with thin lines between them, like a grouped iOS list. Cards are for mixed
 * content; a list of like rows is one group.
 */
export function ListGroup({ children }: { children: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: color.line }}>{child}</View>
      ))}
    </View>
  );
}

/**
 * One row in a `ListGroup`: an area's badge (or a colour dot), a title, an optional detail line and value, and an arrow when
 * it opens something. A screen reader hears the row as one sentence: "Bottle, 120 ml, 09:10".
 *
 * With `onRemove` the row can be swiped left to remove it, and a screen reader gets "Remove" as an action. A row that opens
 * nothing also shows "Remove" as a button at its end, so the swipe is never the only way; one that opens something has its
 * delete inside what it opens.
 */
export function GroupRow({ title, subtitle, area, shape, tint, value, onPress, label, onRemove }: {
  title: string; subtitle?: string; area?: Area; tint?: string; value?: string; onPress?: () => void;
  /** What a screen reader says for the row, in place of its title, detail and value. */
  label?: string;
  /** A picture on the area's badge in place of the area's own shape. */
  shape?: Shape;
  /** Removes the row's item. Show a toast with Undo, so nothing is asked first. A promise that rejects puts the row back. */
  onRemove?: () => void | Promise<unknown>;
}) {
  const color = useColors();
  const shown = !!onRemove && !onPress;
  const box = { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm } as const;
  const actions = {
    accessibilityActions: onRemove ? [{ name: 'remove', label: 'Remove' }] : undefined,
    onAccessibilityAction: onRemove ? (e: AccessibilityActionEvent) => { if (e.nativeEvent.actionName === 'remove') Promise.resolve(onRemove()).catch(() => {}); } : undefined,
  };
  const inside = (
    <>
      {area ? <MarkBadge area={area} shape={shape} /> : tint ? <Dot tint={tint} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
      {value ? <Text tone="muted">{value}</Text> : null}
      {onPress ? <Chevron /> : null}
    </>
  );
  // A row that opens nothing is plain text read as one stop, never a button switched off.
  const main = onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? said(title, subtitle, value)} {...actions}
      style={({ pressed }) => ({ ...box, backgroundColor: pressed ? color.fill : 'transparent' })}>
      {inside}
    </Pressable>
  ) : <View accessible accessibilityLabel={label ?? said(title, subtitle, value)} {...actions} style={shown ? { ...box, flex: 1 } : box}>{inside}</View>;
  const row = shown ? (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {main}
      <Pressable onPress={() => { Promise.resolve(onRemove()).catch(() => {}); }} accessibilityRole="button" accessibilityLabel={`Remove ${title}`}
        style={({ pressed }) => ({ minHeight: touch, minWidth: touch, justifyContent: 'center', paddingHorizontal: space.lg, opacity: pressed ? pressFade.medium : 1 })}>
        <Text variant="bodyStrong" tone="danger">Remove</Text>
      </Pressable>
    </View>
  ) : main;
  return onRemove ? <SwipeToRemove onRemove={onRemove}>{row}</SwipeToRemove> : row;
}

/** How far a row must be pulled before letting go removes it; short of this it slides back. */
const SWIPE_AWAY = 120;

/**
 * Lets a row be swiped left to remove it. The row follows the finger over a strip in the danger colour that names the action,
 * and let go past `SWIPE_AWAY` it slides off and is removed. With Reduce Motion on it still follows the finger, and settles at once.
 */
function SwipeToRemove({ onRemove, children }: { onRemove: () => void | Promise<unknown>; children: ReactNode }) {
  const color = useColors();
  const swipe = useRef<SwipeableMethods>(null);
  return (
    <Swipeable ref={swipe} testID="swipe-to-remove" friction={1} overshootRight={false} rightThreshold={SWIPE_AWAY}
      onSwipeableOpen={() => { Promise.resolve(onRemove()).catch(() => swipe.current?.close()); }}
      renderRightActions={() => (
        // As wide as the row, so an open row has slid away whole.
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space.sm, paddingHorizontal: space.lg, backgroundColor: color.danger }}>
          <Icon name="trash" size={18} tint={color.surface} />
          <Text variant="bodyStrong" style={{ color: color.surface }}>Remove</Text>
        </View>
      )}>
      {/* Opaque, so the strip shows only where the row has moved off it. */}
      <View style={{ backgroundColor: color.surface }}>{children}</View>
    </Swipeable>
  );
}

function Dot({ tint, size = 10 }: { tint: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint }} />;
}
