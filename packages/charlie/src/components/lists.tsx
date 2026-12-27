import { Children, isValidElement, useRef, useState, type ReactNode } from 'react';
import { type AccessibilityActionEvent, Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig, LinearTransition } from 'react-native-reanimated';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { duration, pressFade, rowHeight, space, touch, useColors, useStill, useOptionalArea, type Area, type Shape, useTheme } from '../theme';
import { spokenActions } from './Block';
import { LIFT_MS, useCardHold } from './cardHold';
import { ArrowAtEdge } from './edge';
import { Mark, MarkBadge } from './Mark';
import { Chevron, Grow, Icon, plainText, Row, Text, TurningChevron, useStacked, type RichText } from './primitives';
import { unsplit } from './unsplit';
import { Reveal } from './Reveal';
import { ariaOnWeb } from './web';

/** The parts of a row as one spoken sentence, leaving out any it lacks: "Longest gap, 3h, Tue 00:53". */
const said = (...parts: (RichText | undefined)[]) => parts.filter((p): p is RichText => !!p && p.length > 0).map(plainText).join(', ');

/**
 * A label on the left and a value on the right, tappable when `onPress` is given. `detail` is a grey line under the label, such
 * as when. At the largest text sizes the value goes under the label, so neither breaks mid-word. A row that only tells is read
 * as one sentence ("Units, Metric, ml and kg"), never as a button switched off.
 */
export function ListRow({ label, value, detail, onPress, children }: { label: RichText; value?: string; detail?: string; onPress?: () => void; children?: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  const stacked = useStacked();
  const box = { flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'flex-start' : 'center', justifyContent: 'space-between', gap: stacked ? space.xxs : space.md,
    minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: color.surface, borderRadius: radius.md } as const;
  const testID = stacked ? 'list-row-stacked' : undefined;
  const hold = useCardHold();
  // A label of two lines would otherwise take the whole row and leave its value no width to be drawn in.
  // A figure of one word, such as "14h 37m", cannot wrap, so the label gives way to it.
  const oneWord = value != null && !unsplit(value).includes(' ');
  const words = stacked ? undefined : children ? { flexShrink: 1 } : ({ maxWidth: '75%', ...(oneWord ? { flexShrink: 1 } : null) } as const);
  const inside = (
    <>
      {detail ? (
        <View style={[{ flexShrink: 1 }, words]}>
          <Text tone="muted">{label}</Text>
          <Text variant="secondary" tone="muted">{detail}</Text>
        </View>
      ) : <Text tone="muted" style={words}>{label}</Text>}
      {children ?? <Text variant="bodyStrong" style={{ flexShrink: oneWord ? 0 : 1, textAlign: stacked ? 'left' : 'right' }}>{value}</Text>}
    </>
  );
  // Children keep their own names.
  if (!onPress) return <View testID={testID} accessible={!children} accessibilityLabel={children ? undefined : said(label, value, detail)} style={box}>{inside}</View>;
  return (
    <Pressable onPress={onPress} {...hold} accessibilityRole="button" testID={testID} style={({ pressed }) => ({ ...box, opacity: pressed ? pressFade.light : 1 })}>
      {inside}
    </Pressable>
  );
}

/**
 * A setting: its name on the left and the control that sets it on the right, each half the width, such as
 * `<SettingRow label="Milk"><Segmented options={...} value={...} onChange={...} /></SettingRow>`. The name is plain text and the
 * control keeps its own name, role and tap area. For a value that is only shown, use `ListRow`.
 */
export function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Row>
      <Grow><Text tone="muted">{label}</Text></Grow>
      <Grow>{children}</Grow>
    </Row>
  );
}

/**
 * Rows of a plain list on one rounded card with thin lines between them, like a grouped iOS list. Cards are for mixed
 * content; a list of like rows is one group.
 *
 * In a list whose rows can be removed, a removed row fades and the rows under it slide up into its place, and the way back for an
 * Undo. With Reduce Motion on they change places at once. Give each row a `key` of its own item, or it cannot be told which one left.
 */
export function ListGroup({ children, glide }: {
  children: ReactNode;
  /** Whether rows slide as others come and go. On when a row has `onRemove`; pass true for rows removed another way. */
  glide?: boolean;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const still = useStill();
  const rows = Children.toArray(children);
  const moves = !still && (glide ?? rows.some((row) => isValidElement<{ onRemove?: unknown }>(row) && !!row.props.onRemove));
  return (
    <LayoutAnimationConfig skipEntering skipExiting>
      <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
        {rows.map((row, i) => (
          <Animated.View key={isValidElement(row) ? row.key : `text-${i}`} testID="list-row" {...(moves ? SLIDES : null)}>
            {/* Set in to the rows' own margin, so the rows read as one list rather than a stack of boxes. */}
            {i === 0 ? null : <View testID="list-divider" style={{ height: 1, marginHorizontal: space.lg, backgroundColor: color.line }} />}
            {row}
          </Animated.View>
        ))}
      </View>
    </LayoutAnimationConfig>
  );
}

const SLIDES = { layout: LinearTransition.duration(duration.sheet), entering: FadeIn.duration(duration.quick), exiting: FadeOut.duration(duration.leave) };

/**
 * One row in a `ListGroup`: an area's badge (or a colour dot, or with `image` a small photo), a title, an optional detail line
 * and value, and an arrow when it opens something. A screen reader hears the row as one sentence: "Tomatoes, 2 litres, 09:10".
 * `trailing` puts a small control, such as a button, at the row's end in place of the value.
 *
 * With `onRemove` the row can be swiped left to remove it, and a screen reader gets "Remove" as an action. A row that opens
 * nothing also shows "Remove" as a button at its end, so the swipe is never the only way; one that opens something has its
 * delete inside what it opens.
 */
export function GroupRow({ title, subtitle, area, shape, tint, image, value, onPress, onLongPress, longPressLabel = 'Edit', label, onRemove, chevron = !!onPress, trailing }: {
  /** A string, or `RichText` runs to set a botanical name's genus and species in italic. */
  title: RichText; subtitle?: RichText; area?: Area; tint?: string; value?: string; onPress?: () => void;
  /** What holding a row that opens something does, such as starting to put the list in order. */
  onLongPress?: () => void;
  /** The long press as a screen reader offers it, as an action. */
  longPressLabel?: string;
  /** What a screen reader says for the row, in place of its title, detail and value. */
  label?: string;
  /**
   * A small photo of the row's thing, in place of the badge. Pass null for a row with no photo yet: it keeps the photo's
   * space, filled quietly or with the area's block and shape, so the rows of a list stay in line.
   */
  image?: ImageSourcePropType | null;
  /** A picture on the area's badge in place of the area's own shape. */
  shape?: Shape;
  /** The arrow at the row's end. Shown when `onPress` is given; pass false for a row whose tap adds or does something rather than opening a page. */
  chevron?: boolean;
  /** A small control at the row's end in place of `value`, such as `<Button size="sm">`. It is reached separately from the row. */
  trailing?: ReactNode;
  /** Removes the row's item. Show a toast with Undo, so nothing is asked first. A promise that rejects puts the row back. */
  onRemove?: () => void | Promise<unknown>;
}) {
  const color = useColors();
  const shown = !!onRemove && !onPress;
  /** The finger on the row has begun to swipe it. An iPhone can still report the end of that as a tap. */
  const swiped = useRef(false);
  const onCard = useCardHold();
  const hold = onLongPress ? { onLongPress: () => { if (!swiped.current) onLongPress(); }, delayLongPress: LIFT_MS } : onCard;
  const box = { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingVertical: space.sm, flex: trailing || shown ? 1 : undefined,
    ...(trailing ? { paddingLeft: space.lg, paddingRight: 0 } : { paddingHorizontal: space.lg }) } as const;
  const spoken = label ?? said(title, subtitle, trailing ? undefined : value);
  const held = onPress ? onLongPress : undefined;
  const actions = {
    accessibilityActions: onRemove || held ? [...(held ? [{ name: 'hold', label: longPressLabel }] : []), ...(onRemove ? [{ name: 'remove', label: 'Remove' }] : [])] : undefined,
    onAccessibilityAction: onRemove || held ? (e: AccessibilityActionEvent) => {
      if (e.nativeEvent.actionName === 'hold') held?.();
      if (e.nativeEvent.actionName === 'remove' && onRemove) Promise.resolve(onRemove()).catch(() => {});
    } : undefined,
  };
  const inside = (
    <>
      {image !== undefined ? <Thumb image={image} area={area} shape={shape} /> : area ? <MarkBadge area={area} shape={shape} /> : tint ? <Dot tint={tint} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
      {value && !trailing ? <Text tone="muted">{value}</Text> : null}
      {chevron ? (trailing ? <Chevron /> : <ArrowAtEdge><Chevron /></ArrowAtEdge>) : null}
    </>
  );
  // A row that opens nothing is plain text read as one stop, never a button switched off.
  const main = onPress ? (
    <Pressable onPressIn={() => { swiped.current = false; }} onPress={() => { if (!swiped.current) onPress(); }} {...hold} accessibilityRole="button" accessibilityLabel={spoken} {...actions}
      style={({ pressed }) => ({ ...box, backgroundColor: pressed ? color.fill : 'transparent' })}>
      {inside}
    </Pressable>
  ) : <View accessible accessibilityLabel={spoken} {...actions} style={box}>{inside}</View>;
  const remove = shown ? (
    <Pressable onPress={() => { Promise.resolve(onRemove()).catch(() => {}); }} accessibilityRole="button" accessibilityLabel={`Remove ${plainText(title)}`}
      style={({ pressed }) => ({ minHeight: touch, minWidth: touch, justifyContent: 'center', paddingHorizontal: space.lg, opacity: pressed ? pressFade.medium : 1 })}>
      <Text variant="bodyStrong" tone="danger">Remove</Text>
    </Pressable>
  ) : null;
  // The control sits beside the row's own button, not inside it, so each is reached and tapped on its own.
  const whole = trailing ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingRight: remove ? 0 : space.lg }}>
      {main}
      <View testID="row-trailing">{trailing}</View>
      {remove}
    </View>
  ) : remove ? (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {main}
      {remove}
    </View>
  ) : main;
  return onRemove ? <SwipeToRemove onRemove={onRemove} onSwipe={() => { swiped.current = true; }}>{whole}</SwipeToRemove> : whole;
}

/**
 * A row that opens more detail under itself, in place, for something most people will not need: the fine print of a
 * setting, the steps behind a figure. It is announced as expanded or collapsed and its arrow turns. The detail fades in
 * quickly; with Reduce Motion on it is simply there. Use it alone or as a row of a `ListGroup`. Leave `open` out to let
 * it keep its own state.
 */
export function Disclosure({ title, detail, children, open, onChange, defaultOpen = false }: {
  title: string;
  /** A grey line under the title, shown open or closed. */
  detail?: string;
  children: ReactNode;
  open?: boolean; onChange?: (open: boolean) => void; defaultOpen?: boolean;
}) {
  const color = useColors();
  const [own, setOwn] = useState(defaultOpen);
  const shown = open ?? own;
  const toggle = () => { setOwn(!shown); onChange?.(!shown); };
  return (
    <View>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={title} accessibilityHint={detail} accessibilityState={{ expanded: shown }} {...ariaOnWeb({ expanded: shown })}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
          backgroundColor: pressed ? color.fill : 'transparent' })}>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">{title}</Text>
          {detail ? <Text variant="secondary" tone="muted">{detail}</Text> : null}
        </View>
        <ArrowAtEdge turns><TurningChevron open={shown} /></ArrowAtEdge>
      </Pressable>
      <Reveal open={shown} testID="disclosure-detail" style={{ paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.sm }}>{children}</Reveal>
    </View>
  );
}

/** How far a row must be pulled before letting go removes it; short of this it slides back. */
const SWIPE_AWAY = 120;

/**
 * Lets a row be swiped left to remove it. The row follows the finger over a strip in the danger colour that names the action,
 * and let go past `SWIPE_AWAY` it slides off and is removed. With Reduce Motion on it still follows the finger, and settles at once.
 */
function SwipeToRemove({ onRemove, onSwipe, children }: { onRemove: () => void | Promise<unknown>; onSwipe: () => void; children: ReactNode }) {
  const color = useColors();
  const swipe = useRef<SwipeableMethods>(null);
  return (
    <Swipeable ref={swipe} testID="swipe-to-remove" friction={1} overshootRight={false} rightThreshold={SWIPE_AWAY} onSwipeableOpenStartDrag={onSwipe}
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

const THUMB = 44;

/** A row's photo. The placeholder is drawn behind it, so it shows while the photo loads and stays if it fails. */
function Thumb({ image, area, shape }: { image: ImageSourcePropType | null; area?: Area; shape?: Shape }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(area);
  return (
    <View testID="row-thumb" style={{ width: THUMB, height: THUMB, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: look?.block ?? color.fill, alignItems: 'center', justifyContent: 'center' }}>
      {area ? <Mark area={area} shape={shape} size={26} /> : null}
      {image ? <Image testID="row-image" source={image} accessible={false} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: THUMB, height: THUMB }} /> : null}
    </View>
  );
}

function Dot({ tint, size = 10 }: { tint: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint }} />;
}

/** A note in a `ListGroup`: its title, then when it was edited and the next line of its text. */
export function NoteRow({ title, date, preview, onPress, onLongPress, longPressLabel = 'Delete' }: {
  title: string; date: string; preview: string; onPress: () => void; onLongPress?: () => void;
  /** What the long press does, offered to a screen reader as an action. */
  longPressLabel?: string;
}) {
  const color = useColors();
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} accessibilityRole="button" accessibilityLabel={[title, date, preview].filter(Boolean).join(', ')}
      {...spokenActions([onLongPress && { label: longPressLabel, onPress: onLongPress }])}
      style={({ pressed }) => ({ paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xxs, backgroundColor: pressed ? color.fill : color.surface })}>
      <Text variant="bodyStrong" numberOfLines={1}>{title}</Text>
      <Text variant="secondary" tone="muted" numberOfLines={1}><Text variant="secondary">{date}</Text>{'  '}{preview}</Text>
    </Pressable>
  );
}
